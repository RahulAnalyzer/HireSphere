export const APPLICATION_STATUS = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];
// mirrors server TRANSITIONS (the server is the source of truth and re-checks every move)
export const NEXT_STATUS = {
  Applied: ['Under Review', 'Shortlisted', 'Rejected'],
  'Under Review': ['Shortlisted', 'Rejected'],
  Shortlisted: ['Rejected'], // interview scheduling moves it forward
  'Interview Scheduled': ['Shortlisted', 'Selected', 'Rejected'],
  Selected: [], Rejected: [],
};
export const SCORE_FIELDS = [
  { key: 'technical', label: 'Technical knowledge', max: 30 },
  { key: 'problemSolving', label: 'Problem solving', max: 25 },
  { key: 'communication', label: 'Communication', max: 20 },
  { key: 'practical', label: 'Practical skills', max: 15 },
  { key: 'confidence', label: 'Confidence & approach', max: 10 },
];
