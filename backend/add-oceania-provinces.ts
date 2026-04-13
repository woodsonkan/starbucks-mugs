import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const oceaniaData: Record<string, { capitalCn: string; capitalEn: string; provinces: { cn: string; en: string }[] }> = {
  'PG': { capitalCn: '莫尔兹比港', capitalEn: 'Port Moresby', provinces: [{ cn: '中央省', en: 'Central' }, { cn: '西部', en: 'Western' }, { cn: '海湾', en: 'Gulf' }, { cn: '高地', en: 'Highlands' }, { cn: '莫罗贝', en: 'Morobe' }, { cn: '北部', en: 'Northern' }, { cn: '欧文斯坦利', en: 'Oro' }, { cn: '巴布亚', en: 'Papua' }, { cn: '辛贝里', en: 'Simbu' }, { cn: '南部高地', en: 'Southern Highlands' }] },
  'MP': { capitalCn: '塞班', capitalEn: 'Saipan', provinces: [{ cn: '塞班', en: 'Saipan' }, { cn: '天宁', en: 'Tinian' }, { cn: '罗塔', en: 'Rota' }] },
  'PF': { capitalCn: '帕皮提', capitalEn: 'Papeete', provinces: [{ cn: '社会群岛', en: 'Society Islands' }, { cn: '图阿莫图群岛', en: 'Tuamotu' }, { cn: '甘比尔群岛', en: 'Gambier Islands' }, { cn: '澳大利亚群岛', en: 'Austral Islands' }, { cn: '马克萨斯群岛', en: 'Marquesas' }] },
  'FJ': { capitalCn: '苏瓦', capitalEn: 'Suva', provinces: [{ cn: '苏瓦', en: 'Suva' }, { cn: '维提岛', en: 'Viti Levu' }, { cn: '瓦努阿岛', en: 'Vanua Levu' }, { cn: '塔韦乌尼岛', en: 'Taveuni' }, { cn: '坎达武', en: 'Kadavu' }, { cn: '劳群岛', en: 'Lau Islands' }, { cn: '洛迈维提', en: 'Lomaiviti' }] },
  'GU': { capitalCn: '阿加尼亚', capitalEn: 'Hagåtña', provinces: [{ cn: '阿加尼亚', en: 'Hagåtña' }, { cn: '德德多', en: 'Dededo' }, { cn: '塔穆宁', en: 'Tamuning' }, { cn: '曼基劳', en: 'Mangilao' }, { cn: '楚里', en: 'Chalan Pago' }, { cn: '伊纳拉詹', en: 'Inarajan' }] },
  'KI': { capitalCn: '塔拉瓦', capitalEn: 'Tarawa', provinces: [{ cn: '塔拉瓦', en: 'Tarawa' }, { cn: '巴纳巴', en: 'Banaba' }, { cn: '菲尼克斯群岛', en: 'Phoenix Islands' }, { cn: '莱恩群岛', en: 'Line Islands' }] },
  'CK': { capitalCn: '阿瓦鲁阿', capitalEn: 'Avarua', provinces: [{ cn: '拉罗汤加', en: 'Rarotonga' }, { cn: '艾图塔基', en: 'Aitutaki' }, { cn: '马努埃', en: 'Manihi' }, { cn: '阿库里里', en: 'Akurua' }, { cn: '马塔维', en: 'Matavera' }] },
  'MH': { capitalCn: '马朱罗', capitalEn: 'Majuro', provinces: [{ cn: '马朱罗', en: 'Majuro' }, { cn: '夸贾林', en: 'Kwajalein' }, { cn: '贾布阿特', en: 'Jabat' }, { cn: '莱岛', en: 'Rairok' }, { cn: '阿尔诺', en: 'Arno' }, { cn: '米利', en: 'Mili' }] },
  'AS': { capitalCn: '帕果帕果', capitalEn: 'Pago Pago', provinces: [{ cn: '东部区', en: 'Eastern District' }, { cn: '西部区', en: 'Western District' }, { cn: '斯温斯岛', en: 'Swains Island' }] },
  'FM': { capitalCn: '帕利基尔', capitalEn: 'Palikir', provinces: [{ cn: '丘克', en: 'Chuuk' }, { cn: '波纳佩', en: 'Pohnpei' }, { cn: '科斯雷', en: 'Kosrae' }, { cn: '雅浦', en: 'Yap' }] },
  'NR': { capitalCn: '亚伦', capitalEn: 'Yaren', provinces: [{ cn: '亚伦', en: 'Yaren' }, { cn: '代博', en: 'Denigomodu' }, { cn: '布阿达', en: 'Buada' }, { cn: '尼贝', en: 'Nibe' }, { cn: '伊朱', en: 'Ijuo' }] },
  'NU': { capitalCn: '阿洛菲', capitalEn: 'Alofi', provinces: [{ cn: '阿洛菲', en: 'Alofi' }, { cn: '塔库伊', en: 'Taku' }, { cn: '纳库普', en: 'Makefu' }, { cn: '帕希', en: 'Tuapa' }] },
  'PW': { capitalCn: '梅莱凯奥克', capitalEn: 'Melekeok', provinces: [{ cn: '梅莱凯奥克', en: 'Melekeok' }, { cn: '科罗尔', en: 'Koror' }, { cn: '巴贝图阿普伊', en: 'Babaldaob' }, { cn: '艾拉伊', en: 'Airai' }, { cn: '雅楚', en: 'Ngardmau' }, { cn: '埃克莫尔', en: 'Ngiwal' }] },
  'PN': { capitalCn: '亚当斯敦', capitalEn: 'Adamstown', provinces: [{ cn: '亚当斯敦', en: 'Adamstown' }, { cn: '波纳斯', en: 'Bounties' }, { cn: '杜西', en: 'Duff' }] },
  'WS': { capitalCn: '阿皮亚', capitalEn: 'Apia', provinces: [{ cn: '图阿马萨加', en: 'Tuamasaga' }, { cn: '阿莱帕塔伊', en: 'Aleipata' }, { cn: '阿纳', en: 'Atua' }, { cn: '法塞莱莱阿加', en: 'Vaasifolesolea' }, { cn: '加加埃毛加', en: 'Gagaemauga' }, { cn: '加加埃伊拉加', en: 'Gagaifomauga' }] },
  'SB': { capitalCn: '霍尼亚拉', capitalEn: 'Honiara', provinces: [{ cn: '瓜达尔卡纳尔', en: 'Guadalcanal' }, { cn: '马莱塔', en: 'Malaita' }, { cn: '西部', en: 'Western' }, { cn: '圣伊莎贝尔', en: 'Santa Isabel' }, { cn: '中部群岛', en: 'Central Islands' }, { cn: '肖肖普', en: 'Choiseul' }, { cn: '特莫图', en: 'Temotu' }, { cn: '伦内尔', en: 'Renell' }] },
  'TO': { capitalCn: '努库阿洛法', capitalEn: "Nukualofa", provinces: [{ cn: '汤加塔布', en: "Tongatapu" }, { cn: '瓦瓦乌', en: "Vavau" }, { cn: '哈派', en: "Haapai" }, { cn: 'Eua', en: "Eua" }, { cn: '纽阿福阿', en: "Niuafoou" }, { cn: '纽阿斯', en: "Niuatoputapu" }] },
  'TV': { capitalCn: '富纳富提', capitalEn: 'Funafuti', provinces: [{ cn: '富纳富提', en: 'Funafuti' }, { cn: '瓦伊图普', en: 'Vaitupu' }, { cn: '努库费陶', en: 'Nukufetau' }, { cn: '阿萨布', en: 'Asau' }, { cn: '纳米亚', en: 'Nanimia' }] },
  'TK': { capitalCn: '努库诺拉拉', capitalEn: 'Nukunonu', provinces: [{ cn: '努库诺努', en: 'Nukunonu' }, { cn: '法考福', en: 'Fakaofo' }, { cn: '阿塔富', en: 'Atafu' }] },
  'WF': { capitalCn: '马塔乌图', capitalEn: 'Matautu', provinces: [{ cn: '乌韦阿', en: 'Uvea' }, { cn: '霍尼亚克', en: 'Houn' }, { cn: '锡加泰', en: 'Sigave' }, { cn: '阿洛', en: 'Alo' }, { cn: '瓦利斯', en: 'Wallis' }] },
  'VU': { capitalCn: '维拉港', capitalEn: 'Port Vila', provinces: [{ cn: '谢法', en: 'Shefa' }, { cn: '塔菲亚', en: 'Tafea' }, { cn: '马尔姆', en: 'Malampa' }, { cn: '彭纳马', en: 'Penama' }, { cn: '托尔巴', en: 'Torba' }, { cn: '桑马', en: 'Sanma' }] },
  'NC': { capitalCn: '努美阿', capitalEn: 'Nouméa', provinces: [{ cn: '努美阿', en: 'Nouméa' }, { cn: '蒙大拿', en: 'Mont-Dore' }, { cn: '丹贝阿', en: 'Dumbéa' }, { cn: '派恩斯岛', en: 'Île des Pins' }, { cn: '布卢', en: 'Boulouparis' }, { cn: '布兰切', en: 'Bourail' }, { cn: '塔迪', en: 'Tady' }, { cn: '卡纳拉', en: 'Canala' }] },
};

async function main() {
  let countriesAdded = 0;
  let capitalsLinked = 0;

  for (const [code, data] of Object.entries(oceaniaData)) {
    const country = await prisma.country.findFirst({ where: { code } });
    if (!country) {
      console.log(`Country not found: ${code}`);
      continue;
    }

    const existingProvs = await prisma.province.count({ where: { countryId: country.id } });
    if (existingProvs > 0) {
      console.log(`Skipping ${country.nameCn} (already has ${existingProvs} provinces)`);
      continue;
    }

    const provinces: any[] = [];
    for (let i = 0; i < data.provinces.length; i++) {
      const prov = data.provinces[i];
      provinces.push({
        countryId: country.id,
        nameCn: prov.cn,
        nameEn: prov.en,
        sortOrder: i,
      });
    }

    const createdProvs = await prisma.province.createManyAndReturn({ data: provinces });
    console.log(`Added ${data.provinces.length} provinces to ${country.nameCn}`);

    const targetProv = createdProvs.find(p => 
      p.nameCn === data.capitalCn || 
      p.nameEn?.toLowerCase().includes(data.capitalEn.toLowerCase())
    );
    
    const existingCity = await prisma.city.findFirst({
      where: { countryId: country.id, nameCn: data.capitalCn }
    });

    if (existingCity) {
      if (targetProv && existingCity.provinceId !== targetProv.id) {
        await prisma.city.update({
          where: { id: existingCity.id },
          data: { provinceId: targetProv.id }
        });
        console.log(`  Linked capital ${data.capitalCn} to ${targetProv.nameCn}`);
        capitalsLinked++;
      }
    } else {
      await prisma.city.create({
        data: {
          countryId: country.id,
          provinceId: targetProv?.id || null,
          nameCn: data.capitalCn,
          nameEn: data.capitalEn,
          latitude: 0,
          longitude: 0,
          sortOrder: 0,
        }
      });
      console.log(`  Added capital ${data.capitalCn}`);
      capitalsLinked++;
    }

    countriesAdded++;
  }

  console.log(`\nDone! Added provinces to ${countriesAdded} countries, linked ${capitalsLinked} capitals`);
}

main().finally(() => prisma.$disconnect());
