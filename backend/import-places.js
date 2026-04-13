const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient();

function parseDMS(coordStr) {
  if (!coordStr) return null;
  
  // Parse coordinates like "117°19′W 41°51′N"
  const match = coordStr.match(/(\d+)°(\d+)′([WE])\s+(\d+)°(\d+)′([NS])/);
  if (!match) return null;
  
  let [, lngDeg, lngMin, lngDir, latDeg, latMin, latDir] = match;
  
  let longitude = parseInt(lngDeg) + parseInt(lngMin) / 60;
  if (lngDir === 'W') longitude = -longitude;
  
  let latitude = parseInt(latDeg) + parseInt(latMin) / 60;
  if (latDir === 'S') latitude = -latitude;
  
  return { latitude, longitude };
}

async function main() {
  console.log('Reading JSON file...');
  const data = JSON.parse(fs.readFileSync('E:/Downloads/foreign_places_database.json', 'utf8'));
  console.log(`Total records: ${data.length}`);
  
  // Get existing countries
  const existingCountries = await prisma.country.findMany();
  const countryMap = {};
  existingCountries.forEach(c => {
    countryMap[c.nameCn] = c.id;
  });
  
  console.log(`Existing countries: ${existingCountries.length}`);
  console.log('Country map:', Object.keys(countryMap));
  
  // Group data by country
  const byCountry = {};
  for (const item of data) {
    const country = item.countries;
    if (!country) continue;
    
    if (!byCountry[country]) {
      byCountry[country] = [];
    }
    byCountry[country].push(item);
  }
  
  console.log(`Countries in data: ${Object.keys(byCountry).length}`);
  
  let importedCities = 0;
  let skippedNoCoords = 0;
  let skippedNoCountry = 0;
  
  // Import cities for each country
  for (const [countryName, places] of Object.entries(byCountry)) {
    const countryId = countryMap[countryName];
    if (!countryId) {
      console.log(`Country not found: ${countryName}`);
      skippedNoCountry++;
      continue;
    }
    
    for (const place of places) {
      const coords = parseDMS(place.coordStr);
      if (!coords) {
        skippedNoCoords++;
        continue;
      }
      
      // Check if city already exists
      const existing = await prisma.city.findFirst({
        where: {
          countryId: countryId,
          OR: [
            { nameCn: place.chineseName },
            { nameEn: place.foreignName || place.romanAlphabet }
          ]
        }
      });
      
      if (existing) continue;
      
      try {
        await prisma.city.create({
          data: {
            nameCn: place.chineseName,
            nameEn: place.foreignName || place.romanAlphabet || place.chineseName,
            countryId: countryId,
            latitude: coords.latitude,
            longitude: coords.longitude,
            hasMugReleased: false
          }
        });
        importedCities++;
        if (importedCities % 1000 === 0) {
          console.log(`Imported ${importedCities} cities...`);
        }
      } catch (e) {
        // Skip duplicates
      }
    }
  }
  
  console.log('\n=== Summary ===');
  console.log(`Cities imported: ${importedCities}`);
  console.log(`Skipped (no coordinates): ${skippedNoCoords}`);
  console.log(`Skipped (no matching country): ${skippedNoCountry}`);
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
