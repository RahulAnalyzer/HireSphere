import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { Offer } from '../models/Offer.js';
import { Company } from '../models/Company.js';
import { User } from '../models/User.js';
import { loadOwnedApplication } from '../services/application.service.js';
import { streamOfferPdf } from '../services/offerPdf.service.js';
import { notify, logActivity } from '../services/notification.service.js';

const loadOwnedOffer = async (id, user) => {
  const offer = await Offer.findById(id);
  if (!offer) throw new ApiError(404, 'Offer not found');
  if (String(offer.createdBy) !== String(user._id)) throw new ApiError(403, 'This offer belongs to another recruiter');
  return offer;
};

export const createOffer = asyncHandler(async (req, res) => {
  const application = await loadOwnedApplication(req.body.applicationId, req.user);
  if (application.status !== 'Selected') throw new ApiError(400, 'Offers can only be created for candidates marked "Selected"');
  const { applicationId, ...rest } = req.body;
  const offer = await Offer.create({ ...rest, applicationId, jobId: application.jobId._id, candidateId: application.candidateId, createdBy: req.user._id })
    .catch((e) => { throw e.code === 11000 ? new ApiError(409, 'An offer already exists for this application') : e; });
  logActivity(req.user._id, 'offer.created', 'Offer', offer._id);
  ok(res, offer, 'Offer draft saved', 201);
});

export const getForApplication = asyncHandler(async (req, res) => {
  await loadOwnedApplication(req.params.applicationId, req.user);
  ok(res, await Offer.findOne({ applicationId: req.params.applicationId }));
});

export const updateOffer = asyncHandler(async (req, res) => {
  const offer = await loadOwnedOffer(req.params.id, req.user);
  if (offer.status !== 'draft') throw new ApiError(400, 'Only draft offers can be edited. Withdraw it first if changes are needed.');
  offer.set(req.body);
  ok(res, await offer.save(), 'Offer updated');
});

export const issueOffer = asyncHandler(async (req, res) => {
  const offer = await loadOwnedOffer(req.params.id, req.user);
  if (offer.status !== 'draft') throw new ApiError(400, `Offer is already ${offer.status}`);
  offer.status = 'issued';
  offer.issuedAt = new Date();
  await offer.save();
  notify(offer.candidateId, `You have a new job offer for ${offer.designation}`, 'status', '/candidate/offers');
  logActivity(req.user._id, 'offer.issued', 'Offer', offer._id);
  ok(res, offer, 'Offer issued to the candidate');
});

export const withdrawOffer = asyncHandler(async (req, res) => {
  const offer = await loadOwnedOffer(req.params.id, req.user);
  if (['accepted', 'declined', 'withdrawn'].includes(offer.status)) throw new ApiError(400, `Offer is already ${offer.status}`);
  offer.status = 'withdrawn';
  await offer.save();
  if (offer.issuedAt) notify(offer.candidateId, `The offer for ${offer.designation} was withdrawn`, 'status', '/candidate/offers');
  logActivity(req.user._id, 'offer.withdrawn', 'Offer', offer._id);
  ok(res, offer, 'Offer withdrawn');
});

export const myOffers = asyncHandler(async (req, res) => {
  const offers = await Offer.find({ candidateId: req.user._id, status: { $in: ['issued', 'accepted', 'declined'] } })
    .sort('-issuedAt').populate('jobId', 'title companyId').lean();
  const companies = await Company.find({ _id: { $in: offers.map((o) => o.jobId?.companyId) } }).select('name').lean();
  const byId = Object.fromEntries(companies.map((c) => [String(c._id), c.name]));
  ok(res, offers.map((o) => ({ ...o, companyName: byId[String(o.jobId?.companyId)] || '' })));
});

export const respond = asyncHandler(async (req, res) => {
  const offer = await Offer.findOne({ _id: req.params.id, candidateId: req.user._id });
  if (!offer) throw new ApiError(404, 'Offer not found');
  if (offer.status !== 'issued') throw new ApiError(400, `This offer is ${offer.status}`);
  if (offer.validUntil < new Date()) throw new ApiError(400, 'This offer has expired');
  offer.status = req.body.decision;
  offer.respondedAt = new Date();
  await offer.save();
  notify(offer.createdBy, `${req.user.name} ${offer.status} the offer for ${offer.designation}`, 'status', '/recruiter');
  logActivity(req.user._id, `offer.${offer.status}`, 'Offer', offer._id);
  ok(res, offer, `Offer ${offer.status}`);
});

// recruiter (owner) can download any state; candidate only once it has been issued
export const pdf = asyncHandler(async (req, res) => {
  const offer = await Offer.findById(req.params.id).populate('jobId', 'title postedBy');
  if (!offer) throw new ApiError(404, 'Offer not found');
  const isOwner = String(offer.createdBy) === String(req.user._id);
  const isCandidate = String(offer.candidateId) === String(req.user._id);
  if (!isOwner && !(isCandidate && ['issued', 'accepted', 'declined'].includes(offer.status))) throw new ApiError(403, 'Not allowed');

  const [company, candidate, issuer] = await Promise.all([
    Company.findOne({ recruiterId: offer.jobId.postedBy }), User.findById(offer.candidateId).select('name'), User.findById(offer.createdBy).select('name'),
  ]);
  if (!company) throw new ApiError(404, 'Company profile not found');
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="offer-letter-${offer._id}.pdf"` });
  streamOfferPdf(res, { offer, company, candidate, issuer, jobTitle: offer.jobId.title });
});
