import { Router } from 'express';
import { createUser, deleteUser, findUserById, getAllUsers, toPublicUser, updateUser } from '../store';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

// All routes below require Admin role
router.use(requireAuth, requireRole('Admin'));

// GET /api/users
router.get('/', (_req, res) => {
  return res.json(getAllUsers().map(toPublicUser));
});

// GET /api/users/:id
router.get('/:id', (req, res) => {
  const u = findUserById(req.params.id);
  if (!u) return res.status(404).json({ message: 'User not found.' });
  return res.json(toPublicUser(u));
});

// POST /api/users
router.post('/', (req, res) => {
  const { userId, password, fullName, email, role, department } = req.body;
  if (!userId || !password || !fullName || !email || !role) {
    return res.status(400).json({ message: 'userId, password, fullName, email and role are required.' });
  }
  try {
    const created = createUser({ userId, password, fullName, email, role, department });
    return res.status(201).json(toPublicUser(created));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Could not create user';
    return res.status(400).json({ message });
  }
});

// PUT /api/users/:id
router.put('/:id', (req, res) => {
  try {
    const updated = updateUser(req.params.id, req.body);
    return res.json(toPublicUser(updated));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Could not update user';
    return res.status(400).json({ message });
  }
});

// DELETE /api/users/:id
router.delete('/:id', (req, res) => {
  try {
    deleteUser(req.params.id);
    return res.status(204).end();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Could not delete user';
    return res.status(400).json({ message });
  }
});

export default router;
