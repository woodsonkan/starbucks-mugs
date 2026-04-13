import { Router } from 'express';
import { getTransactions, addTransaction, updateTransaction, deleteTransaction, getTransactionStats } from '../controllers/transactionController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, getTransactions);
router.get('/stats', authenticate, getTransactionStats);
router.post('/', authenticate, addTransaction);
router.put('/:id', authenticate, updateTransaction);
router.delete('/:id', authenticate, deleteTransaction);

export { router as transactionRouter };
