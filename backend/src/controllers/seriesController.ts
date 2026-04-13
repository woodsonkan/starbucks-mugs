import { Request, Response } from 'express';
import prisma from '../config/database';

export const getSeries = async (req: Request, res: Response) => {
  try {
    const series = await prisma.series.findMany({ orderBy: { sortOrder: 'asc' } });
    res.json(series);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get series' });
  }
};

export const getSeriesById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const series = await prisma.series.findUnique({
      where: { id },
      include: { mugs: { take: 10 } },
    });
    if (!series) return res.status(404).json({ error: 'Series not found' });
    res.json(series);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get series' });
  }
};

export const createSeries = async (req: Request, res: Response) => {
  try {
    const series = await prisma.series.create({ data: req.body });
    res.status(201).json(series);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create series' });
  }
};

export const updateSeries = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const series = await prisma.series.update({
      where: { id },
      data: req.body,
    });
    res.json(series);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update series' });
  }
};

export const deleteSeries = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.series.delete({ where: { id } });
    res.json({ message: 'Series deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete series' });
  }
};

export const bulkCreateSeries = async (req: Request, res: Response) => {
  try {
    const { series: seriesList } = req.body;
    const result = await prisma.series.createMany({ data: seriesList, skipDuplicates: true });
    res.status(201).json({ count: result.count });
  } catch (error) {
    res.status(500).json({ error: 'Failed to bulk create series' });
  }
};
