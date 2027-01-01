import mongoose from 'mongoose';
import { STATUSES } from '../utils/constants.js';

const applicationSchema = new mongoose.Schema(
  {
    drive: { type: mongoose.Schema.Types.ObjectId, ref: 'Drive', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    status: { type: String, enum: STATUSES, default: 'Applied' },
    statusHistory: { type: [{ type: String, enum: STATUSES }], default: [] },
  },
  { timestamps: true },
);

// The database itself guarantees one application per student per drive.
applicationSchema.index({ drive: 1, student: 1 }, { unique: true });

export default mongoose.model('Application', applicationSchema);
