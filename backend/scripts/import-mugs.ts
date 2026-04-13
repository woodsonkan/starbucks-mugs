import { PrismaClient } from '@prisma/client';
import { readFileSync, readdirSync, existsSync } from 'fs';
import { join, basename } from 'path';

const prisma = new PrismaClient();

// 配置
const JSON_FILE = 'E:/Downloads/starbucks_mugs_database.json';
const IMAGE_DIR = 'E:/Downloads/starbucks_mugs_images';
const BATCH_SIZE = 500;

// Series 中文命名规则
const SERIES_RULES: Record<string, { nameCn: string; color: string; code: string }> = {
  'limited edition': { nameCn: '限量版', color: '#E53935', code: 'LIMITED' },
  'holiday mugs': { nameCn: '节日版', color: '#2E7D32', code: 'HOLIDAY' },
  'christmas mugs': { nameCn: '圣诞版', color: '#C62828', code: 'CHRISTMAS' },
  'non-city tumbler': { nameCn: '非城市随行杯', color: '#795548', code: 'NONCITY_TUMBLER' },
  'city tumbler': { nameCn: '城市随行杯', color: '#1565C0', code: 'CITY_TUMBLER' },
  'other...': { nameCn: '其他', color: '#757575', code: 'OTHER' },
  'been there': { nameCn: '到此一游系列', color: '#1976D2', code: 'BEENTHERE' },
  'icon edition': { nameCn: '图标版', color: '#212121', code: 'ICON' },
  'you are here': { nameCn: '你好这里系列', color: '#FBC02D', code: 'YAH' },
  'yah': { nameCn: '你好这里系列', color: '#FBC02D', code: 'YAH' },
  'mini': { nameCn: '迷你版', color: '#9E9E9E', code: 'MINI' },
  'anniversary': { nameCn: '周年纪念版', color: '#FFD700', code: 'ANNIVERSARY' },
  'artsy': { nameCn: '艺术设计版', color: '#7B1FA2', code: 'ARTSY' },
  'relief': { nameCn: '浮雕系列', color: '#FF8F00', code: 'RELIEF' },
  'barista': { nameCn: '咖啡师系列', color: '#5D4037', code: 'BARISTA' },
  'discovery': { nameCn: '发现系列', color: '#0288D1', code: 'DISCOVERY' },
  'architecture': { nameCn: '建筑系列', color: '#607D8B', code: 'ARCHITECTURE' },
  'skyline': { nameCn: '天际线系列', color: '#455A64', code: 'SKYLINE' },
  'tumbler': { nameCn: '随行杯', color: '#795548', code: 'TUMBLER' },
  'ornament': { nameCn: '装饰品', color: '#FFB300', code: 'ORNAMENT' },
  'coffee origin': { nameCn: '咖啡产地系列', color: '#4E342E', code: 'COFFEE_ORIGIN' },
  'coffee blend': { nameCn: '咖啡拼配系列', color: '#3E2723', code: 'COFFEE_BLEND' },
  'japan': { nameCn: '日本系列', color: '#D32F2F', code: 'JAPAN' },
  'scenic': { nameCn: '风景系列', color: '#388E3C', code: 'SCENIC' },
  'parks': { nameCn: '公园系列', color: '#689F38', code: 'PARKS' },
  'city mug': { nameCn: '城市马克杯', color: '#1565C0', code: 'CITY_MUG' },
  'collector': { nameCn: '收藏家系列', color: '#F57F17', code: 'COLLECTOR' },
  'indonesia': { nameCn: '印度尼西亚系列', color: '#FF6F00', code: 'INDONESIA' },
  'state': { nameCn: '州系列', color: '#1565C0', code: 'STATE' },
  'prototype': { nameCn: '原型', color: '#9E9E9E', code: 'PROTOTYPE' },
  'n/a': { nameCn: '未分类', color: '#757575', code: 'UNCATEGORIZED' },
  'rejected': { nameCn: '废弃版', color: '#BDBDBD', code: 'REJECTED' },
};

// 国家名映射 (JSON名称 -> 数据库名称)
const COUNTRY_MAP: Record<string, string> = {
  'usa': 'United States',
  'uk': 'United Kingdom',
  'uae': 'United Arab Emirates',
  'south korea': 'South Korea',
  'trinidad & tobago': 'Trinidad and Tobago',
  'turks and caicos': 'Turks and Caicos Islands',
};

// 编码问题城市名映射
const CITY_NAME_FIXES: Record<string, string> = {
  'toru艅': 'Torun',
  '艁贸d藕': 'Lodz',
  'gda艅sk': 'Gdansk',
  '陌stanbul': 'Istanbul',
  'warsaw': 'Warsaw',
  'ş': 's',
  'ţ': 't',
  'ă': 'a',
};

interface MugJson {
  id: string;
  name: string;
  url: string;
  image_url: string;
  city: string;
  country: string;
  edition: string;
  added_by?: string;
  karma?: number;
}

interface ImportReport {
  summary: {
    totalRecords: number;
    successCount: number;
    failedCount: number;
    duplicateCount: number;
  };
  seriesCreated: number;
  seriesUpdated: number;
  citiesMatched: number;
  citiesNotMatched: number;
  imagesMatched: number;
  imagesNotMatched: number;
  unmatchedCities: { city: string; country: string; reason: string }[];
  errors: { record: any; error: string }[];
}

// 标准化国家名
function normalizeCountry(country: string): string {
  const lower = country.toLowerCase().trim();
  return COUNTRY_MAP[lower] || country;
}

// 标准化城市名
function normalizeCity(city: string): string {
  if (!city) return '';
  
  let normalized = city.trim();
  
  // 应用编码修复
  for (const [broken, fixed] of Object.entries(CITY_NAME_FIXES)) {
    normalized = normalized.replace(broken, fixed);
  }
  
  // 移除特殊字符
  normalized = normalized
    .replace(/[^\x00-\x7F]/g, '') // 移除非ASCII
    .replace(/[,]/g, '') // 移除逗号
    .trim();
  
  // 转为Title Case
  normalized = normalized
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  
  return normalized;
}

// 识别Series
function identifySeries(edition: string): { nameCn: string; color: string; code: string; nameEn: string } {
  if (!edition || edition === 'n/a') {
    return { nameCn: '未分类', color: '#757575', code: 'UNCATEGORIZED', nameEn: 'Uncategorized' };
  }
  
  const lower = edition.toLowerCase();
  
  for (const [key, rule] of Object.entries(SERIES_RULES)) {
    if (lower.includes(key)) {
      return { ...rule, nameEn: edition };
    }
  }
  
  return { nameCn: edition, color: '#757575', code: 'OTHER', nameEn: edition };
}

// 查找本地图片
function findLocalImage(id: string): string | null {
  try {
    const files = readdirSync(IMAGE_DIR);
    const match = files.find(f => f.startsWith(`${id}_`));
    if (match) {
      return join(IMAGE_DIR, match).replace(/\\/g, '/');
    }
  } catch {
    // 忽略错误
  }
  return null;
}

async function createOrGetSeries(edition: string): Promise<string> {
  const { nameCn, color, code, nameEn } = identifySeries(edition);
  
  // 尝试查找现有Series
  let series = await prisma.series.findFirst({
    where: {
      OR: [
        { nameEn: { equals: nameEn, mode: 'insensitive' } },
        { nameCn: { equals: nameCn, mode: 'insensitive' } },
        { code: code }
      ]
    }
  });
  
  if (!series) {
    series = await prisma.series.create({
      data: {
        nameCn,
        nameEn,
        code: `${code}_${Date.now().toString(36)}`,
        color,
        descriptionCn: edition,
        descriptionEn: edition,
      }
    });
  }
  
  return series.id;
}

async function findCity(country: string, cityName: string): Promise<{ id: string; nameCn: string; nameEn: string } | null> {
  const normalizedCountry = normalizeCountry(country);
  
  // 查找国家
  const countryRecord = await prisma.country.findFirst({
    where: {
      OR: [
        { nameEn: { equals: normalizedCountry, mode: 'insensitive' } },
        { nameCn: { equals: normalizedCountry, mode: 'insensitive' } }
      ]
    }
  });
  
  if (!countryRecord) return null;
  
  const normalizedCity = normalizeCity(cityName);
  
  // 精确匹配
  let city = await prisma.city.findFirst({
    where: {
      countryId: countryRecord.id,
      OR: [
        { nameEn: { equals: normalizedCity, mode: 'insensitive' } },
        { nameCn: { equals: normalizedCity, mode: 'insensitive' } },
        { nameEn: { equals: cityName.trim(), mode: 'insensitive' } },
      ]
    }
  });
  
  // 包含匹配
  if (!city && normalizedCity.length > 2) {
    city = await prisma.city.findFirst({
      where: {
        countryId: countryRecord.id,
        OR: [
          { nameEn: { contains: normalizedCity, mode: 'insensitive' } },
          { nameCn: { contains: normalizedCity, mode: 'insensitive' } },
        ]
      }
    });
  }
  
  if (city) {
    return { id: city.id, nameCn: city.nameCn, nameEn: city.nameEn };
  }
  
  return null;
}

async function main() {
  console.log('='.repeat(60));
  console.log('星巴克马克杯数据导入脚本');
  console.log('='.repeat(60));
  console.log();
  
  const startTime = Date.now();
  
  // 读取JSON
  console.log('📖 读取JSON文件...');
  const jsonContent = readFileSync(JSON_FILE, 'utf-8');
  const allMugs: MugJson[] = JSON.parse(jsonContent);
  console.log(`   总记录数: ${allMugs.length}`);
  console.log();
  
  // 去重 (按 name + city + country)
  const seen = new Set<string>();
  const uniqueMugs: MugJson[] = [];
  let duplicateCount = 0;
  
  for (const mug of allMugs) {
    const key = `${mug.name?.toLowerCase()}|${mug.city?.toLowerCase()}|${mug.country?.toLowerCase()}`;
    if (seen.has(key)) {
      duplicateCount++;
    } else {
      seen.add(key);
      uniqueMugs.push(mug);
    }
  }
  console.log(`📊 去重后: ${uniqueMugs.length} 条 (去重: ${duplicateCount} 条)`);
  console.log();
  
  const report: ImportReport = {
    summary: { totalRecords: uniqueMugs.length, successCount: 0, failedCount: 0, duplicateCount },
    seriesCreated: 0,
    seriesUpdated: 0,
    citiesMatched: 0,
    citiesNotMatched: 0,
    imagesMatched: 0,
    imagesNotMatched: 0,
    unmatchedCities: [],
    errors: [],
  };
  
  // 第一步: 创建/获取所有Series
  console.log('🏷️  第一步: 创建/获取Series...');
  const seriesMap = new Map<string, string>();
  const editions = [...new Set(uniqueMugs.map(m => m.edition || 'n/a'))];
  
  for (const edition of editions) {
    const seriesId = await createOrGetSeries(edition);
    seriesMap.set(edition, seriesId);
  }
  
  const allSeries = await prisma.series.findMany();
  console.log(`   Series总数: ${allSeries.length}`);
  console.log();
  
  // 第二步: 批量导入Mugs
  console.log('☕ 第二步: 导入杯子数据...');
  const mugsToInsert: any[] = [];
  const citiesToUpdate = new Set<string>();
  
  for (const mug of uniqueMugs) {
    try {
      const country = normalizeCountry(mug.country || '');
      const cityName = mug.city || '';
      
      // 查找城市
      let city = await findCity(mug.country || '', cityName);
      
      if (!city) {
        report.citiesNotMatched++;
        report.unmatchedCities.push({
          city: cityName,
          country: country,
          reason: 'No matching city found',
        });
        
        // 尝试使用国家首都作为默认
        const defaultCity = await prisma.city.findFirst({
          where: { country: { nameEn: country } },
          orderBy: { sortOrder: 'asc' },
        });
        
        if (defaultCity) {
          city = { id: defaultCity.id, nameCn: defaultCity.nameCn, nameEn: defaultCity.nameEn };
        }
      } else {
        report.citiesMatched++;
        citiesToUpdate.add(city.id);
      }
      
      if (!city) continue;
      
      const seriesId = seriesMap.get(mug.edition || 'n/a') || seriesMap.get('n/a')!;
      const localImage = findLocalImage(mug.id);
      
      if (localImage) report.imagesMatched++;
      else report.imagesNotMatched++;
      
      mugsToInsert.push({
        cityId: city.id,
        seriesId,
        nameCn: mug.name,
        nameEn: mug.name,
        sku: mug.id,
        price: null,
        currency: null,
        releaseDate: null,
        discontinueDate: null,
        imageUrl: mug.image_url || null,
        localImageUrl: localImage,
        sourceUrl: mug.url || null,
        descriptionCn: null,
        descriptionEn: null,
        isLimited: mug.edition?.toLowerCase().includes('limited'),
        estimatedValue: null,
        rarity: 'COMMON',
      });
    } catch (error: any) {
      report.errors.push({ record: mug, error: error.message });
    }
  }
  
  // 分批插入
  let insertedCount = 0;
  for (let i = 0; i < mugsToInsert.length; i += BATCH_SIZE) {
    const batch = mugsToInsert.slice(i, i + BATCH_SIZE);
    try {
      await prisma.mug.createMany({
        data: batch,
        skipDuplicates: true,
      });
      insertedCount += batch.length;
      console.log(`   进度: ${insertedCount}/${mugsToInsert.length}`);
    } catch (error: any) {
      console.log(`   批次插入失败: ${error.message}`);
      report.errors.push({ batch: i, error: error.message });
    }
  }
  
  report.summary.successCount = insertedCount;
  report.summary.failedCount = mugsToInsert.length - insertedCount;
  console.log();
  
  // 第三步: 更新城市的hasMugReleased标记
  console.log('🏙️  第三步: 更新城市hasMugReleased标记...');
  for (const cityId of citiesToUpdate) {
    await prisma.city.update({
      where: { id: cityId },
      data: { hasMugReleased: true },
    });
  }
  console.log(`   更新了 ${citiesToUpdate.size} 个城市`);
  console.log();
  
  // 打印报告
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);
  
  console.log('='.repeat(60));
  console.log('📊 导入报告');
  console.log('='.repeat(60));
  console.log(`总记录数: ${report.summary.totalRecords}`);
  console.log(`成功导入: ${report.summary.successCount}`);
  console.log(`导入失败: ${report.summary.failedCount}`);
  console.log(`重复记录: ${report.summary.duplicateCount}`);
  console.log(`Series总数: ${allSeries.length}`);
  console.log(`城市匹配成功: ${report.citiesMatched}`);
  console.log(`城市匹配失败: ${report.citiesNotMatched}`);
  console.log(`图片匹配成功: ${report.imagesMatched}`);
  console.log(`图片未匹配: ${report.imagesNotMatched}`);
  console.log(`耗时: ${duration} 秒`);
  console.log();
  
  if (report.unmatchedCities.length > 0) {
    console.log('⚠️  未匹配城市 (前20条):');
    report.unmatchedCities.slice(0, 20).forEach((u, i) => {
      console.log(`   ${i + 1}. ${u.city} (${u.country}) - ${u.reason}`);
    });
    console.log();
  }
  
  if (report.errors.length > 0) {
    console.log('❌ 错误 (前10条):');
    report.errors.slice(0, 10).forEach((e, i) => {
      console.log(`   ${i + 1}. ${e.error}`);
    });
  }
  
  // 保存报告
  const reportPath = 'E:/Downloads/starbucks_mugs_import_report.json';
  // @ts-ignore
  delete report.errors; // 太大了不保存
  delete report.unmatchedCities;
  console.log(`\n✅ 导入完成!`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
