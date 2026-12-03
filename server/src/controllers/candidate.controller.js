import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { Application } from '../models/Application.js';
import { computeCompletion } from '../services/profileCompletion.service.js';
import { fileUrl, removeFile } from '../middleware/upload.js';
import { parseResumeFile } from '../services/resumeParser.service.js';

const getOrCreate = async (userId) =>
  (await CandidateProfile.findOne({ userId })) || (await CandidateProfile.create({ userId }));

const saveWithCompletion = async (profile) => {
  profile.completion = computeCompletion(profile);
  return profile.save();
};

export const getMyProfile = asyncHandler(async (req, res) => ok(res, await getOrCreate(req.user._id)));

export const updateMyProfile = asyncHandler(async (req, res) => {
  const profile = await getOrCreate(req.user._id);
  profile.set(req.body);
  ok(res, await saveWithCompletion(profile), 'Profile saved');
});

export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Please attach a PDF file in the "resume" field');
  const profile = await getOrCreate(req.user._id);
  removeFile(profile.resume?.url);
  profile.resume = { url: fileUrl(req.file), originalName: req.file.originalname, uploadedAt: new Date() };
  ok(res, await saveWithCompletion(profile), 'Resume uploaded');
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Please attach an image in the "avatar" field');
  const profile = await getOrCreate(req.user._id);
  removeFile(profile.avatar);
  profile.avatar = fileUrl(req.file);
  ok(res, await saveWithCompletion(profile), 'Photo updated');
});

// recruiters may only open candidates who applied to one of their jobs
export const getCandidateForRecruiter = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (req.user.role === 'recruiter') {
    const apps = await Application.find({ candidateId: userId }).populate('jobId', 'postedBy').select('jobId');
    if (!apps.some((a) => String(a.jobId?.postedBy) === String(req.user._id))) {
      throw new ApiError(403, 'This candidate has not applied to any of your jobs');
    }
  }
  const profile = await CandidateProfile.findOne({ userId }).populate('userId', 'name email');
  if (!profile) throw new ApiError(404, 'Candidate profile not found');
  ok(res, profile);
});

// Reads a PDF and returns SUGGESTED details. Nothing is stored: the file is deleted and the
// profile is untouched until the user reviews the values and saves them.
export const parseResume = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Please attach a PDF file in the "resume" field');
  try {
    ok(res, await parseResumeFile(req.file.path), 'Review the details below before saving');
  } finally {
    removeFile(fileUrl(req.file));
  }
});
