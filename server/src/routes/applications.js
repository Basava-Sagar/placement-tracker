import { Router } from 'express';
import mongoose from 'mongoose';
import Application from '../models/Application.js';
import Drive from '../models/Drive.js';
import Student from '../models/Student.js';
import { TRANSITIONS, STATUSES } from '../utils/constants.js';
import { todayInIndia } from '../utils/dates.js';
import { ineligibilityReasons } from '../utils/eligibility.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();

router.get('/', async (req, res) => {
  const { drive } = req.query;
  if (drive !== undefined && !mongoose.isValidObjectId(drive)) {
    throw new HttpError(400, 'Invalid drive id');
  }
  const applications = await Application.find(drive ? { drive } : {})
    .populate('student', 'name usn branch cgpa')
    .sort({ createdAt: 1 });
  res.json(applications);
});

router.post('/', async (req, res) => {
  const { driveId, studentId } = req.body ?? {};
  if (!mongoose.isValidObjectId(driveId) || !mongoose.isValidObjectId(studentId)) {
    throw new HttpError(400, 'Valid driveId and studentId are required');
  }
  const [drive, student] = await Promise.all([
    Drive.findById(driveId),
    Student.findById(studentId),
  ]);
  if (!drive) throw new HttpError(404, 'Drive not found');
  if (!student) throw new HttpError(404, 'Student not found');
  if (drive.deadline < todayInIndia()) throw new HttpError(422, 'The deadline has passed');

  // Checked on the server: hiding a button in the UI is not enforcement.
  const reasons = ineligibilityReasons(student, drive);
  if (reasons.length) throw new HttpError(422, `Not eligible: ${reasons.join(', ')}`);

  const application = await Application.create({ drive: drive._id, student: student._id });
  res.status(201).json(application);
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body ?? {};
  if (!STATUSES.includes(status)) throw new HttpError(400, 'Invalid status');

  const application = await Application.findById(req.params.id);
  if (!application) throw new HttpError(404, 'Application not found');
  if (!TRANSITIONS[application.status].includes(status)) {
    throw new HttpError(422, `Cannot move from ${application.status} to ${status}`);
  }

  // Filtering on the old status stops two simultaneous updates from both succeeding.
  const updated = await Application.findOneAndUpdate(
    { _id: application._id, status: application.status },
    { $set: { status }, $push: { statusHistory: application.status } },
    { returnDocument: 'after' },
  );
  if (!updated) throw new HttpError(409, 'Status changed elsewhere. Refresh and try again.');
  res.json(updated);
});

router.patch('/:id/undo', async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) throw new HttpError(404, 'Application not found');

  const history = application.statusHistory ?? [];
  if (!history.length) throw new HttpError(422, 'No status change to undo');
  const status = history[history.length - 1];

  const updated = await Application.findOneAndUpdate(
    { _id: application._id, status: application.status, statusHistory: history },
    { $set: { status }, $pop: { statusHistory: 1 } },
    { returnDocument: 'after' },
  );
  if (!updated) throw new HttpError(409, 'Status changed elsewhere. Refresh and try again.');
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const deleted = await Application.findByIdAndDelete(req.params.id);
  if (!deleted) throw new HttpError(404, 'Application not found');
  res.status(204).end();
});

export default router;
