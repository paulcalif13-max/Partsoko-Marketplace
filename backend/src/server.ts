import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';

import authRoutes from './routes/authRoutes';
import productRoutes from './routes/productRoutes';
import orderRoutes from './routes/orderRoutes';
import paymentRoutes from './routes/paymentRoutes';
import bookingRoutes from './routes/bookingRoutes';
import adminRoutes from './routes/adminRoutes';
import bugRoutes from './routes/bugRoutes';
import importRoutes from './routes/importRoutes';
import towingRoutes from './routes/towingRoutes';
import valuationRoutes from './routes/valuationRoutes';
import financeRoutes from './routes/financeRoutes';
import mechanicRoutes from './routes/mechanicRoutes';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // behind Vercel/Render/Nginx so rate limiting sees the real client IP

app.use(helmet());
app.use(cors({ origin: env.ALLOWED_ORIGINS, credentials: false }));
app.use(express.json({ limit: '100kb' }));

// General API throttle, plus a much stricter one for credential endpoints (brute-force protection).
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false }));
app.use('/api/auth/register', rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/bugs', bugRoutes);
app.use('/api/imports', importRoutes);
app.use('/api/towing', towingRoutes);
app.use('/api/valuations', valuationRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/mechanics', mechanicRoutes);

app.listen(env.PORT, () => {
  console.log(`Server is running on port ${env.PORT}`);
});
