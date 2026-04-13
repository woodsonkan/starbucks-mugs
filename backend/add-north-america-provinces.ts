import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const northAmericaData: Record<string, { capitalCn: string; capitalEn: string; provinces: { cn: string; en: string }[] }> = {
  'AG': { capitalCn: '圣约翰', capitalEn: "Saint John's", provinces: [{ cn: '圣约翰', en: "Saint John's" }, { cn: '安提瓜', en: 'Antigua' }, { cn: '巴布达', en: 'Barbuda' }, { cn: '雷东达', en: 'Redonda' }] },
  'BB': { capitalCn: '布里奇敦', capitalEn: 'Bridgetown', provinces: [{ cn: '圣迈克尔', en: 'Saint Michael' }, { cn: '基督城', en: 'Christ Church' }, { cn: '圣詹姆斯', en: 'Saint James' }, { cn: '圣托马斯', en: 'Saint Thomas' }, { cn: '圣彼得', en: 'Saint Peter' }, { cn: '圣露西', en: 'Saint Lucy' }, { cn: '圣安德鲁', en: 'Saint Andrew' }, { cn: '圣乔治', en: 'Saint George' }, { cn: '圣约翰', en: 'Saint John' }, { cn: '圣约瑟夫', en: 'Saint Joseph' }] },
  'BS': { capitalCn: '拿骚', capitalEn: 'Nassau', provinces: [{ cn: '新普罗维登斯', en: 'New Providence' }, { cn: '大巴哈马', en: 'Grand Bahama' }, { cn: '阿巴科', en: 'Abaco' }, { cn: '安德罗斯', en: 'Andros' }, { cn: '伊柳塞拉', en: 'Eleuthera' }, { cn: '比米尼', en: 'Bimini' }, { cn: '埃克苏马', en: 'Exuma' }] },
  'PA': { capitalCn: '巴拿马城', capitalEn: 'Panama City', provinces: [{ cn: '巴拿马', en: 'Panama' }, { cn: '科隆', en: 'Colón' }, { cn: '奇里基', en: 'Chiriquí' }, { cn: '贝拉瓜斯', en: 'Veraguas' }, { cn: '科克莱', en: 'Coclé' }, { cn: '洛斯桑托斯', en: 'Los Santos' }, { cn: '埃雷拉', en: 'Herrera' }, { cn: '达连', en: 'Darién' }, { cn: '巴拿马城', en: 'Panama City' }, { cn: '西巴拿马', en: 'West Panama' }] },
  'BM': { capitalCn: '哈密尔顿', capitalEn: 'Hamilton', provinces: [{ cn: '哈密尔顿', en: 'Hamilton' }, { cn: '圣乔治', en: 'Saint George' }, { cn: '史密斯', en: 'Smiths' }, { cn: '沃里克', en: 'Warwick' }, { cn: '佩吉特', en: 'Paget' }, { cn: '彭布罗克', en: 'Pembroke' }, { cn: '德文郡', en: 'Devonshire' }] },
  'PR': { capitalCn: '圣胡安', capitalEn: 'San Juan', provinces: [{ cn: '圣胡安', en: 'San Juan' }, { cn: '巴亚蒙', en: 'Bayamón' }, { cn: '卡罗莱纳', en: 'Carolina' }, { cn: '蓬塞', en: 'Ponce' }, { cn: '卡瓜斯', en: 'Caguas' }, { cn: '阿雷西博', en: 'Arecibo' }, { cn: '托阿约', en: 'Toa Baja' }] },
  'BZ': { capitalCn: '贝尔莫潘', capitalEn: 'Belmopan', provinces: [{ cn: '伯利兹', en: 'Belize' }, { cn: '卡约', en: 'Cayo' }, { cn: '科罗萨尔', en: 'Corozal' }, { cn: '奥兰治沃克', en: 'Orange Walk' }, { cn: '斯坦克里克', en: 'Stann Creek' }, { cn: '托莱多', en: 'Toledo' }] },
  'DO': { capitalCn: '圣多明各', capitalEn: 'Santo Domingo', provinces: [{ cn: '圣多明各', en: 'Santo Domingo' }, { cn: '圣地亚哥', en: 'Santiago' }, { cn: '拉罗马纳', en: 'La Romana' }, { cn: '圣佩德罗德马科里斯', en: 'San Pedro de Macorís' }, { cn: '拉维加', en: 'La Vega' }, { cn: '普拉塔港', en: 'Puerto Plata' }, { cn: '圣克里斯托瓦尔', en: 'San Cristóbal' }, { cn: '埃斯特雷罗', en: 'Estero' }] },
  'DM': { capitalCn: '罗索', capitalEn: 'Roseau', provinces: [{ cn: '罗索', en: 'Roseau' }, { cn: '圣保罗', en: 'Saint Paul' }, { cn: '圣乔治', en: 'Saint George' }, { cn: '圣卢西亚', en: 'Saint Lucia' }, { cn: '圣安德鲁', en: 'Saint Andrew' }, { cn: '圣约翰', en: 'Saint John' }, { cn: '圣约瑟夫', en: 'Saint Joseph' }] },
  'CR': { capitalCn: '圣何塞', capitalEn: 'San Jose', provinces: [{ cn: '圣何塞', en: 'San José' }, { cn: '阿拉胡埃拉', en: 'Alajuela' }, { cn: '卡塔戈', en: 'Cartago' }, { cn: '埃雷迪亚', en: 'Heredia' }, { cn: '瓜纳卡斯特', en: 'Guanacaste' }, { cn: '蓬塔雷纳斯', en: 'Puntarenas' }, { cn: '利蒙', en: 'Limón' }] },
  'GD': { capitalCn: '圣乔治', capitalEn: "Saint George's", provinces: [{ cn: '圣乔治', en: "Saint George's" }, { cn: '圣安德鲁', en: 'Saint Andrew' }, { cn: '圣大卫', en: 'Saint David' }, { cn: '圣约翰', en: 'Saint John' }, { cn: '圣马克', en: 'Saint Mark' }, { cn: '圣帕特里克', en: 'Saint Patrick' }] },
  'CU': { capitalCn: '哈瓦那', capitalEn: 'Havana', provinces: [{ cn: '哈瓦那', en: 'Havana' }, { cn: '阿尔特米萨', en: 'Artemisa' }, { cn: '比那尔德里奥', en: 'Pinar del Río' }, { cn: '哈瓦那省', en: 'Havana Province' }, { cn: '马坦萨斯', en: 'Matanzas' }, { cn: '西恩富戈斯', en: 'Cienfuegos' }, { cn: '圣斯皮里图斯', en: 'Sancti Spíritus' }, { cn: '卡马圭', en: 'Camagüey' }, { cn: '拉斯图纳斯', en: 'Las Tunas' }, { cn: '格拉玛', en: 'Granma' }] },
  'HT': { capitalCn: '太子港', capitalEn: 'Port-au-Prince', provinces: [{ cn: '西部', en: 'Ouest' }, { cn: '北部', en: 'Nord' }, { cn: '东北', en: 'Nord-Est' }, { cn: '阿蒂博尼特', en: 'Artibonite' }, { cn: '中部', en: 'Centre' }, { cn: '南部', en: 'Sud' }, { cn: '东南', en: 'Sud-Est' }, { cn: '尼普斯', en: 'Nippes' }, { cn: '西北', en: 'Nord-Ouest' }, { cn: 'grandans', en: 'Grand-Anse' }] },
  'HN': { capitalCn: '特古西加尔巴', capitalEn: 'Tegucigalpa', provinces: [{ cn: '弗朗西斯科莫拉桑', en: 'Francisco Morazán' }, { cn: '科尔特斯', en: 'Cortés' }, { cn: '科潘', en: 'Copán' }, { cn: '圣巴巴拉', en: 'Santa Bárbara' }, { cn: '科马亚瓜', en: 'Comayagua' }, { cn: '帕里索', en: 'Paraiso' }, { cn: '拉巴斯', en: 'La Paz' }, { cn: '因蒂布卡', en: 'Intibucá' }, { cn: '格拉西亚斯', en: 'Gracias a Dios' }, { cn: '乔卢特卡', en: 'Choluteca' }] },
  'KY': { capitalCn: '乔治敦', capitalEn: 'George Town', provinces: [{ cn: '大开曼', en: 'Grand Cayman' }, { cn: '小开曼', en: 'Little Cayman' }, { cn: '卡曼群岛', en: 'Cayman Brac' }] },
  'VI': { capitalCn: '夏洛特阿马利亚', capitalEn: 'Charlotte Amalie', provinces: [{ cn: '圣克罗伊', en: 'Saint Croix' }, { cn: '圣托马斯', en: 'Saint Thomas' }, { cn: '圣约翰', en: 'Saint John' }] },
  'NI': { capitalCn: '马那瓜', capitalEn: 'Managua', provinces: [{ cn: '马那瓜', en: 'Managua' }, { cn: '莱昂', en: 'León' }, { cn: '奇南德加', en: 'Chinandega' }, { cn: '埃斯特eli', en: 'Estelí' }, { cn: '马塔加尔帕', en: 'Matagalpa' }, { cn: '希诺特加', en: 'Jinotega' }, { cn: '格拉纳达', en: 'Granada' }, { cn: '马萨亚', en: 'Masaya' }, { cn: '卡拉索', en: 'Carazo' }, { cn: '里瓦斯', en: 'Rivas' }] },
  'SV': { capitalCn: '圣萨尔瓦多', capitalEn: 'San Salvador', provinces: [{ cn: '圣萨尔瓦多', en: 'San Salvador' }, { cn: '圣安娜', en: 'Santa Ana' }, { cn: '查拉特南戈', en: 'Chalatenango' }, { cn: '库斯卡特兰', en: 'Cuscatlán' }, { cn: '拉利伯塔德', en: 'La Libertad' }, { cn: '查拉特南戈', en: 'Chalatenango' }, { cn: '莫拉桑', en: 'Morazán' }, { cn: '卡瓦尼亚斯', en: 'Cabañas' }, { cn: '拉乌尼翁', en: 'La Unión' }, { cn: '圣米格尔', en: 'San Miguel' }] },
  'KN': { capitalCn: '巴斯特尔', capitalEn: 'Basseterre', provinces: [{ cn: '圣基茨', en: 'Saint Kitts' }, { cn: '尼维斯', en: 'Nevis' }, { cn: '圣安娜', en: 'Saint Anne' }, { cn: '圣乔治', en: 'Saint George' }, { cn: '圣詹姆斯', en: 'Saint James' }, { cn: '圣约翰', en: 'Saint John' }] },
  'LC': { capitalCn: '卡斯特里', capitalEn: 'Castries', provinces: [{ cn: '卡斯特里', en: 'Castries' }, { cn: '阿鲁巴', en: 'Aruba' }, { cn: '舒尔茨', en: 'Choiseul' }, { cn: '多芬', en: 'Dauphin' }, { cn: '丹尼斯', en: 'Dennery' }, { cn: '格罗斯伊斯勒', en: 'Gros Islet' }, { cn: '拉博里', en: 'Laborie' }, { cn: '米库', en: 'Micoud' }, { cn: '苏弗里耶尔', en: 'Soufrière' }] },
  'VC': { capitalCn: '金斯敦', capitalEn: 'Kingstown', provinces: [{ cn: '圣安德鲁', en: 'Saint Andrew' }, { cn: '圣戴维', en: 'Saint David' }, { cn: '圣乔治', en: 'Saint George' }, { cn: '圣帕特里克', en: 'Saint Patrick' }, { cn: '格瑞那丁', en: 'Grenadines' }] },
  'TT': { capitalCn: '西班牙港', capitalEn: 'Port of Spain', provinces: [{ cn: '西班牙港', en: 'Port of Spain' }, { cn: '圣费尔南多', en: 'San Fernando' }, { cn: '阿里马', en: 'Arima' }, { cn: '斯卡伯勒', en: 'Scarborough' }, { cn: '克劳恩波因特', en: 'Crown Point' }, { cn: '桑格雷格兰德', en: 'Sangre Grande' }] },
  'GT': { capitalCn: '危地马拉城', capitalEn: 'Guatemala City', provinces: [{ cn: '危地马拉', en: 'Guatemala' }, { cn: '克萨尔特南戈', en: 'Quetzaltenango' }, { cn: '埃斯昆特拉', en: 'Escuintla' }, { cn: '奇马尔特南戈', en: 'Chimaltenango' }, { cn: '奇基穆拉', en: 'Chiquimula' }, { cn: '雷塔卢莱乌', en: 'Retalhuleu' }, { cn: '萨卡特佩克斯', en: 'Sacatepéquez' }, { cn: '圣马科斯', en: 'San Marcos' }, { cn: '索洛拉', en: 'Sololá' }, { cn: '托托尼卡潘', en: 'Totonicapán' }] },
  'JM': { capitalCn: '金斯敦', capitalEn: 'Kingston', provinces: [{ cn: '金斯敦', en: 'Kingston' }, { cn: '圣安德鲁', en: 'Saint Andrew' }, { cn: '圣托马斯', en: 'Saint Thomas' }, { cn: '波特兰', en: 'Portland' }, { cn: '圣凯瑟琳', en: 'Saint Catherine' }, { cn: '圣詹姆斯', en: 'Saint James' }, { cn: '汉诺威', en: 'Hanover' }, { cn: '威斯特摩兰', en: 'Westmoreland' }, { cn: '圣伊丽莎白', en: 'Saint Elizabeth' }, { cn: '曼彻斯特', en: 'Manchester' }] },
  'VG': { capitalCn: '罗德城', capitalEn: 'Road Town', provinces: [{ cn: '托尔托拉', en: 'Tortola' }, { cn: '维尔京戈尔达', en: 'Virgin Gorda' }, { cn: '阿内加达', en: 'Anegada' }, { cn: '约斯特范代克', en: 'Jost Van Dyke' }] },
};

async function main() {
  let countriesAdded = 0;
  let capitalsLinked = 0;

  for (const [code, data] of Object.entries(northAmericaData)) {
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
