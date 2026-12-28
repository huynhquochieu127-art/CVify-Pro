// server/src/app.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import cvRoutes from './routes/cvRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import jobRadarRoutes from './routes/jobRadarRoutes.js';
import { startJobRadarWorker } from './utils/jobRadarWorker.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Cấu hình CORS động hỗ trợ cả dev local và domain production (Render)
const envOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...envOrigins,
]);

// Middlewares
app.use(
  cors({
    origin: (origin, callback) => {
      // Cho phép các request không có origin (health check, curl, server-to-server)
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.has(cleanOrigin) || envOrigins.length === 0) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/cv', cvRoutes);
app.use('/api/ai-radar', jobRadarRoutes);
app.use('/api', adminRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    thanh_cong: true,
    thong_bao: 'CV Builder API đang hoạt động ổn định!',
    thoi_gian: new Date().toISOString(),
  });
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(err.status || 500).json({
    thanh_cong: false,
    thong_bao: err.message || 'Đã xảy ra lỗi hệ thống.',
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server Backend đang chạy tại port: ${PORT}`);
  startJobRadarWorker();
});
