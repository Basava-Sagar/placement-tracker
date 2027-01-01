// Replaces all data with fictional sample records.
import mongoose from 'mongoose';
import { MONGODB_URI } from './config.js';
import Drive from './models/Drive.js';
import Student from './models/Student.js';
import Application from './models/Application.js';

const inDays = (n) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

await mongoose.connect(MONGODB_URI);
await Promise.all([Drive.deleteMany(), Student.deleteMany(), Application.deleteMany()]);

const students = await Student.create([
  { name: 'Asha Rao', usn: '1XX23CS001', branch: 'CSE', cgpa: 9.1 },
  { name: 'Vikram Shetty', usn: '1XX23CS002', branch: 'CSE', cgpa: 7.4, backlogs: 1 },
  { name: 'Meera Nair', usn: '1XX23IS003', branch: 'ISE', cgpa: 8.3 },
  { name: 'Imran Khan', usn: '1XX23EC004', branch: 'ECE', cgpa: 8.8 },
]);

const [first] = await Drive.create([
  { company: 'Northwind Labs', role: 'Software Engineer', ctc: 8, minCgpa: 8, branches: ['CSE', 'ISE'], deadline: inDays(20) },
  { company: 'Contoso Embedded', role: 'Firmware Trainee', ctc: 6.5, minCgpa: 7, maxBacklogs: 1, branches: ['CSE', 'ECE', 'EEE'], deadline: inDays(35) },
]);

await Application.create([
  { drive: first._id, student: students[0]._id, status: 'Shortlisted' },
  { drive: first._id, student: students[2]._id },
]);

console.log('Sample data loaded');
await mongoose.disconnect();
