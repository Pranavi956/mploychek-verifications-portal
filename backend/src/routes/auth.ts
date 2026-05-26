import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { findUserByLogin, toPublicUser } from '../store';
import { signToken, requireAuth, AuthedRequest } from '../middleware/auth';
import { AuthRequestBody } from '../types';

const router = Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { userId, password, role } = req.body as AuthRequestBody;

  if (!userId || !password || !role) {
    return res.status(400).json({ message: 'userId, password and role are required.' });
  }

  const user = findUserByLogin(userId);
  if (!user) return res.status(401).json({ message: 'Invalid credentials.' });

  const passwordMatches = bcrypt.compareSync(password, user.passwordHash);
  if (!passwordMatches) return res.status(401).json({ message: 'Invalid credentials.' });

  if (user.role !== role) {
    return res.status(403).json({
      message: `This account is registered as a ${user.role}. Please select the correct role to log in.`,
    });
  }

  const token = signToken({ sub: user.id, userId: user.userId, role: user.role });
  return res.json({ token, user: toPublicUser(user) });
});

// GET /api/auth/me — returns the currently logged-in user based on token
router.get('/me', requireAuth, (req: AuthedRequest, res) => {
  const user = findUserByLogin(req.user!.userId);
  if (!user) return res.status(404).json({ message: 'User not found.' });
  return res.json(toPublicUser(user));
});

export default router;
