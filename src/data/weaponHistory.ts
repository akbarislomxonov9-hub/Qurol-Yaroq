export interface WeaponHistoryEntry {
  summary: string;
  capabilities: string[];
  usedIn: string[];
  notableFact: string;
}

export const WEAPON_HISTORY: Record<string, WeaponHistoryEntry> = {
  ak47: {
    summary:
      'Mixail Kalashnikov tomonidan 1947-yilda yaratilgan ushbu avtomat dunyo qurolsozlik tarixidagi eng ommaviy va ishonchli piyoda quroliga aylandi. Oddiy mexanizmi va katta ichki bo‘shliqlar tufayli qum, loy, qor va suv ichida ham ishlash qobiliyatini yo‘qotmaydi.',
    capabilities: [
      'Daqiqasiga 600 tagacha avtomatik va yakka o‘q uzish tezligi',
      '350 metrgacha samarali nishon urish va yuqori to‘sish kuchi (7.62×39 mm)',
      'Dala sharoitida 15–20 soniyada to‘liq qismlarga ajratish va qayta yig‘ish',
      'Past harorat (-40°C) va issiq cho‘l sharoitida uzluksiz ishlash',
    ],
    usedIn: [
      '100 dan ortiq davlat armiyalari va maxsus bo‘linmalarida asosiy qurol sifatida',
      'XX asr ikkinchi yarmi va XXI asrning ko‘plab harbiy tarixiy mojarolarida',
      'O‘quv markazlari, harbiy muzeylar va tarixiy rekonstruksiyalarda',
    ],
    notableFact: 'Dunyoda jami 100 milliondan ortiq AK turkumidagi avtomatlar ishlab chiqarilgan.',
  },
  ak74m: {
    summary:
      'AK-47 ning 1970–1990-yillardagi modernizatsiyasi bo‘lib, kichikroq va tezroq 5.45×39 mm kalibrga o‘tishi hamda ikki kamerali DTK tormoz-kompensatori bilan otish aniqligini sezilarli oshirdi.',
    capabilities: [
      '900 m/s boshlang‘ich o‘q tezligi va tekisroq parvoz trayektoriyasi',
      'Ikki kamerali tormoz-kompensator tufayli kuchsiz tepki',
      'Yon tomonga yig‘iluvchi polimer qo‘ndoq va optika relsi',
      '500 metrgacha aniq va barqaror avtomatik otish',
    ],
    usedIn: [
      'Zamonaviy mexanizatsiyalashgan piyoda bo‘linmalarida asosiy avtomat',
      'Tinchlikparvar va qo‘riqlash tuzilmalarida',
      'Harbiy tayyorgarlik va o‘q otish sport mashg‘ulotlarida',
    ],
    notableFact: 'AK-74M da qora shisha-tola bilan mustahkamlangan polimer yog‘och o‘rnini to‘liq egallagan.',
  },
  m4a1: {
    summary:
      'M16 miltig‘ining ixcham karabin varianti sifatida 1994-yilda qabul qilingan. Modulli Picatinny relslari tufayli kollimator, optika, fonar va vertikal tutqichlarni tezda almashtirish imkonini beradi.',
    capabilities: [
      'Daqiqasiga 800 o‘qqa yaqin yuqori otish sur’ati',
      'Yengil vazn (3.01 kg) va 500 metrgacha yuqori aniqlik',
      'Teleskopik sozlanuvchi qo‘ndoq va modulli aksessuarlar tizimi',
      'Oxirgi o‘qda zatvorning orqa ochiq holatda qulflanishi',
    ],
    usedIn: [
      'AQSh va NATO davlatlari maxsus amaliyot kuchlarida',
      'Shahar ichidagi qisqa masofali taktik mashqlarda',
      'Kino, o‘yinlar va xalqaro poligon o‘quv dasturlarida',
    ],
    notableFact: 'M4A1 bir necha daqiqada turli optika va tsevy bilan boshqa vazifaga moslashtirilishi mumkin.',
  },
  mp5: {
    summary:
      'Germaniyaning Heckler & Koch zavodi 1966-yilda yaratgan yopiq zatvorli pistolet-pulemyot. Rolikli yarim-erkin zatvor tizimi uni o‘z sinfidagi eng aniq va yumshoq tepkili qurolga aylantirgan.',
    capabilities: [
      '9×19 mm kalibrda yuqori aniqlik va minimal tepki',
      'Ovoz pasaytirgich (glushitel) bilan jim ishlash qobiliyati',
      'Ixcham o‘lcham va yig‘iluvchi metall qo‘ndoq',
      'Yopiq xonalarda tezkor va xavfsiz boshqaruv',
    ],
    usedIn: [
      'Dunyoning 40 dan ortiq davlat maxsus politsiya bo‘linmalarida',
      'VIP shaxslarni va muhim obyektlarni qo‘riqlash xizmatida',
      'Tarixiy maxsus operatsiyalar muzey ko‘rgazmalarida',
    ],
    notableFact: 'MP5 ning ichki mexanizmi mashhur G3 jangovar miltig‘idan kichraytirib olingan.',
  },
  scarh: {
    summary:
      'Belgiyaning FN Herstal kompaniyasi maxsus kuchlar talabi bilan ishlab chiqqan og‘ir 7.62×51 mm NATO modulli avtomati. Monolit alyuminiy korpusi va yig‘iluvchan qo‘ndog‘i bilan tanilgan.',
    capabilities: [
      'Og‘ir 7.62 NATO kalibri bilan 600 metrgacha kuchli ta’sir',
      'Tez almashuvchi stvol va ikki tomonlama boshqaruv dastaklari',
      'Sozlanuvchi yonoq tayanchli buklama qo‘ndoq',
      'Yuqori aniqlikdagi optik nishon o‘rnatish uchun yaxlit rels',
    ],
    usedIn: [
      'Xalqaro maxsus topshiriqli guruhlar qurollanishida',
      'Tog‘li va ochiq sahro hududlardagi uzoq masofali kuzatuvda',
      'Zamonaviy taktika va qurolsozlik ko‘rgazmalarida',
    ],
    notableFact: 'SCAR nomi “Special Operations Forces Combat Assault Rifle” qisqartmasidan olingan.',
  },
  pkm: {
    summary:
      '1969-yilda modernizatsiya qilingan PKM — lenta bilan o‘qlanadigan dunyodagi eng yengil va ishonchli yagona pulemyotlardan biridir. Kalashnikov avtomatining soddaligini og‘ir pulemyot qudrati bilan birlashtirgan.',
    capabilities: [
      '100 talik metall lenta qutisi bilan uzluksiz yong‘in qo‘llab-quvvatlash',
      '1000 metrgacha samarali nishon urish (7.62×54 mm R)',
      'Qiziganda tez almashtiriladigan qalin stvol va tayanch (bipod)',
      'Yengil vazni (7.5 kg) tufayli bir kishi bemalol olib yurishi mumkin',
    ],
    usedIn: [
      'Piyoda vzvodlari va mudofaa nuqtalarini mustahkamlashda',
      'Zirhli transportyorlar va vertolyotlar bortida',
      'Tarixiy harbiy arxiv va o‘quv muzeylarida',
    ],
    notableFact: 'PKM ning vazni ko‘plab g‘arb analoglaridan 2–3 kilogrammga yengilroq.',
  },
  uzi: {
    summary:
      '1954-yilda Uziel Gal tomonidan yaratilgan ixcham pistolet-pulemyot. O‘qdonning dastak ichiga joylashtirilishi qurol uzunligini keskin qisqartirib, uni ajoyib muvozanatli qilgan.',
    capabilities: [
      'Ixcham ko‘rinish va bir qo‘l bilan ushlash qulayligi',
      'Teleskopik zatvor yordamida qisqa korpus va barqaror otish',
      '32 talik to‘g‘ri po‘lat o‘qdon',
      'Dastak ostida joylashgan qo‘shimcha avtomatik saqlagich',
    ],
    usedIn: [
      'Tank va zirhli mashina ekipajlari shaxsiy quroli sifatida',
      'Xavfsizlik va qo‘riqlash xizmatlarida',
      'XX asr dizayn va texnika muzey kolleksiyalarida',
    ],
    notableFact: 'Uzi konstruksiyasi dunyo bo‘ylab o‘nlab zamonaviy ixcham to‘pponcha-pulemyotlarga asos bo‘lgan.',
  },
  glock17: {
    summary:
      '1982-yilda Avstriyada Gaston Glock yaratgan ushbu to‘pponcha polimer ramkani ommaviylashtirib, zamonaviy xizmat to‘pponchalari tarixida inqilob qilgan.',
    capabilities: [
      'Yengil vazn (0.62 kg) va zangga chidamli polimer korpus',
      '17 talik ikki qatorli katta sig‘imli o‘qdon',
      'Uch bosqichli ichki xavfsiz tepki (Safe Action)',
      'Oxirgi o‘qdan keyin zatvorning orqa ochiq holatda qulflanishi',
    ],
    usedIn: [
      'Dunyoning 60 dan ortiq davlat politsiya va huquq-tartibot organlarida',
      'Sport amaliy o‘q otish musobaqalarida (IPSC)',
      'O‘zini himoya va xizmat tayyorgarligi mashg‘ulotlarida',
    ],
    notableFact: 'Dastlabki Glock 17 atigi 34 ta qismdan iborat bo‘lgan — bu boshqa to‘pponchalardan ancha kam.',
  },
  deagle: {
    summary:
      '1983-yilda ishlab chiqilgan Desert Eagle — gaz bilan ishlovchi noyob tizimga va ulkan .50 AE kalibriga ega dunyodagi eng mashhur yirik kalibrli to‘pponchalardan biri.',
    capabilities: [
      '12.7 mm (.50 AE) o‘ta kuchli zarba energiyasi',
      'Massiv uchburchak stvol va ochiq orqa zatvor mexanizmi',
      'Ustki Weaver relsiga optika yoki kollimator o‘rnatish imkoni',
      'Yirik kalibr tepkisini yutuvchi qo‘sh qaytaruvchi prujina',
    ],
    usedIn: [
      'Uzoq masofali sport va ko‘rgazmali nishon otishda',
      'Yirik hayvonlardan himoyalanish uchun maxsus ovchilikda',
      'Kino san’ati va kolleksiya qurollar muzeylarida',
    ],
    notableFact: 'Desert Eagle ning og‘irligi (1.99 kg) oddiy xizmat to‘pponchasidan uch barobar ko‘proq.',
  },
  m9: {
    summary:
      'Italiyaning Beretta 92FS modeli asosida 1985-yilda AQSh armiyasining rasmiy xizmat to‘pponchasiga aylangan. Ochiq ustki zatvor dizayni gilzani silliq chiqarishga yordam beradi.',
    capabilities: [
      '15 talik 9×19 mm po‘lat o‘qdon va yuqori aniqlik',
      'Ochiq tepali zatvor tufayli gilza tiqilish ehtimolining pastligi',
      'Ikki tomonlama xavfsiz saqlagich va tashqi kurok',
      'Qayta-qayta o‘n minglab o‘qqa bardoshli alyuminiy-po‘lat tuzilma',
    ],
    usedIn: [
      '30 yildan ortiq vaqt mobaynida AQSh armiya ofitserlari xizmat quroli sifatida',
      'Ko‘plab davlatlarning politsiya va chegara qo‘shinlarida',
      'Tarixiy kolleksiya va qurol o‘rganish markazlarida',
    ],
    notableFact: 'Beretta oilasining ochiq-stvol uslubi 1915-yildan beri o‘zgarmas an’ana sifatida saqlanib keladi.',
  },
  svd: {
    summary:
      '1963-yilda Yevgeniy Dragunov yaratgan ushbu yarim avtomatik snayper miltig‘i tezkor o‘q uzish, PSO-1 optik nishoni va yengil skelet yog‘och qo‘ndog‘i bilan mashhur.',
    capabilities: [
      'PSO-1 (4×24) optik nishon orqali masofa o‘lchash to‘ri bilan ko‘zlash',
      '800 metrgacha aniq va tezkor yarim avtomatik otish',
      '7.62×54 mm R kuchli miltiq patroni va uzun olov so‘ndirgich',
      'Oxirgi o‘qdan so‘ng zatvor ochiq holatda to‘xtaydi',
    ],
    usedIn: [
      'Piyoda bo‘linmalarida uzoq masofali kuzatuvchi-snayper quroli sifatida',
      'O‘nlab davlatlar armiyasi va o‘quv poligonlarida',
      'Harbiy-tarixiy muzey eksponatlarida',
    ],
    notableFact: 'PSO-1 optik nishoni dastlab infraqizil nurlarni ham aniqlaydigan ekranga ega bo‘lgan.',
  },
  awp: {
    summary:
      'Buyuk Britaniyaning Accuracy International kompaniyasi tomonidan yaratilgan L96A1/AWP snayper miltig‘i qahraton sovuq va og‘ir sharoitlarda ham o‘ta yuqori aniqlikni saqlashi bilan shuhrat qozongan.',
    capabilities: [
      '1100 metrgacha yuqori aniqlikdagi yakka bo‘ylama-zatvorli otish',
      'Alyuminiy o‘zakli mustahkam zaytunrang shassi',
      '10×42 yuqori kattalashtiruvchi optika orqali uzoqni ko‘zlash',
      'Ikki oyoqli bipod va sozlanuvchi yonoq tayanchi',
    ],
    usedIn: [
      'Xalqaro snayper maktablari va uzoq masofali sport musobaqalarida',
      'Maxsus kuzatuv va xavfsizlik guruhlarida',
      'Eng mashhur tarixiy snayper miltiqlari ko‘rgazmalarida',
    ],
    notableFact: 'AWP modeli dastlab sovuq Arktika sharoiti uchun yaratilgan (Arctic Warfare).',
  },
  m82: {
    summary:
      'Ronni Barrett 1982-yilda oddiy garajda loyihalashtirgan ushbu 12.7 mm antimaterial miltiq dunyoning eng kuchli uzoq masofali snayper qurollaridan biridir.',
    capabilities: [
      '1800 metrgacha kuchli zirh va texnikaga qarshi ta’sir (.50 BMG)',
      'Uchburchak ikki kamerali kompensator tepkini 70% gacha kamaytiradi',
      'Yarim avtomatik qayta o‘qlash va 10 talik yirik o‘qdon',
      'Uzoq masofa optikasi bilan kichik nishonlarni aniq ko‘zlash',
    ],
    usedIn: [
      '50 dan ortiq davlat armiyasining og‘ir snayper bo‘linmalarida',
      'Portlamagan minalar va xavfli obyektlarni uzoqdan zararsizlantirishda',
      'Ilmiy ballistika sinov poligonlarida',
    ],
    notableFact: 'Barrett M82 ning 12.7 mm patroni oddiy avtomat o‘qidan taxminan 10 barobar kuchli energiyaga ega.',
  },
  m870: {
    summary:
      '1950-yildan beri ishlab chiqarilayotgan Remington M870 — yong‘oq yog‘ochi va yaxlit po‘lat korpusli klassik pompa harakatli silliq stvolli miltiqdir.',
    capabilities: [
      '12 kalibrli kuchli sochma va yakka o‘qlar bilan yaqin masofada yuqori samara',
      'Pompa tsevy harakati bilan ishonchli va oddiy qayta o‘qlash',
      'Quvurli 6 talik o‘qdon',
      'Turli ov va taktik stvollarga oson moslashish',
    ],
    usedIn: [
      'Dunyodagi eng ommaviy ov va sport quroli sifatida',
      'Politsiya va obyektlarni qo‘riqlash xizmatlarida',
      'Tarixiy qurolsozlik kolleksiyalarida',
    ],
    notableFact: 'Hozirgacha 11 milliondan ortiq Remington M870 miltig‘i ishlab chiqarilgan.',
  },
  rpg7: {
    summary:
      '1961-yilda qabul qilingan ko‘chma reaktiv granatomyot. Oddiy tuzilishi va katta qudrati tufayli XX asrning eng taniqli og‘ir piyoda tizimlaridan biri.',
    capabilities: [
      'Reaktiv dvigatelli sinov snaryadini 300 metrgacha uchirish',
      'Orqa diffuzor orqali gaz chiqishi tufayli tepkisiz otish',
      'PGO-7 optik nishoni bilan masofani aniq hisoblash',
      'Yog‘och issiqlik qoplamasi foydalanuvchi yelkasini himoya qiladi',
    ],
    usedIn: [
      'Ko‘plab davlatlar armiyasining zirhli texnikaga qarshi bo‘linmalarida',
      'Tarixiy muzey va texnika ko‘rgazmalarida',
    ],
    notableFact: 'RPG-7 ning orqa tomonida kuchli alanga chiqqani uchun uni ochiq maydonda sinash zarur.',
  },
  m2hb: {
    summary:
      'Jon Brauning 1918–1933-yillarda yaratgan M2 (.50 Cal) og‘ir pulemyoti 100 yildan ortiq vaqt davomida deyarli o‘zgarmas holda xizmat qilayotgan afsonadir.',
    capabilities: [
      '1830 metrgacha kuchli avtomatik o‘t ochish (12.7×99 mm)',
      'Teshikli havo sovutish qobig‘i va qalin og‘ir stvol',
      'Ikki orqa dastak (Spade grip) va uch oyoqli barqaror dastgoh',
      '50 talik metall lenta qutisidan uzluksiz oziqlanish',
    ],
    usedIn: [
      'Tanklar, kemalar, zirhli transportyorlar va samolyotlarda',
      'Muhim chegara va mudofaa postlarida',
      'Ikkinchi jahon urushidan to bugungacha tarixiy muzeylarda',
    ],
    notableFact: 'M2 Browning eng uzoq vaqt xizmat qilayotgan og‘ir avtomatik qurol bo‘yicha rekordchilardan biridir.',
  },
  javelin: {
    summary:
      '1996-yilda ishga tushirilgan FGM-148 Javelin — ko‘p linzali optik boshqaruv bloki (CLU) va uchirish konteyneriga ega zamonaviy ko‘chma raketa majmuasining tashqi muzey modelidir.',
    capabilities: [
      'Optik boshqaruv bloki (CLU) bilan uzoq masofadan kuzatish va ko‘zlash',
      'Tepkisiz yumshoq uchirish prinsipi',
      '2500 metrgacha uzoq masofa ko‘rsatkichi (tarixiy ma’lumot)',
    ],
    usedIn: [
      'Zamonaviy mudofaa texnikasi ko‘rgazmalari va muzeylarida',
      'Tarixiy harbiy texnologiyalar ta’lim dasturlarida',
    ],
    notableFact: 'Uning optik CLU bloki raketasiz ham alohida kuzatuv moslamasi sifatida ishlatilishi mumkin.',
  },
  little_boy: {
    summary:
      '1945-yil avgustida tarixda ilk bor qo‘llanilgan aviatsiya atom qurilmasining tashqi muzey nusxasi. Bu yerda faqat umumiy tarixiy shakli va ta’limiy vizual simulyatsiyasi berilgan.',
    capabilities: [
      'Tarixiy quvvati: taxminan 15 kilotonna trotil ekvivalenti',
      'Uzunligi 3 metr, vazni 4.4 tonna bo‘lgan tashqi silindrsimon shakl',
      'Sahro poligonida 6 bosqichli xavfsiz vizual sinov simulyatsiyasi',
    ],
    usedIn: [
      '1945-yilgi tarixiy voqealar va xalqaro tinchlik muzeylarida',
      'Fizika, tarix va yadro xavfsizligi ta’lim darslarida',
    ],
    notableFact: 'Ushbu model hech qanday real ichki texnik chizma emas, faqat tarixiy tashqi muzey maketidir.',
  },
  fat_man: {
    summary:
      '1945-yilda sinovdan o‘tkazilgan va tarixda o‘zining keng sariq tomchisimon shakli bilan qolgan eksponatning 3D muzey modeli.',
    capabilities: [
      'Tarixiy quvvati: taxminan 21 kilotonna trotil ekvivalenti',
      'Uzunligi 3.25 metr, vazni 4.67 tonna bo‘lgan elliptik aerodinamik qobiq',
      '6 bosqichli chaqnash, zarba to‘lqini va qo‘ziqorin buluti vizualizatsiyasi',
    ],
    usedIn: [
      'Ikkinchi jahon urushi tarixi muzeylarida',
      'Yadro fizikasi va tarixiy o‘rganish arxivlarida',
    ],
    notableFact: 'Sariq rangi uni sinov paytida osmonda va fotosuratlarda aniq kuzatish uchun tanlangan.',
  },
  tsar_bomba: {
    summary:
      '1961-yil 30-oktabrda Novaya Zemlya poligonida sinovdan o‘tkazilgan AN602 (Tsar Bomba) — insoniyat tarixidagi eng yirik sinov eksponati.',
    capabilities: [
      'Tarixiy quvvati: 50 megatonna trotil ekvivalenti (tarixiy arxiv)',
      'Uzunligi 8 metr, vazni 27 tonna bo‘lgan ulkan silindrsimon korpus',
      'Tushish tezligini pasaytirish uchun ulkan parashyutli sahro sinov namoyishi',
    ],
    usedIn: [
      'Faqat 1961-yildagi yagona tarixiy poligon sinovida',
      '1963-yildagi xalqaro sinovlarni taqiqlash shartnomasiga turtki bo‘lgan tarixiy voqea',
    ],
    notableFact: 'Ushbu sinovdan so‘ng zarba to‘lqini Yer sharini uch marta aylanib o‘tgani qayd etilgan.',
  },
};
