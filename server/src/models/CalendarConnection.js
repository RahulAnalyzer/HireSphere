import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    provider: { type: String, enum: ['google'], default: 'google' },
    refreshTokenEnc: { type: String, required: true, select: false }, // encrypted
    scope: String,
  },
  { timestamps: true }
);

export const CalendarConnection = mongoose.model('CalendarConnection', schema);
