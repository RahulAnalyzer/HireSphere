import mongoose from 'mongoose';
import { JOB_TYPES, JOB_STATUS } from '../utils/constants.js';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    description: { type: String, required: true, trim: true },
    responsibilities: [{ type: String, trim: true }],
    qualifications: [{ type: String, trim: true }],
    jobType: { type: String, enum: JOB_TYPES, required: true },
    location: { type: String, required: true, trim: true },
    experience: { type: Number, min: 0, default: 0 }, // minimum years required
    salaryRange: {
      min: { type: Number, min: 0, default: 0 },
      max: { type: Number, min: 0, default: 0 },
      currency: { type: String, default: 'INR' },
    },
    requiredSkills: [{ type: String, trim: true }],
    deadline: { type: Date, required: true },
    vacancyCount: { type: Number, min: 1, default: 1 },
    status: { type: String, enum: JOB_STATUS, default: 'open' },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    applicantCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ status: 1, deadline: 1 });
jobSchema.index({ location: 1 });
jobSchema.index({ jobType: 1 });
jobSchema.index({ companyId: 1 });
jobSchema.index({ postedBy: 1, createdAt: -1 });

export const Job = mongoose.model('Job', jobSchema);
