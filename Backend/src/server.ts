import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import logger from './utils/logger';
import { sequelize } from './models';
import authRoutes from './routes/auth.routes';
import queryRoutes from './routes/query.routes';
import { errorHandler } from './middleware/error.middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Trust Render / reverse proxy X-Forwarded-For header so express-rate-limit works cleanly
app.set('trust proxy', 1);

// Security Middlewares
app.use(helmet());

// CORS configuration - support both development, Vercel preview, and production origins
const cleanOrigin = (url?: string) => (url ? url.trim().replace(/\/$/, '').toLowerCase() : '');

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'https://tnssolarenergy.com',
  'https://www.tnssolarenergy.com',
  'https://solar-portal-three.vercel.app',
  cleanOrigin(process.env.CUSTOMER_PORTAL_URL),
  cleanOrigin(process.env.ADMIN_PANEL_URL),
].filter(Boolean) as string[];

const isVercelPreviewOrigin = (origin: string) =>
  /^https:\/\/solar-portal[a-z0-9-]*\.vercel\.app$/i.test(origin);

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    const normalizedOrigin = cleanOrigin(origin);
    if (
      !origin ||
      allowedOrigins.includes(normalizedOrigin) ||
      isVercelPreviewOrigin(normalizedOrigin) ||
      process.env.NODE_ENV === 'development'
    ) {
      callback(null, true);
    } else {
      logger.warn(`CORS blocked origin: ${origin}. Allowed origins: ${allowedOrigins.join(', ')}`);
      callback(new Error(`Not allowed by CORS: ${origin}`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate Limiting
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests from this IP, please try again later.' },
});

const leadSubmissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. You have reached the limit for lead submissions. Please try again later.',
  },
});

app.use('/api/', generalLimiter);
app.use('/api/queries', leadSubmissionLimiter);

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.status(200).json({ status: 'OK', database: 'CONNECTED' });
  } catch (err: any) {
    res.status(500).json({ status: 'ERROR', database: 'DISCONNECTED', error: err.message });
  }
});

// Route mounts
app.use('/api/auth', authRoutes);
app.use('/api', queryRoutes);

// Error handling middleware
app.use(errorHandler);

// Database Sync and Server Boot
async function bootstrap() {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established successfully.');

    const shouldAlter = process.env.NODE_ENV === 'development';
    await sequelize.sync({ alter: shouldAlter });
    logger.info('Database synchronized successfully.');

    app.listen(PORT, () => {
      logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (error: any) {
    logger.error('Unable to start the server:', { error: error.message, stack: error.stack });
    process.exit(1);
  }
}

bootstrap();
