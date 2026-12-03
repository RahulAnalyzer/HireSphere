import { z } from 'zod';
import { objectId } from './common.js';

const future = (d) => d > new Date();

const fields = {
  scheduledAt: z.coerce.date().refine(future, 'Interview must be scheduled in the future'),
  durationMins: z.coerce.number().int().min(15).max(480).default(60),
  interviewType: z.enum(['online', 'onsite', 'phone']),
  meetingLink: z.string().trim().url('Meeting link must be a valid URL').or(z.literal('')).optional(),
  location: z.string().trim().max(200).optional(),
};

const needsPlace = (v, ctx) => {
  if (v.interviewType === 'online' && !v.meetingLink) ctx.addIssue({ code: 'custom', path: ['meetingLink'], message: 'Meeting link is required for online interviews' });
  if (v.interviewType === 'onsite' && !v.location) ctx.addIssue({ code: 'custom', path: ['location'], message: 'Location is required for onsite interviews' });
};

export const scheduleSchema = z
  .object({ applicationId: objectId, interviewerIds: z.array(objectId).max(5).default([]), addToCalendar: z.boolean().default(false), ...fields })
  .superRefine(needsPlace);

export const rescheduleSchema = z.object({
  scheduledAt: fields.scheduledAt,
  durationMins: z.coerce.number().int().min(15).max(480).optional(),
  meetingLink: fields.meetingLink,
  location: fields.location,
});
