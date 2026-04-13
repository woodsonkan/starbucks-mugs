import { Router } from 'express';
import { register, login, getProfile, getAllUsers, updateUserRole, promoteToAdmin, changePassword } from '../controllers/authController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', authenticate, getProfile);
router.post('/promote', authenticate, promoteToAdmin);
router.get('/users', authenticate, requireAdmin, getAllUsers);
router.put('/users/:userId/role', authenticate, requireAdmin, updateUserRole);
router.put('/password', authenticate, changePassword);

export { router as authRouter };
