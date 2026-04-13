import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const asianProvinces: Record<string, { nameCn: string; nameEn: string }[]> = {
  'AF': [ // 阿富汗
    { nameCn: '喀布尔', nameEn: 'Kabul' },
    { nameCn: '坎大哈', nameEn: 'Kandahar' },
    { nameCn: '赫拉特', nameEn: 'Herat' },
    { nameCn: '马扎里沙里夫', nameEn: 'Mazar-i-Sharif' },
    { nameCn: '昆都士', nameEn: 'Kunduz' },
    { nameCn: '巴尔克', nameEn: 'Balkh' },
    { nameCn: '楠格哈尔', nameEn: 'Nangarhar' },
    { nameCn: '拉格曼', nameEn: 'Laghman' },
    { nameCn: '洛加尔', nameEn: 'Logar' },
    { nameCn: '瓦尔达克', nameEn: 'Wardak' },
  ],
  'AM': [ // 亚美尼亚
    { nameCn: '埃里温', nameEn: 'Yerevan' },
    { nameCn: '久姆里', nameEn: 'Gyumri' },
    { nameCn: '瓦纳佐尔', nameEn: 'Vanadzor' },
    { nameCn: '叶海格纳佐尔', nameEn: 'Vagharshapat' },
    { nameCn: '阿拉加措特恩', nameEn: 'Armavir' },
    { nameCn: '格加尔库尼', nameEn: 'Gegharkunik' },
    { nameCn: '科泰克', nameEn: 'Kotayk' },
    { nameCn: '洛里', nameEn: 'Lori' },
    { nameCn: '希拉克', nameEn: 'Shirak' },
    { nameCn: '休尼克', nameEn: 'Syunik' },
  ],
  'AZ': [ // 阿塞拜疆
    { nameCn: '巴库', nameEn: 'Baku' },
    { nameCn: '甘贾', nameEn: 'Ganja' },
    { nameCn: '明盖恰乌尔', nameEn: 'Mingechevir' },
    { nameCn: '希尔万', nameEn: 'Shirvan' },
    { nameCn: '纳希切万', nameEn: 'Nakhchivan' },
    { nameCn: '舍基', nameEn: 'Sheki' },
    { nameCn: '叶夫拉赫', nameEn: 'Yevlakh' },
    { nameCn: '卡舒', nameEn: 'Khash' },
    { nameCn: '阿布歇隆', nameEn: 'Absheron' },
    { nameCn: '萨穆赫', nameEn: 'Samukh' },
  ],
  'BH': [ // 巴林
    { nameCn: '首都省', nameEn: 'Capital' },
    { nameCn: '穆哈拉格', nameEn: 'Muharraq' },
    { nameCn: '北部省', nameEn: 'Northern' },
    { nameCn: '南部省', nameEn: 'Southern' },
    { nameCn: '中部省', nameEn: 'Central' },
    { nameCn: '西部省', nameEn: 'Western' },
    { nameCn: '里法', nameEn: 'Rifa' },
    { nameCn: '哈马德', nameEn: 'Hamad' },
    { nameCn: '伊萨镇', nameEn: 'Isa Town' },
    { nameCn: '乌姆纳萨姆', nameEn: 'Umm Nasr' },
  ],
  'BD': [ // 孟加拉国
    { nameCn: '达卡', nameEn: 'Dhaka' },
    { nameCn: '吉大港', nameEn: 'Chittagong' },
    { nameCn: '库尔纳', nameEn: 'Khulna' },
    { nameCn: '拉杰沙希', nameEn: 'Rajshahi' },
    { nameCn: '锡尔赫特', nameEn: 'Sylhet' },
    { nameCn: '朗布尔', nameEn: 'Rangpur' },
    { nameCn: '巴里萨尔', nameEn: 'Barisal' },
    { nameCn: '迈门辛', nameEn: 'Mymensingh' },
    { nameCn: '杰索尔', nameEn: 'Jessore' },
    { nameCn: '博古拉', nameEn: 'Bogra' },
  ],
  'BT': [ // 不丹
    { nameCn: '廷布', nameEn: 'Thimphu' },
    { nameCn: '帕罗', nameEn: 'Paro' },
    { nameCn: '普那卡', nameEn: 'Punakha' },
    { nameCn: '布姆唐', nameEn: 'Bumthang' },
    { nameCn: '楚卡', nameEn: 'Tsirang' },
    { nameCn: '达加纳', nameEn: 'Dagana' },
    { nameCn: '蒙特纳', nameEn: ' Mongena' },
    { nameCn: '佩玛加策', nameEn: 'Pemagatshel' },
    { nameCn: '萨姆德鲁普琼卡', nameEn: 'Samdrup Jongkhar' },
    { nameCn: '加萨', nameEn: 'Gasa' },
  ],
  'BN': [ // 文莱
    { nameCn: '文莱摩拉', nameEn: 'Brunei-Muara' },
    { nameCn: '淡布伦', nameEn: 'Temburong' },
    { nameCn: '都东', nameEn: 'Tutong' },
    { nameCn: '白拉奕', nameEn: 'Belait' },
  ],
  'KH': [ // 柬埔寨
    { nameCn: '金边', nameEn: 'Phnom Penh' },
    { nameCn: '暹粒', nameEn: 'Siem Reap' },
    { nameCn: '磅湛', nameEn: 'Kampong Cham' },
    { nameCn: '马德望', nameEn: 'Battambang' },
    { nameCn: '班迭棉吉', nameEn: 'Banteay Meanchey' },
    { nameCn: '西哈努克', nameEn: 'Sihanoukville' },
    { nameCn: '磅清扬', nameEn: 'Kampong Chhnang' },
    { nameCn: '磅士卑', nameEn: 'Kampong Speu' },
    { nameCn: '干丹', nameEn: 'Kandal' },
    { nameCn: '贡布', nameEn: 'Kampot' },
  ],
  'CY': [ // 塞浦路斯
    { nameCn: '尼科西亚', nameEn: 'Nicosia' },
    { nameCn: '利马索尔', nameEn: 'Limassol' },
    { nameCn: '拉纳卡', nameEn: 'Larnaca' },
    { nameCn: '法马古斯塔', nameEn: 'Famagusta' },
    { nameCn: '帕福斯', nameEn: 'Paphos' },
    { nameCn: '基里尼亚', nameEn: 'Kyrenia' },
    { nameCn: '阿莫霍斯托斯', nameEn: 'Morphou' },
    { nameCn: '莱夫卡', nameEn: 'Lefka' },
    { nameCn: '特罗多斯', nameEn: 'Troodos' },
    { nameCn: '利华达', nameEn: 'Larnaca' },
  ],
  'GE': [ // 格鲁吉亚
    { nameCn: '第比利斯', nameEn: 'Tbilisi' },
    { nameCn: '巴统', nameEn: 'Batumi' },
    { nameCn: '库塔伊西', nameEn: 'Kutaisi' },
    { nameCn: '鲁斯塔维', nameEn: 'Rustavi' },
    { nameCn: '苏呼米', nameEn: 'Sukhumi' },
    { nameCn: '茨欣瓦利', nameEn: 'Tskhinvali' },
    { nameCn: '波季', nameEn: 'Poti' },
    { nameCn: '哥里', nameEn: 'Gori' },
    { nameCn: '哈苏阿', nameEn: 'Khashuri' },
    { nameCn: '塞纳基', nameEn: 'Senaki' },
  ],
  'IR': [ // 伊朗
    { nameCn: '德黑兰', nameEn: 'Tehran' },
    { nameCn: '马什哈德', nameEn: 'Mashhad' },
    { nameCn: '伊斯法罕', nameEn: 'Isfahan' },
    { nameCn: '卡拉季', nameEn: 'Karaj' },
    { nameCn: '设拉子', nameEn: 'Shiraz' },
    { nameCn: '大不里士', nameEn: 'Tabriz' },
    { nameCn: '库姆', nameEn: 'Qom' },
    { nameCn: '阿瓦士', nameEn: 'Ahvaz' },
    { nameCn: '克尔曼沙阿', nameEn: 'Kermanshah' },
    { nameCn: '乌尔米耶', nameEn: 'Urmia' },
  ],
  'IQ': [ // 伊拉克
    { nameCn: '巴格达', nameEn: 'Baghdad' },
    { nameCn: '巴士拉', nameEn: 'Basra' },
    { nameCn: '摩苏尔', nameEn: 'Mosul' },
    { nameCn: '埃尔比勒', nameEn: 'Erbil' },
    { nameCn: '苏莱曼尼亚', nameEn: 'Sulaymaniyah' },
    { nameCn: '纳杰夫', nameEn: 'Najaf' },
    { nameCn: '卡尔巴拉', nameEn: 'Karbala' },
    { nameCn: '纳西里耶', nameEn: 'Nasiriyah' },
    { nameCn: '阿马拉', nameEn: 'Amarah' },
    { nameCn: '杜胡克', nameEn: 'Duhok' },
  ],
  'IL': [ // 以色列
    { nameCn: '耶路撒冷', nameEn: 'Jerusalem' },
    { nameCn: '特拉维夫', nameEn: 'Tel Aviv' },
    { nameCn: '海法', nameEn: 'Haifa' },
    { nameCn: '贝谢克', nameEn: 'Beersheba' },
    { nameCn: '阿什杜德', nameEn: 'Ashdod' },
    { nameCn: '阿什凯隆', nameEn: 'Ashkelon' },
    { nameCn: '里雄莱锡安', nameEn: 'Rishon LeZion' },
    { nameCn: '内坦亚', nameEn: 'Netanya' },
    { nameCn: '霍隆', nameEn: 'Holon' },
    { nameCn: '贝特谢安', nameEn: 'Beit Shemesh' },
  ],
  'JO': [ // 约旦
    { nameCn: '安曼', nameEn: 'Amman' },
    { nameCn: '扎尔卡', nameEn: 'Zarqa' },
    { nameCn: '伊尔比德', nameEn: 'Irbid' },
    { nameCn: '阿杰隆', nameEn: 'Ajloun' },
    { nameCn: '亚喀巴', nameEn: 'Aqaba' },
    { nameCn: '马安', nameEn: "Ma'an" },
    { nameCn: '塔菲拉', nameEn: 'Tafila' },
    { nameCn: '卡拉克', nameEn: 'Karak' },
    { nameCn: '马德巴', nameEn: 'Madaba' },
    { nameCn: '杰拉什', nameEn: 'Jerash' },
  ],
  'KZ': [ // 哈萨克斯坦
    { nameCn: '阿斯塔纳', nameEn: 'Astana' },
    { nameCn: '阿拉木图', nameEn: 'Almaty' },
    { nameCn: '希姆肯特', nameEn: 'Shymkent' },
    { nameCn: '卡拉干达', nameEn: 'Karaganda' },
    { nameCn: '阿克托别', nameEn: 'Aktobe' },
    { nameCn: '阿特劳', nameEn: 'Atyrau' },
    { nameCn: '巴甫洛达尔', nameEn: 'Pavlodar' },
    { nameCn: '乌斯季卡缅诺戈尔斯克', nameEn: 'Oskemen' },
    { nameCn: '塞米伊', nameEn: 'Semey' },
    { nameCn: '库斯塔奈', nameEn: 'Kostanay' },
  ],
  'KW': [ // 科威特
    { nameCn: '科威特城', nameEn: 'Kuwait City' },
    { nameCn: '哈瓦利', nameEn: 'Hawalli' },
    { nameCn: '法尔瓦尼亚', nameEn: 'Al Farwaniyah' },
    { nameCn: '穆巴拉克·卡比尔', nameEn: 'Mubarak Al-Kabeer' },
    { nameCn: '艾哈迈迪', nameEn: 'Ahmadi' },
    { nameCn: '贾赫拉', nameEn: 'Jahra' },
  ],
  'KG': [ // 吉尔吉斯斯坦
    { nameCn: '比什凯克', nameEn: 'Bishkek' },
    { nameCn: '奥什', nameEn: 'Osh' },
    { nameCn: '贾拉拉巴德', nameEn: 'Jalal-Abad' },
    { nameCn: '卡拉科尔', nameEn: 'Karakol' },
    { nameCn: '塔拉斯', nameEn: 'Talas' },
    { nameCn: '纳伦', nameEn: 'Naryn' },
    { nameCn: '巴特肯', nameEn: 'Batken' },
    { nameCn: '楚河', nameEn: 'Chuy' },
    { nameCn: '伊塞克湖', nameEn: 'Issyk-Kul' },
    { nameCn: '贾拉拉巴德州', nameEn: 'Jalal-Abad' },
  ],
  'LA': [ // 老挝
    { nameCn: '万象', nameEn: 'Vientiane' },
    { nameCn: '琅勃拉邦', nameEn: 'Luang Prabang' },
    { nameCn: '巴色', nameEn: 'Pakse' },
    { nameCn: '沙湾拿吉', nameEn: 'Savannakhet' },
    { nameCn: '他曲', nameEn: 'Thakhek' },
    { nameCn: '北汕', nameEn: 'Phongsali' },
    { nameCn: '会晒', nameEn: 'Houayxay' },
    { nameCn: '琅南塔', nameEn: 'Luang Namtha' },
    { nameCn: '沙耶武里', nameEn: 'Xayaboury' },
    { nameCn: '波乔', nameEn: 'Bokeo' },
  ],
  'LB': [ // 黎巴嫩
    { nameCn: '贝鲁特', nameEn: 'Beirut' },
    { nameCn: '的黎波里', nameEn: 'Tripoli' },
    { nameCn: '赛达', nameEn: 'Sidon' },
    { nameCn: '扎赫勒', nameEn: 'Zahle' },
    { nameCn: '提尔', nameEn: 'Tyre' },
    { nameCn: '巴卜达', nameEn: 'Baabda' },
    { nameCn: '朱拜勒', nameEn: 'Jbeil' },
    { nameCn: '阿卡', nameEn: 'Akkar' },
    { nameCn: '北', nameEn: 'North' },
    { nameCn: '黎巴嫩山', nameEn: 'Mount Lebanon' },
  ],
  'MV': [ // 马尔代夫
    { nameCn: '马累', nameEn: 'Malé' },
    { nameCn: '阿杜市', nameEn: 'Addu City' },
    { nameCn: '富阿穆拉格', nameEn: 'Fuvahmulah' },
  ],
  'MN': [ // 蒙古
    { nameCn: '乌兰巴托', nameEn: 'Ulaanbaatar' },
    { nameCn: '额尔登特', nameEn: 'Erdenet' },
    { nameCn: '达尔汗', nameEn: 'Darkhan' },
    { nameCn: '乔巴山', nameEn: 'Choibalsan' },
    { nameCn: '阿尔泰', nameEn: 'Altai' },
    { nameCn: '布尔干', nameEn: 'Bulgan' },
    { nameCn: '芒来', nameEn: 'Mongolia' },
    { nameCn: '科布多', nameEn: 'Khovd' },
    { nameCn: '乌兰固木', nameEn: 'Ulgii' },
    { nameCn: '中戈壁', nameEn: 'Dornogovi' },
  ],
  'MM': [ // 缅甸
    { nameCn: '内比都', nameEn: 'Naypyidaw' },
    { nameCn: '仰光', nameEn: 'Yangon' },
    { nameCn: '曼德勒', nameEn: 'Mandalay' },
    { nameCn: '勃固', nameEn: 'Bago' },
    { nameCn: '马圭', nameEn: 'Magway' },
    { nameCn: '实皆', nameEn: 'Sagaing' },
    { nameCn: '德林达依', nameEn: 'Tanintharyi' },
    { nameCn: '伊洛瓦底', nameEn: 'Ayeyarwady' },
    { nameCn: '克钦', nameEn: 'Kachin' },
    { nameCn: '克耶', nameEn: 'Kayah' },
  ],
  'NP': [ // 尼泊尔
    { nameCn: '加德满都', nameEn: 'Kathmandu' },
    { nameCn: '帕坦', nameEn: 'Lalitpur' },
    { nameCn: '巴克塔普尔', nameEn: 'Bhaktapur' },
    { nameCn: '尼泊尔根杰', nameEn: 'Nepalgunj' },
    { nameCn: '伊拉姆', nameEn: 'Ilam' },
    { nameCn: '贾纳克布尔', nameEn: 'Janakpur' },
    { nameCn: '博杰普尔', nameEn: 'Bhojpur' },
    { nameCn: '胡姆拉', nameEn: 'Humla' },
    { nameCn: '多尔帕', nameEn: 'Dolpa' },
    { nameCn: '木古里', nameEn: 'Makalu' },
  ],
  'KP': [ // 朝鲜
    { nameCn: '平壤', nameEn: 'Pyongyang' },
    { nameCn: '咸兴', nameEn: 'Hamhung' },
    { nameCn: '清津', nameEn: 'Chongjin' },
    { nameCn: '元山', nameEn: 'Wonsan' },
    { nameCn: '南浦', nameEn: 'Nampo' },
    { nameCn: '兴南', nameEn: 'Hungnam' },
    { nameCn: '北仓', nameEn: 'Pukchang' },
    { nameCn: '松林', nameEn: 'Songnim' },
    { nameCn: '海州', nameEn: 'Haeju' },
    { nameCn: '开城', nameEn: 'Kaesong' },
  ],
  'OM': [ // 阿曼
    { nameCn: '马斯喀特', nameEn: 'Muscat' },
    { nameCn: '塞拉莱', nameEn: 'Salalah' },
    { nameCn: '苏哈尔', nameEn: 'Sohar' },
    { nameCn: '尼兹瓦', nameEn: 'Nizwa' },
    { nameCn: '伊布里', nameEn: 'Ibri' },
    { nameCn: '苏尔', nameEn: 'Sur' },
    { nameCn: '巴赫拉', nameEn: 'Bahla' },
    { nameCn: '哈杰尔', nameEn: 'Hajar' },
    { nameCn: '达希莱', nameEn: 'Dakhiliyah' },
    { nameCn: '东北', nameEn: 'North Batinah' },
  ],
  'PK': [ // 巴基斯坦
    { nameCn: '伊斯兰堡', nameEn: 'Islamabad' },
    { nameCn: '卡拉奇', nameEn: 'Karachi' },
    { nameCn: '拉合尔', nameEn: 'Lahore' },
    { nameCn: '费萨拉巴德', nameEn: 'Faisalabad' },
    { nameCn: '拉瓦尔品第', nameEn: 'Rawalpindi' },
    { nameCn: '白沙瓦', nameEn: 'Peshawar' },
    { nameCn: '穆扎法拉巴德', nameEn: 'Muzaffarabad' },
    { nameCn: '奎达', nameEn: 'Quetta' },
    { nameCn: '阿伯塔巴德', nameEn: 'Abbottabad' },
    { nameCn: '萨希瓦尔', nameEn: 'Sahiwal' },
  ],
  'PS': [ // 巴勒斯坦
    { nameCn: '拉姆安拉', nameEn: 'Ramallah' },
    { nameCn: '加沙', nameEn: 'Gaza' },
    { nameCn: '希伯伦', nameEn: 'Hebron' },
    { nameCn: '纳布卢斯', nameEn: 'Nablus' },
    { nameCn: '杰宁', nameEn: 'Jenin' },
    { nameCn: '图勒凯尔姆', nameEn: 'Tulkarm' },
    { nameCn: '伯利恒', nameEn: 'Bethlehem' },
    { nameCn: '耶利哥', nameEn: 'Jericho' },
    { nameCn: '盖勒吉利耶', nameEn: 'Qalqilya' },
    { nameCn: '萨尔费特', nameEn: 'Salfit' },
  ],
  'QA': [ // 卡塔尔
    { nameCn: '多哈', nameEn: 'Doha' },
    { nameCn: '阿尔科尔', nameEn: 'Al Khor' },
    { nameCn: '沃克拉', nameEn: 'Al Wakrah' },
    { nameCn: '赖扬', nameEn: 'Al Rayyan' },
    { nameCn: '乌姆锡拉勒', nameEn: 'Umm Salal' },
    { nameCn: '北部', nameEn: 'Al Daayen' },
    { nameCn: '朱迈拉', nameEn: 'Al Jumaliyah' },
    { nameCn: '豪尔', nameEn: 'Al Khawr wa adh Dhakhil' },
    { nameCn: '穆艾兹', nameEn: 'Al Ghuwayriyah' },
    { nameCn: '杰里扬凯特', nameEn: 'Jariyan al Batnah' },
  ],
  'SA': [ // 沙特阿拉伯
    { nameCn: '利雅得', nameEn: 'Riyadh' },
    { nameCn: '吉达', nameEn: 'Jeddah' },
    { nameCn: '麦加', nameEn: 'Makkah' },
    { nameCn: '麦地那', nameEn: 'Madinah' },
    { nameCn: '达曼', nameEn: 'Dammam' },
    { nameCn: '塔伊夫', nameEn: 'Taif' },
    { nameCn: '布赖代', nameEn: 'Buraidah' },
    { nameCn: '海尔季', nameEn: 'Khobar' },
    { nameCn: '哈费尔巴廷', nameEn: 'Hafar al-Batin' },
    { nameCn: '纳季兰', nameEn: 'Najran' },
  ],
  'LK': [ // 斯里兰卡
    { nameCn: '科伦坡', nameEn: 'Colombo' },
    { nameCn: '康提', nameEn: 'Kandy' },
    { nameCn: '加勒', nameEn: 'Galle' },
    { nameCn: '贾夫纳', nameEn: 'Jaffna' },
    { nameCn: '努瓦拉埃利耶', nameEn: 'Nuwara Eliya' },
    { nameCn: '安伯朗戈德', nameEn: 'Ampara' },
    { nameCn: '巴杜勒', nameEn: 'Badulla' },
    { nameCn: '阿努拉德普勒', nameEn: 'Anuradhapura' },
    { nameCn: '波隆纳鲁沃', nameEn: 'Polonnaruwa' },
    { nameCn: '亭可马里', nameEn: 'Trincomalee' },
  ],
  'SY': [ // 叙利亚
    { nameCn: '大马士革', nameEn: 'Damascus' },
    { nameCn: '阿勒颇', nameEn: 'Aleppo' },
    { nameCn: '霍姆斯', nameEn: 'Homs' },
    { nameCn: '哈马', nameEn: 'Hama' },
    { nameCn: '拉塔基亚', nameEn: 'Latakia' },
    { nameCn: '代尔祖尔', nameEn: 'Deir ez-Zor' },
    { nameCn: '伊德利卜', nameEn: 'Idlib' },
    { nameCn: '哈塞克', nameEn: 'Hasakah' },
    { nameCn: '苏韦达', nameEn: 'As-Suwayda' },
    { nameCn: '德拉', nameEn: 'Daraa' },
  ],
  'TW': [ // 台湾
    { nameCn: '台北', nameEn: 'Taipei' },
    { nameCn: '新北', nameEn: 'New Taipei' },
    { nameCn: '桃园', nameEn: 'Taoyuan' },
    { nameCn: '台中', nameEn: 'Taichung' },
    { nameCn: '台南', nameEn: 'Tainan' },
    { nameCn: '高雄', nameEn: 'Kaohsiung' },
    { nameCn: '基隆', nameEn: 'Keelung' },
    { nameCn: '新竹', nameEn: 'Hsinchu' },
    { nameCn: '嘉义', nameEn: 'Chiayi' },
    { nameCn: '彰化', nameEn: 'Changhua' },
  ],
  'TJ': [ // 塔吉克斯坦
    { nameCn: '杜尚别', nameEn: 'Dushanbe' },
    { nameCn: '苦盏', nameEn: 'Khujand' },
    { nameCn: '库尔干秋别', nameEn: 'Kurgan-Tyube' },
    { nameCn: '科尔霍兹博伊', nameEn: 'Khorog' },
    { nameCn: '伊斯塔拉夫尚', nameEn: 'Istaravshan' },
    { nameCn: '图尔孙扎德', nameEn: 'Tursunzoda' },
    { nameCn: '瓦赫达特', nameEn: 'Vahdat' },
    { nameCn: '布赫塔尔', nameEn: 'Balkhi' },
    { nameCn: '舍尔科弗特', nameEn: 'Shahrinav' },
    { nameCn: '鲁达基', nameEn: 'Rudaki' },
  ],
  'TL': [ // 东帝汶
    { nameCn: '帝力', nameEn: 'Dili' },
    { nameCn: '包考', nameEn: 'Baucau' },
    { nameCn: '阿伊莱乌', nameEn: 'Aileu' },
    { nameCn: '苏艾', nameEn: 'Suai' },
    { nameCn: '利夸萨', nameEn: 'Lospalos' },
    { nameCn: '维克克', nameEn: 'Viqueque' },
    { nameCn: '马纳图托', nameEn: 'Manatuto' },
    { nameCn: '马纳努', nameEn: 'Manufahi' },
    { nameCn: '欧库西', nameEn: 'Oecussi' },
    { nameCn: ' Lautem', nameEn: 'Lautem' },
  ],
  'TR': [ // 土耳其
    { nameCn: '安卡拉', nameEn: 'Ankara' },
    { nameCn: '伊斯坦布尔', nameEn: 'Istanbul' },
    { nameCn: '伊兹密尔', nameEn: 'Izmir' },
    { nameCn: '布尔萨', nameEn: 'Bursa' },
    { nameCn: '安塔利亚', nameEn: 'Antalya' },
    { nameCn: '科贾埃利', nameEn: 'Kocaeli' },
    { nameCn: '萨姆松', nameEn: 'Samsun' },
    { nameCn: '阿达纳', nameEn: 'Adana' },
    { nameCn: '加济安泰普', nameEn: 'Gaziantep' },
    { nameCn: '科尼亚', nameEn: 'Konya' },
  ],
  'TM': [ // 土库曼斯坦
    { nameCn: '阿什哈巴德', nameEn: 'Ashgabat' },
    { nameCn: '土库曼纳巴特', nameEn: 'Turkmenabat' },
    { nameCn: '达沙古兹', nameEn: 'Dashoguz' },
    { nameCn: '马雷', nameEn: 'Mary' },
    { nameCn: '巴尔坎纳巴特', nameEn: 'Balkanabat' },
    { nameCn: '比特雷姆', nameEn: 'Bayramaly' },
    { nameCn: '谢尔赫加尔', nameEn: 'Serdar' },
    { nameCn: '阿瑙', nameEn: 'Anau' },
    { nameCn: '卡赞巴扎尔', nameEn: 'Kugitang' },
    { nameCn: '涅比特达格', nameEn: 'Nebitdag' },
  ],
  'AE': [ // 阿联酋
    { nameCn: '阿布扎比', nameEn: 'Abu Dhabi' },
    { nameCn: '迪拜', nameEn: 'Dubai' },
    { nameCn: '沙迦', nameEn: 'Sharjah' },
    { nameCn: '阿吉曼', nameEn: 'Ajman' },
    { nameCn: '富查伊拉', nameEn: 'Fujairah' },
    { nameCn: '哈伊马角', nameEn: 'Ras al-Khaimah' },
    { nameCn: '乌姆盖万', nameEn: 'Umm al-Quwain' },
  ],
  'UZ': [ // 乌兹别克斯坦
    { nameCn: '塔什干', nameEn: 'Tashkent' },
    { nameCn: '撒马尔罕', nameEn: 'Samarkand' },
    { nameCn: '布哈拉', nameEn: 'Bukhara' },
    { nameCn: '费尔干纳', nameEn: 'Fergana' },
    { nameCn: '努库斯', nameEn: 'Nukus' },
    { nameCn: '安集延', nameEn: 'Andijan' },
    { nameCn: '卡尔希', nameEn: 'Karshi' },
    { nameCn: '纳曼干', nameEn: 'Namangan' },
    { nameCn: '埃尔科', nameEn: 'Navoi' },
    { nameCn: '锡尔达里亚', nameEn: 'Syrdarya' },
  ],
  'VN': [ // 越南
    { nameCn: '河内', nameEn: 'Hanoi' },
    { nameCn: '胡志明市', nameEn: 'Ho Chi Minh City' },
    { nameCn: '海防', nameEn: 'Hai Phong' },
    { nameCn: '岘港', nameEn: 'Da Nang' },
    { nameCn: '顺化', nameEn: 'Hue' },
    { nameCn: '芹苴', nameEn: 'Can Tho' },
    { nameCn: '芽庄', nameEn: 'Nha Trang' },
    { nameCn: '大叻', nameEn: 'Da Lat' },
    { nameCn: '富国', nameEn: 'Phu Quoc' },
    { nameCn: '下龙湾', nameEn: 'Ha Long' },
  ],
  'YE': [ // 也门
    { nameCn: '萨那', nameEn: 'Sanaa' },
    { nameCn: '亚丁', nameEn: 'Aden' },
    { nameCn: '塔伊兹', nameEn: 'Taiz' },
    { nameCn: '荷台达', nameEn: 'Hodeida' },
    { nameCn: '伊博', nameEn: 'Ibb' },
    { nameCn: '扎马尔', nameEn: 'Dhamar' },
    { nameCn: '阿比扬', nameEn: 'Abyan' },
    { nameCn: '哈德拉毛', nameEn: 'Hadhramaut' },
    { nameCn: '迈赫维特', nameEn: 'Maqatir' },
    { nameCn: '萨达', nameEn: 'Saada' },
  ],
  'PH': [ // 菲律宾
    { nameCn: '马尼拉', nameEn: 'Metro Manila' },
    { nameCn: '宿务', nameEn: 'Cebu' },
    { nameCn: '达沃', nameEn: 'Davao' },
    { nameCn: '奎松', nameEn: 'Quezon City' },
    { nameCn: '卡卢坎', nameEn: 'Caloocan' },
    { nameCn: '达义', nameEn: 'Taguig' },
    { nameCn: '碧瑶', nameEn: 'Baguio' },
    { nameCn: '三宝颜', nameEn: 'Zamboanga' },
    { nameCn: '巴科洛德', nameEn: 'Bacolod' },
    { nameCn: '伊洛伊洛', nameEn: 'Iloilo' },
  ],
};

async function main() {
  const continent = await prisma.continent.findFirst({
    where: { nameEn: 'Asia' }
  });

  if (!continent) return;

  let provincesAdded = 0;
  let capitalsLinked = 0;

  for (const [countryCode, provinces] of Object.entries(asianProvinces)) {
    const country = await prisma.country.findFirst({
      where: { code: countryCode }
    });

    if (!country) {
      console.log(`Country not found: ${countryCode}`);
      continue;
    }

    const existingProvinces = await prisma.province.count({
      where: { countryId: country.id }
    });

    if (existingProvinces > 0) {
      console.log(`${country.nameCn}: Already has ${existingProvinces} provinces`);
      
      const capitalCity = await prisma.city.findFirst({
        where: { countryId: country.id }
      });
      
      if (capitalCity) {
        const matchingProvince = provinces.find(p => p.nameEn === capitalCity.nameEn);
        if (matchingProvince) {
          const province = await prisma.province.findFirst({
            where: {
              countryId: country.id,
              OR: [
                { nameCn: matchingProvince.nameCn },
                { nameEn: matchingProvince.nameEn }
              ]
            }
          });
          if (province && capitalCity.provinceId !== province.id) {
            await prisma.city.update({
              where: { id: capitalCity.id },
              data: { provinceId: province.id }
            });
            console.log(`  → Linked ${capitalCity.nameCn} to ${province.nameCn}`);
            capitalsLinked++;
          }
        }
      }
      continue;
    }

    for (const province of provinces) {
      await prisma.province.create({
        data: {
          countryId: country.id,
          nameCn: province.nameCn,
          nameEn: province.nameEn,
          sortOrder: 0
        }
      });
      provincesAdded++;
    }

    const capitalProvince = provinces.find(p => p.nameEn === country.capital);
    const city = await prisma.city.findFirst({
      where: { countryId: country.id }
    });

    if (city && capitalProvince) {
      const province = await prisma.province.findFirst({
        where: {
          countryId: country.id,
          OR: [
            { nameCn: capitalProvince.nameCn },
            { nameEn: capitalProvince.nameEn }
          ]
        }
      });

      if (province) {
        await prisma.city.update({
          where: { id: city.id },
          data: { provinceId: province.id }
        });
        console.log(`✓ ${country.nameCn}: ${provinces.length} provinces, ${city.nameCn} → ${province.nameCn}`);
      } else {
        console.log(`✓ ${country.nameCn}: ${provinces.length} provinces, ${city.nameCn} (province not found)`);
      }
    } else {
      console.log(`✓ ${country.nameCn}: ${provinces.length} provinces`);
    }
  }

  console.log(`\nDone! Added ${provincesAdded} provinces, linked ${capitalsLinked} capitals`);
}

main().finally(() => prisma.$disconnect());
