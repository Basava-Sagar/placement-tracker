import mongoose from 'mongoose';
import { BRANCHES } from '../utils/constants.js';
import { isValidDate } from '../utils/dates.js';

const driveSchema = new mongoose.Schema(
  {
    company: { type: String, required: [true, 'Company is required'], trim: true, maxlength: 80 },
    role: { type: String, required: [true, 'Role is required'], trim: true, maxlength: 80 },
    ctc: { type: Number, required: [true, 'CTC is required'], min: [0, 'CTC cannot be negative'] },
    minCgpa: { type: Number, required: [true, 'Minimum CGPA is required'], min: 0, max: 10 },
    maxBacklogs: {
      type: Number,
      default: 0,
      min: 0,
      validate: { validator: Number.isInteger, message: 'Backlogs must be a whole number' },
    },
    branches: {
      type: [{ type: String, enum: BRANCHES }],
      validate: { validator: (list) => list.length > 0, message: 'Select at least one branch' },
    },
    deadline: {
      type: String,
      required: [true, 'Deadline is required'],
      validate: { validator: isValidDate, message: 'Deadline must be a valid date (YYYY-MM-DD)' },
    },
  },
  { timestamps: true },
);

export default mongoose.model('Drive', driveSchema);
