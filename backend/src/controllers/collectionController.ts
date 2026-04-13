import { Request, Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getMyCollections = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { status, page = 1, limit = 50 } = req.query;
    const where: any = { userId };
    if (status) where.status = status;

    const skip = (Number(page) - 1) * Number(limit);

    const [collections, total] = await Promise.all([
      prisma.userCollection.findMany({
        where,
        include: { mug: { include: { city: { include: { country: true } }, series: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit),
      }),
      prisma.userCollection.count({ where }),
    ]);

    res.json({
      data: collections,
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    console.error('Get collections error:', error);
    res.status(500).json({ error: 'Failed to get collections' });
  }
};

export const addCollection = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { mugId, acquisitionDate, quantity = 1, ...data } = req.body;

    const existing = await prisma.userCollection.findUnique({
      where: { userId_mugId: { userId, mugId } },
    });

    let collection;
    if (existing) {
      // Increment quantity
      collection = await prisma.userCollection.update({
        where: { userId_mugId: { userId, mugId } },
        data: { quantity: existing.quantity + quantity },
        include: { mug: { include: { city: { include: { country: true } }, series: true } } },
      });
    } else {
      // Create new entry
      const collectionData: any = { userId, mugId, quantity, ...data };
      if (acquisitionDate) {
        collectionData.acquisitionDate = new Date(acquisitionDate);
      }
      collection = await prisma.userCollection.create({
        data: collectionData,
        include: { mug: { include: { city: { include: { country: true } }, series: true } } },
      });
    }

    res.status(201).json(collection);
  } catch (error: any) {
    console.error('Add collection error:', error.message || error);
    res.status(500).json({ error: 'Failed to add collection' });
  }
};

export const updateCollection = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    const collection = await prisma.userCollection.update({
      where: { id, userId },
      data: req.body,
      include: { mug: { include: { city: { include: { country: true } }, series: true } } },
    });

    res.json(collection);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update collection' });
  }
};

export const deleteCollection = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    await prisma.userCollection.delete({ where: { id, userId } });
    res.json({ message: 'Collection deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete collection' });
  }
};

export const getCollectionStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    const [total, owned, want, sold, totalValue, totalCost] = await Promise.all([
      prisma.userCollection.count({ where: { userId } }),
      prisma.userCollection.count({ where: { userId, status: 'OWNED' } }),
      prisma.userCollection.count({ where: { userId, status: 'WANT' } }),
      prisma.userCollection.count({ where: { userId, status: 'SOLD' } }),
      prisma.userCollection.aggregate({ where: { userId, status: 'OWNED' }, _sum: { currentValue: true } }),
      prisma.userCollection.aggregate({ where: { userId }, _sum: { purchasePrice: true } }),
    ]);

    res.json({
      total,
      owned,
      want,
      sold,
      totalValue: totalValue._sum.currentValue || 0,
      totalCost: totalCost._sum.purchasePrice || 0,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get stats' });
  }
};
