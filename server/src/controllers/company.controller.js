import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { Company } from '../models/Company.js';
import { User } from '../models/User.js';
import { notify, logActivity } from '../services/notification.service.js';
import { fileUrl, removeFile } from '../middleware/upload.js';

export const createCompany = asyncHandler(async (req, res) => {
  if (await Company.findOne({ recruiterId: req.user._id })) throw new ApiError(409, 'You already have a company profile');
  const company = await Company.create({ ...req.body, recruiterId: req.user._id });
  // let admins know there is something to review
  const admins = await User.find({ role: 'admin', status: 'active' }).select('_id');
  admins.forEach((a) => notify(a._id, `New company awaiting approval: ${company.name}`, 'company', '/admin/companies'));
  logActivity(req.user._id, 'company.created', 'Company', company._id);
  ok(res, company, 'Company created. It will be visible once an admin approves it.', 201);
});

export const getMyCompany = asyncHandler(async (req, res) => ok(res, await Company.findOne({ recruiterId: req.user._id })));

export const getCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) throw new ApiError(404, 'Company not found');
  ok(res, company);
});

const loadOwned = async (id, user) => {
  const company = await Company.findById(id);
  if (!company) throw new ApiError(404, 'Company not found');
  if (String(company.recruiterId) !== String(user._id)) throw new ApiError(403, 'This is not your company');
  return company;
};

export const updateCompany = asyncHandler(async (req, res) => {
  const company = await loadOwned(req.params.id, req.user);
  company.set(req.body);
  ok(res, await company.save(), 'Company updated');
});

export const uploadLogo = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Please attach an image in the "logo" field');
  const company = await loadOwned(req.params.id, req.user);
  removeFile(company.logo);
  company.logo = fileUrl(req.file);
  ok(res, await company.save(), 'Logo updated');
});

export const verifyCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) throw new ApiError(404, 'Company not found');
  company.verificationStatus = req.body.verificationStatus;
  company.verificationNote = req.body.note || '';
  await company.save();
  notify(company.recruiterId, `Your company "${company.name}" was ${company.verificationStatus}`, 'company', '/recruiter/company');
  logActivity(req.user._id, `company.${company.verificationStatus}`, 'Company', company._id);
  ok(res, company, `Company ${company.verificationStatus}`);
});
