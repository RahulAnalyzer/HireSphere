import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 3000, default: '' },
    logo: { type: String, default: '' },
    website: { type: String, trim: true, default: '' },
    industry: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    verificationStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    verificationNote: { type: String, default: '' },
  },
  { timestamps: true }
);

companySchema.index({ name: 1 });
companySchema.index({ verificationStatus: 1 });

export const Company = mongoose.model('Company', companySchema);
