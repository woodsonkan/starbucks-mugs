import { Router } from 'express';
import {
  getSeries, getSeriesById, createSeries, updateSeries, deleteSeries, bulkCreateSeries
} from '../controllers/seriesController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', getSeries);
router.get('/:id', getSeriesById);
router.post('/', authenticate, requireAdmin, createSeries);
router.put('/:id', authenticate, requireAdmin, updateSeries);
router.delete('/:id', authenticate, requireAdmin, deleteSeries);
router.post('/bulk', authenticate, requireAdmin, bulkCreateSeries);

export { router as seriesRouter };
