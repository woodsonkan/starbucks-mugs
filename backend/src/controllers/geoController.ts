import { Request, Response } from 'express';
import prisma from '../config/database';

// Continents
export const getContinents = async (req: Request, res: Response) => {
  try {
    const continents = await prisma.continent.findMany({ orderBy: { nameEn: 'asc' } });
    res.json(continents);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get continents' });
  }
};

export const createContinent = async (req: Request, res: Response) => {
  try {
    console.log('CREATE CONTINENT - Starting');
    const continent = await prisma.continent.create({ data: req.body });
    console.log('CREATE CONTINENT - Success:', continent.id);
    res.status(201).json(continent);
  } catch (error: any) {
    console.error('CREATE CONTINENT - Error:', error);
    res.status(500).json({ 
      error: 'Failed to create continent', 
      details: error.message,
      code: error.code,
      meta: error.meta
    });
  }
};

export const updateContinent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    console.log('=== UPDATE CONTINENT ===');
    console.log('ID:', id);
    console.log('Body:', req.body);
    console.log('User role:', (req as any).userRole);
    console.log('Authorization header:', req.header('Authorization')?.substring(0, 20) + '...');
    const continent = await prisma.continent.update({
      where: { id },
      data: req.body,
    });
    res.json(continent);
  } catch (error: any) {
    console.error('=== UPDATE CONTINENT ERROR ===');
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Error meta:', error.meta);
    res.status(500).json({ error: 'Failed to update continent: ' + error.message });
  }
};

export const deleteContinent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.continent.delete({ where: { id } });
    res.json({ message: 'Continent deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete continent' });
  }
};

// Countries
export const getCountries = async (req: Request, res: Response) => {
  try {
    const { continentId } = req.query;
    const where = continentId ? { continentId: continentId as string } : {};
    const countries = await prisma.country.findMany({
      where,
      include: { continent: true },
      orderBy: [{ sortOrder: 'asc' }, { nameEn: 'asc' }],
    });
    res.json(countries);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get countries' });
  }
};

export const createCountry = async (req: Request, res: Response) => {
  try {
    console.log('Creating country with data:', req.body);
    const country = await prisma.country.create({ data: req.body });
    res.status(201).json(country);
  } catch (error) {
    console.error('Create country error:', error);
    res.status(500).json({ error: 'Failed to create country' });
  }
};

export const updateCountry = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const country = await prisma.country.update({
      where: { id },
      data: req.body,
    });
    res.json(country);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update country' });
  }
};

export const deleteCountry = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.country.delete({ where: { id } });
    res.json({ message: 'Country deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete country' });
  }
};

// Provinces
export const getProvinces = async (req: Request, res: Response) => {
  try {
    const { countryId } = req.query;
    const where = countryId ? { countryId: countryId as string } : {};
    const provinces = await prisma.province.findMany({
      where,
      include: { country: true },
      orderBy: { nameEn: 'asc' },
    });
    res.json(provinces);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get provinces' });
  }
};

export const createProvince = async (req: Request, res: Response) => {
  try {
    const province = await prisma.province.create({ data: req.body });
    res.status(201).json(province);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create province' });
  }
};

export const updateProvince = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const province = await prisma.province.update({
      where: { id },
      data: req.body,
    });
    res.json(province);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update province' });
  }
};

export const deleteProvince = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.province.delete({ where: { id } });
    res.json({ message: 'Province deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete province' });
  }
};

// Cities
export const getCities = async (req: Request, res: Response) => {
  try {
    const { countryId, provinceId, hasMugReleased } = req.query;
    const where: any = {};
    if (countryId) where.countryId = countryId as string;
    if (provinceId) where.provinceId = provinceId as string;
    if (hasMugReleased !== undefined) where.hasMugReleased = hasMugReleased === 'true';

    const cities = await prisma.city.findMany({
      where,
      include: { country: true, province: true },
      orderBy: [{ sortOrder: 'asc' }, { nameEn: 'asc' }],
    });
    res.json(cities);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get cities' });
  }
};

export const createCity = async (req: Request, res: Response) => {
  try {
    const city = await prisma.city.create({ data: req.body });
    res.status(201).json(city);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create city' });
  }
};

export const updateCity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const city = await prisma.city.update({
      where: { id },
      data: req.body,
    });
    res.json(city);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update city' });
  }
};

export const deleteCity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.city.delete({ where: { id } });
    res.json({ message: 'City deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete city' });
  }
};

// Bulk create cities
export const bulkCreateCities = async (req: Request, res: Response) => {
  try {
    const { cities } = req.body;
    const result = await prisma.city.createMany({ data: cities, skipDuplicates: true });
    res.status(201).json({ count: result.count });
  } catch (error) {
    res.status(500).json({ error: 'Failed to bulk create cities' });
  }
};
