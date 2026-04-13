const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const continents = [
  { nameCn: '亚洲', nameEn: 'Asia', code: 'AS' },
  { nameCn: '欧洲', nameEn: 'Europe', code: 'EU' },
  { nameCn: '北美洲', nameEn: 'North America', code: 'NA' },
  { nameCn: '南美洲', nameEn: 'South America', code: 'SA' },
  { nameCn: '大洋洲', nameEn: 'Oceania', code: 'OC' },
  { nameCn: '非洲', nameEn: 'Africa', code: 'AF' },
];

const countries = [
  { nameCn: '中国', nameEn: 'China', code: 'CN', continentCode: 'AS' },
  { nameCn: '日本', nameEn: 'Japan', code: 'JP', continentCode: 'AS' },
  { nameCn: '韩国', nameEn: 'South Korea', code: 'KR', continentCode: 'AS' },
  { nameCn: '美国', nameEn: 'United States', code: 'US', continentCode: 'NA' },
  { nameCn: '加拿大', nameEn: 'Canada', code: 'CA', continentCode: 'NA' },
  { nameCn: '英国', nameEn: 'United Kingdom', code: 'GB', continentCode: 'EU' },
  { nameCn: '法国', nameEn: 'France', code: 'FR', continentCode: 'EU' },
  { nameCn: '德国', nameEn: 'Germany', code: 'DE', continentCode: 'EU' },
];

const cities = [
  { nameCn: '北京', nameEn: 'Beijing', countryCode: 'CN' },
  { nameCn: '上海', nameEn: 'Shanghai', countryCode: 'CN' },
  { nameCn: '杭州', nameEn: 'Hangzhou', countryCode: 'CN' },
  { nameCn: '广州', nameEn: 'Guangzhou', countryCode: 'CN' },
  { nameCn: '深圳', nameEn: 'Shenzhen', countryCode: 'CN' },
  { nameCn: '成都', nameEn: 'Chengdu', countryCode: 'CN' },
  { nameCn: '东京', nameEn: 'Tokyo', countryCode: 'JP' },
  { nameCn: '大阪', nameEn: 'Osaka', countryCode: 'JP' },
  { nameCn: '京都', nameEn: 'Kyoto', countryCode: 'JP' },
  { nameCn: '首尔', nameEn: 'Seoul', countryCode: 'KR' },
  { nameCn: '纽约', nameEn: 'New York', countryCode: 'US' },
  { nameCn: '洛杉矶', nameEn: 'Los Angeles', countryCode: 'US' },
  { nameCn: '旧金山', nameEn: 'San Francisco', countryCode: 'US' },
  { nameCn: '芝加哥', nameEn: 'Chicago', countryCode: 'US' },
  { nameCn: '西雅图', nameEn: 'Seattle', countryCode: 'US' },
];

async function main() {
  console.log('Starting seed...');

  // Clear existing data
  await prisma.city.deleteMany();
  await prisma.province.deleteMany();
  await prisma.country.deleteMany();
  await prisma.continent.deleteMany();

  // Create continents
  const continentMap = {};
  for (const c of continents) {
    const created = await prisma.continent.create({ data: c });
    continentMap[c.code] = created.id;
    console.log(`Created continent: ${c.nameCn}`);
  }

  // Create countries
  const countryMap = {};
  for (const c of countries) {
    const created = await prisma.country.create({
      data: {
        nameCn: c.nameCn,
        nameEn: c.nameEn,
        code: c.code,
        continentId: continentMap[c.continentCode],
      }
    });
    countryMap[c.code] = created.id;
    console.log(`Created country: ${c.nameCn}`);
  }

  // Create cities
  for (const city of cities) {
    await prisma.city.create({
      data: {
        nameCn: city.nameCn,
        nameEn: city.nameEn,
        countryId: countryMap[city.countryCode],
        hasMugReleased: true,
      }
    });
    console.log(`Created city: ${city.nameCn}`);
  }

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
