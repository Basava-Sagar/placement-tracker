import { after, before, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import Application from '../src/models/Application.js';
import Student from '../src/models/Student.js';

let mongo;
const api = request(app);

const drive = {
  company: 'Acme', role: 'Developer', ctc: 7, minCgpa: 8,
  branches: ['CSE'], deadline: '2099-12-31',
};
const student = { name: 'Test One', usn: '1xx23cs001', branch: 'CSE', cgpa: 8.5 };

async function createPair(driveOverrides = {}, studentOverrides = {}) {
  const d = await api.post('/api/drives').send({ ...drive, ...driveOverrides }).expect(201);
  const s = await api.post('/api/students').send({ ...student, ...studentOverrides }).expect(201);
  return { driveId: d.body._id, studentId: s.body._id };
}

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all([Student.init(), Application.init()]); // build unique indexes
});
beforeEach(async () => {
  await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
});
after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('validation', () => {
  test('rejects an empty drive', async () => {
    const res = await api.post('/api/drives').send({}).expect(400);
    assert.match(res.body.message, /Company is required/);
  });
  test('rejects an impossible date and a non-numeric CTC', async () => {
    await api.post('/api/drives').send({ ...drive, deadline: '2027-02-31' }).expect(400);
    await api.post('/api/drives').send({ ...drive, ctc: 'lots' }).expect(400);
  });
  test('rejects a duplicate USN regardless of case', async () => {
    await api.post('/api/students').send(student).expect(201);
    await api.post('/api/students').send({ ...student, usn: '1XX23CS001' }).expect(409);
  });
  test('returns clean errors for bad ids, JSON and routes', async () => {
    await api.get('/api/drives/abc').expect(400);
    await api.get('/api/applications?drive=abc').expect(400);
    await api.post('/api/drives').set('Content-Type', 'application/json').send('{bad').expect(400);
    await api.get('/api/nothing').expect(404);
  });
});

describe('applications', () => {
  test('an eligible student can apply only once', async () => {
    const pair = await createPair();
    await api.post('/api/applications').send(pair).expect(201);
    await api.post('/api/applications').send(pair).expect(409);
  });
  test('an ineligible student is refused with reasons', async () => {
    const pair = await createPair({}, { cgpa: 6, branch: 'ME', backlogs: 2 });
    const res = await api.post('/api/applications').send(pair).expect(422);
    assert.match(res.body.message, /CGPA.*backlogs.*Branch/);
  });
  test('applying after the deadline is refused', async () => {
    const pair = await createPair({ deadline: '2020-01-01' });
    await api.post('/api/applications').send(pair).expect(422);
  });
  test('status follows the pipeline', async () => {
    const created = await api.post('/api/applications').send(await createPair()).expect(201);
    const url = `/api/applications/${created.body._id}/status`;
    await api.patch(url).send({ status: 'Selected' }).expect(422);
    for (const status of ['Shortlisted', 'Interview', 'Selected']) {
      await api.patch(url).send({ status }).expect(200);
    }
    await api.patch(url).send({ status: 'Rejected' }).expect(422);
  });
  test('undo restores the previous status and removes it from history', async () => {
    const created = await api.post('/api/applications').send(await createPair()).expect(201);
    const url = `/api/applications/${created.body._id}`;
    assert.deepEqual(created.body.statusHistory, []);
    await api.patch(`${url}/undo`).expect(422);

    const shortlisted = await api.patch(`${url}/status`).send({ status: 'Shortlisted' }).expect(200);
    assert.deepEqual(shortlisted.body.statusHistory, ['Applied']);
    const interview = await api.patch(`${url}/status`).send({ status: 'Interview' }).expect(200);
    assert.deepEqual(interview.body.statusHistory, ['Applied', 'Shortlisted']);

    const undone = await api.patch(`${url}/undo`).expect(200);
    assert.equal(undone.body.status, 'Shortlisted');
    assert.deepEqual(undone.body.statusHistory, ['Applied']);
    const undoneAgain = await api.patch(`${url}/undo`).expect(200);
    assert.equal(undoneAgain.body.status, 'Applied');
    assert.deepEqual(undoneAgain.body.statusHistory, []);
    await api.patch(`${url}/undo`).expect(422);
  });
  test('deleting a drive removes its applications', async () => {
    const pair = await createPair();
    await api.post('/api/applications').send(pair).expect(201);
    await api.delete(`/api/drives/${pair.driveId}`).expect(204);
    assert.equal(await Application.countDocuments(), 0);
  });
});
