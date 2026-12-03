export const ROLES = { ADMIN: 'admin', RECRUITER: 'recruiter', CANDIDATE: 'candidate' };

export const APPLICATION_STATUS = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];

// allowed moves. "Interview Scheduled" is reached only by scheduling an interview.
export const TRANSITIONS = {
  Applied: ['Under Review', 'Shortlisted', 'Rejected'],
  'Under Review': ['Shortlisted', 'Rejected'],
  Shortlisted: ['Interview Scheduled', 'Rejected'],
  'Interview Scheduled': ['Shortlisted', 'Selected', 'Rejected'],
  Selected: [],
  Rejected: [],
};

export const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'remote'];
export const JOB_STATUS = ['open', 'closed', 'removed'];

// scorecard maximums (total 100)
export const SCORE_MAX = { technical: 30, problemSolving: 25, communication: 20, practical: 15, confidence: 10 };
