import { Request, Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getChannels = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const channels = await prisma.channel.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
    res.json(channels);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get channels' });
  }
};

export const createChannel = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const channel = await prisma.channel.create({
      data: { userId, ...req.body },
    });
    res.status(201).json(channel);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create channel' });
  }
};

export const updateChannel = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    const channel = await prisma.channel.update({
      where: { id, userId },
      data: req.body,
    });

    res.json(channel);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update channel' });
  }
};

export const deleteChannel = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    await prisma.channel.delete({ where: { id, userId } });
    res.json({ message: 'Channel deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete channel' });
  }
};
