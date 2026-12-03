import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const { cloudName, apiKey, apiSecret } = env.cloudinary;
export const cloudinaryEnabled = Boolean(cloudName && apiKey && apiSecret);
if (cloudinaryEnabled) cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });

// Local disk storage for development. For production swap `storage` for Cloudinary/S3.
const dir = path.resolve('uploads');
fs.mkdirSync(dir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, dir),
  filename: (req, file, cb) => cb(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase()),
});

const make = (mimes, exts, maxMb) =>
  multer({
    storage,
    limits: { fileSize: maxMb * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (mimes.includes(file.mimetype) && exts.includes(ext)) return cb(null, true);
      cb(new ApiError(400, `Only ${exts.join(', ')} files up to ${maxMb} MB are allowed`));
    },
  });

export const uploadPdf = make(['application/pdf'], ['.pdf'], 5);
export const uploadImage = make(['image/png', 'image/jpeg', 'image/webp'], ['.png', '.jpg', '.jpeg', '.webp'], 2);

export const cloudUpload = (folder) => async (req, res, next) => {
  if (!req.file || !cloudinaryEnabled) return next();
  try {
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: `hiresphere/${folder}`,
      resource_type: 'auto',
    });
    req.file.cloudUrl = result.secure_url;
    next();
  } catch (e) {
    next(new ApiError(502, `File storage failed: ${e.message}`));
  } finally {
    fs.unlink(req.file.path, () => {});
  }
};

export const fileUrl = (file) => file.cloudUrl || `/uploads/${file.filename}`;

export const removeFile = (url) => {
  if (!url) return;
  if (url.startsWith('/uploads/')) {
    fs.unlink(path.join(dir, path.basename(url)), () => {});
    return;
  }
  if (cloudinaryEnabled && url.includes('res.cloudinary.com')) {
    try {
      const match = url.match(/\/(image|raw|video)\/upload\/(?:v\d+\/)?(.+)$/);
      if (!match) return;
      const [, resourceType, rawId] = match;
      let publicId = decodeURIComponent(rawId);
      if (resourceType === 'image' || resourceType === 'video') {
        publicId = publicId.replace(/\.[^/.]+$/, '');
      }
      cloudinary.uploader.destroy(publicId, { resource_type: resourceType }).catch(() => {});
    } catch {
      // Never throw or block the request
    }
  }
};
