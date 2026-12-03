import mongoose from 'mongoose';
import { ROLES } from '../utils/constants.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.CANDIDATE },
    status: { type: String, enum: ['active', 'suspended', 'inactive'], default: 'active' },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, status: 1 });

userSchema.methods.toSafe = function () {
  return { _id: this._id, name: this.name, email: this.email, role: this.role, status: this.status, createdAt: this.createdAt };
};

export const User = mongoose.model('User', userSchema);
