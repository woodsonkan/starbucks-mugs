import { Router } from 'express';
import { getChannels, createChannel, updateChannel, deleteChannel } from '../controllers/channelController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, getChannels);
router.post('/', authenticate, createChannel);
router.put('/:id', authenticate, updateChannel);
router.delete('/:id', authenticate, deleteChannel);

export { router as channelRouter };
