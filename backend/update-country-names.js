const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Country name mapping - 中文 -> 英文
const countryNameMap = {
  '阿富汗': 'Afghanistan',
  '阿根廷': 'Argentina',
  '安哥拉': 'Angola',
  '澳大利亚': 'Australia',
  '巴西': 'Brazil',
  '贝宁': 'Benin',
  '比利时': 'Belgium',
  '玻利维亚': 'Bolivia',
  '法国': 'France',
  '菲律宾': 'Philippines',
  '哥伦比亚': 'Colombia',
  '圭亚那': 'Guyana',
  '加勒比海': 'Caribbean',
  '加拿大': 'Canada',
  '肯尼亚': 'Kenya',
  '卢森堡': 'Luxembourg',
  '马达加斯加': 'Madagascar',
  '马来西亚': 'Malaysia',
  '美国': 'United States',
  '墨西哥': 'Mexico',
  '尼日利亚': 'Nigeria',
  '圣文森特和格林纳丁斯（法）': 'Saint Vincent and the Grenadines',
  '泰国': 'Thailand',
  '土耳其': 'Turkey',
  '委内瑞拉': 'Venezuela',
  '西非': 'West Africa',
  '新西兰': 'New Zealand',
  '意大利': 'Italy',
  '印度尼西亚': 'Indonesia',
  '英国': 'United Kingdom',
  '赞比亚': 'Zambia',
  '智利': 'Chile',
};

async function main() {
  console.log('Updating country English names...');
  
  for (const [cn, en] of Object.entries(countryNameMap)) {
    try {
      const result = await prisma.country.updateMany({
        where: { nameCn: cn },
        data: { nameEn: en }
      });
      if (result.count > 0) {
        console.log(`Updated: ${cn} -> ${en}`);
      }
    } catch (error) {
      console.error(`Error updating ${cn}:`, error.message);
    }
  }
  
  console.log('\nDone!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
