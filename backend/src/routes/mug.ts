import { Router } from 'express';
import { 
  getMugs, getMugById, getMugsByCountry, getMugsByProvince, 
  getMugsBySeries, getMugsStats, createMug, updateMug, 
  deleteMug, searchMugs, bulkCreateMugs 
} from '../controllers/mugController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// 查询路由 (公开)
router.get('/', getMugs);
router.get('/search', searchMugs);
router.get('/stats', getMugsStats);
router.get('/by-country/:countryId', getMugsByCountry);
router.get('/by-province/:provinceId', getMugsByProvince);
router.get('/by-series/:seriesId', getMugsBySeries);
router.get('/:id', getMugById);

// 管理路由 (需认证+管理员)
router.post('/', authenticate, requireAdmin, createMug);
router.post('/bulk', authenticate, requireAdmin, bulkCreateMugs);
router.put('/:id', authenticate, requireAdmin, updateMug);
router.delete('/:id', authenticate, requireAdmin, deleteMug);

export { router as mugRouter };
