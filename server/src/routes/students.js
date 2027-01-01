import { Router } from 'express';
import Student from '../models/Student.js';
import Application from '../models/Application.js';
import { HttpError } from '../utils/httpError.js';
import { pick } from '../utils/pick.js';

const FIELDS = ['name', 'usn', 'branch', 'cgpa', 'backlogs'];
const router = Router();

async function findStudent(id) {
  const student = await Student.findById(id);
  if (!student) throw new HttpError(404, 'Student not found');
  return student;
}

router.get('/', async (req, res) => {
  res.json(await Student.find().sort({ usn: 1 }));
});

router.post('/', async (req, res) => {
  res.status(201).json(await Student.create(pick(req.body, FIELDS)));
});

router.put('/:id', async (req, res) => {
  const student = await findStudent(req.params.id);
  student.set(pick(req.body, FIELDS));
  res.json(await student.save());
});

router.delete('/:id', async (req, res) => {
  const student = await findStudent(req.params.id);
  await Application.deleteMany({ student: student._id });
  await student.deleteOne();
  res.status(204).end();
});

export default router;
