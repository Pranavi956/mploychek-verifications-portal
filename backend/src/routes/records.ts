import { Router } from 'express';
import { getRecordsForUser } from '../store';
import { requireAuth, AuthedRequest } from '../middleware/auth';

const router = Router();

// GET /api/records — returns the records visible to the logged in user.
// Admin sees everything; General Users see only records assigned to them.
router.get('/', requireAuth, (req: AuthedRequest, res) => {
  const { userId, role } = req.user!;
  return res.json(getRecordsForUser(userId, role));
});

export default router;
