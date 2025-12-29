import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import familyRoutes from './routes/familyRoutes.js';
import memberRoutes from './routes/memberRoutes.js';
import connectionRoutes from './routes/connectionRoutes.js';
import permissionRoutes from './routes/permissionRoutes.js';
import familyCaseRoutes from './routes/familyCaseRoutes.js';
import memberLinkRoutes from './routes/memberLinkRoutes.js';
import adminUnitRoutes from './routes/adminUnitRoutes.js';
import errorMiddleware from './middlewares/errorMiddleware.js';
import config from './config/config.js';
import { httpLogger } from './utils/logger.js';
import swaggerSpec from './docs/swagger.js';
import { sendError } from './utils/response.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: config.corsOrigins.length ? config.corsOrigins : '*',
    credentials: true
  })
);
app.use(express.json());
app.use(httpLogger);

const globalLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMax,
  handler: (req, res) => sendError(res, 429, 'RATE_LIMITED', 'Too many requests')
});

app.use(globalLimiter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/openapi.json', (req, res) => res.json(swaggerSpec));

app.use('/auth', authRoutes);
app.use('/user', userRoutes);
app.use('/family', familyRoutes);
app.use('/member', memberRoutes);
app.use('/family-connection', connectionRoutes);
app.use('/permission', permissionRoutes);
app.use('/family-case', familyCaseRoutes);
app.use('/member-link', memberLinkRoutes);
app.use('/admin-units', adminUnitRoutes);

app.use((req, res) => sendError(res, 404, 'NOT_FOUND', 'Route not found'));

app.use(errorMiddleware);

export default app;
