import { Router } from 'express';
import Drive from '../models/Drive.js';
import Student from '../models/Student.js';
import Application from '../models/Application.js';
import { HttpError } from '../utils/httpError.js';
import { pick } from '../utils/pick.js';
import { ineligibilityReasons } from '../utils/eligibility.js';

const FIELDS = ['company', 'role', 'ctc', 'minCgpa', 'maxBacklogs', 'branches', 'deadline'];
const router = Router();

async function findDrive(id) {
  const drive = await Drive.findById(id);
  if (!drive) throw new HttpError(404, 'Drive not found');
  return drive;
}

router.get('/', async (req, res) => {
  res.json(await Drive.find().sort({ deadline: 1 }));
});

router.post('/', async (req, res) => {
  res.status(201).json(await Drive.create(pick(req.body, FIELDS)));
});

router.get('/:id', async (req, res) => {
  res.json(await findDrive(req.params.id));
});

router.put('/:id', async (req, res) => {
  const drive = await findDrive(req.params.id);
  drive.set(pick(req.body, FIELDS));
  res.json(await drive.save());
});

router.delete('/:id', async (req, res) => {
  const drive = await findDrive(req.params.id);
  await Application.deleteMany({ drive: drive._id });
  await drive.deleteOne();
  res.status(204).end();
});

// Every student, with the reasons (if any) they cannot apply to this drive.
router.get('/:id/eligibility', async (req, res) => {
  const drive = await findDrive(req.params.id);
  const students = await Student.find().sort({ usn: 1 }).lean();
  res.json(students.map((s) => ({ ...s, reasons: ineligibilityReasons(s, drive) })));
});

export default router;
