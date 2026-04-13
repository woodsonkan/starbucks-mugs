import { Router } from 'express';
import {
  getContinents, createContinent, updateContinent, deleteContinent,
  getCountries, createCountry, updateCountry, deleteCountry,
  getProvinces, createProvince, updateProvince, deleteProvince,
  getCities, createCity, updateCity, deleteCity, bulkCreateCities
} from '../controllers/geoController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// Continents
router.get('/continents', getContinents);
router.post('/continents', authenticate, createContinent);
router.put('/continents/:id', authenticate, updateContinent);
router.delete('/continents/:id', authenticate, deleteContinent);

// Countries
router.get('/countries', getCountries);
router.post('/countries', authenticate, createCountry);
router.put('/countries/:id', authenticate, updateCountry);
router.delete('/countries/:id', authenticate, deleteCountry);

// Provinces
router.get('/provinces', getProvinces);
router.post('/provinces', authenticate, createProvince);
router.put('/provinces/:id', authenticate, updateProvince);
router.delete('/provinces/:id', authenticate, deleteProvince);

// Cities
router.get('/cities', getCities);
router.post('/cities', authenticate, createCity);
router.put('/cities/:id', authenticate, updateCity);
router.delete('/cities/:id', authenticate, deleteCity);
router.post('/cities/bulk', authenticate, bulkCreateCities);

export { router as geoRouter };
