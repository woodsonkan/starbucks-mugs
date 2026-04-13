import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const europeData: Record<string, { capitalCn: string; capitalEn: string; provinces: { cn: string; en: string }[] }> = {
  'AL': { capitalCn: '地拉那', capitalEn: 'Tirana', provinces: [{ cn: '地拉那', en: 'Tirana' }, { cn: '都拉斯', en: 'Durrës' }, { cn: '爱尔巴桑', en: 'Elbasan' }, { cn: '什科德林', en: 'Shkodër' }, { cn: '发罗拉', en: 'Vlorë' }, { cn: '科尔察', en: 'Korçë' }, { cn: '培拉特', en: 'Berat' }, { cn: '莱什', en: 'Lezhë' }, { cn: '卡瓦耶', en: 'Kavajë' }, { cn: '吉诺卡斯特', en: 'Gjirokastër' }] },
  'IE': { capitalCn: '都柏林', capitalEn: 'Dublin', provinces: [{ cn: '都柏林', en: 'Dublin' }, { cn: '科克', en: 'Cork' }, { cn: '戈尔韦', en: 'Galway' }, { cn: '利默里克', en: 'Limerick' }, { cn: '沃特福德', en: 'Waterford' }, { cn: '基尔代尔', en: 'Kildare' }, { cn: '米斯', en: 'Meath' }, { cn: '安特里姆', en: 'Antrim' }, { cn: '唐', en: 'Down' }, { cn: '罗斯康芒', en: 'Roscommon' }] },
  'EE': { capitalCn: '塔林', capitalEn: 'Tallinn', provinces: [{ cn: '塔林', en: 'Tallinn' }, { cn: '塔尔图', en: 'Tartu' }, { cn: '纳尔瓦', en: 'Narva' }, { cn: '派尔努', en: 'Pärnu' }, { cn: '科赫特拉耶尔维', en: 'Kohtla-Järve' }, { cn: '哈普沙卢', en: 'Haapsalu' }, { cn: '拉普拉', en: 'Rakvere' }, { cn: '维尔扬迪', en: 'Viljandi' }, { cn: '沃鲁', en: 'Võru' }, { cn: '珀尔瓦', en: 'Põlva' }] },
  'AD': { capitalCn: '安道尔城', capitalEn: 'Andorra la Vella', provinces: [{ cn: '安道尔城', en: 'Andorra la Vella' }, { cn: '坎塔洛', en: 'Canillo' }, { cn: '恩坎普', en: 'Encamp' }, { cn: '莱塞斯卡尔德', en: 'La Massana' }, { cn: '奥尔迪诺', en: 'Ordino' }, { cn: '圣胡利娅', en: 'Sant Julià de Lòria' }, { cn: '马萨纳', en: 'Massana' }] },
  'BY': { capitalCn: '明斯克', capitalEn: 'Minsk', provinces: [{ cn: '明斯克', en: 'Minsk' }, { cn: '戈梅利', en: 'Gomel' }, { cn: '莫吉廖夫', en: 'Mahiliou' }, { cn: '维捷布斯克', en: 'Vitebsk' }, { cn: '格罗德诺', en: 'Grodno' }, { cn: '布列斯特', en: 'Brest' }, { cn: '布列斯特', en: ' Brest' }, { cn: '莫济里', en: 'Mozyr' }, { cn: '平斯克', en: 'Pinsk' }, { cn: '博里索夫', en: 'Borisov' }] },
  'BG': { capitalCn: '索非亚', capitalEn: 'Sofia', provinces: [{ cn: '索非亚', en: 'Sofia' }, { cn: '普罗夫迪夫', en: 'Plovdiv' }, { cn: '瓦尔纳', en: 'Varna' }, { cn: '布尔加斯', en: 'Burgas' }, { cn: '鲁塞', en: 'Ruse' }, { cn: '旧扎戈拉', en: 'Stara Zagora' }, { cn: '普列文', en: 'Pleven' }, { cn: '斯利文', en: 'Sliven' }, { cn: '多布里奇', en: 'Dobrich' }, { cn: '舒门', en: 'Shumen' }] },
  'MK': { capitalCn: '斯科普里', capitalEn: 'Skopje', provinces: [{ cn: '斯科普里', en: 'Skopje' }, { cn: '比特ola', en: 'Bitola' }, { cn: '库马诺沃', en: 'Kumanovo' }, { cn: '普里莱普', en: 'Prilep' }, { cn: '泰托沃', en: 'Tetovo' }, { cn: '戈斯蒂瓦尔', en: 'Gostivar' }, { cn: '斯特鲁米察', en: 'Strumica' }, { cn: '韦莱斯', en: 'Veles' }, { cn: '希古', en: 'Štip' }, { cn: '奥赫里德', en: 'Ohrid' }] },
  'IS': { capitalCn: '雷克雅未克', capitalEn: 'Reykjavik', provinces: [{ cn: '雷克雅未克', en: 'Reykjavik' }, { cn: '阿克雷里', en: 'Akureyri' }, { cn: '凯夫拉维克', en: 'Keflavík' }, { cn: '哈夫纳fjörður', en: 'Hafnarfjörður' }, { cn: '阿克拉内斯', en: 'Akranes' }, { cn: '胡萨维克', en: 'Húsavík' }, { cn: '伊萨菲厄泽', en: 'Ísafjörður' }, { cn: '瑟伊藻克罗屈尔', en: 'Seyðisfjörður' }] },
  'PL': { capitalCn: '华沙', capitalEn: 'Warsaw', provinces: [{ cn: '马佐夫舍', en: 'Masovian' }, { cn: '小波兰', en: 'Lesser Poland' }, { cn: '西里西亚', en: 'Silesian' }, { cn: '大波兰', en: 'Greater Poland' }, { cn: '罗兹', en: 'Łódź' }, { cn: '喀尔巴阡山', en: 'Subcarpathian' }, { cn: '卢布林', en: 'Lublin' }, { cn: '波美拉尼亚', en: 'Pomeranian' }, { cn: '库亚维-波美拉尼亚', en: 'Kuyavian-Pomeranian' }, { cn: '卢布斯卡', en: 'Lubusz' }] },
  'BA': { capitalCn: '萨拉热窝', capitalEn: 'Sarajevo', provinces: [{ cn: '萨拉热窝', en: 'Sarajevo' }, { cn: '巴尼亚卢卡', en: 'Banja Luka' }, { cn: '图兹拉', en: 'Tuzla' }, { cn: '泽尼察', en: 'Zenica' }, { cn: '莫斯塔尔', en: 'Mostar' }, { cn: '比耶利纳', en: 'Bijeljina' }, { cn: '布尔奇科', en: 'Brčko' }, { cn: '多博伊', en: 'Dobo' }, { cn: '普里耶多尔', en: 'Prijedor' }, { cn: '泽帕', en: 'Žepa' }] },
  'DK': { capitalCn: '哥本哈根', capitalEn: 'Copenhagen', provinces: [{ cn: '首都大区', en: 'Capital Region' }, { cn: '中日德兰', en: 'Central Jutland' }, { cn: '北日德兰', en: 'North Jutland' }, { cn: '西兰岛', en: 'Zealand' }, { cn: '南丹麦', en: 'Southern Denmark' }, { cn: '奥胡斯', en: 'Aarhus' }, { cn: '欧登塞', en: 'Odense' }, { cn: '埃斯比约', en: 'Esbjerg' }, { cn: '兰德斯', en: 'Randers' }, { cn: '科灵', en: 'Kolding' }] },
  'RU': { capitalCn: '莫斯科', capitalEn: 'Moscow', provinces: [{ cn: '莫斯科', en: 'Moscow' }, { cn: '圣彼得堡', en: 'Saint Petersburg' }, { cn: '新西伯利亚', en: 'Novosibirsk' }, { cn: '叶卡捷琳堡', en: 'Yekaterinburg' }, { cn: '喀山', en: 'Kazan' }, { cn: '下诺夫哥罗德', en: 'Nizhny Novgorod' }, { cn: '萨马拉', en: 'Samara' }, { cn: '顿河畔罗斯托夫', en: 'Rostov-on-Don' }, { cn: '伏尔加格勒', en: 'Volgograd' }, { cn: '符拉迪沃斯托克', en: 'Vladivostok' }] },
  'VA': { capitalCn: '梵蒂冈城', capitalEn: 'Vatican City', provinces: [{ cn: '梵蒂冈城', en: 'Vatican City' }] },
  'FI': { capitalCn: '赫尔辛基', capitalEn: 'Helsinki', provinces: [{ cn: '新地区', en: 'Uusimaa' }, { cn: '北芬兰', en: 'Northern Ostrobothnia' }, { cn: '皮尔卡', en: 'Pirkanmaa' }, { cn: '北萨沃尼亚', en: 'North Savo' }, { cn: '西南芬兰', en: 'Southwest Finland' }, { cn: '中芬兰', en: 'Central Finland' }, { cn: '奥兰', en: 'Åland' }, { cn: '萨卡昆达', en: 'Satakunta' }, { cn: '坎塔海姆', en: 'Kanta-Häme' }, { cn: '拉普兰', en: 'Lappi' }] },
  'ME': { capitalCn: '波德戈里察', capitalEn: 'Podgorica', provinces: [{ cn: '波德戈里察', en: 'Podgorica' }, { cn: '尼克希奇', en: 'Nikšić' }, { cn: '新海尔采格', en: 'Herceg Novi' }, { cn: '布德va', en: 'Budva' }, { cn: '比耶洛波列', en: 'Bijelo Polje' }, { cn: '科托尔', en: 'Kotor' }, { cn: '巴尔的', en: 'Bar' }, { cn: '乌尔齐尼', en: 'Ulcinj' }, { cn: '别尔戈洛德', en: 'Berane' }, { cn: '达尼洛夫格勒', en: 'Danilovgrad' }] },
  'CZ': { capitalCn: '布拉格', capitalEn: 'Prague', provinces: [{ cn: '布拉格', en: 'Prague' }, { cn: '中 Bohemian', en: 'Central Bohemian' }, { cn: '南波希米亚', en: 'South Bohemian' }, { cn: '皮尔森', en: 'Plzeň' }, { cn: '卡罗维发利', en: 'Karlovy Vary' }, { cn: '拉贝河畔乌斯季', en: 'Ústí nad Labem' }, { cn: '利贝雷茨', en: 'Liberec' }, { cn: '赫拉德茨-克拉洛韦', en: 'Hradec Králové' }, { cn: '帕尔杜比采', en: 'Pardubice' }, { cn: '奥洛穆茨', en: 'Olomouc' }] },
  'XK': { capitalCn: '普里什蒂纳', capitalEn: 'Pristina', provinces: [{ cn: '普里什蒂纳', en: 'Pristina' }, { cn: '佩奇', en: 'Peć' }, { cn: '普里兹伦', en: 'Prizren' }, { cn: '米特罗维察', en: 'Mitrovica' }, { cn: '盖拉克', en: 'Gjakova' }, { cn: '苏瓦雷卡', en: 'Suhareka' }, { cn: 'Ferizaj', en: 'Ferizaj' }, { cn: '格jilan', en: 'Gjilan' }, { cn: 'Dragash', en: 'Dragash' }] },
  'HR': { capitalCn: '萨格勒布', capitalEn: 'Zagreb', provinces: [{ cn: '萨格勒布', en: 'Zagreb' }, { cn: '斯普利特-达尔马提亚', en: 'Split-Dalmatia' }, { cn: '里耶卡', en: 'Rijeka' }, { cn: '奥西jek', en: 'Osijek' }, { cn: '扎达尔', en: 'Zadar' }, { cn: '普拉', en: 'Pula' }, { cn: '斯拉沃尼亚布罗德', en: 'Slavonski Brod' }, { cn: '卡尔洛瓦茨', en: 'Karlovac' }, { cn: '瓦拉日丁', en: 'Varaždin' }, { cn: '希贝尼克', en: 'Šibenik' }] },
  'LV': { capitalCn: '里加', capitalEn: 'Riga', provinces: [{ cn: '里加', en: 'Riga' }, { cn: '陶格夫匹尔斯', en: 'Daugavpils' }, { cn: '利耶帕亚', en: 'Liepāja' }, { cn: '尤尔马拉', en: 'Jelgava' }, { cn: '文茨皮尔斯', en: 'Ventspils' }, { cn: '雷泽克内', en: 'Rēzekne' }, { cn: '瓦尔米耶拉', en: 'Valmiera' }, { cn: '耶尔加瓦', en: 'Jelgava' }, { cn: '古尔贝内', en: 'Kuldīga' }, { cn: '马多纳', en: 'Madona' }] },
  'LT': { capitalCn: '维尔纽斯', capitalEn: 'Vilnius', provinces: [{ cn: '维尔纽斯', en: 'Vilnius' }, { cn: '考纳斯', en: 'Kaunas' }, { cn: '克莱佩达', en: 'Klaipėda' }, { cn: '希奥利艾', en: 'Šiauliai' }, { cn: '帕内韦日斯', en: 'Panevėžys' }, { cn: '阿利图斯', en: 'Alytus' }, { cn: '马里扬泊列', en: 'Marijampolė' }, { cn: '乌捷纳', en: 'Utena' }, { cn: '阿尼克스트리', en: 'Aknīste' }, { cn: '比尔扎伊', en: 'Biržai' }] },
  'LI': { capitalCn: '瓦杜兹', capitalEn: 'Vaduz', provinces: [{ cn: '瓦杜兹', en: 'Vaduz' }, { cn: '沙恩', en: 'Schaan' }, { cn: '巴尔策斯', en: 'Balzers' }, { cn: '特里森', en: 'Triesen' }, { cn: '埃申', en: 'Eschen' }, { cn: '毛伦', en: 'Mauren' }, { cn: '甘普', en: 'Gamprin' }, { cn: '伯温', en: 'Ruggell' }, { cn: '施伦斯', en: 'Schlitzerland' }] },
  'LU': { capitalCn: '卢森堡城', capitalEn: 'Luxembourg City', provinces: [{ cn: '卢森堡', en: 'Luxembourg' }, { cn: '埃希特纳赫', en: 'Echternach' }, { cn: '迪基希', en: 'Diekirch' }, { cn: '格雷文马赫', en: 'Grevenmacher' }, { cn: '雷当日', en: 'Redange' }, { cn: '阿尔泽特河畔埃施', en: 'Esch-sur-Alzette' }, { cn: '卡佩伦', en: 'Capellen' }, { cn: '米迪', en: 'Mersch' }] },
  'RO': { capitalCn: '布加勒斯特', capitalEn: 'Bucharest', provinces: [{ cn: '布加勒斯特', en: 'Bucharest' }, { cn: '布拉索夫', en: 'Brașov' }, { cn: '克卢日-纳波卡', en: 'Cluj-Napoca' }, { cn: '康斯坦察', en: 'Constanța' }, { cn: '蒂米什瓦拉', en: 'Timișoara' }, { cn: '雅西', en: 'Iași' }, { cn: '克拉约瓦', en: 'Craiova' }, { cn: '加拉茨', en: 'Galați' }, { cn: '普洛耶什蒂', en: 'Ploiești' }, { cn: '奥拉迪亚', en: 'Oradea' }] },
  'MT': { capitalCn: '瓦莱塔', capitalEn: 'Valletta', provinces: [{ cn: '瓦莱塔', en: 'Valletta' }, { cn: '比尔基卡拉', en: 'Birkirkara' }, { cn: '科斯皮夸', en: 'Qormi' }, { cn: '姆西达', en: 'Msida' }, { cn: '斯利马', en: 'Sliema' }, { cn: '弗洛里亚纳', en: 'Floriana' }, { cn: '哈姆伦', en: 'Qrendi' }, { cn: '姆加巴', en: 'Mqgħab' }, { cn: '萨格雷特', en: 'Senglea' }] },
  'MD': { capitalCn: '基希讷乌', capitalEn: 'Chișinău', provinces: [{ cn: '基希讷乌', en: 'Chișinău' }, { cn: '蒂拉斯波尔', en: 'Tiraspol' }, { cn: '伯尔兹', en: 'Bălți' }, { cn: '宾杰里', en: 'Bender' }, { cn: '里布尼察', en: 'Rîbnița' }, { cn: '卡古尔', en: 'Cahul' }, { cn: '勒布诺瓦', en: 'Leova' }, { cn: '索罗卡', en: 'Soroca' }, { cn: '温季内', en: 'Ungheni' }, { cn: '科姆拉特', en: 'Comrat' }] },
  'MC': { capitalCn: '摩纳哥', capitalEn: 'Monaco', provinces: [{ cn: '蒙特卡洛', en: 'Monte Carlo' }, { cn: '摩纳哥城', en: 'Monaco-Ville' }, { cn: '拉孔达米讷', en: 'La Condamine' }, { cn: '丰维耶', en: 'Fontvieille' }, { cn: '莱鲁瓦尔', en: 'Les Revoires' }, { cn: '拉尔斯托', en: 'Larvotto' }, { cn: '蒙特卡洛', en: 'Monaco' }] },
  'NO': { capitalCn: '奥斯陆', capitalEn: 'Oslo', provinces: [{ cn: '奥斯陆', en: 'Oslo' }, { cn: '霍达兰', en: 'Hordaland' }, { cn: '阿克什胡斯', en: 'Akershus' }, { cn: '东福尔', en: 'Østfold' }, { cn: '迪拜斯科', en: 'Trøndelag' }, { cn: '霍拉格', en: 'Hordaland' }, { cn: '芬马克', en: 'Finnmark' }, { cn: '泰勒马克', en: 'Telemark' }, { cn: '松恩-菲尤拉讷', en: 'Sogn og Fjordane' }, { cn: '罗加兰', en: 'Rogaland' }] },
  'RS': { capitalCn: '贝尔格莱德', capitalEn: 'Belgrade', provinces: [{ cn: '贝尔格莱德', en: 'Belgrade' }, { cn: '诺维萨德', en: 'Novi Sad' }, { cn: '克拉古耶瓦茨', en: 'Kragujevac' }, { cn: '尼斯', en: 'Niš' }, { cn: '苏博蒂察', en: 'Subotica' }, { cn: '潘切沃', en: 'Pančevo' }, { cn: '查查克', en: 'Čačak' }, { cn: '克拉列沃', en: 'Kraljevo' }, { cn: '斯梅代雷沃', en: 'Smederevo' }, { cn: '莱斯科瓦茨', en: 'Leskovac' }] },
  'SM': { capitalCn: '圣马力诺', capitalEn: 'San Marino', provinces: [{ cn: '圣马力诺', en: 'San Marino' }, { cn: '塞拉瓦莱', en: 'Serravalle' }, { cn: '阿夸维瓦', en: 'Acquaviva' }, { cn: '博尔戈·马焦雷', en: 'Borgo Maggiore' }, { cn: '基乌萨诺', en: 'Chiesanuova' }, { cn: '多马尼亚诺', en: 'Domagnano' }, { cn: '法尔齐亚诺', en: 'Fiorentino' }, { cn: '蒙特贾尔迪诺', en: 'Montegiardino' }] },
  'SK': { capitalCn: '布拉迪斯拉发', capitalEn: 'Bratislava', provinces: [{ cn: '布拉迪斯拉发', en: 'Bratislava' }, { cn: '科希策', en: 'Košice' }, { cn: '普雷绍夫', en: 'Prešov' }, { cn: '日利纳', en: 'Žilina' }, { cn: '班斯卡-比斯特里察', en: 'Banská Bystrica' }, { cn: '尼特拉', en: 'Nitra' }, { cn: '特尔纳瓦', en: 'Trnava' }, { cn: '马丁', en: 'Martin' }, { cn: '波普拉德', en: 'Poprad' }, { cn: '兹沃伦', en: 'Zvolen' }] },
  'SI': { capitalCn: '卢布尔雅那', capitalEn: 'Ljubljana', provinces: [{ cn: '卢布尔雅那', en: 'Ljubljana' }, { cn: '马里博尔', en: 'Maribor' }, { cn: '科佩尔', en: 'Koper' }, { cn: '克拉尼', en: 'Kranj' }, { cn: '采列', en: 'Celje' }, { cn: '新戈里察', en: 'Nova Gorica' }, { cn: '卡姆尼克', en: 'Kamnik' }, { cn: '韦莱涅', en: 'Velenje' }, { cn: '诺沃梅斯托', en: 'Novo Mesto' }, { cn: '普图伊', en: 'Ptuj' }] },
  'UA': { capitalCn: '基辅', capitalEn: 'Kyiv', provinces: [{ cn: '基辅', en: 'Kyiv' }, { cn: '哈尔科夫', en: 'Kharkiv' }, { cn: '敖德萨', en: 'Odesa' }, { cn: '第聂伯罗', en: 'Dnipro' }, { cn: '顿涅茨克', en: 'Donetsk' }, { cn: '扎波罗热', en: 'Zaporizhzhia' }, { cn: '利沃夫', en: 'Lviv' }, { cn: '克里维里赫', en: 'Kryvyi Rih' }, { cn: '尼古拉耶夫', en: 'Mykolaiv' }, { cn: '马里乌波尔', en: 'Mariupol' }] },
  'GR': { capitalCn: '雅典', capitalEn: 'Athens', provinces: [{ cn: '阿提卡', en: 'Attica' }, { cn: '塞萨洛尼基', en: 'Thessaloniki' }, { cn: '中希腊', en: 'Central Greece' }, { cn: '克里特', en: 'Crete' }, { cn: '伊庇鲁斯', en: 'Epirus' }, { cn: '马其顿', en: 'Macedonia' }, { cn: '伯罗奔尼撒', en: 'Peloponnese' }, { cn: '色雷斯', en: 'Thrace' }, { cn: '爱奥尼亚', en: 'Ionian Islands' }, { cn: '爱琴海', en: 'Aegean Islands' }] },
  'ES': { capitalCn: '马德里', capitalEn: 'Madrid', provinces: [{ cn: '马德里', en: 'Madrid' }, { cn: '加泰罗尼亚', en: 'Catalonia' }, { cn: '安达卢西亚', en: 'Andalusia' }, { cn: '瓦伦西亚', en: 'Valencia' }, { cn: '加利西亚', en: 'Galicia' }, { cn: '卡斯蒂利亚-莱昂', en: 'Castile and León' }, { cn: '巴斯克', en: 'Basque Country' }, { cn: '阿斯图里亚斯', en: 'Asturias' }, { cn: '纳瓦拉', en: 'Navarre' }, { cn: '阿拉贡', en: 'Aragon' }] },
  'HU': { capitalCn: '布达佩斯', capitalEn: 'Budapest', provinces: [{ cn: '布达佩斯', en: 'Budapest' }, { cn: '佩奇', en: 'Pest' }, { cn: '包姚', en: 'Bács-Kiskun' }, { cn: '绍莫吉', en: 'Somogy' }, { cn: '费耶尔', en: 'Fejér' }, { cn: '科马罗姆', en: 'Komárom-Esztergom' }, { cn: '杰尔-莫松-肖普朗', en: 'Győr-Moson-Sopron' }, { cn: '维斯普雷姆', en: 'Veszprém' }, { cn: '巴兰尼亚', en: 'Baranya' }, { cn: '赫维什', en: 'Heves' }] },
  'SE': { capitalCn: '斯德哥尔摩', capitalEn: 'Stockholm', provinces: [{ cn: '斯德哥尔摩', en: 'Stockholm' }, { cn: '哥德堡', en: 'Gothenburg' }, { cn: '马尔默', en: 'Malmö' }, { cn: '乌普萨拉', en: 'Uppsala' }, { cn: '韦斯特罗斯', en: 'Västerås' }, { cn: '厄勒布鲁', en: 'Örebro' }, { cn: '林雪平', en: 'Linköping' }, { cn: '赫尔斯塔德', en: 'Helsingborg' }, { cn: '延雪平', en: 'Jönköping' }, { cn: '北雪平', en: 'Norrköping' }] },
};

async function main() {
  let countriesAdded = 0;
  let capitalsLinked = 0;

  for (const [code, data] of Object.entries(europeData)) {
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

    const targetProv = createdProvs.find(p => p.nameCn === data.capitalCn || p.nameEn?.toLowerCase() === data.capitalEn.toLowerCase());
    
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
