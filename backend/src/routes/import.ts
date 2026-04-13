import { Router } from 'express';
import { importMugsFromJson, previewImport, importGeoFromJson } from '../controllers/importController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/mugs', authenticate, requireAdmin, importMugsFromJson);
router.post('/preview', authenticate, requireAdmin, previewImport);
router.post('/geo', authenticate, requireAdmin, importGeoFromJson);

export { router as importRouter };
