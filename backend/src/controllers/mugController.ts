import { Request, Response } from 'express';
import prisma from '../config/database';

export const getMugs = async (req: Request, res: Response) => {
  try {
    const { 
      cityId, seriesId, countryId, provinceId, continentId,
      page = 1, limit = 50, search, 
      hasCollection, userId, 
      sortBy = 'createdAt', sortOrder = 'desc'
    } = req.query;
    
    const where: any = {};

    if (seriesId) where.seriesId = seriesId as string;
    
    // 城市筛选 - 构建 city 关系查询
    const cityFilter: any = {};
    if (provinceId) cityFilter.provinceId = provinceId as string;
    if (countryId) cityFilter.countryId = countryId as string;
    if (continentId) cityFilter.country = { continentId: continentId as string };
    if (cityId) cityFilter.id = cityId as string;
    
    if (Object.keys(cityFilter).length > 0) {
      where.city = cityFilter;
    }
    
    // 搜索 - 支持杯子名称和城市名称
    if (search) {
      where.OR = [
        { nameCn: { contains: search as string, mode: 'insensitive' } },
        { nameEn: { contains: search as string, mode: 'insensitive' } },
        { city: { nameCn: { contains: search as string, mode: 'insensitive' } } },
        { city: { nameEn: { contains: search as string, mode: 'insensitive' } } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    
    // 排序
    const orderBy: any = {};
    if (sortBy === 'name') {
      orderBy.nameCn = sortOrder === 'asc' ? 'asc' : 'desc';
    } else if (sortBy === 'price') {
      orderBy.price = sortOrder === 'asc' ? 'asc' : 'desc';
    } else if (sortBy === 'releaseDate') {
      orderBy.releaseDate = sortOrder === 'asc' ? 'asc' : 'desc';
    } else {
      orderBy.createdAt = sortOrder === 'asc' ? 'asc' : 'desc';
    }

    const [mugs, total] = await Promise.all([
      prisma.mug.findMany({
        where,
        include: { 
          city: { include: { country: true, province: true } }, 
          series: true 
        },
        orderBy,
        skip,
        take: Number(limit),
      }),
      prisma.mug.count({ where }),
    ]);

    // 如果需要筛选用户已收藏的杯子
    let mugsWithCollectionStatus = mugs;
    if (hasCollection === 'true' && userId) {
      const userCollections = await prisma.userCollection.findMany({
        where: { userId: userId as string },
        select: { mugId: true },
      });
      const collectedMugIds = new Set(userCollections.map(c => c.mugId));
      mugsWithCollectionStatus = mugs.map(mug => ({
        ...mug,
        isCollected: collectedMugIds.has(mug.id),
      }));
    }

    res.json({
      data: mugsWithCollectionStatus,
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    console.error('Get mugs error:', error);
    res.status(500).json({ error: 'Failed to get mugs' });
  }
};

export const getMugById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const mug = await prisma.mug.findUnique({
      where: { id },
      include: { 
        city: { include: { country: true, province: true } }, 
        series: true 
      },
    });
    if (!mug) return res.status(404).json({ error: 'Mug not found' });
    res.json(mug);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get mug' });
  }
};

export const getMugsByCountry = async (req: Request, res: Response) => {
  try {
    const { countryId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const [mugs, total] = await Promise.all([
      prisma.mug.findMany({
        where: { city: { countryId } },
        include: { city: { include: { country: true, province: true } }, series: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit),
      }),
      prisma.mug.count({ where: { city: { countryId } } }),
    ]);
    
    res.json({
      data: mugs,
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get mugs by country' });
  }
};

export const getMugsByProvince = async (req: Request, res: Response) => {
  try {
    const { provinceId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const [mugs, total] = await Promise.all([
      prisma.mug.findMany({
        where: { city: { provinceId } },
        include: { city: { include: { country: true, province: true } }, series: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit),
      }),
      prisma.mug.count({ where: { city: { provinceId } } }),
    ]);
    
    res.json({
      data: mugs,
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get mugs by province' });
  }
};

export const getMugsBySeries = async (req: Request, res: Response) => {
  try {
    const { seriesId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    
    const skip = (Number(page) - 1) * Number(limit);
    
    const [mugs, total] = await Promise.all([
      prisma.mug.findMany({
        where: { seriesId },
        include: { city: { include: { country: true, province: true } }, series: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit),
      }),
      prisma.mug.count({ where: { seriesId } }),
    ]);
    
    res.json({
      data: mugs,
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get mugs by series' });
  }
};

export const getMugsStats = async (req: Request, res: Response) => {
  try {
    const [seriesStats, countryStats, continentStats, totalMugs] = await Promise.all([
      // 按系列统计
      prisma.series.findMany({
        include: { _count: { select: { mugs: true } } },
      }),
      // 按国家统计
      prisma.country.findMany({
        include: { 
          _count: { select: { cities: { where: { hasMugReleased: true } } } },
          cities: { 
            where: { hasMugReleased: true },
            include: { _count: { select: { mugs: true } } }
          }
        },
      }),
      // 按大洲统计
      prisma.continent.findMany({
        include: { 
          countries: {
            include: {
              _count: { select: { cities: { where: { hasMugReleased: true } } } },
              cities: { 
                where: { hasMugReleased: true },
                include: { _count: { select: { mugs: true } } }
              }
            }
          }
        },
      }),
      // 总杯子数
      prisma.mug.count(),
    ]);

    // 处理系列统计
    const seriesDistribution = seriesStats
      .filter(s => s._count.mugs > 0)
      .map(s => ({
        id: s.id,
        nameCn: s.nameCn,
        nameEn: s.nameEn,
        color: s.color,
        count: s._count.mugs,
      }))
      .sort((a, b) => b.count - a.count);

    // 处理国家统计
    const countryDistribution = countryStats
      .filter(c => c.cities.some(city => city._count.mugs > 0))
      .map(c => ({
        id: c.id,
        nameCn: c.nameCn,
        nameEn: c.nameEn,
        code: c.code,
        cityCount: c.cities.reduce((sum, city) => sum + city._count.mugs, 0),
        mugCount: c.cities.reduce((sum, city) => sum + city._count.mugs, 0),
      }))
      .filter(c => c.mugCount > 0)
      .sort((a, b) => b.mugCount - a.mugCount);

    // 处理大洲统计
    const continentDistribution = continentStats
      .map(cont => ({
        id: cont.id,
        nameCn: cont.nameCn,
        nameEn: cont.nameEn,
        countryCount: cont.countries.filter(c => c.cities.some(city => city._count && city._count.mugs > 0)).length,
        mugCount: cont.countries.reduce((sum, c) => 
          sum + c.cities.reduce((s, city) => s + (city._count?.mugs || 0), 0), 0),
      }))
      .filter(c => c.mugCount > 0)
      .sort((a, b) => b.mugCount - a.mugCount);

    res.json({
      totalMugs,
      seriesDistribution,
      countryDistribution,
      continentDistribution,
    });
  } catch (error) {
    console.error('Get mugs stats error:', error);
    res.status(500).json({ error: 'Failed to get stats' });
  }
};

export const createMug = async (req: Request, res: Response) => {
  try {
    const mug = await prisma.mug.create({ 
      data: req.body,
      include: { city: { include: { country: true } }, series: true },
    });
    
    // 更新城市的hasMugReleased标记
    if (mug.cityId) {
      await prisma.city.update({
        where: { id: mug.cityId },
        data: { hasMugReleased: true },
      });
    }
    
    res.status(201).json(mug);
  } catch (error) {
    console.error('Create mug error:', error);
    res.status(500).json({ error: 'Failed to create mug' });
  }
};

export const updateMug = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const mug = await prisma.mug.update({ 
      where: { id }, 
      data: req.body,
      include: { city: { include: { country: true } }, series: true },
    });
    res.json(mug);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update mug' });
  }
};

export const deleteMug = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // 获取杯子的城市ID，用于后续检查是否需要更新hasMugReleased
    const mug = await prisma.mug.findUnique({ where: { id } });
    if (!mug) return res.status(404).json({ error: 'Mug not found' });
    
    await prisma.mug.delete({ where: { id } });
    
    // 检查该城市是否还有其他杯子
    if (mug.cityId) {
      const remainingMugs = await prisma.mug.count({ where: { cityId: mug.cityId } });
      if (remainingMugs === 0) {
        await prisma.city.update({
          where: { id: mug.cityId },
          data: { hasMugReleased: false },
        });
      }
    }
    
    res.json({ message: 'Mug deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete mug' });
  }
};

export const searchMugs = async (req: Request, res: Response) => {
  try {
    const { q, limit = 20 } = req.query;
    const mugs = await prisma.mug.findMany({
      where: {
        OR: [
          { nameCn: { contains: q as string, mode: 'insensitive' } },
          { nameEn: { contains: q as string, mode: 'insensitive' } },
        ],
      },
      include: { city: { include: { country: true } }, series: true },
      take: Number(limit),
    });
    res.json(mugs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to search mugs' });
  }
};

export const bulkCreateMugs = async (req: Request, res: Response) => {
  try {
    const { mugs } = req.body;
    
    if (!Array.isArray(mugs) || mugs.length === 0) {
      return res.status(400).json({ error: 'No mugs data provided' });
    }
    
    const result = await prisma.mug.createManyAndReturn({
      data: mugs.map(mug => ({
        cityId: mug.cityId,
        seriesId: mug.seriesId,
        nameCn: mug.nameCn || mug.nameEn || 'Unknown',
        nameEn: mug.nameEn || mug.nameCn || 'Unknown',
        sku: mug.sku,
        price: mug.price,
        currency: mug.currency,
        releaseDate: mug.releaseDate ? new Date(mug.releaseDate) : null,
        discontinueDate: mug.discontinueDate ? new Date(mug.discontinueDate) : null,
        imageUrl: mug.imageUrl,
        localImageUrl: mug.localImageUrl,
        sourceUrl: mug.sourceUrl,
        descriptionCn: mug.descriptionCn,
        descriptionEn: mug.descriptionEn,
        isLimited: mug.isLimited || false,
        estimatedValue: mug.estimatedValue,
        rarity: mug.rarity || 'COMMON',
      })),
    });
    
    // 更新已添加杯子的城市的hasMugReleased标记
    const cityIds = [...new Set(mugs.map(m => m.cityId).filter(Boolean))];
    if (cityIds.length > 0) {
      await Promise.all(cityIds.map(cityId => 
        prisma.city.update({
          where: { id: cityId },
          data: { hasMugReleased: true },
        })
      ));
    }
    
    res.status(201).json({ count: result.length, mugs: result });
  } catch (error: any) {
    console.error('Bulk create mugs error:', error);
    res.status(500).json({ error: `Failed to create mugs: ${error.message}` });
  }
};
