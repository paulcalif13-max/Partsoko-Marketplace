import dotenv from 'dotenv';
dotenv.config();

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 32 || jwtSecret.includes('super_secret') || jwtSecret === 'fallback_secret') {
  // Fail closed: never run with a guessable signing key.
  throw new Error('JWT_SECRET must be set to a random string of at least 32 characters (e.g. `openssl rand -hex 48`).');
}

export const env = {
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
  PORT: Number(process.env.PORT) || 5000,
  // Comma-separated list, e.g. "https://partsoko.co.ke,https://www.partsoko.co.ke"
  ALLOWED_ORIGINS: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(',').map(s => s.trim()),
  PRIVACY_POLICY_VERSION: process.env.PRIVACY_POLICY_VERSION || '2026-12',
};
