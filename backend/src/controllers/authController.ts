import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/db';
import { env } from '../config/env';
import { AuthRequest } from '../middleware/authMiddleware';

const generateToken = (id: string, role: string) =>
  jwt.sign({ id, role }, env.JWT_SECRET, { algorithm: 'HS256', expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions);

// Roles a person may request at sign-up. ADMIN can never be self-assigned.
const SELF_SERVICE_ROLES = ['BUYER', 'SELLER', 'MECHANIC', 'VALUER'] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const registerUser = async (req: Request, res: Response) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const phone = req.body.phone ? String(req.body.phone).trim() : undefined;
    const requestedRole = String(req.body.role || 'BUYER').toUpperCase();
    const consent = req.body.consent === true; // explicit, unticked-by-default checkbox on the client

    if (!name || name.length > 120 || !EMAIL_RE.test(email) || email.length > 254) {
      return res.status(400).json({ message: 'Please provide a valid name and email.' });
    }
    if (password.length < 10 || password.length > 128) {
      return res.status(400).json({ message: 'Password must be between 10 and 128 characters.' });
    }
    if (!consent) {
      return res.status(400).json({ message: 'You must accept the Privacy Policy to create an account.' });
    }
    if (!(SELF_SERVICE_ROLES as readonly string[]).includes(requestedRole)) {
      return res.status(400).json({ message: 'Invalid account type.' });
    }

    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) {
      // Generic message to limit account enumeration.
      return res.status(400).json({ message: 'Unable to create account with those details.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: requestedRole as any,
        phone,
        // Buyers are active immediately; sellers, mechanics and valuers wait for admin verification.
        status: requestedRole === 'BUYER' ? 'ACTIVE' : 'PENDING',
        consentAt: new Date(),
        consentVersion: env.PRIVACY_POLICY_VERSION,
      },
    });

    return res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      token: generateToken(user.id, user.role),
    });
  } catch {
    return res.status(500).json({ message: 'Server error during registration' });
  }
};

export const loginUser = async (req: Request, res: Response) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const user = await prisma.user.findUnique({ where: { email } });
    // Always run a hash comparison so response time does not reveal whether the email exists.
    const hash = user?.password || '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinv';
    const ok = await bcrypt.compare(password, hash);

    if (!user || !ok || user.status === 'SUSPENDED') {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    return res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      token: generateToken(user.id, user.role),
    });
  } catch {
    return res.status(500).json({ message: 'Server error during login' });
  }
};

// Lets the Next.js layer verify a bearer token and read the caller's real role.
export const getMe = (req: AuthRequest, res: Response) => res.json(req.user);

// Data subject rights (DPA 2019): access/portability.
export const exportMyData = async (req: AuthRequest, res: Response) => {
  const id = req.user!.id;
  const data = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true, email: true, name: true, phone: true, role: true, status: true, createdAt: true,
      consentAt: true, consentVersion: true,
      orders: true, importRequests: true, towingRequests: true, valuationRequests: { select: { id: true, vehicleReg: true, makeModel: true, year: true, location: true, purpose: true, status: true, createdAt: true } },
      financeApplications: true,
    },
  });
  res.setHeader('Content-Disposition', 'attachment; filename="my-partsoko-data.json"');
  return res.json(data);
};

// Data subject rights (DPA 2019): erasure. Anonymises the account and deletes contact details.
// Records that must be kept for tax/legal reasons (orders, receipts) stay but are detached from identity.
export const deleteMyAccount = async (req: AuthRequest, res: Response) => {
  const id = req.user!.id;
  await prisma.$transaction([
    prisma.financeApplication.deleteMany({ where: { userId: id } }),
    prisma.user.update({
      where: { id },
      data: {
        email: `deleted+${id}@invalid.local`,
        name: 'Deleted user',
        phone: null,
        documents: [],
        password: await bcrypt.hash(require('crypto').randomBytes(32).toString('hex'), 12),
        status: 'SUSPENDED',
      },
    }),
  ]);
  return res.json({ message: 'Your account and personal data have been erased.' });
};
