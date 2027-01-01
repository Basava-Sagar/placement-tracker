import mongoose from 'mongoose';
import { BRANCHES } from '../utils/constants.js';

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
    usn: {
      type: String,
      required: [true, 'USN is required'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z0-9]{6,15}$/, 'USN must be 6-15 letters or digits'],
    },
    branch: { type: String, required: [true, 'Branch is required'], enum: BRANCHES },
    cgpa: { type: Number, required: [true, 'CGPA is required'], min: 0, max: 10 },
    backlogs: {
      type: Number,
      default: 0,
      min: 0,
      validate: { validator: Number.isInteger, message: 'Backlogs must be a whole number' },
    },
  },
  { timestamps: true },
);

export default mongoose.model('Student', studentSchema);
