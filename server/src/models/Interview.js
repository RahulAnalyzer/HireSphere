import mongoose from 'mongoose';

const { Schema } = mongoose;

const interviewSchema = new Schema(
  {
    applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true },
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
    candidateId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    scheduledBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    interviewerIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    round: { type: Number, default: 1 },
    scheduledAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    durationMins: { type: Number, default: 60 },
    interviewType: { type: String, enum: ['online', 'onsite', 'phone'], required: true },
    meetingLink: { type: String, default: '' },
    location: { type: String, default: '' },
    status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
    calendarEventId: { type: String, default: '' }, // Google Calendar event id (if synced)
    calendarOwnerId: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

interviewSchema.index({ candidateId: 1, scheduledAt: 1 });
interviewSchema.index({ interviewerIds: 1, scheduledAt: 1 });
interviewSchema.index({ applicationId: 1, round: 1 });

export const Interview = mongoose.model('Interview', interviewSchema);
