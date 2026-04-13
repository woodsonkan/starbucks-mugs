import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const southAmericaData: Record<string, { capitalCn: string; capitalEn: string; provinces: { cn: string; en: string }[] }> = {
  'PY': { capitalCn: '亚松森', capitalEn: 'Asuncion', provinces: [{ cn: '亚松森', en: 'Asunción' }, { cn: '阿尔托帕拉瓜苏', en: 'Alto Paraguay' }, { cn: '阿尔托帕尔纳', en: 'Alto Paraguarí' }, { cn: '阿曼bay', en: 'Amambay' }, { cn: '阿萨拜恩', en: 'Asunción' }, { cn: '卡孔迪', en: 'Caaguazú' }, { cn: '卡萨帕', en: 'Caazapá' }, { cn: '坎迪多', en: 'Canindeyú' }, { cn: '中央', en: 'Central' }, { cn: '奇艾', en: 'Chaco' }] },
  'BR': { capitalCn: '巴西利亚', capitalEn: 'Brasília', provinces: [{ cn: '巴西利亚', en: 'Brasília' }, { cn: '圣保罗', en: 'São Paulo' }, { cn: '里约热内卢', en: 'Rio de Janeiro' }, { cn: '米纳斯吉拉斯', en: 'Minas Gerais' }, { cn: '巴伊亚', en: 'Bahia' }, { cn: '南里奥格兰德', en: 'Rio Grande do Sul' }, { cn: '帕拉纳', en: 'Paraná' }, { cn: '伯南布哥', en: 'Pernambuco' }, { cn: '塞阿拉', en: 'Ceará' }, { cn: '马拉尼昂', en: 'Maranhão' }] },
  'BO': { capitalCn: '苏克雷', capitalEn: 'Sucre', provinces: [{ cn: '苏克雷', en: 'Sucre' }, { cn: '拉巴斯', en: 'La Paz' }, { cn: '科恰班巴', en: 'Cochabamba' }, { cn: '圣克鲁斯', en: 'Santa Cruz' }, { cn: '波托西', en: 'Potosí' }, { cn: '奥鲁罗', en: 'Oruro' }, { cn: '塔里哈', en: 'Tarija' }, { cn: '丘基萨卡', en: 'Chuquisaca' }, { cn: '贝尼', en: 'Beni' }, { cn: '潘多', en: 'Pando' }] },
  'EC': { capitalCn: '基多', capitalEn: 'Quito', provinces: [{ cn: '皮钦查', en: 'Pichincha' }, { cn: '瓜亚斯', en: 'Guayas' }, { cn: '阿苏艾', en: 'Azuay' }, { cn: '埃尔奥罗', en: 'El Oro' }, { cn: '通古拉瓦', en: 'Tungurahua' }, { cn: '科托帕希', en: 'Cotopaxi' }, { cn: '英比亞布爾卡', en: 'Imbabura' }, { cn: '洛哈', en: 'Loja' }, { cn: '里奥班巴', en: 'Río Bunche' }, { cn: '苏昆比奥斯', en: 'Sucumbíos' }] },
  'GF': { capitalCn: '卡宴', capitalEn: 'Cayenne', provinces: [{ cn: '卡宴', en: 'Cayenne' }, { cn: '圣洛朗', en: 'Saint-Laurent' }, { cn: '库鲁', en: 'Kourou' }, { cn: '马罗尼河畔圣洛朗', en: 'Saint-Laurent-du-Maroni' }, { cn: '阿帕图', en: 'Apatou' }, { cn: '马纳', en: 'Mana' }] },
  'FK': { capitalCn: '斯坦利', capitalEn: 'Stanley', provinces: [{ cn: '东福克兰', en: 'East Falkland' }, { cn: '西福克兰', en: 'West Falkland' }, { cn: '南乔治亚', en: 'South Georgia' }] },
  'CO': { capitalCn: '波哥大', capitalEn: 'Bogotá', provinces: [{ cn: '波哥大', en: 'Bogotá' }, { cn: '安提奥quia', en: 'Antioquia' }, { cn: '亚特兰蒂科', en: 'Atlántico' }, { cn: '考卡山谷', en: 'Valle del Cauca' }, { cn: '桑坦德', en: 'Santander' }, { cn: '科尔多瓦', en: 'Córdoba' }, { cn: '苏克雷', en: 'Sucre' }, { cn: '金迪奥', en: 'Quindío' }, { cn: '卡尔达斯', en: 'Caldas' }, { cn: '里萨拉尔达', en: 'Risaralda' }] },
  'GY': { capitalCn: '乔治敦', capitalEn: 'Georgetown', provinces: [{ cn: '德梅拉拉', en: 'Demerara' }, { cn: '埃塞奎博', en: 'Essequibo' }, { cn: '波默伦', en: 'Pomeroon' }, { cn: '巴里马', en: 'Barima' }, { cn: '波塔罗', en: 'Potaro' }, { cn: '上德梅拉拉', en: 'Upper Demerara' }, { cn: '东伯比斯', en: 'East Berbice' }, { cn: '科兰太因', en: 'Corentyne' }] },
  'PE': { capitalCn: '利马', capitalEn: 'Lima', provinces: [{ cn: '利马', en: 'Lima' }, { cn: '阿雷基帕', en: 'Arequipa' }, { cn: '库斯科', en: 'Cusco' }, { cn: '拉利伯塔德', en: 'La Libertad' }, { cn: '皮乌拉', en: 'Piura' }, { cn: '卡哈马卡', en: 'Cajamarca' }, { cn: '伊卡', en: 'Ica' }, { cn: '安卡什', en: 'Ancash' }, { cn: '兰巴耶克', en: 'Lambayeque' }, { cn: '普诺', en: 'Puno' }] },
  'GS': { capitalCn: '古利德维肯', capitalEn: 'Grytviken', provinces: [{ cn: '伯克岛', en: 'Bird Island' }, { cn: '安弗森', en: 'Annenkov' }, { cn: '库克', en: 'Cook' }] },
  'SR': { capitalCn: '帕拉马里博', capitalEn: 'Paramaribo', provinces: [{ cn: '帕拉马里博', en: 'Paramaribo' }, { cn: '万恩', en: 'Wanica' }, { cn: '尼克里', en: 'Nickerie' }, { cn: '科罗尼', en: 'Coronie' }, { cn: '萨拉马卡', en: 'Saramacca' }, { cn: '马罗维纳', en: 'Marowijne' }, { cn: '锡帕利维', en: 'Sipaliwini' }, { cn: '帕拉', en: 'Para' }] },
  'VE': { capitalCn: '加拉加斯', capitalEn: 'Caracas', provinces: [{ cn: '加拉加斯', en: 'Capital District' }, { cn: '米兰达', en: 'Miranda' }, { cn: '苏克雷', en: 'Sucre' }, { cn: '拉腊', en: 'Lara' }, { cn: '安索阿特吉', en: 'Anzoátegui' }, { cn: '玻利瓦尔', en: 'Bolívar' }, { cn: '卡拉沃沃', en: 'Carabobo' }, { cn: '科赫德斯', en: 'Cojedes' }, { cn: '阿普雷', en: 'Apure' }, { cn: '巴里纳斯', en: 'Barinas' }] },
  'UY': { capitalCn: '蒙得维的亚', capitalEn: 'Montevideo', provinces: [{ cn: '蒙得维的亚', en: 'Montevideo' }, { cn: '卡内洛内斯', en: 'Canelones' }, { cn: '科洛尼亚', en: 'Colonia' }, { cn: '派桑杜', en: 'Paysandú' }, { cn: '塞罗拉尔戈', en: 'Cerro Largo' }, { cn: '里韦拉', en: 'Rivera' }, { cn: '圣何塞', en: 'San José' }, { cn: '弗洛雷斯', en: 'Flores' }, { cn: '拉瓦列哈', en: 'Lavalleja' }, { cn: '马尔多纳多', en: 'Maldonado' }] },
};

async function main() {
  let countriesAdded = 0;
  let capitalsLinked = 0;

  for (const [code, data] of Object.entries(southAmericaData)) {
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
