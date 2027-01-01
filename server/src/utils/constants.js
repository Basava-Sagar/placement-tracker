export const BRANCHES = ['CSE', 'ISE', 'ECE', 'EEE', 'ME', 'CV', 'AIML'];

export const STATUSES = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

// Which status an application may move to from its current status.
export const TRANSITIONS = {
  Applied: ['Shortlisted', 'Rejected'],
  Shortlisted: ['Interview', 'Rejected'],
  Interview: ['Selected', 'Rejected'],
  Selected: [],
  Rejected: [],
};
