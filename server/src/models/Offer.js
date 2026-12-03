import mongoose from 'mongoose';

const { Schema } = mongoose;

const offerSchema = new Schema(
  {
    applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true, unique: true },
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
    candidateId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    designation: { type: String, required: true, trim: true },
    annualSalary: { type: Number, required: true, min: 1 },
    currency: { type: String, default: 'INR' },
    joiningDate: { type: Date, required: true },
    workLocation: { type: String, required: true, trim: true },
    probationMonths: { type: Number, min: 0, max: 12, default: 0 },
    benefits: [{ type: String, trim: true }],
    validUntil: { type: Date, required: true },
    notes: { type: String, maxlength: 1000, default: '' },
    status: { type: String, enum: ['draft', 'issued', 'accepted', 'declined', 'withdrawn'], default: 'draft' },
    issuedAt: Date,
    respondedAt: Date,
  },
  { timestamps: true }
);

offerSchema.index({ candidateId: 1, status: 1 });

export const Offer = mongoose.model('Offer', offerSchema);
