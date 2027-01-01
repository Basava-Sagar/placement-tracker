import express from 'express';
import drives from './routes/drives.js';
import students from './routes/students.js';
import applications from './routes/applications.js';
import { BRANCHES, TRANSITIONS } from './utils/constants.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();
app.use(express.json({ limit: '20kb' }));

app.get('/api/meta', (req, res) => res.json({ branches: BRANCHES, transitions: TRANSITIONS }));
app.use('/api/drives', drives);
app.use('/api/students', students);
app.use('/api/applications', applications);

app.use(notFound);
app.use(errorHandler);

export default app;
