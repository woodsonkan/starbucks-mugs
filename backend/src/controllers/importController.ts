import { Request, Response } from 'express';
import prisma from '../config/database';

export const importMugsFromJson = async (req: Request, res: Response) => {
  try {
    const { mugs, mode = 'upsert' } = req.body;

    if (!Array.isArray(mugs) || mugs.length === 0) {
      return res.status(400).json({ error: 'No mugs data provided' });
    }

    let successCount = 0;
    let errorCount = 0;
    const errors: string[] = [];

    // Track countries and cities to import
    const countryMap = new Map();
    const cityMap = new Map();

    // First pass: collect all unique countries and cities
    for (const mug of mugs) {
      const countryName = mug.country || '';
      const cityName = mug.city || '';
      
      if (countryName && !countryMap.has(countryName.toLowerCase())) {
        countryMap.set(countryName.toLowerCase(), {
          nameCn: countryName,
          nameEn: countryName,
          code: countryName.substring(0, 2).toUpperCase()
        });
      }
      
      if (cityName && countryName) {
        const key = `${countryName.toLowerCase()}:${cityName.toLowerCase()}`;
        if (!cityMap.has(key)) {
          cityMap.set(key, {
            nameCn: cityName,
            nameEn: cityName,
            countryName: countryName
          });
        }
      }
    }

    // Create countries first
    const createdCountries = new Map();
    for (const [key, country] of countryMap) {
      try {
        const existing = await prisma.country.findFirst({
          where: { OR: [{ nameCn: country.nameCn }, { nameEn: { equals: country.nameEn, mode: 'insensitive' } }] }
        });
        
        if (existing) {
          createdCountries.set(key, existing);
        } else {
          const created = await prisma.country.create({ data: country });
          createdCountries.set(key, created);
        }
      } catch (e) {
        console.error('Error creating country:', e);
      }
    }

    // Create cities
    const createdCities = new Map();
    for (const [key, city] of cityMap) {
      try {
        const country = createdCountries.get(city.countryName.toLowerCase());
        if (!country) continue;

        const existing = await prisma.city.findFirst({
          where: { 
            countryId: country.id,
            OR: [{ nameCn: city.nameCn }, { nameEn: { equals: city.nameEn, mode: 'insensitive' } }]
          }
        });

        if (existing) {
          createdCities.set(key, existing);
        } else {
          const created = await prisma.city.create({
            data: {
              nameCn: city.nameCn,
              nameEn: city.nameEn,
              countryId: country.id,
              hasMugReleased: true
            }
          });
          createdCities.set(key, created);
        }
      } catch (e) {
        console.error('Error creating city:', e);
      }
    }

    // Get or create default series
    let defaultSeries = await prisma.series.findFirst({ where: { code: 'UNKNOWN' } });
    if (!defaultSeries) {
      defaultSeries = await prisma.series.create({
        data: { nameCn: '未知系列', nameEn: 'Unknown', code: 'UNKNOWN' },
      });
    }

    // Get or create default city
    let defaultCity = await prisma.city.findFirst({ where: { nameEn: 'Unknown' } });
    if (!defaultCity) {
      let defaultCountry = await prisma.country.findFirst({ where: { code: 'XX' } });
      if (!defaultCountry) {
        defaultCountry = await prisma.country.create({
          data: { nameCn: '未知', nameEn: 'Unknown', code: 'XX' },
        });
      }
      defaultCity = await prisma.city.create({
        data: { nameCn: '未知', nameEn: 'Unknown', countryId: defaultCountry.id, hasMugReleased: true },
      });
    }

    // Second pass: create mugs
    for (const mug of mugs) {
      try {
        const countryName = mug.country || '';
        const cityName = mug.city || '';
        
        let cityId = defaultCity.id;
        if (cityName && countryName) {
          const cityKey = `${countryName.toLowerCase()}:${cityName.toLowerCase()}`;
          const city = createdCities.get(cityKey);
          if (city) cityId = city.id;
        }

        // Find or create series
        let series = defaultSeries;
        const editionName = mug.edition || mug.series || '';
        if (editionName) {
          // Try to match series
          let seriesName = editionName;
          if (editionName.toLowerCase().includes('discovery')) seriesName = 'Discovery';
          else if (editionName.toLowerCase().includes('been there')) seriesName = 'Been There';
          else if (editionName.toLowerCase().includes('you are here') || editionName.toLowerCase().includes('yah')) seriesName = 'You Are Here';
          else if (editionName.toLowerCase().includes('icon')) seriesName = 'Icon';
          else if (editionName.toLowerCase().includes('relief')) seriesName = 'Relief';
          
          const existingSeries = await prisma.series.findFirst({
            where: { OR: [{ nameEn: { contains: seriesName, mode: 'insensitive' } }, { nameCn: { contains: seriesName } }] }
          });
          if (existingSeries) series = existingSeries;
        }

        const mugData = {
          nameCn: mug.name || 'Unknown',
          nameEn: mug.name || 'Unknown',
          cityId: cityId,
          seriesId: series.id,
          imageUrl: mug.image_url || mug.imageUrl || null,
          descriptionCn: mug.description || null,
          descriptionEn: mug.description || null,
          isLimited: (mug.is_limited || mug.isLimited || false),
          estimatedValue: mug.estimated_value || mug.estimatedValue || null,
          rarity: (mug.rarity || 'COMMON').toUpperCase(),
        };

        // Check if mug exists
        const existingMug = await prisma.mug.findFirst({
          where: { nameCn: mugData.nameCn, cityId: cityId }
        });

        if (existingMug && mode === 'upsert') {
          await prisma.mug.update({ where: { id: existingMug.id }, data: mugData });
        } else if (!existingMug) {
          await prisma.mug.create({ data: mugData });
        }

        successCount++;
      } catch (err: any) {
        errorCount++;
        errors.push(`${mug.name || 'Unknown'}: ${err.message}`);
      }
    }

    res.json({
      success: successCount,
      failed: errorCount,
      geoImported: { countries: createdCountries.size, cities: createdCities.size },
      errors: errors.slice(0, 10),
    });
  } catch (error: any) {
    console.error('Import mugs error:', error);
    res.status(500).json({ error: `Import failed: ${error.message}` });
  }
};

export const previewImport = async (req: Request, res: Response) => {
  try {
    const { mugs, limit = 10 } = req.body;

    if (!Array.isArray(mugs)) {
      return res.status(400).json({ error: 'Invalid data format' });
    }

    res.json({
      total: mugs.length,
      preview: mugs.slice(0, limit),
    });
  } catch (error) {
    res.status(500).json({ error: 'Preview failed' });
  }
};

export const importGeoFromJson = async (req: Request, res: Response) => {
  try {
    const { countries, cities } = req.body;

    let successCount = 0;

    // Import countries
    if (Array.isArray(countries)) {
      for (const c of countries) {
        try {
          const code = c.code || (c.nameEn ? c.nameEn.substring(0, 2).toUpperCase() : null);
          if (!code) {
            console.warn('Skipping country due to missing code:', c);
            continue;
          }
          await prisma.country.upsert({
            where: { id: c.id || code },
            update: { nameCn: c.nameCn || c.nameEn, nameEn: c.nameEn || c.nameCn, code },
            create: { nameCn: c.nameCn || c.nameEn, nameEn: c.nameEn || c.nameCn, code },
          });
          successCount++;
        } catch (err) {
          console.error('Error importing country:', err);
        }
      }
    }

    // Import cities
    if (Array.isArray(cities)) {
      for (const city of cities) {
        try {
          // Find country by different possible field names
          const countryName = city.country || city.countryName || city.country_cn || city.country_en;
          if (!countryName) {
            console.warn('Skipping city due to missing country:', city);
            continue;
          }
          
          let country = await prisma.country.findFirst({
            where: { 
              OR: [{ nameCn: countryName }, { nameEn: { contains: countryName, mode: 'insensitive' } }] 
            },
          });

          if (!country) {
            country = await prisma.country.create({
              data: { 
                nameCn: countryName, 
                nameEn: countryName, 
                code: countryName.substring(0, 2).toUpperCase() 
              },
            });
          }

          if (country) {
            const cityNameCn = city.nameCn || city.name_cn || city.name;
            const cityNameEn = city.nameEn || city.name_en || city.name;
            const cityCode = city.code || city.id || undefined;
            
            if (cityCode) {
              await prisma.city.upsert({
                where: { id: cityCode },
                update: { 
                  nameCn: cityNameCn, 
                  nameEn: cityNameEn, 
                  latitude: city.latitude || city.lat,
                  longitude: city.longitude || city.lng,
                  hasMugReleased: city.hasMugReleased ?? true,
                },
                create: { 
                  nameCn: cityNameCn, 
                  nameEn: cityNameEn, 
                  countryId: country.id,
                  latitude: city.latitude || city.lat,
                  longitude: city.longitude || city.lng,
                  hasMugReleased: city.hasMugReleased ?? true,
                },
              });
              successCount++;
            } else {
              // Try to find existing city by name
              const existingCity = await prisma.city.findFirst({
                where: {
                  countryId: country.id,
                  OR: [
                    { nameCn: cityNameCn },
                    { nameEn: { equals: cityNameEn, mode: 'insensitive' } }
                  ]
                }
              });
              
              if (existingCity) {
                await prisma.city.update({
                  where: { id: existingCity.id },
                  data: { 
                    nameCn: cityNameCn, 
                    nameEn: cityNameEn, 
                    latitude: city.latitude || city.lat,
                    longitude: city.longitude || city.lng,
                    hasMugReleased: city.hasMugReleased ?? true,
                  },
                });
              } else {
                await prisma.city.create({
                  data: { 
                    nameCn: cityNameCn, 
                    nameEn: cityNameEn, 
                    countryId: country.id,
                    latitude: city.latitude || city.lat,
                    longitude: city.longitude || city.lng,
                    hasMugReleased: city.hasMugReleased ?? true,
                  },
                });
              }
              successCount++;
            }
          }
        } catch (err) {
          console.error('Error importing city:', err);
        }
      }
    }

    res.json({ success: successCount });
  } catch (error) {
    console.error('Geo import error:', error);
    res.status(500).json({ error: 'Import failed' });
  }
};
