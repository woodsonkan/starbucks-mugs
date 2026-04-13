import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

const getLocaleName = (locale: string, cn?: string | null, en?: string | null) => {
  if (locale === 'en') return en || cn || 'Unknown';
  return cn || en || 'Unknown';
};

export const getDashboardStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const locale = req.query.locale as string || 'zh';

    const [totalMugs, totalSeries, ownedCollections, wantLists, soldCount] = await Promise.all([
      prisma.mug.count(),
      prisma.series.count(),
      prisma.userCollection.findMany({
        where: { userId, status: 'OWNED' },
        include: { mug: { include: { series: true, city: { include: { country: true, province: true } } } } },
      }),
      prisma.wantList.findMany({
        where: { userId },
        include: { mug: { include: { series: true, city: { include: { country: true, province: true } } } } },
      }),
      prisma.userCollection.count({ where: { userId, status: 'SOLD' } }),
    ]);

    const ownedCount = ownedCollections.length;
    const wantCount = wantLists.length;

    const ownedPercentage = totalMugs > 0 ? ((ownedCount / totalMugs) * 100).toFixed(2) + '%' : '0%';
    const wantPercentage = totalMugs > 0 ? ((wantCount / totalMugs) * 100).toFixed(2) + '%' : '0%';

    const ownedValueStats = ownedCollections.reduce(
      (acc, c) => ({
        totalCost: acc.totalCost + (c.purchasePrice || 0),
        totalValue: acc.totalValue + (c.currentValue || 0),
      }),
      { totalCost: 0, totalValue: 0 }
    );

    const wantCostStats = wantLists.reduce(
      (acc, w) => ({
        totalCost: acc.totalCost + (w.mug.estimatedValue || 0),
      }),
      { totalCost: 0 }
    );

    const ownedSeriesCount: Record<string, number> = {};
    const ownedSeriesPercentages: Record<string, string> = {};
    ownedCollections.forEach((c) => {
      const seriesName = getLocaleName(locale, c.mug.series?.nameCn, c.mug.series?.nameEn);
      ownedSeriesCount[seriesName] = (ownedSeriesCount[seriesName] || 0) + 1;
    });
    Object.keys(ownedSeriesCount).forEach((name) => {
      ownedSeriesPercentages[name] = totalSeries > 0
        ? ((ownedSeriesCount[name] / totalSeries) * 100).toFixed(2) + '%'
        : '0%';
    });

    const wantSeriesCount: Record<string, number> = {};
    const wantSeriesPercentages: Record<string, string> = {};
    wantLists.forEach((w) => {
      const seriesName = getLocaleName(locale, w.mug.series?.nameCn, w.mug.series?.nameEn);
      wantSeriesCount[seriesName] = (wantSeriesCount[seriesName] || 0) + 1;
    });
    Object.keys(wantSeriesCount).forEach((name) => {
      wantSeriesPercentages[name] = totalSeries > 0
        ? ((wantSeriesCount[name] / totalSeries) * 100).toFixed(2) + '%'
        : '0%';
    });

    const ownedCountryCount: Record<string, number> = {};
    const ownedCityCount: Record<string, number> = {};
    ownedCollections.forEach((c) => {
      const countryName = getLocaleName(locale, c.mug.city?.country?.nameCn, c.mug.city?.country?.nameEn);
      const cityName = getLocaleName(locale, c.mug.city?.nameCn, c.mug.city?.nameEn);
      const provinceName = getLocaleName(locale, c.mug.city?.province?.nameCn, c.mug.city?.province?.nameEn);
      ownedCountryCount[countryName] = (ownedCountryCount[countryName] || 0) + 1;
      ownedCityCount[`${countryName}|${provinceName}|${cityName}`] = (ownedCityCount[`${countryName}|${provinceName}|${cityName}`] || 0) + 1;
    });

    const wantCountryCount: Record<string, number> = {};
    const wantCityCount: Record<string, number> = {};
    wantLists.forEach((w) => {
      const countryName = getLocaleName(locale, w.mug.city?.country?.nameCn, w.mug.city?.country?.nameEn);
      const cityName = getLocaleName(locale, w.mug.city?.nameCn, w.mug.city?.nameEn);
      const provinceName = getLocaleName(locale, w.mug.city?.province?.nameCn, w.mug.city?.province?.nameEn);
      wantCountryCount[countryName] = (wantCountryCount[countryName] || 0) + 1;
      wantCityCount[`${countryName}|${provinceName}|${cityName}`] = (wantCityCount[`${countryName}|${provinceName}|${cityName}`] || 0) + 1;
    });

    const ownedCostBySeries: Record<string, number> = {};
    ownedCollections.forEach((c) => {
      const seriesName = getLocaleName(locale, c.mug.series?.nameCn, c.mug.series?.nameEn);
      ownedCostBySeries[seriesName] = (ownedCostBySeries[seriesName] || 0) + (c.purchasePrice || 0);
    });

    const wantCostBySeries: Record<string, number> = {};
    wantLists.forEach((w) => {
      const seriesName = getLocaleName(locale, w.mug.series?.nameCn, w.mug.series?.nameEn);
      wantCostBySeries[seriesName] = (wantCostBySeries[seriesName] || 0) + (w.mug.estimatedValue || 0);
    });

    const [buyStats, sellStats] = await Promise.all([
      prisma.transaction.aggregate({
        where: { userId, type: 'BUY' },
        _sum: { amount: true, fees: true },
        _count: true,
      }),
      prisma.transaction.aggregate({
        where: { userId, type: 'SELL' },
        _sum: { amount: true, profit: true },
        _count: true,
      }),
    ]);

    res.json({
      overview: {
        totalMugs,
        totalSeries,
        ownedCount,
        ownedPercentage,
        wantCount,
        wantPercentage,
        soldCount,
      },
      series: {
        ownedDistribution: ownedSeriesCount,
        ownedPercentages: ownedSeriesPercentages,
        wantDistribution: wantSeriesCount,
        wantPercentages: wantSeriesPercentages,
      },
      ownedGeo: {
        countries: ownedCountryCount,
        cities: ownedCityCount,
      },
      wantGeo: {
        countries: wantCountryCount,
        cities: wantCityCount,
      },
      costAnalysis: {
        owned: {
          totalCost: ownedValueStats.totalCost,
          avgCost: ownedCount > 0 ? ownedValueStats.totalCost / ownedCount : 0,
          bySeries: ownedCostBySeries,
        },
        want: {
          totalCost: wantCostStats.totalCost,
          avgCost: wantCount > 0 ? wantCostStats.totalCost / wantCount : 0,
          bySeries: wantCostBySeries,
        },
      },
      transactions: {
        purchases: buyStats._count,
        sales: sellStats._count,
        spent: (buyStats._sum.amount || 0) + (buyStats._sum.fees || 0),
        earned: sellStats._sum.amount || 0,
        profit: sellStats._sum.profit || 0,
      },
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to get dashboard stats' });
  }
};

export const getGlobalStats = async (req: AuthRequest, res: Response) => {
  try {
    const [totalMugs, totalCities, totalSeries, totalUsers] = await Promise.all([
      prisma.mug.count(),
      prisma.city.count({ where: { hasMugReleased: true } }),
      prisma.series.count(),
      prisma.user.count(),
    ]);

    res.json({
      totalMugs,
      totalCities,
      totalSeries,
      totalUsers,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get global stats' });
  }
};
