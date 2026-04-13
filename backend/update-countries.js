const { PrismaClient } = require('@prisma/client');
const https = require('https');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

const countriesData = [
  // 亚洲 - Asia
  { nameCn: '中国', nameEn: 'China', code: 'CN', continentCode: 'AS', capital: '北京', currency: 'CNY', currencyName: '人民币', population: 1412000000, area: 9596961 },
  { nameCn: '日本', nameEn: 'Japan', code: 'JP', continentCode: 'AS', capital: '东京', currency: 'JPY', currencyName: '日元', population: 125800000, area: 377975 },
  { nameCn: '韩国', nameEn: 'South Korea', code: 'KR', continentCode: 'AS', capital: '首尔', currency: 'KRW', currencyName: '韩元', population: 51780000, area: 100210 },
  { nameCn: '泰国', nameEn: 'Thailand', code: 'TH', continentCode: 'AS', capital: '曼谷', currency: 'THB', currencyName: '泰铢', population: 71600030, area: 513120 },
  { nameCn: '新加坡', nameEn: 'Singapore', code: 'SG', continentCode: 'AS', capital: '新加坡', currency: 'SGD', currencyName: '新加坡元', population: 5850342, area: 728 },
  { nameCn: '马来西亚', nameEn: 'Malaysia', code: 'MY', continentCode: 'AS', capital: '吉隆坡', currency: 'MYR', currencyName: '令吉', population: 32730000, area: 330803 },
  { nameCn: '印度尼西亚', nameEn: 'Indonesia', code: 'ID', continentCode: 'AS', capital: '雅加达', currency: 'IDR', currencyName: '印尼盾', population: 273523615, area: 1904569 },
  { nameCn: '越南', nameEn: 'Vietnam', code: 'VN', continentCode: 'AS', capital: '河内', currency: 'VND', currencyName: '越南盾', population: 98168833, area: 331212 },
  { nameCn: '菲律宾', nameEn: 'Philippines', code: 'PH', continentCode: 'AS', capital: '马尼拉', currency: 'PHP', currencyName: '菲律宾比索', population: 109581078, area: 300000 },
  { nameCn: '印度', nameEn: 'India', code: 'IN', continentCode: 'AS', capital: '新德里', currency: 'INR', currencyName: '印度卢比', population: 1380004385, area: 3287263 },
  
  // 欧洲 - Europe
  { nameCn: '英国', nameEn: 'United Kingdom', code: 'GB', continentCode: 'EU', capital: '伦敦', currency: 'GBP', currencyName: '英镑', population: 67886011, area: 242495 },
  { nameCn: '法国', nameEn: 'France', code: 'FR', continentCode: 'EU', capital: '巴黎', currency: 'EUR', currencyName: '欧元', population: 67390000, area: 643801 },
  { nameCn: '德国', nameEn: 'Germany', code: 'DE', continentCode: 'EU', capital: '柏林', currency: 'EUR', currencyName: '欧元', population: 83240525, area: 357114 },
  { nameCn: '意大利', nameEn: 'Italy', code: 'IT', continentCode: 'EU', capital: '罗马', currency: 'EUR', currencyName: '欧元', population: 60461826, area: 301340 },
  { nameCn: '西班牙', nameEn: 'Spain', code: 'ES', continentCode: 'EU', capital: '马德里', currency: 'EUR', currencyName: '欧元', population: 47351567, area: 505990 },
  { nameCn: '荷兰', nameEn: 'Netherlands', code: 'NL', continentCode: 'EU', capital: '阿姆斯特丹', currency: 'EUR', currencyName: '欧元', population: 17134872, area: 41850 },
  { nameCn: '比利时', nameEn: 'Belgium', code: 'BE', continentCode: 'EU', capital: '布鲁塞尔', currency: 'EUR', currencyName: '欧元', population: 11589623, area: 30528 },
  { nameCn: '瑞士', nameEn: 'Switzerland', code: 'CH', continentCode: 'EU', capital: '伯尔尼', currency: 'CHF', currencyName: '瑞士法郎', population: 8654622, area: 41284 },
  { nameCn: '奥地利', nameEn: 'Austria', code: 'AT', continentCode: 'EU', capital: '维也纳', currency: 'EUR', currencyName: '欧元', population: 9006398, area: 83871 },
  { nameCn: '葡萄牙', nameEn: 'Portugal', code: 'PT', continentCode: 'EU', capital: '里斯本', currency: 'EUR', currencyName: '欧元', population: 10196709, area: 92212 },
  
  // 北美洲 - North America
  { nameCn: '美国', nameEn: 'United States', code: 'US', continentCode: 'NA', capital: '华盛顿', currency: 'USD', currencyName: '美元', population: 331002651, area: 9833517 },
  { nameCn: '加拿大', nameEn: 'Canada', code: 'CA', continentCode: 'NA', capital: '渥太华', currency: 'CAD', currencyName: '加元', population: 38005238, area: 9984670 },
  { nameCn: '墨西哥', nameEn: 'Mexico', code: 'MX', continentCode: 'NA', capital: '墨西哥城', currency: 'MXN', currencyName: '墨西哥比索', population: 128932753, area: 1964375 },
  
  // 大洋洲 - Oceania
  { nameCn: '澳大利亚', nameEn: 'Australia', code: 'AU', continentCode: 'OC', capital: '堪培拉', currency: 'AUD', currencyName: '澳元', population: 25499884, area: 7692024 },
  { nameCn: '新西兰', nameEn: 'New Zealand', code: 'NZ', continentCode: 'OC', capital: '惠灵顿', currency: 'NZD', currencyName: '新西兰元', population: 4822233, area: 268838 },
  
  // 南美洲 - South America
  { nameCn: '巴西', nameEn: 'Brazil', code: 'BR', continentCode: 'SA', capital: '巴西利亚', currency: 'BRL', currencyName: '巴西雷亚尔', population: 212559417, area: 8515767 },
  { nameCn: '阿根廷', nameEn: 'Argentina', code: 'AR', continentCode: 'SA', capital: '布宜诺斯艾利斯', currency: 'ARS', currencyName: '阿根廷比索', population: 45195774, area: 2780400 },
  { nameCn: '智利', nameEn: 'Chile', code: 'CL', continentCode: 'SA', capital: '圣地亚哥', currency: 'CLP', currencyName: '智利比索', population: 19116201, area: 756102 },
  
  // 非洲 - Africa
  { nameCn: '南非', nameEn: 'South Africa', code: 'ZA', continentCode: 'AF', capital: '比勒陀利亚', currency: 'ZAR', currencyName: '兰特', population: 59308690, area: 1221037 },
  { nameCn: '埃及', nameEn: 'Egypt', code: 'EG', continentCode: 'AF', capital: '开罗', currency: 'EGP', currencyName: '埃及镑', population: 102334404, area: 1002450 },
];

async function downloadFlag(code) {
  const url = `https://flagcdn.com/w80/${code.toLowerCase()}.png`;
  const filepath = path.join(__dirname, 'uploads', 'flags', `${code.toLowerCase()}.png`);
  
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filepath);
    https.get(url, (response) => {
      if (response.statusCode === 200) {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log(`Downloaded: ${code}`);
          resolve(`/uploads/flags/${code.toLowerCase()}.png`);
        });
      } else {
        console.log(`Failed to download: ${code} - Status: ${response.statusCode}`);
        file.close();
        resolve(null);
      }
    }).on('error', (err) => {
      console.log(`Error downloading: ${code}`, err.message);
      resolve(null);
    });
  });
}

async function main() {
  console.log('Starting country data update...');
  
  // Get continent mapping
  const continents = await prisma.continent.findMany();
  const continentMap = {};
  continents.forEach(c => { continentMap[c.code] = c.id; });
  
  // Update existing countries and add new ones
  for (const c of countriesData) {
    const continentId = continentMap[c.continentCode];
    if (!continentId) {
      console.log(`Continent not found: ${c.continentCode}`);
      continue;
    }
    
    // Download flag
    const flagUrl = await downloadFlag(c.code);
    
    // Check if country exists
    const existing = await prisma.country.findFirst({ where: { code: c.code } });
    
    if (existing) {
      // Update
      await prisma.country.update({
        where: { id: existing.id },
        data: {
          capital: c.capital,
          currency: c.currency,
          currencyName: c.currencyName,
          population: c.population,
          area: c.area,
          flagUrl: flagUrl,
        }
      });
      console.log(`Updated: ${c.nameCn}`);
    } else {
      // Create
      await prisma.country.create({
        data: {
          nameCn: c.nameCn,
          nameEn: c.nameEn,
          code: c.code,
          continentId: continentId,
          capital: c.capital,
          currency: c.currency,
          currencyName: c.currencyName,
          population: c.population,
          area: c.area,
          flagUrl: flagUrl,
        }
      });
      console.log(`Created: ${c.nameCn}`);
    }
  }
  
  console.log('Done!');
}

main()
  .catch((e) => { console.error(e); })
  .finally(() => prisma.$disconnect());
