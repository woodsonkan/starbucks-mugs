import { Router } from 'express';
import { getMyCollections, addCollection, updateCollection, deleteCollection, getCollectionStats } from '../controllers/collectionController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, getMyCollections);
router.get('/stats', authenticate, getCollectionStats);
router.post('/', authenticate, addCollection);
router.put('/:id', authenticate, updateCollection);
router.delete('/:id', authenticate, deleteCollection);

export { router as collectionRouter };
