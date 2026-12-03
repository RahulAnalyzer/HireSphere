import mongoose from 'mongoose';

const { Schema } = mongoose;

const feedbackSchema = new Schema(
  {
    interviewId: { type: Schema.Types.ObjectId, ref: 'Interview', required: true },
    applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true },
    interviewerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    ratings: {
      technical: { type: Number, min: 0, max: 30, required: true },
      problemSolving: { type: Number, min: 0, max: 25, required: true },
      communication: { type: Number, min: 0, max: 20, required: true },
      practical: { type: Number, min: 0, max: 15, required: true },
      confidence: { type: Number, min: 0, max: 10, required: true },
    },
    totalScore: { type: Number, min: 0, max: 100, required: true },
    comments: { type: String, maxlength: 3000, default: '' },
    recommendation: { type: String, enum: ['strong_hire', 'hire', 'hold', 'no_hire'], required: true },
  },
  { timestamps: true }
);

feedbackSchema.index({ interviewId: 1, interviewerId: 1 }, { unique: true });
feedbackSchema.index({ applicationId: 1 });

export const InterviewFeedback = mongoose.model('InterviewFeedback', feedbackSchema);
