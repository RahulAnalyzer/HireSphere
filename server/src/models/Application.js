import mongoose from 'mongoose';
import { APPLICATION_STATUS } from '../utils/constants.js';

const { Schema } = mongoose;

const applicationSchema = new Schema({
  jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
  candidateId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  resume: { url: { type: String, required: true }, originalName: String },
  coverLetter: { type: String, maxlength: 2000, default: '' },
  status: { type: String, enum: APPLICATION_STATUS, default: 'Applied' },
  // "note" in history is visible to the candidate (acts as recruiter feedback)
  statusHistory: [
    { status: String, changedBy: { type: Schema.Types.ObjectId, ref: 'User' }, note: String, at: { type: Date, default: Date.now } },
  ],
  // internal recruiter notes: never sent to candidates
  notes: [{ by: { type: Schema.Types.ObjectId, ref: 'User' }, text: String, at: { type: Date, default: Date.now } }],
  appliedAt: { type: Date, default: Date.now },
  lastUpdated: { type: Date, default: Date.now },
});

// one application per candidate per job, enforced by the database
applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });
applicationSchema.index({ candidateId: 1, appliedAt: -1 });
applicationSchema.index({ jobId: 1, status: 1 });

export const Application = mongoose.model('Application', applicationSchema);
