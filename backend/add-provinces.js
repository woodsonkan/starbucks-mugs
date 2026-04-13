const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const provinces = [
  // 中国省份
  { nameCn: '北京市', nameEn: 'Beijing', countryCode: 'CN' },
  { nameCn: '上海市', nameEn: 'Shanghai', countryCode: 'CN' },
  { nameCn: '浙江省', nameEn: 'Zhejiang', countryCode: 'CN' },
  { nameCn: '广东省', nameEn: 'Guangdong', countryCode: 'CN' },
  { nameCn: '四川省', nameEn: 'Sichuan', countryCode: 'CN' },
  // 日本都道府県
  { nameCn: '东京都', nameEn: 'Tokyo', countryCode: 'JP' },
  { nameCn: '大阪府', nameEn: 'Osaka', countryCode: 'JP' },
  { nameCn: '京都府', nameEn: 'Kyoto', countryCode: 'JP' },
  // 韩国 provinces
  { nameCn: '首尔特别市', nameEn: 'Seoul', countryCode: 'KR' },
  // 美国 states
  { nameCn: '纽约州', nameEn: 'New York', countryCode: 'US' },
  { nameCn: '加利福尼亚州', nameEn: 'California', countryCode: 'US' },
  { nameCn: '伊利诺伊州', nameEn: 'Illinois', countryCode: 'US' },
  { nameCn: '华盛顿州', nameEn: 'Washington', countryCode: 'US' },
  // 加拿大 provinces
  { nameCn: '安大略省', nameEn: 'Ontario', countryCode: 'CA' },
  { nameCn: '不列颠哥伦比亚省', nameEn: 'British Columbia', countryCode: 'CA' },
  // 英国
  { nameCn: '英格兰', nameEn: 'England', countryCode: 'GB' },
  { nameCn: '苏格兰', nameEn: 'Scotland', countryCode: 'GB' },
  // 法国
  { nameCn: '法兰西岛', nameEn: 'Ile-de-France', countryCode: 'FR' },
  { nameCn: '普罗旺斯-阿尔卑斯-蓝色海岸', nameEn: 'Provence-Alpes-Cote d Azur', countryCode: 'FR' },
  // 德国
  { nameCn: '巴伐利亚州', nameEn: 'Bavaria', countryCode: 'DE' },
  { nameCn: '柏林州', nameEn: 'Berlin', countryCode: 'DE' },
];

async function main() {
  console.log('Adding provinces...');

  // Get country map
  const countries = await prisma.country.findMany();
  const countryMap = {};
  countries.forEach(c => { countryMap[c.code] = c.id; });

  // Create provinces
  for (const p of provinces) {
    const created = await prisma.province.create({
      data: {
        nameCn: p.nameCn,
        nameEn: p.nameEn,
        countryId: countryMap[p.countryCode],
      }
    });
    console.log(`Created province: ${p.nameCn}`);
  }

  // Add some cities to provinces
  const provincesData = await prisma.province.findMany();
  
  const provinceCityMap = {
    '北京市': ['北京'],
    '上海市': ['上海'],
    '浙江省': ['杭州', '宁波', '温州'],
    '广东省': ['广州', '深圳', '珠海'],
    '四川省': ['成都', '重庆', '绵阳'],
    '东京都': ['东京', '新宿', '涩谷'],
    '大阪府': ['大阪', '难波', '梅田'],
    '京都府': ['京都', '岚山'],
    '首尔特别市': ['首尔', '江南', '弘大'],
    '纽约州': ['纽约', '水牛城'],
    '加利福尼亚州': ['洛杉矶', '旧金山', '圣地亚哥'],
    '伊利诺伊州': ['芝加哥'],
    '华盛顿州': ['西雅图', '塔科马'],
    '安大略省': ['多伦多', '渥太华'],
    '不列颠哥伦比亚省': ['温哥华', '维多利亚'],
    '英格兰': ['伦敦', '曼彻斯特', '伯明翰'],
    '苏格兰': ['爱丁堡', '格拉斯哥'],
    '法兰西岛': ['巴黎'],
    '普罗旺斯-阿尔卑斯-蓝色海岸': ['马赛', '尼斯'],
    '巴伐利亚州': ['慕尼黑', '纽伦堡'],
    '柏林州': ['柏林'],
  };

  for (const province of provincesData) {
    const cities = provinceCityMap[province.nameCn];
    if (cities) {
      for (const cityName of cities) {
        // Check if city already exists
        const existing = await prisma.city.findFirst({
          where: { provinceId: province.id }
        });
        if (!existing) {
          await prisma.city.create({
            data: {
              nameCn: cityName,
              nameEn: cityName,
              countryId: province.countryId,
              provinceId: province.id,
              hasMugReleased: true,
            }
          });
          console.log(`Created city: ${cityName} in ${province.nameCn}`);
        }
      }
    }
  }

  console.log('Provinces added!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
