import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { testConnection } from './src/config/db.js';
import { globalErrorHandler } from './src/middleware/error.middleware.js';
import AppError from './src/utils/AppError.js';

// Route Imports
import authRoutes from './src/modules/auth/auth.routes.js';
import studentRoutes from './src/modules/students/student.routes.js';
import mentorRoutes from './src/modules/mentors/mentor.routes.js';
import counsellingRoutes from './src/modules/counselling/counselling.routes.js';
import achievementRoutes from './src/modules/achievements/achievement.routes.js';
import placementRoutes from './src/modules/placements/placement.routes.js';
import reportRoutes from './src/modules/reports/report.routes.js';
import settingRoutes from './src/modules/settings/setting.routes.js';
import meetingRoutes from './src/modules/meetings/meeting.routes.js';
import departmentRoutes from './src/modules/departments/department.routes.js';
import psychologyRoutes from './src/modules/psychology/psychology.routes.js';
import reviewRoutes from './src/modules/reviews/review.routes.js';
import projectRoutes from './src/modules/projects/project.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_PROD = NODE_ENV === 'production';

// ─── CORS ─────────────────────────────
app.use(cors({
  origin: '*',
  credentials: true
}));

// ─── Security & Body Parsing ─────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Static: Uploaded Files ──────────────────────────────────────────────────
app.use('/mentor/uploads', express.static(path.join(__dirname, 'uploads'), {
  maxAge: IS_PROD ? '7d' : 0
}));
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  maxAge: IS_PROD ? '7d' : 0
}));

// ─── Static: React Production Build (STRICTLY UNDER /mentor) ────────────────
const CLIENT_DIST = path.join(__dirname, '..', 'client', 'dist');
if (IS_PROD) {
  app.use('/mentor', express.static(CLIENT_DIST, { maxAge: '1d' }));
  app.use('/mentor/assets', express.static(path.join(CLIENT_DIST, 'assets'), { maxAge: '1d' }));
  app.use(express.static(CLIENT_DIST, { maxAge: '1d' }));
}

// ─── Health Check ────────────────────────────────────────────────────────────
app.get(['/mentor/api/health', '/api/health'], (req, res) => {
  res.status(200).json({
    status: 'OK',
    environment: NODE_ENV,
    message: 'Mentor-Mentee System API is running on /mentor',
    timestamp: new Date().toISOString()
  });
});

// ─── API Routes (STRICTLY UNDER /mentor/api/v1) ─────────────────────────────
app.use('/mentor/api/v1/auth', authRoutes);
app.use('/mentor/api/v1/students', studentRoutes);
app.use('/mentor/api/v1/mentors', mentorRoutes);
app.use('/mentor/api/v1/counselling', counsellingRoutes);
app.use('/mentor/api/v1/achievements', achievementRoutes);
app.use('/mentor/api/v1/placements', placementRoutes);
app.use('/mentor/api/v1/reports', reportRoutes);
app.use('/mentor/api/v1/settings', settingRoutes);
app.use('/mentor/api/v1/meetings', meetingRoutes);
app.use('/mentor/api/v1/departments', departmentRoutes);
app.use('/mentor/api/v1/psychology', psychologyRoutes);
app.use('/mentor/api/v1/reviews', reviewRoutes);
app.use('/mentor/api/v1/projects', projectRoutes);

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/mentors', mentorRoutes);
app.use('/api/v1/counselling', counsellingRoutes);
app.use('/api/v1/achievements', achievementRoutes);
app.use('/api/v1/placements', placementRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/settings', settingRoutes);
app.use('/api/v1/meetings', meetingRoutes);
app.use('/api/v1/departments', departmentRoutes);
app.use('/api/v1/psychology', psychologyRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/projects', projectRoutes);

// ─── SPA Fallback (STRICTLY UNDER /mentor/* and /*) ─────────────────────────
if (IS_PROD) {
  app.get(['/mentor', '/mentor/*', '/*'], (req, res, next) => {
    if (req.originalUrl.includes('/api/')) return next();

    // Prevent missing static assets from returning index.html
    if (/\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot|map)$/i.test(req.path)) {
      return res.status(404).send('Asset not found');
    }

    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
} else {
  app.all('*', (req, res, next) => {
    next(new AppError(`Cannot find route ${req.originalUrl} on this server.`, 404));
  });
}

// ─── Central Error Handler ────────────────────────────────────────────────────
app.use(globalErrorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, async () => {
  if (!IS_PROD) {
    console.log(`🚀 Server listening on http://localhost:${PORT}`);
  }
  await testConnection();
});
