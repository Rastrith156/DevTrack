import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import projectRoutes from './routes/projectRoutes.js';

const { MONGODB_URI, PORT = 5000 } = process.env;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI must be set in the server environment.');
}

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/projects', projectRoutes);

app.get('/api/health', (_req, res) => {
  const database = mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected';

  res.status(200).json({
    success: true,
    message: 'DevTrack API is running',
    database,
  });
});

mongoose.connect(MONGODB_URI).catch((error) => {
  console.error('MongoDB connection failed:', error);
});

app.listen(PORT, () => {
  console.log(`DevTrack API listening on port ${PORT}`);
});
