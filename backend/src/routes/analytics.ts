import { Router } from 'express';
import { getDashboardStats, getGlobalStats } from '../controllers/analyticsController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/dashboard', authenticate, getDashboardStats);
router.get('/global', getGlobalStats);

export { router as analyticsRouter };
