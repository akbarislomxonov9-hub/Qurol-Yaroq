export type WeaponCategory =
  | 'avtomat'
  | 'topponcha'
  | 'snayper'
  | 'ogir'
  | 'atom';

export type FinishId = 'standard' | 'chrome' | 'tactical' | 'gold' | 'xray';

export type EnvironmentId = 'studio' | 'range' | 'desert';

export type CameraPresetId = 'perspective' | 'side' | 'top' | 'front';

export type FireMode = 'semi' | 'auto';

export interface WeaponPartMeta {
  id: string;
  name: string;
  description: string;
  removable: boolean;
  isCore?: boolean;
  isMagazine?: boolean;
  isBolt?: boolean;
  isSlide?: boolean;
  isPump?: boolean;
  isTrigger?: boolean;
  isWarhead?: boolean;
}

export interface WeaponSpec {
  id: string;
  name: string;
  subtitle: string;
  category: WeaponCategory;
  year: string;
  origin: string;
  caliber: string;
  weightKg: string;
  lengthMm: string;
  magCapacity: number;
  fireModes: FireMode[];
  rpm: number;
  muzzleVelocity: string;
  effectiveRange: string;
  yieldLabel?: string;
  isAtomic?: boolean;
  isLauncher?: boolean;
  isPumpAction?: boolean;
  isBoltAction?: boolean;
  locksOpenOnEmpty?: boolean;
  description: string;
  parts: WeaponPartMeta[];
  muzzlePos: [number, number, number];
  ejectionPos: [number, number, number];
  cameraDistance: number;
  soundProfile:
    | 'ak'
    | 'ak74'
    | 'm4'
    | 'mp5'
    | 'scar'
    | 'svd'
    | 'pkm'
    | 'uzi'
    | 'glock'
    | 'deagle'
    | 'm9'
    | 'awp'
    | 'm82'
    | 'shotgun'
    | 'rpg'
    | 'm2hb'
    | 'javelin'
    | 'nuke_sm'
    | 'nuke_md'
    | 'nuke_lg';
}

export const CATEGORY_LABELS: Record<WeaponCategory, string> = {
  avtomat: 'Avtomatlar',
  topponcha: "To'pponchalar",
  snayper: 'Snayper va ov',
  ogir: "Og'ir qurollar",
  atom: 'Atom tarixi',
};

export const FINISH_LABELS: Record<FinishId, string> = {
  standard: 'Standart',
  chrome: 'Xrom po‘lat',
  tactical: 'Qora taktik',
  gold: 'Oltin',
  xray: 'Shaffof (X-Ray)',
};

export const ENV_LABELS: Record<EnvironmentId, string> = {
  studio: 'Studiyo',
  range: 'Poligon',
  desert: 'Sahro',
};

export const WEAPONS: WeaponSpec[] = [
  {
    id: 'ak47',
    name: 'AK-47',
    subtitle: 'Avtomat Kalashnikova (1947)',
    category: 'avtomat',
    year: '1947',
    origin: 'SSSR',
    caliber: '7.62×39 mm',
    weightKg: '3.47 kg',
    lengthMm: '880 mm',
    magCapacity: 30,
    fireModes: ['semi', 'auto'],
    rpm: 600,
    muzzleVelocity: '715 m/s',
    effectiveRange: '350 m',
    description:
      'Sodda tuzilishi, ishonchliligi va istalgan sharoitda ishlashi bilan dunyoga mashhur avtomat. Qopqoq va qo‘ndoqni olib tashlab ichki zatvor mexanizmini qismisiz sinash mumkin.',
    muzzlePos: [0.64, 0.045, 0],
    ejectionPos: [0.04, 0.055, 0.025],
    cameraDistance: 1.35,
    soundProfile: 'ak',
    parts: [
      { id: 'receiver', name: 'Stvol qutisi (Receiver)', description: 'Barcha asosiy mexanizmlar o‘rnatiladigan po‘lat korpus.', removable: false, isCore: true },
      { id: 'dust_cover', name: 'Changdan himoya qopqog‘i', description: 'Zatvor mexanizmini chang va loydan saqlaydi. Olib tashlanganda ichki harakat ko‘rinadi.', removable: true },
      { id: 'bolt_carrier', name: 'Zatvor ramasi va dastak', description: 'O‘qni stvolga kiritish va gilzani chiqarib tashlash vazifasini bajaradi.', removable: true, isBolt: true },
      { id: 'recoil_spring', name: 'Qaytaruvchi prujina', description: 'Zatvor orqaga qaytgandan so‘ng uni oldingi holatga itaradi.', removable: true },
      { id: 'barrel', name: 'Stvol va tormoz-kompensator', description: '7.62 mm o‘qni tezlashtirib, gaz chiqishini yo‘naltiradi.', removable: true },
      { id: 'gas_tube', name: 'Gaz quvuri', description: 'Stvoldan olingan porox gazlarini zatvor porsheniga yetkazadi.', removable: true },
      { id: 'handguard', name: 'Old yog‘och qoplama (Tsevy)', description: 'Qo‘lni qizib ketgan stvoldan himoya qiladi.', removable: true },
      { id: 'stock', name: 'Yog‘och qo‘ndoq', description: 'Otish paytida tepkini yelkaga teng taqsimlaydi.', removable: true },
      { id: 'grip', name: 'To‘pponcha dastagi', description: 'Qurolni mahkam ushlab turish uchun ergonomik dastak.', removable: true },
      { id: 'magazine', name: 'O‘qdon (30 ta o‘q)', description: 'Banan shaklidagi po‘lat o‘qdon. Olib tashlanganda bitta o‘q qolsa otish mumkin.', removable: true, isMagazine: true },
      { id: 'trigger_group', name: 'Tepki mexanizmi (USM)', description: 'Zarb beruvchi va tepki tutqichlar tizimi.', removable: true, isTrigger: true },
      { id: 'sights', name: 'Nishonga olish moslamalari', description: 'Old mushka va sozlanuvchan orqa tselik.', removable: true },
    ],
  },
  {
    id: 'ak74m',
    name: 'AK-74M',
    subtitle: 'Modernizatsiya qilingan avtomat (5.45 mm)',
    category: 'avtomat',
    year: '1991',
    origin: 'SSSR / Rossiya',
    caliber: '5.45×39 mm',
    weightKg: '3.40 kg',
    lengthMm: '943 mm',
    magCapacity: 30,
    fireModes: ['semi', 'auto'],
    rpm: 650,
    muzzleVelocity: '900 m/s',
    effectiveRange: '500 m',
    description:
      'Qora polimer yig‘iluvchan qo‘ndoq, ikki kamerali katta tormoz-kompensator va yuqori tezlikli 5.45 mm kalibrga ega zamonaviy Kalashnikov avtomati.',
    muzzlePos: [0.68, 0.044, 0],
    ejectionPos: [0.04, 0.055, 0.025],
    cameraDistance: 1.38,
    soundProfile: 'ak74',
    parts: [
      { id: 'receiver', name: 'Stvol qutisi (Receiver)', description: 'Yonlama optika relsli mustahkam po‘lat korpus.', removable: false, isCore: true },
      { id: 'dust_cover', name: 'Silliq himoya qopqog‘i', description: 'Ichki zatvor va prujinani yopuvchi po‘lat qopqoq.', removable: true },
      { id: 'bolt_carrier', name: 'Zatvor ramasi va porshen', description: '5.45 mm patronni kiritish va gilzani otib chiqarish.', removable: true, isBolt: true },
      { id: 'recoil_spring', name: 'Qaytaruvchi prujina', description: 'Tezkor siklni ta’minlovchi po‘lat spiral prujina.', removable: true },
      { id: 'barrel', name: 'Stvol va DTK kompensator', description: 'Ikki kamerali tormoz-kompensator tepkini keskin kamaytiradi.', removable: true },
      { id: 'gas_tube', name: 'Gaz quvuri', description: 'Gaz bosimini porshenga uzatuvchi quvur.', removable: true },
      { id: 'handguard', name: 'Qora polimer tsevy', description: 'Issiqlikdan himoyalovchi zamonaviy polimer qoplama.', removable: true },
      { id: 'stock', name: 'Yig‘iluvchan polimer qo‘ndoq', description: 'Yon tomonga buklanadigan qulay qo‘ndoq.', removable: true },
      { id: 'grip', name: 'Polimer dastak', description: 'Sirpanmaydigan teksturali boshqaruv dastagi.', removable: true },
      { id: 'magazine', name: 'Plum polimer o‘qdon (30 ta)', description: 'Yengil, shaffofroq olxo‘rirang 5.45 mm o‘qdon.', removable: true, isMagazine: true },
      { id: 'trigger_group', name: 'Tepki mexanizmi', description: 'Yakka va avtomatik otish selektori bilan bog‘langan blok.', removable: true, isTrigger: true },
      { id: 'sights', name: 'Nishon moslamalari', description: '1000 m gacha sozlanuvchi orqa tselik va mushka.', removable: true },
    ],
  },
  {
    id: 'm4a1',
    name: 'M4A1',
    subtitle: 'Taktik karabin',
    category: 'avtomat',
    year: '1994',
    origin: 'AQSh',
    caliber: '5.56×45 mm',
    weightKg: '3.01 kg',
    lengthMm: '838 mm',
    magCapacity: 30,
    fireModes: ['semi', 'auto'],
    rpm: 800,
    muzzleVelocity: '910 m/s',
    effectiveRange: '500 m',
    locksOpenOnEmpty: true,
    description:
      'Modulli Picatinny relslari va teleskopik qo‘ndoqqa ega zamonaviy karabin. Oxirgi o‘q otilganda zatvor orqa ochiq holatda qulflanadi.',
    muzzlePos: [0.58, 0.045, 0],
    ejectionPos: [0.04, 0.05, 0.025],
    cameraDistance: 1.25,
    soundProfile: 'm4',
    parts: [
      { id: 'lower_receiver', name: 'Pastki korpus', description: 'Tepki mexanizmi va o‘qdon shaxtasini o‘z ichiga olgan alyuminiy asos.', removable: false, isCore: true },
      { id: 'upper_receiver', name: 'Yuqori korpus', description: 'Picatinny relsli va gilza chiqarish oynali qism.', removable: true },
      { id: 'bolt_carrier', name: 'Zatvor guruhi (BCG)', description: 'O‘qni stvolga yuborib, avtomatik qayta o‘qlaydigan ichki blok.', removable: true, isBolt: true },
      { id: 'handguard', name: 'Relsli tsevy (Quad-Rail)', description: 'Stvolni o‘rab turuvchi sovutuvchi va aksessuarlar o‘rnatiladigan qism.', removable: true },
      { id: 'barrel', name: 'Stvol va olov so‘ndirgich', description: '5.56 mm yuqori aniqlikdagi stvol.', removable: true },
      { id: 'stock', name: 'Teleskopik qo‘ndoq', description: 'Uzunligi sozlanadigan yengil polimer qo‘ndoq.', removable: true },
      { id: 'grip', name: 'Asosiy dastak', description: 'Taktik teksturali boshqaruv dastagi.', removable: true },
      { id: 'foregrip', name: 'Old vertikal tutqich', description: 'Avtomatik otishda qurolni barqaror ushlash uchun.', removable: true },
      { id: 'optic', name: 'Kollimator nishoni', description: 'Tez nishonga olish uchun qizil nuqtali optik moslama.', removable: true },
      { id: 'magazine', name: 'STANAG o‘qdon (30 ta)', description: 'Alyuminiy/polimer standart karabin o‘qdoni.', removable: true, isMagazine: true },
      { id: 'trigger_group', name: 'Tepki', description: 'O‘q uzish boshqaruv tutqichi.', removable: true, isTrigger: true },
    ],
  },
  {
    id: 'mp5',
    name: 'HK MP5',
    subtitle: 'Pistolet-pulemyot',
    category: 'avtomat',
    year: '1966',
    origin: 'Germaniya',
    caliber: '9×19 mm',
    weightKg: '2.54 kg',
    lengthMm: '680 mm',
    magCapacity: 30,
    fireModes: ['semi', 'auto'],
    rpm: 800,
    muzzleVelocity: '400 m/s',
    effectiveRange: '200 m',
    description:
      'Yopiq zatvor tizimi va yuqori aniqligi bilan mashhur bo‘lgan ixcham pistolet-pulemyot. Ovoz pasaytirgich (glushitel) bilan jihozlangan.',
    muzzlePos: [0.56, 0.045, 0],
    ejectionPos: [0.03, 0.048, 0.024],
    cameraDistance: 1.15,
    soundProfile: 'mp5',
    parts: [
      { id: 'receiver', name: 'Asosiy po‘lat korpus', description: 'Shtamplangan po‘lat quti va nishon barabanining asosi.', removable: false, isCore: true },
      { id: 'bolt_carrier', name: 'Rolikli zatvor', description: 'MP5 ning yumshoq tepkini ta’minlovchi ichki zatvori.', removable: true, isBolt: true },
      { id: 'lower_grip', name: 'Pastki polimer blok', description: 'Tepki, saqlagich va dastakni birlashtiruvchi modul.', removable: true, isTrigger: true },
      { id: 'handguard', name: 'Ribbed tsevy', description: 'Old tomondagi qulay polimer ushlagich.', removable: true },
      { id: 'barrel', name: 'Stvol', description: '9 mm o‘qlar uchun qisqa aniqlik stvoli.', removable: true },
      { id: 'suppressor', name: 'Ovoz pasaytirgich', description: 'Otish tovushi va olovini keskin kamaytiradi.', removable: true },
      { id: 'stock', name: 'Yig‘iluvchan qo‘ndoq', description: 'Tortiladigan metall tayanchlar va rezina yostiqcha.', removable: true },
      { id: 'magazine', name: 'Egri o‘qdon (30 ta)', description: '9×19 mm patronlar uchun po‘lat o‘qdon.', removable: true, isMagazine: true },
      { id: 'sights', name: 'Barabanli tselik', description: 'To‘rt pozitsiyali aylana dioptrik nishon.', removable: true },
    ],
  },
  {
    id: 'scarh',
    name: 'FN SCAR-H',
    subtitle: 'Og‘ir taktik avtomat',
    category: 'avtomat',
    year: '2009',
    origin: 'Belgiya',
    caliber: '7.62×51 mm',
    weightKg: '3.58 kg',
    lengthMm: '997 mm',
    magCapacity: 20,
    fireModes: ['semi', 'auto'],
    rpm: 625,
    muzzleVelocity: '714 m/s',
    effectiveRange: '600 m',
    locksOpenOnEmpty: true,
    description:
      'Qumrang (FDE) monolit korpusli va kuchli 7.62 NATO kalibrli modulli avtomat. Yig‘iluvchan qo‘ndoq va optik nishonga ega.',
    muzzlePos: [0.64, 0.045, 0],
    ejectionPos: [0.05, 0.052, 0.028],
    cameraDistance: 1.35,
    soundProfile: 'scar',
    parts: [
      { id: 'upper_receiver', name: 'Monolit yuqori korpus', description: 'Yaxlit alyuminiy profil va ustki rels.', removable: false, isCore: true },
      { id: 'lower_receiver', name: 'Polimer pastki blok', description: 'O‘qdon shaxtasi va dastak bloki.', removable: true, isTrigger: true },
      { id: 'bolt_carrier', name: 'Zatvor va dastak', description: 'Ikki tomonga o‘rnatilishi mumkin bo‘lgan o‘qlash dastagi.', removable: true, isBolt: true },
      { id: 'barrel', name: 'Tez almashuvchi stvol', description: 'Kompensatorli og‘ir stvol.', removable: true },
      { id: 'stock', name: 'Qatlamali qo‘ndoq', description: 'Yonoq tayanchi balandligi sozlanadigan qo‘ndoq.', removable: true },
      { id: 'optic', name: 'Taktik optik nishon', description: 'O‘rta masofaga mo‘ljallangan kattalashtiruvchi nishon.', removable: true },
      { id: 'magazine', name: 'To‘g‘ri o‘qdon (20 ta)', description: '7.62×51 mm NATO patronli qutisimon o‘qdon.', removable: true, isMagazine: true },
      { id: 'grip', name: 'Dastak', description: 'Ergonomik boshqaruv tutqichi.', removable: true },
    ],
  },
  {
    id: 'glock17',
    name: 'Glock 17',
    subtitle: 'Yarim avtomatik to‘pponcha',
    category: 'topponcha',
    year: '1982',
    origin: 'Avstriya',
    caliber: '9×19 mm',
    weightKg: '0.62 kg',
    lengthMm: '204 mm',
    magCapacity: 17,
    fireModes: ['semi'],
    rpm: 350,
    muzzleVelocity: '375 m/s',
    effectiveRange: '50 m',
    locksOpenOnEmpty: true,
    description:
      'Polimer ramkali xizmat to‘pponchasi. O‘q tugaganda zatvor (slide) orqa holatda ochiq qulflanib, ichki stvol ochilib qoladi.',
    muzzlePos: [0.18, 0.085, 0],
    ejectionPos: [0.02, 0.095, 0.018],
    cameraDistance: 0.62,
    soundProfile: 'glock',
    parts: [
      { id: 'frame', name: 'Polimer ramka', description: 'Yengil va zarbaga chidamli tutqich hamda ostki rels.', removable: false, isCore: true },
      { id: 'slide', name: 'Po‘lat zatvor (Slide)', description: 'O‘q otilganda orqaga harakatlanuvchi yuqori qism.', removable: true, isSlide: true },
      { id: 'barrel', name: 'Ichki stvol', description: 'Yopiq holatda zatvor ichida joylashgan kalibrli stvol.', removable: true },
      { id: 'recoil_spring', name: 'Qaytaruvchi prujina', description: 'Stvol ostidagi zarbani yumshatuvchi prujina.', removable: true },
      { id: 'magazine', name: 'Ikki qatorli o‘qdon (17 ta)', description: 'Metall o‘zakli polimer o‘qdon.', removable: true, isMagazine: true },
      { id: 'trigger_group', name: 'Xavfsiz tepki (Safe Action)', description: 'Ichki saqlagichli mashhur Glock tepkisi.', removable: true, isTrigger: true },
      { id: 'sights', name: 'Trityum nishonlar', description: 'Oq konturli oddiy va tezkor nishon nuqtalari.', removable: true },
    ],
  },
  {
    id: 'deagle',
    name: 'Desert Eagle',
    subtitle: 'Yirik kalibrli to‘pponcha (.50 AE)',
    category: 'topponcha',
    year: '1983',
    origin: 'AQSh / Isroil',
    caliber: '.50 AE (12.7 mm)',
    weightKg: '1.99 kg',
    lengthMm: '273 mm',
    magCapacity: 7,
    fireModes: ['semi'],
    rpm: 210,
    muzzleVelocity: '470 m/s',
    effectiveRange: '100 m',
    locksOpenOnEmpty: true,
    description:
      'Gaz bilan ishlovchi noyob tizimga va uchburchak shaklidagi ulkan stvolga ega afsonaviy to‘pponcha. Oxirgi o‘qdan keyin orqa zatvor ochiq qoladi.',
    muzzlePos: [0.24, 0.09, 0],
    ejectionPos: [0.0, 0.1, 0.02],
    cameraDistance: 0.72,
    soundProfile: 'deagle',
    parts: [
      { id: 'frame', name: 'Kuchaytirilgan ramka', description: 'Katta kalibr tepkisiga bardoshli og‘ir po‘lat korpus.', removable: false, isCore: true },
      { id: 'barrel', name: 'Uchburchak stvol', description: 'Ustida Weaver relsi bo‘lgan mahkamlangan massiv stvol.', removable: true },
      { id: 'slide', name: 'Orqa ochiq zatvor', description: 'Faqat orqa qismda harakatlanadigan og‘ir zatvor.', removable: true, isSlide: true },
      { id: 'recoil_spring', name: 'Qo‘sh qaytaruvchi prujina', description: 'Kuchli impulsni yutuvchi ikki yonlama prujina.', removable: true },
      { id: 'grip', name: 'Keng rezina qoplama', description: 'Katta dastakni qulay ushlash uchun.', removable: true },
      { id: 'magazine', name: 'O‘qdon (7 ta .50 AE)', description: 'Yirik patronlar uchun bir qatorli po‘lat o‘qdon.', removable: true, isMagazine: true },
      { id: 'trigger_group', name: 'Tepki va kurok', description: 'Ochiq kurokli zarb mexanizmi.', removable: true, isTrigger: true },
    ],
  },
  {
    id: 'svd',
    name: 'SVD Dragunov',
    subtitle: 'Yarim avtomatik snayper miltig‘i',
    category: 'snayper',
    year: '1963',
    origin: 'SSSR',
    caliber: '7.62×54 mm R',
    weightKg: '4.30 kg',
    lengthMm: '1225 mm',
    magCapacity: 10,
    fireModes: ['semi'],
    rpm: 300,
    muzzleVelocity: '830 m/s',
    effectiveRange: '800 m',
    locksOpenOnEmpty: true,
    description:
      'Mashhur PSO-1 optik nishoni, uzun yorig‘li olov so‘ndirgich va teshikli yog‘och qo‘ndoqqa ega yarim avtomatik snayper miltig‘i.',
    muzzlePos: [0.84, 0.048, 0],
    ejectionPos: [0.04, 0.056, 0.028],
    cameraDistance: 1.72,
    soundProfile: 'svd',
    parts: [
      { id: 'receiver', name: 'Uzun po‘lat stvol qutisi', description: 'Frezalangan og‘ir korpus va yonlama optika o‘rni.', removable: false, isCore: true },
      { id: 'dust_cover', name: 'Himoya qopqog‘i', description: 'Qaytaruvchi mexanizmni yopib turuvchi silliq qopqoq.', removable: true },
      { id: 'bolt_carrier', name: 'Zatvor ramasi', description: 'Har bir o‘qdan so‘ng tezda qayta o‘qlanuvchi yengil zatvor.', removable: true, isBolt: true },
      { id: 'barrel', name: 'Uzun stvol va olov so‘ndirgich', description: '7.62×54 mm R uzoq masofa stvoli.', removable: true },
      { id: 'handguard', name: 'Ventilyatsiyali yog‘och tsevy', description: 'Sovutish tirqishlariga ega ikki qismli yog‘och qoplama.', removable: true },
      { id: 'stock', name: 'Skeletli yog‘och qo‘ndoq', description: 'Yonoq tayanchi bilan jihozlangan afsonaviy qo‘ndoq.', removable: true },
      { id: 'scope', name: 'PSO-1 optik nishon (4×24)', description: 'Masofa o‘lchash to‘riga ega klassik snayper optikasi.', removable: true },
      { id: 'magazine', name: 'Qutisimon o‘qdon (10 ta)', description: '7.62×54 mm R patronlar uchun shtamplangan o‘qdon.', removable: true, isMagazine: true },
      { id: 'trigger_group', name: 'Tepki mexanizmi', description: 'Aniq va ravon ishlaydigan snayper tepkisi.', removable: true, isTrigger: true },
    ],
  },
  {
    id: 'awp',
    name: 'AWP (L96A1)',
    subtitle: 'Snayper miltig‘i',
    category: 'snayper',
    year: '1986',
    origin: 'Buyuk Britaniya',
    caliber: '7.62×51 mm / .338',
    weightKg: '6.50 kg',
    lengthMm: '1180 mm',
    magCapacity: 10,
    fireModes: ['semi'],
    rpm: 45,
    muzzleVelocity: '850 m/s',
    effectiveRange: '1100 m',
    isBoltAction: true,
    description:
      'Uzoq masofalarga yuqori aniqlik bilan otuvchi bo‘ylama-aylanuvchi zatvorli miltiq. Har bir o‘qdan keyin zatvor aylanib gilzani chiqaradi.',
    muzzlePos: [0.85, 0.055, 0],
    ejectionPos: [0.02, 0.068, 0.03],
    cameraDistance: 1.75,
    soundProfile: 'awp',
    parts: [
      { id: 'chassis', name: 'Zaytunrang shassi va qo‘ndoq', description: 'Alyuminiy o‘zakli, bosh barmoq teshikli mustahkam korpus.', removable: false, isCore: true },
      { id: 'receiver', name: 'Po‘lat stvol qutisi', description: 'Zatvor va optik nishon mahkamlanadigan markaziy blok.', removable: true },
      { id: 'bolt', name: 'Bo‘ylama zatvor dastagi', description: 'Qo‘lda ochilib-yopiluvchi aniqlik zatvori.', removable: true, isBolt: true },
      { id: 'barrel', name: 'Og‘ir erkin stvol', description: 'Tebranishni kamaytiruvchi tormozli qalin stvol.', removable: true },
      { id: 'scope', name: 'Optik nishon (10×42)', description: 'Uzoq masofani tiniq ko‘rsatuvchi ko‘p linzali optika.', removable: true },
      { id: 'bipod', name: 'Ikki oyoqli tayanch (Bipod)', description: 'Yotib otishda mukammal barqarorlik beradi.', removable: true },
      { id: 'magazine', name: 'O‘qdon (10 ta o‘q)', description: 'Katta kalibrli patronlar uchun qutisimon o‘qdon.', removable: true, isMagazine: true },
      { id: 'cheek_pad', name: 'Yonoq tayanchi', description: 'Ko‘z optika o‘qiga aniq tushishi uchun sozlanadi.', removable: true },
      { id: 'trigger_group', name: 'Tepki', description: 'Yengil va sezgir sport tepkisi.', removable: true, isTrigger: true },
    ],
  },
  {
    id: 'm870',
    name: 'Remington M870',
    subtitle: 'Pompa harakatli miltiq',
    category: 'snayper',
    year: '1950',
    origin: 'AQSh',
    caliber: '12 kalibr (12 Gauge)',
    weightKg: '3.20 kg',
    lengthMm: '1050 mm',
    magCapacity: 6,
    fireModes: ['semi'],
    rpm: 65,
    muzzleVelocity: '410 m/s',
    effectiveRange: '50 m',
    isPumpAction: true,
    description:
      'Yong‘oq yog‘ochidan ishlangan klassik pompa harakatli ov va taktik miltiq. Har zarbadan keyin oldingi tsevy orqaga tortilib yangi patron kiritiladi.',
    muzzlePos: [0.76, 0.055, 0],
    ejectionPos: [0.05, 0.06, 0.028],
    cameraDistance: 1.55,
    soundProfile: 'shotgun',
    parts: [
      { id: 'receiver', name: 'Po‘lat korpus', description: 'Patron beruvchi va zatvor joylashgan yaxlit po‘lat blok.', removable: false, isCore: true },
      { id: 'barrel', name: '12 kalibrli stvol', description: 'Qalin devorli silliq ichki stvol.', removable: true },
      { id: 'mag_tube', name: 'Quvurli o‘qdon (6 ta)', description: 'Stvol ostidagi uzun quvurli o‘qdon.', removable: true, isMagazine: true },
      { id: 'pump', name: 'Pompa tutqichi (Tsevy)', description: 'Oldinga-orqaga tortib o‘qlash vazifasini bajaradi.', removable: true, isPump: true },
      { id: 'bolt', name: 'Xromlangan zatvor', description: 'Gilzani chiqarish oynasidan ko‘rinib turadi.', removable: true, isBolt: true },
      { id: 'stock', name: 'Yong‘oq qo‘ndoq', description: 'Klassik egri yog‘och qo‘ndoq va rezina orqa qism.', removable: true },
      { id: 'trigger_group', name: 'Tepki guruhi', description: 'Tepki qavsli zarb mexanizmi.', removable: true, isTrigger: true },
    ],
  },
  {
    id: 'rpg7',
    name: 'RPG-7',
    subtitle: 'Granatomyot (Tarixiy eksponat)',
    category: 'ogir',
    year: '1961',
    origin: 'SSSR',
    caliber: '40 mm (PG-7V)',
    weightKg: '6.30 kg',
    lengthMm: '950 mm',
    magCapacity: 1,
    fireModes: ['semi'],
    rpm: 6,
    muzzleVelocity: '295 m/s',
    effectiveRange: '300 m',
    isLauncher: true,
    description:
      'Zirhli texnikaga qarshi ko‘chma reaktiv granatomyot. Sinov paytida snaryad tutunli iz qoldirib nishon tomon uchadi va orqa diffuzordan alanga chiqadi.',
    muzzlePos: [0.78, 0.04, 0],
    ejectionPos: [-0.62, 0.04, 0],
    cameraDistance: 1.75,
    soundProfile: 'rpg',
    parts: [
      { id: 'tube', name: 'Uchirish trubasi', description: 'Asosiy po‘lat truba va orqa kengaytiruvchi diffuzor.', removable: false, isCore: true },
      { id: 'heat_shield', name: 'Issiqlik qoplamasi', description: 'Foydalanuvchi yelkasini qizishdan himoyalovchi yog‘och qoplama.', removable: true },
      { id: 'warhead', name: 'PG-7V o‘q boshchasi', description: 'Reaktiv dvigatelli va stabilizatorli sinov snaryadi.', removable: true, isWarhead: true },
      { id: 'optic', name: 'PGO-7 optik nishon', description: 'Masofa shkalali yonlama optika.', removable: true },
      { id: 'grips', name: 'Ikki tutqich va tepki', description: 'Oldingi barqarorlik tutqichi va zarb boshqaruvi.', removable: true, isTrigger: true },
      { id: 'sights', name: 'Mexanik nishonlar', description: 'Zaxira yig‘iluvchi old va orqa nishonlar.', removable: true },
    ],
  },
  {
    id: 'little_boy',
    name: 'Little Boy',
    subtitle: 'Tarixiy muzey eksponati (1945)',
    category: 'atom',
    year: '1945',
    origin: 'AQSh (Tarixiy arxiv)',
    caliber: 'Tarixiy maket',
    weightKg: '4 400 kg',
    lengthMm: '3 000 mm',
    magCapacity: 1,
    fireModes: ['semi'],
    rpm: 0,
    muzzleVelocity: '—',
    effectiveRange: 'Tarixiy eksponat',
    yieldLabel: '15 kilotonna (Tarixiy ma’lumot)',
    isAtomic: true,
    description:
      '1945-yilgi tarixiy aviatsiya eksponatining tashqi 3D muzey modeli. To‘liq sahro sinov sikli: hisob, sirena, parashyutda tushish, chaqnash, zarba to‘lqini, qo‘ziqorin buluti va kuygan krater.',
    muzzlePos: [0, 0, 0],
    ejectionPos: [0, 0, 0],
    cameraDistance: 2.35,
    soundProfile: 'nuke_sm',
    parts: [
      { id: 'casing', name: 'Tashqi po‘lat korpus', description: 'Tarixiy silindrsimon tashqi qobiq va mahkamlash halqalari.', removable: false, isCore: true },
      { id: 'nose_fairing', name: 'Old aerodinamik qopqoq', description: 'Havo qarshiligini kamaytiruvchi old yumaloq qobiq.', removable: true },
      { id: 'tail_fins', name: 'Dum stabilizator qanotlari', description: 'Parvoz paytida muvozanatni saqlovchi qutisimon dum qismi.', removable: true },
      { id: 'suspension_lugs', name: 'Osish ilgaklari', description: 'Eksponatni tashish va osish uchun tarixiy metall ilgaklar.', removable: true },
      { id: 'inner_zone_front', name: 'Konseptual old bo‘lma (Muzey)', description: 'Ta’limiy maqsadda umumlashtirilgan ramziy ichki hajm.', removable: true },
      { id: 'inner_zone_rear', name: 'Konseptual orqa bo‘lma (Muzey)', description: 'Ta’limiy maqsadda umumlashtirilgan ramziy ichki blok.', removable: true },
    ],
  },
  {
    id: 'fat_man',
    name: 'Fat Man',
    subtitle: 'Tarixiy muzey eksponati (1945)',
    category: 'atom',
    year: '1945',
    origin: 'AQSh (Tarixiy arxiv)',
    caliber: 'Tarixiy maket',
    weightKg: '4 670 kg',
    lengthMm: '3 250 mm',
    magCapacity: 1,
    fireModes: ['semi'],
    rpm: 0,
    muzzleVelocity: '—',
    effectiveRange: 'Tarixiy eksponat',
    yieldLabel: '21 kilotonna (Tarixiy ma’lumot)',
    isAtomic: true,
    description:
      'Sariq rangli tomchisimon shakli bilan tarixda qolgan eksponatning 3D muzey nusxasi. Faqat tashqi aerodinamik korpus va to‘liq sahro sinov vizual simulyatsiyasi berilgan.',
    muzzlePos: [0, 0, 0],
    ejectionPos: [0, 0, 0],
    cameraDistance: 2.35,
    soundProfile: 'nuke_md',
    parts: [
      { id: 'hull', name: 'Elliptik tashqi qobiq', description: 'Boltlar bilan birlashtirilgan ikki yarim shar shaklidagi sariq korpus.', removable: false, isCore: true },
      { id: 'equator_ring', name: 'Markaziy ulanish halqasi', description: 'Old va orqa qobiqni bog‘lab turuvchi boltli halqa.', removable: true },
      { id: 'tail_shroud', name: 'Qutisimon dum stabilizatori', description: 'Alyuminiy ramkali to‘rtburchak dum qismi.', removable: true },
      { id: 'nose_cap', name: 'Old datchik qopqog‘i', description: 'Tashqi muzey antennalari joylashgan old qism.', removable: true },
      { id: 'inner_sphere', name: 'Ramziy markaziy sfera (Muzey)', description: 'Faqat umumiy hajmni ko‘rsatuvchi ta’limiy ichki sharchalar.', removable: true },
    ],
  },
  {
    id: 'tsar_bomba',
    name: 'Tsar Bomba (AN602)',
    subtitle: 'Eng yirik tarixiy sinov maketi (1961)',
    category: 'atom',
    year: '1961',
    origin: 'SSSR (Tarixiy arxiv)',
    caliber: 'Tarixiy maket',
    weightKg: '27 000 kg',
    lengthMm: '8 000 mm',
    magCapacity: 1,
    fireModes: ['semi'],
    rpm: 0,
    muzzleVelocity: '—',
    effectiveRange: 'Tarixiy eksponat',
    yieldLabel: '50 megatonna (Tarixiy ma’lumot)',
    isAtomic: true,
    description:
      'Insoniyat tarixidagi eng yirik sinov eksponati — AN602 ning masshtabli tashqi 3D muzey modeli. Parashyutli tushish, qo‘sh chaqnash, ulkan qo‘ziqorin buluti va zarba to‘lqini namoyishi.',
    muzzlePos: [0, 0, 0],
    ejectionPos: [0, 0, 0],
    cameraDistance: 2.9,
    soundProfile: 'nuke_lg',
    parts: [
      { id: 'main_hull', name: 'Asosiy silindrsimon korpus', description: 'Kulrang himoya qoplamali ulkan tashqi korpus.', removable: false, isCore: true },
      { id: 'nose_cone', name: 'Aerodinamik burun qismi', description: 'Silliq shakldagi old metall qobiq.', removable: true },
      { id: 'tail_cone', name: 'Parashyut bo‘lmasi', description: 'Tushish tezligini pasaytirgan tarixiy dum qismi.', removable: true },
      { id: 'fins', name: 'Stabilizator qanotlar', description: 'To‘rtburchak xochsimon barqarorlashtiruvchi qanotlar.', removable: true },
      { id: 'inner_stage', name: 'Konseptual ichki hajm (Muzey)', description: 'Ta’limiy maqsadda umumlashtirilgan ramziy modul.', removable: true },
    ],
  },
];

export function getWeaponById(id: string): WeaponSpec {
  return WEAPONS.find((w) => w.id === id) ?? WEAPONS[0];
}
