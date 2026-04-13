import { Request, Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getTransactions = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { type, page = 1, limit = 50 } = req.query;
    const where: any = { userId };
    if (type) where.type = type;

    const skip = (Number(page) - 1) * Number(limit);

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          mug: { include: { city: { include: { country: true } }, series: true } },
          channel: true,
        },
        orderBy: { date: 'desc' },
        skip,
        take: Number(limit),
      }),
      prisma.transaction.count({ where }),
    ]);

    res.json({
      data: transactions,
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get transactions' });
  }
};

export const addTransaction = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { type, amount, fees = 0 } = req.body;

    // Calculate profit for sell transactions
    let profit = null;
    if (type === 'SELL') {
      profit = amount - fees;
    }

    const transaction = await prisma.transaction.create({
      data: { userId, profit, ...req.body },
      include: {
        mug: { include: { city: { include: { country: true } }, series: true } },
        channel: true,
      },
    });

    // If selling, update collection status
    if (type === 'SELL') {
      const { mugId } = req.body;
      await prisma.userCollection.updateMany({
        where: { userId, mugId, status: 'OWNED' },
        data: { status: 'SOLD', updatedAt: new Date() },
      });
    }

    res.status(201).json(transaction);
  } catch (error) {
    console.error('Add transaction error:', error);
    res.status(500).json({ error: 'Failed to add transaction' });
  }
};

export const updateTransaction = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    const transaction = await prisma.transaction.update({
      where: { id, userId },
      data: req.body,
      include: { mug: true, channel: true },
    });

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update transaction' });
  }
};

export const deleteTransaction = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    await prisma.transaction.delete({ where: { id, userId } });
    res.json({ message: 'Transaction deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
};

export const getTransactionStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    const [buyStats, sellStats] = await Promise.all([
      prisma.transaction.aggregate({
        where: { userId, type: 'BUY' },
        _sum: { amount: true, fees: true },
        _count: true,
      }),
      prisma.transaction.aggregate({
        where: { userId, type: 'SELL' },
        _sum: { amount: true, fees: true, profit: true },
        _count: true,
      }),
    ]);

    const totalSpent = (buyStats._sum.amount || 0) + (buyStats._sum.fees || 0);
    const totalEarned = (sellStats._sum.amount || 0) - (sellStats._sum.fees || 0);
    const profit = (sellStats._sum.profit || 0) - (buyStats._sum.fees || 0);

    res.json({
      totalPurchases: buyStats._count,
      totalSales: sellStats._count,
      totalSpent,
      totalEarned,
      profit,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get transaction stats' });
  }
};
