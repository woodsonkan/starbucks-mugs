import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { authRouter } from './routes/auth';
import { geoRouter } from './routes/geo';
import { seriesRouter } from './routes/series';
import { mugRouter } from './routes/mug';
import { collectionRouter } from './routes/collection';
import { transactionRouter } from './routes/transaction';
import { channelRouter } from './routes/channel';
import { importRouter } from './routes/import';
import { analyticsRouter } from './routes/analytics';
import { uploadMiddleware, handleUpload } from './controllers/uploadController';
import { authenticate } from './middleware/auth';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static('uploads'));
app.use('/mug-images', express.static('E:/Downloads/starbucks_mugs_images'));

// Routes
app.use('/api/auth', authRouter);
app.use('/api/geo', geoRouter);
app.use('/api/series', seriesRouter);
app.use('/api/mugs', mugRouter);
app.use('/api/collection', collectionRouter);
app.use('/api/transactions', transactionRouter);
app.use('/api/channels', channelRouter);
app.use('/api/import', importRouter);
app.use('/api/analytics', analyticsRouter);
app.post('/api/upload', authenticate, uploadMiddleware, handleUpload);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('========== EXPRESS ERROR HANDLER ==========');
  console.error('Error:', err);
  console.error('Message:', err.message);
  console.error('Stack:', err.stack);
  console.error('===========================================');
  res.status(500).json({ error: 'Internal server error: ' + err.message });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

export default app;
