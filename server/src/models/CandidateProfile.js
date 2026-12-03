import mongoose from 'mongoose';

const { Schema } = mongoose;

const profileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    headline: { type: String, trim: true, maxlength: 140, default: '' },
    bio: { type: String, trim: true, maxlength: 2000, default: '' },
    phone: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    avatar: { type: String, default: '' },
    experienceYears: { type: Number, min: 0, max: 50, default: 0 },
    education: [{ institution: String, degree: String, field: String, startYear: Number, endYear: Number }],
    experience: [{ company: String, title: String, from: String, to: String, current: Boolean, description: String }],
    skills: [{ type: String, trim: true }],
    certifications: [{ name: String, issuer: String, year: Number }],
    projects: [{ title: String, description: String, link: String }],
    achievements: [{ type: String, trim: true }],
    links: { linkedin: { type: String, default: '' }, github: { type: String, default: '' } },
    resume: { url: String, originalName: String, uploadedAt: Date },
    completion: { type: Number, default: 0 },
  },
  { timestamps: true }
);

profileSchema.index({ skills: 1 });
profileSchema.index({ experienceYears: 1 });

export const CandidateProfile = mongoose.model('CandidateProfile', profileSchema);
