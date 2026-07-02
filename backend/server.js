const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'resepkita_local_secret_change_for_production';
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'database.json');

app.use(cors({ origin: true }));
app.use(express.json({ limit: '3mb' }));

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const now = () => new Date().toISOString();
const recipeImageUrl = (title = 'ResepKita') => {
  const cleanTitle = String(title || 'ResepKita').trim() || 'ResepKita';
  const palettes = [
    ['#ecfdf5', '#065f46', '#f59e0b'],
    ['#fff7ed', '#9a3412', '#16a34a'],
    ['#fef2f2', '#991b1b', '#f59e0b'],
    ['#eff6ff', '#1d4ed8', '#10b981'],
    ['#fdf4ff', '#86198f', '#f97316']
  ];
  const [bg, main, accent] = palettes[[...cleanTitle].reduce((a, c) => a + c.charCodeAt(0), 0) % palettes.length];
  const safeTitle = cleanTitle.replace(/[<>&]/g, '').slice(0, 48);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="650" viewBox="0 0 900 650"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="#fff"/></linearGradient><filter id="s"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#0f172a" flood-opacity=".18"/></filter></defs><rect width="900" height="650" fill="url(#g)"/><circle cx="735" cy="120" r="95" fill="${accent}" opacity=".18"/><circle cx="130" cy="530" r="125" fill="${main}" opacity=".10"/><g filter="url(#s)"><ellipse cx="450" cy="300" rx="210" ry="135" fill="#fff"/><ellipse cx="450" cy="300" rx="168" ry="105" fill="${bg}"/><circle cx="365" cy="282" r="42" fill="${accent}"/><circle cx="475" cy="318" r="52" fill="${main}"/><circle cx="555" cy="268" r="34" fill="#ef4444"/><path d="M315 365 C405 425 535 425 625 365" fill="none" stroke="${main}" stroke-width="22" stroke-linecap="round" opacity=".35"/><path d="M285 215 C360 170 540 170 615 215" fill="none" stroke="${accent}" stroke-width="14" stroke-linecap="round" opacity=".65"/></g><rect x="80" y="475" width="740" height="110" rx="30" fill="rgba(255,255,255,.88)"/><text x="450" y="528" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="38" font-weight="800" fill="${main}">${safeTitle}</text><text x="450" y="562" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="600" fill="#64748b">Menu ResepKita</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};
const placeholderImg = recipeImageUrl('ResepKita');
const recipeImages = [
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1543352634-a1c51d9f1fa7?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1551218808-94e220e084d2?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1562967914-608f82629710?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1559847844-5315695dadae?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1529042410759-befb1204b468?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1556911220-bff31c812dba?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1484723091739-30a097e8f929?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1506084868230-bb9d95c24759?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1498837167922-ddd27525d352?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1546069901-d5bfd2cbfb1f?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1551782450-a2132b4ba21d?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1539136788836-5699e78bfc75?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1499028344343-cd173ffc68a9?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1604909052743-94e838986d24?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1603133872878-684f208fb84b?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1606755962773-d324e0a13086?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?q=80&w=1200&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?q=80&w=1200&auto=format&fit=crop"
];

const FOOD_PHOTOS = {
  friedRice: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?q=80&w=1200&auto=format&fit=crop',
  rice: 'https://images.unsplash.com/photo-1543352634-a1c51d9f1fa7?q=80&w=1200&auto=format&fit=crop',
  porridge: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=1200&auto=format&fit=crop',
  noodle: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?q=80&w=1200&auto=format&fit=crop',
  soup: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=1200&auto=format&fit=crop',
  chicken: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?q=80&w=1200&auto=format&fit=crop',
  beef: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1200&auto=format&fit=crop',
  seafood: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=1200&auto=format&fit=crop',
  vegetables: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1200&auto=format&fit=crop',
  egg: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=1200&auto=format&fit=crop',
  tofu: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?q=80&w=1200&auto=format&fit=crop',
  satay: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?q=80&w=1200&auto=format&fit=crop',
  snack: 'https://images.unsplash.com/photo-1562967914-608f82629710?q=80&w=1200&auto=format&fit=crop',
  dessert: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?q=80&w=1200&auto=format&fit=crop',
  drink: 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?q=80&w=1200&auto=format&fit=crop',
  default: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1200&auto=format&fit=crop'
};

function foodPhotoUrl(title = 'ResepKita') {
  const lower = String(title || '').toLowerCase();
  if (lower.includes('nasi goreng')) return FOOD_PHOTOS.friedRice;
  if (lower.includes('nasi') || lower.includes('lontong') || lower.includes('ketupat')) return FOOD_PHOTOS.rice;
  if (lower.includes('bubur')) return FOOD_PHOTOS.porridge;
  if (lower.includes('mie') || lower.includes('bihun') || lower.includes('kwetiau') || lower.includes('bakmi')) return FOOD_PHOTOS.noodle;
  if (lower.includes('soto') || lower.includes('sop') || lower.includes('sup') || lower.includes('rawon') || lower.includes('bakso') || lower.includes('seblak')) return FOOD_PHOTOS.soup;
  if (lower.includes('ayam')) return FOOD_PHOTOS.chicken;
  if (lower.includes('sapi') || lower.includes('daging') || lower.includes('rendang') || lower.includes('iga') || lower.includes('dendeng') || lower.includes('gulai')) return FOOD_PHOTOS.beef;
  if (lower.includes('ikan') || lower.includes('udang') || lower.includes('cumi') || lower.includes('lele') || lower.includes('tuna') || lower.includes('seafood')) return FOOD_PHOTOS.seafood;
  if (lower.includes('sayur') || lower.includes('tumis') || lower.includes('capcay') || lower.includes('kangkung') || lower.includes('jamur') || lower.includes('gado') || lower.includes('pecel') || lower.includes('karedok') || lower.includes('urap')) return FOOD_PHOTOS.vegetables;
  if (lower.includes('telur')) return FOOD_PHOTOS.egg;
  if (lower.includes('tahu') || lower.includes('tempe')) return FOOD_PHOTOS.tofu;
  if (lower.includes('sate')) return FOOD_PHOTOS.satay;
  if (lower.includes('bakwan') || lower.includes('risol') || lower.includes('martabak') || lower.includes('cireng') || lower.includes('cilok') || lower.includes('pempek') || lower.includes('siomay') || lower.includes('batagor') || lower.includes('lumpia') || lower.includes('combro') || lower.includes('misro') || lower.includes('perkedel')) return FOOD_PHOTOS.snack;
  if (lower.includes('pisang') || lower.includes('roti') || lower.includes('bolu') || lower.includes('puding') || lower.includes('klepon') || lower.includes('onde') || lower.includes('dadar gulung') || lower.includes('salad buah')) return FOOD_PHOTOS.dessert;
  if (lower.includes('es ') || lower.includes('jus') || lower.includes('smoothie') || lower.includes('teh') || lower.includes('jeruk')) return FOOD_PHOTOS.drink;
  return FOOD_PHOTOS.default;
}

const defaultDb = () => {
  const adminHash = bcrypt.hashSync('admin123', 10);
  const userHash = bcrypt.hashSync('user123', 10);

  return {
    users: [
      { id: 1, username: 'admin', email: 'admin@resepkita.com', passwordHash: adminHash, role: 'admin', createdAt: now() },
      { id: 2, username: 'user', email: 'user@resepkita.com', passwordHash: userHash, role: 'user', createdAt: now() }
    ],
    recipes: [
      {
        id: 1,
        title: 'Nasi Goreng Kampung',
        category: 'Nasi',
        area: 'Indonesia',
        mainIngredient: 'Nasi',
        ingredients: `2 piring nasi putih
1 butir telur
2 siung bawang putih
3 siung bawang merah
Cabai sesuai selera
2 sdm kecap manis
Garam dan lada`,
        instructions: 'Tumis bawang merah dan bawang putih sampai harum. Masukkan telur lalu orak-arik. Tambahkan nasi, cabai, kecap, garam, dan lada. Aduk dengan api besar sampai bumbu merata. Sajikan dengan acar atau kerupuk.',
        imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 25,
        difficulty: 'Mudah',
        tips: 'Gunakan nasi dingin agar hasilnya tidak lembek.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 2,
        title: 'Nasi Uduk Betawi',
        category: 'Nasi',
        area: 'Indonesia',
        mainIngredient: 'Beras',
        ingredients: `2 cup beras
400 ml santan
2 lembar daun salam
1 batang serai
Garam secukupnya
Bawang goreng`,
        instructions: 'Cuci beras lalu masak bersama santan, daun salam, serai, dan garam. Aduk sesekali sampai matang. Sajikan dengan telur dadar, tempe orek, dan sambal kacang.',
        imageUrl: 'https://images.unsplash.com/photo-1543352634-a1c51d9f1fa7?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 45,
        difficulty: 'Sedang',
        tips: 'Gunakan santan sedang agar nasi gurih tapi tidak terlalu berat.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 3,
        title: 'Nasi Kuning Sederhana',
        category: 'Nasi',
        area: 'Indonesia',
        mainIngredient: 'Beras',
        ingredients: `2 cup beras
400 ml santan
1 sdt kunyit bubuk
2 lembar daun salam
1 batang serai
Garam`,
        instructions: 'Campur beras dengan santan, kunyit, salam, serai, dan garam. Masak di rice cooker atau kukusan sampai matang. Aduk perlahan agar warna merata.',
        imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 50,
        difficulty: 'Sedang',
        tips: 'Tambahkan sedikit air jeruk nipis agar warna kuning lebih cerah.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 4,
        title: 'Bubur Ayam Rumahan',
        category: 'Nasi',
        area: 'Indonesia',
        mainIngredient: 'Beras',
        ingredients: `1 cup beras
1 liter air kaldu
Dada ayam suwir
Bawang goreng
Seledri
Kecap asin
Kerupuk`,
        instructions: 'Masak beras dengan air kaldu sampai menjadi bubur. Aduk sesekali agar tidak gosong. Sajikan dengan ayam suwir, seledri, bawang goreng, kecap, dan kerupuk.',
        imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 60,
        difficulty: 'Mudah',
        tips: 'Masak dengan api kecil supaya teksturnya lembut.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 5,
        title: 'Lontong Sayur Labu Siam',
        category: 'Nasi',
        area: 'Indonesia',
        mainIngredient: 'Labu Siam',
        ingredients: `Lontong siap pakai
1 buah labu siam
Santan
Bumbu halus
Daun salam
Serai
Telur rebus`,
        instructions: 'Tumis bumbu halus, salam, dan serai sampai harum. Masukkan labu siam lalu santan. Masak sampai sayur empuk. Sajikan dengan lontong dan telur rebus.',
        imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 55,
        difficulty: 'Sedang',
        tips: 'Remas labu siam dengan garam agar getahnya berkurang.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 6,
        title: 'Mie Goreng Jawa',
        category: 'Mie',
        area: 'Indonesia',
        mainIngredient: 'Mie Telur',
        ingredients: `Mie telur
Telur
Sawi
Kol
Bawang putih
Kecap manis
Ayam suwir`,
        instructions: 'Rebus mie setengah matang. Tumis bawang putih dan telur. Masukkan sayur, ayam, mie, dan kecap. Aduk sampai bumbu meresap.',
        imageUrl: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 30,
        difficulty: 'Mudah',
        tips: 'Gunakan api besar sebentar agar aroma smoky keluar.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 7,
        title: 'Mie Ayam Rumahan',
        category: 'Mie',
        area: 'Indonesia',
        mainIngredient: 'Mie',
        ingredients: `Mie basah
Daging ayam cincang
Kecap manis
Bawang putih
Sawi hijau
Kaldu ayam
Daun bawang`,
        instructions: 'Tumis ayam dengan bawang putih, kecap, dan sedikit kaldu sampai meresap. Rebus mie dan sawi. Sajikan mie dengan topping ayam dan kuah kaldu.',
        imageUrl: 'https://images.unsplash.com/photo-1562967914-608f82629710?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 50,
        difficulty: 'Sedang',
        tips: 'Tambahkan minyak bawang agar aroma mie lebih enak.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 8,
        title: 'Kwetiau Goreng Seafood',
        category: 'Mie',
        area: 'Asia',
        mainIngredient: 'Kwetiau',
        ingredients: `Kwetiau basah
Udang
Cumi
Telur
Sawi
Kecap asin
Bawang putih`,
        instructions: 'Tumis bawang putih, telur, udang, dan cumi. Masukkan kwetiau dan sayur. Tambahkan kecap asin, lada, dan sedikit kecap manis. Masak sampai harum.',
        imageUrl: 'https://images.unsplash.com/photo-1559847844-5315695dadae?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 30,
        difficulty: 'Mudah',
        tips: 'Jangan terlalu lama memasak seafood agar tidak alot.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 9,
        title: 'Bakso Kuah Segar',
        category: 'Sup',
        area: 'Indonesia',
        mainIngredient: 'Daging Sapi',
        ingredients: `Bakso sapi
Tulang atau kaldu sapi
Bawang putih goreng
Seledri
Mie kuning
Sawi
Garam dan lada`,
        instructions: 'Rebus kaldu dengan bawang putih, garam, dan lada. Masukkan bakso sampai mengapung. Sajikan dengan mie, sawi, seledri, dan bawang goreng.',
        imageUrl: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 45,
        difficulty: 'Mudah',
        tips: 'Tambahkan sedikit gula agar rasa kuah lebih seimbang.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 10,
        title: 'Soto Ayam Lamongan',
        category: 'Sup',
        area: 'Indonesia',
        mainIngredient: 'Ayam',
        ingredients: `Ayam
Bumbu soto kuning
Serai
Daun jeruk
Soun
Telur rebus
Koya`,
        instructions: 'Rebus ayam sampai matang lalu suwir. Tumis bumbu soto, masukkan ke kaldu. Sajikan dengan soun, telur, ayam suwir, dan koya.',
        imageUrl: 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 60,
        difficulty: 'Sedang',
        tips: 'Koya dari kerupuk udang dan bawang putih membuat soto lebih gurih.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 11,
        title: 'Soto Betawi Santan',
        category: 'Sup',
        area: 'Indonesia',
        mainIngredient: 'Daging Sapi',
        ingredients: `Daging sapi
Santan
Susu cair
Daun salam
Serai
Kentang
Tomat`,
        instructions: 'Rebus daging sampai empuk. Tumis bumbu halus, masukkan ke kaldu bersama santan dan susu. Sajikan dengan kentang, tomat, dan emping.',
        imageUrl: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 75,
        difficulty: 'Sedang',
        tips: 'Gunakan api kecil setelah santan masuk agar tidak pecah.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 12,
        title: 'Rawon Daging Sapi',
        category: 'Sup',
        area: 'Indonesia',
        mainIngredient: 'Daging Sapi',
        ingredients: `Daging sapi
Kluwek
Serai
Daun jeruk
Tauge pendek
Telur asin
Bawang goreng`,
        instructions: 'Rebus daging sampai empuk. Tumis bumbu rawon termasuk kluwek hingga harum, masukkan ke kaldu. Masak sampai kuah hitam gurih.',
        imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 90,
        difficulty: 'Sulit',
        tips: 'Pilih kluwek yang bagus agar rasa tidak pahit.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 13,
        title: 'Sop Buntut Empuk',
        category: 'Sup',
        area: 'Indonesia',
        mainIngredient: 'Buntut Sapi',
        ingredients: `Buntut sapi
Wortel
Kentang
Daun bawang
Seledri
Pala
Lada`,
        instructions: 'Rebus buntut hingga empuk, buang buihnya. Masukkan wortel, kentang, dan bumbu. Masak sampai kuah bening dan gurih.',
        imageUrl: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 120,
        difficulty: 'Sulit',
        tips: 'Rebus awal sebentar lalu buang airnya agar kuah tidak keruh.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 14,
        title: 'Sayur Asem Sunda',
        category: 'Sayur',
        area: 'Indonesia',
        mainIngredient: 'Sayuran',
        ingredients: `Jagung
Labu siam
Kacang panjang
Melinjo
Asam jawa
Bumbu halus
Daun salam`,
        instructions: 'Rebus air dengan bumbu, salam, dan asam. Masukkan sayuran dari yang paling keras. Masak sampai matang dan rasa asam segar.',
        imageUrl: 'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 35,
        difficulty: 'Mudah',
        tips: 'Tambahkan gula merah sedikit agar rasa lebih bulat.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 15,
        title: 'Sayur Lodeh Rumahan',
        category: 'Sayur',
        area: 'Indonesia',
        mainIngredient: 'Sayuran',
        ingredients: `Labu siam
Terong
Kacang panjang
Santan
Tempe
Bumbu halus
Daun salam`,
        instructions: 'Tumis bumbu halus. Masukkan sayuran dan santan. Masak dengan api sedang sambil diaduk sampai sayuran empuk.',
        imageUrl: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 45,
        difficulty: 'Mudah',
        tips: 'Aduk santan perlahan agar tidak pecah.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 16,
        title: 'Capcay Kuah Praktis',
        category: 'Sayur',
        area: 'Asia',
        mainIngredient: 'Sayuran',
        ingredients: `Wortel
Brokoli
Sawi
Bakso
Ayam
Bawang putih
Saus tiram`,
        instructions: 'Tumis bawang putih dan ayam. Masukkan sayuran keras, lalu sayuran lunak. Tambahkan air, saus tiram, garam, dan lada.',
        imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 30,
        difficulty: 'Mudah',
        tips: 'Masukkan brokoli terakhir agar tetap hijau dan renyah.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 17,
        title: 'Tumis Kangkung Terasi',
        category: 'Sayur',
        area: 'Indonesia',
        mainIngredient: 'Kangkung',
        ingredients: `Kangkung
Bawang putih
Bawang merah
Cabai
Terasi
Saus tiram
Garam`,
        instructions: 'Tumis bawang, cabai, dan terasi. Masukkan kangkung dan saus tiram. Aduk cepat dengan api besar sampai layu.',
        imageUrl: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 15,
        difficulty: 'Mudah',
        tips: 'Masak cepat agar kangkung tetap segar.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 18,
        title: 'Cah Brokoli Wortel',
        category: 'Sayur',
        area: 'Asia',
        mainIngredient: 'Brokoli',
        ingredients: `Brokoli
Wortel
Bawang putih
Saus tiram
Minyak wijen
Garam
Lada`,
        instructions: 'Tumis bawang putih, masukkan wortel dan sedikit air. Tambahkan brokoli, saus tiram, dan minyak wijen. Masak sampai matang renyah.',
        imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 20,
        difficulty: 'Mudah',
        tips: 'Rendam brokoli dengan air garam sebelum dimasak.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 19,
        title: 'Oseng Tempe Kecap',
        category: 'Tempe',
        area: 'Indonesia',
        mainIngredient: 'Tempe',
        ingredients: `Tempe
Bawang merah
Bawang putih
Cabai
Kecap manis
Daun salam
Garam`,
        instructions: 'Goreng tempe sebentar. Tumis bumbu, masukkan tempe dan kecap. Aduk hingga bumbu meresap dan agak kering.',
        imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 25,
        difficulty: 'Mudah',
        tips: 'Potong tempe kecil agar bumbu cepat meresap.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 20,
        title: 'Tahu Telur Surabaya',
        category: 'Tahu',
        area: 'Indonesia',
        mainIngredient: 'Tahu',
        ingredients: `Tahu putih
Telur
Tauge
Lontong
Kacang tanah
Petis
Kecap`,
        instructions: 'Campur tahu dan telur lalu goreng hingga matang. Buat saus kacang petis. Sajikan tahu telur dengan lontong, tauge, dan saus.',
        imageUrl: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 30,
        difficulty: 'Mudah',
        tips: 'Gunakan petis sedikit dulu lalu sesuaikan rasa.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 21,
        title: 'Ayam Teriyaki Praktis',
        category: 'Ayam',
        area: 'Asia',
        mainIngredient: 'Ayam',
        ingredients: `Dada ayam
Saus teriyaki
Kecap manis
Bawang putih
Bawang bombay
Wijen`,
        instructions: 'Tumis bawang putih dan bombay. Masukkan ayam, saus teriyaki, dan kecap. Masak sampai ayam matang dan saus mengental.',
        imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 30,
        difficulty: 'Mudah',
        tips: 'Marinasi ayam 15 menit agar lebih meresap.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 22,
        title: 'Ayam Geprek Sambal Bawang',
        category: 'Ayam',
        area: 'Indonesia',
        mainIngredient: 'Ayam',
        ingredients: `Ayam fillet
Tepung bumbu
Bawang putih
Cabai rawit
Garam
Minyak panas`,
        instructions: 'Balur ayam dengan tepung lalu goreng sampai renyah. Ulek cabai, bawang putih, dan garam. Geprek ayam dengan sambal.',
        imageUrl: 'https://images.unsplash.com/photo-1506084868230-bb9d95c24759?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 40,
        difficulty: 'Sedang',
        tips: 'Siram sambal dengan minyak panas agar aromanya keluar.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 23,
        title: 'Ayam Bakar Madu',
        category: 'Ayam',
        area: 'Indonesia',
        mainIngredient: 'Ayam',
        ingredients: `Ayam
Madu
Kecap manis
Bawang putih
Ketumbar
Daun salam
Serai`,
        instructions: 'Ungkep ayam dengan bumbu sampai meresap. Olesi madu dan kecap, lalu bakar sampai kecokelatan.',
        imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 60,
        difficulty: 'Sedang',
        tips: 'Oles bumbu beberapa kali saat dibakar agar lebih mengkilap.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 24,
        title: 'Ayam Rica-Rica',
        category: 'Ayam',
        area: 'Indonesia',
        mainIngredient: 'Ayam',
        ingredients: `Ayam
Cabai merah
Cabai rawit
Serai
Daun jeruk
Kemangi
Bawang merah`,
        instructions: 'Tumis bumbu rica sampai matang. Masukkan ayam dan sedikit air. Masak sampai ayam empuk lalu tambahkan kemangi.',
        imageUrl: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 50,
        difficulty: 'Sedang',
        tips: 'Tumis bumbu sampai benar-benar matang agar tidak langu.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 25,
        title: 'Ayam Goreng Lengkuas',
        category: 'Ayam',
        area: 'Indonesia',
        mainIngredient: 'Ayam',
        ingredients: `Ayam
Lengkuas parut
Bawang putih
Ketumbar
Kunyit
Daun salam
Garam`,
        instructions: 'Ungkep ayam dengan bumbu dan lengkuas sampai meresap. Goreng ayam bersama serundeng lengkuas hingga kecokelatan.',
        imageUrl: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 55,
        difficulty: 'Sedang',
        tips: 'Peras lengkuas sedikit agar serundeng lebih renyah saat digoreng.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 26,
        title: 'Rendang Sapi Padang',
        category: 'Daging',
        area: 'Indonesia',
        mainIngredient: 'Daging Sapi',
        ingredients: `Daging sapi
Santan kental
Cabai
Bawang merah
Serai
Daun jeruk
Kelapa sangrai`,
        instructions: 'Masak daging dengan santan dan bumbu. Aduk sesekali sampai santan menyusut, bumbu menghitam, dan daging empuk.',
        imageUrl: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 180,
        difficulty: 'Sulit',
        tips: 'Gunakan api kecil dan sabar agar rendang tidak gosong.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 27,
        title: 'Semur Daging Kentang',
        category: 'Daging',
        area: 'Indonesia',
        mainIngredient: 'Daging Sapi',
        ingredients: `Daging sapi
Kentang
Kecap manis
Bawang merah
Pala
Cengkeh
Lada`,
        instructions: 'Tumis bumbu, masukkan daging, kecap, dan air. Masak sampai daging empuk. Tambahkan kentang dan masak hingga kuah mengental.',
        imageUrl: 'https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 75,
        difficulty: 'Sedang',
        tips: 'Tambahkan pala sedikit agar aroma semur lebih khas.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 28,
        title: 'Dendeng Balado',
        category: 'Daging',
        area: 'Indonesia',
        mainIngredient: 'Daging Sapi',
        ingredients: `Daging sapi iris
Cabai merah
Bawang merah
Tomat
Jeruk nipis
Garam
Minyak`,
        instructions: 'Rebus daging, iris tipis, lalu goreng sampai kering. Tumis cabai balado, masukkan dendeng, dan aduk rata.',
        imageUrl: 'https://images.unsplash.com/photo-1546069901-d5bfd2cbfb1f?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 90,
        difficulty: 'Sulit',
        tips: 'Pukul daging setelah direbus agar teksturnya lebih empuk.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 29,
        title: 'Ikan Bakar Kecap',
        category: 'Ikan',
        area: 'Indonesia',
        mainIngredient: 'Ikan',
        ingredients: `Ikan nila/gurame
Kecap manis
Jeruk nipis
Bawang putih
Ketumbar
Mentega
Sambal`,
        instructions: 'Lumuri ikan dengan jeruk nipis dan bumbu. Bakar sambil dioles kecap dan mentega sampai matang.',
        imageUrl: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 45,
        difficulty: 'Sedang',
        tips: 'Sayat badan ikan agar bumbu meresap.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 30,
        title: 'Pepes Ikan Kemangi',
        category: 'Ikan',
        area: 'Indonesia',
        mainIngredient: 'Ikan',
        ingredients: `Ikan
Daun pisang
Kemangi
Tomat
Bumbu kuning
Cabai
Daun salam`,
        instructions: 'Balur ikan dengan bumbu dan kemangi. Bungkus daun pisang lalu kukus. Bakar sebentar agar aromanya lebih wangi.',
        imageUrl: 'https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 60,
        difficulty: 'Sedang',
        tips: 'Panaskan daun pisang sebentar agar tidak mudah sobek.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 31,
        title: 'Udang Saus Padang',
        category: 'Seafood',
        area: 'Indonesia',
        mainIngredient: 'Udang',
        ingredients: `Udang
Saus tomat
Saus sambal
Saus tiram
Bawang putih
Cabai
Daun bawang`,
        instructions: 'Tumis bawang dan cabai. Masukkan udang, lalu saus-sausan. Masak sampai udang berubah warna dan saus mengental.',
        imageUrl: 'https://images.unsplash.com/photo-1539136788836-5699e78bfc75?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 35,
        difficulty: 'Sedang',
        tips: 'Jangan terlalu lama memasak udang supaya tetap juicy.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 32,
        title: 'Cumi Hitam Pedas',
        category: 'Seafood',
        area: 'Indonesia',
        mainIngredient: 'Cumi',
        ingredients: `Cumi segar
Tinta cumi
Bawang merah
Bawang putih
Cabai
Serai
Daun jeruk`,
        instructions: 'Tumis bumbu sampai harum. Masukkan cumi dan tintanya. Masak sebentar sampai bumbu meresap dan cumi matang.',
        imageUrl: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 40,
        difficulty: 'Sedang',
        tips: 'Gunakan cumi segar agar rasa tinta tidak amis.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 33,
        title: 'Telur Balado',
        category: 'Telur',
        area: 'Indonesia',
        mainIngredient: 'Telur',
        ingredients: `Telur rebus
Cabai merah
Bawang merah
Tomat
Garam
Gula
Minyak`,
        instructions: 'Goreng telur rebus sebentar. Tumis bumbu balado sampai matang. Masukkan telur dan aduk sampai terbalur rata.',
        imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 30,
        difficulty: 'Mudah',
        tips: 'Masak sambal sampai minyak keluar agar rasanya tidak mentah.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 34,
        title: 'Telur Dadar Padang',
        category: 'Telur',
        area: 'Indonesia',
        mainIngredient: 'Telur',
        ingredients: `Telur
Daun bawang
Kelapa parut sangrai
Cabai
Bawang merah
Tepung beras
Garam`,
        instructions: 'Campur semua bahan lalu kocok rata. Goreng dengan minyak agak banyak sampai tebal dan kecokelatan.',
        imageUrl: 'https://images.unsplash.com/photo-1499028344343-cd173ffc68a9?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 25,
        difficulty: 'Mudah',
        tips: 'Gunakan api kecil sedang agar bagian dalam matang.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 35,
        title: 'Gado-Gado Siram',
        category: 'Salad',
        area: 'Indonesia',
        mainIngredient: 'Sayuran',
        ingredients: `Lontong
Tahu
Tempe
Telur
Sayuran rebus
Kacang tanah
Kecap`,
        instructions: 'Goreng tahu tempe, rebus sayuran dan telur. Haluskan bumbu kacang lalu siram ke bahan. Sajikan dengan kerupuk.',
        imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 35,
        difficulty: 'Mudah',
        tips: 'Sangrai kacang sampai matang agar saus lebih harum.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 36,
        title: 'Pecel Madiun',
        category: 'Salad',
        area: 'Indonesia',
        mainIngredient: 'Sayuran',
        ingredients: `Kangkung
Bayam
Tauge
Kacang panjang
Bumbu pecel
Rempeyek`,
        instructions: 'Rebus sayuran secara terpisah. Seduh bumbu pecel dengan air hangat. Sajikan sayur dengan sambal pecel dan rempeyek.',
        imageUrl: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 30,
        difficulty: 'Mudah',
        tips: 'Jangan merebus sayur terlalu lama agar tetap segar.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 37,
        title: 'Sate Ayam Madura',
        category: 'Ayam',
        area: 'Indonesia',
        mainIngredient: 'Ayam',
        ingredients: `Daging ayam
Tusuk sate
Kacang tanah
Kecap
Bawang merah
Jeruk limau
Cabai`,
        instructions: 'Tusuk ayam, bakar sambil dioles kecap. Buat saus kacang, lalu sajikan sate dengan lontong dan bawang merah.',
        imageUrl: 'https://images.unsplash.com/photo-1604909052743-94e838986d24?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 60,
        difficulty: 'Sedang',
        tips: 'Rendam tusuk sate agar tidak mudah gosong saat dibakar.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 38,
        title: 'Martabak Telur Mini',
        category: 'Camilan',
        area: 'Indonesia',
        mainIngredient: 'Telur',
        ingredients: `Kulit lumpia
Telur
Daun bawang
Daging cincang
Bawang bombay
Kari bubuk
Garam`,
        instructions: 'Tumis daging dan bumbu. Campur dengan telur dan daun bawang. Bungkus dengan kulit lumpia lalu goreng sampai renyah.',
        imageUrl: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 45,
        difficulty: 'Sedang',
        tips: 'Lipat rapat agar isian tidak bocor saat digoreng.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 39,
        title: 'Perkedel Kentang',
        category: 'Lauk',
        area: 'Indonesia',
        mainIngredient: 'Kentang',
        ingredients: `Kentang
Telur
Bawang goreng
Daun seledri
Pala
Garam
Lada`,
        instructions: 'Goreng atau kukus kentang lalu haluskan. Campur bumbu, bentuk bulat pipih, celup telur, lalu goreng.',
        imageUrl: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 35,
        difficulty: 'Mudah',
        tips: 'Goreng kentang sebelum dihaluskan agar perkedel tidak mudah hancur.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 40,
        title: 'Bakwan Jagung Renyah',
        category: 'Camilan',
        area: 'Indonesia',
        mainIngredient: 'Jagung',
        ingredients: `Jagung manis
Tepung terigu
Daun bawang
Bawang putih
Ketumbar
Garam
Air`,
        instructions: 'Campur jagung dengan adonan tepung dan bumbu. Goreng sesendok demi sesendok sampai kuning keemasan.',
        imageUrl: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 25,
        difficulty: 'Mudah',
        tips: 'Gunakan sedikit tepung beras agar lebih renyah.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 41,
        title: 'Pisang Goreng Crispy',
        category: 'Camilan',
        area: 'Indonesia',
        mainIngredient: 'Pisang',
        ingredients: `Pisang kepok
Tepung terigu
Tepung beras
Gula
Garam
Air
Minyak`,
        instructions: 'Campur tepung, gula, garam, dan air. Celup pisang, lalu goreng sampai renyah dan kecokelatan.',
        imageUrl: 'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 25,
        difficulty: 'Mudah',
        tips: 'Pakai pisang kepok matang agar manis alami.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      },
      {
        id: 42,
        title: 'Es Buah Segar',
        category: 'Minuman',
        area: 'Indonesia',
        mainIngredient: 'Buah',
        ingredients: `Melon
Semangka
Nata de coco
Sirup cocopandan
Susu kental manis
Es batu
Air`,
        instructions: 'Potong buah sesuai selera. Campur dengan sirup, susu, air, dan es batu. Aduk rata dan sajikan dingin.',
        imageUrl: 'https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?q=80&w=1200&auto=format&fit=crop',
        cookingTime: 20,
        difficulty: 'Mudah',
        tips: 'Dinginkan buah dulu agar es buah lebih segar.',
        source: 'seed',
        userId: 1,
        createdAt: now()
      }
    ],
    articles: [
      { id: 1, title: 'Tips Memasak Hemat untuk Anak Kost', category: 'Tips Dapur', excerpt: 'Cara sederhana menyusun menu mingguan tanpa boros bahan dan waktu.', content: 'Mulailah dari bahan yang fleksibel seperti telur, ayam, tahu, tempe, dan sayur. Belanja secukupnya, gunakan bumbu dasar, dan buat daftar menu agar tidak impulsif.', imageUrl: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?q=80&w=1200&auto=format&fit=crop', authorId: 1, createdAt: now() },
      { id: 2, title: 'Cara Menyimpan Bahan Makanan Agar Tahan Lama', category: 'Food Prep', excerpt: 'Bahan dapur lebih awet kalau disimpan dengan cara yang benar.', content: 'Pisahkan bahan kering dan basah. Simpan sayur dalam wadah tertutup dengan tisu dapur, pisahkan daging dalam porsi kecil, dan beri label tanggal.', imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1200&auto=format&fit=crop', authorId: 1, createdAt: now() },
      { id: 3, title: 'Ide Menu Harian yang Praktis', category: 'Menu Harian', excerpt: 'Inspirasi menu harian yang gampang dibuat di rumah.', content: 'Gabungkan karbohidrat, protein, dan sayur. Contohnya nasi, ayam teriyaki, dan tumis kangkung. Gunakan bahan yang sama untuk variasi masakan berbeda.', imageUrl: 'https://images.unsplash.com/photo-1543352634-a1c51d9f1fa7?q=80&w=1200&auto=format&fit=crop', authorId: 1, createdAt: now() },
      { id: 4, title: 'Kesalahan Umum Saat Menggoreng', category: 'Teknik Masak', excerpt: 'Beberapa hal kecil yang membuat gorengan kurang renyah.', content: 'Minyak belum panas, wajan terlalu penuh, atau bahan terlalu basah bisa membuat hasil gorengan tidak renyah. Panaskan minyak dengan cukup dan tiriskan bahan sebelum digoreng.', imageUrl: 'https://images.unsplash.com/photo-1562967914-608f82629710?q=80&w=1200&auto=format&fit=crop', authorId: 1, createdAt: now() }
    ],
    journals: [
      { id: 1, title: 'Pengalaman Pertama Membuat Ayam Teriyaki', content: 'Awalnya takut gagal, ternyata resepnya mudah diikuti. Keluarga di rumah suka karena rasanya manis gurih dan tidak terlalu berat.', imageUrl: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?q=80&w=1200&auto=format&fit=crop', userId: 2, createdAt: now() },
      { id: 2, title: 'Menu Hemat Minggu Ini', content: 'Minggu ini aku mencoba meal prep sederhana dari telur, tempe, dan sayuran. Ternyata sangat membantu menghemat waktu masak.', imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=1200&auto=format&fit=crop', userId: 2, createdAt: now() },
      { id: 3, title: 'Belajar Masak dari Resep Online', content: 'Resep online membantu banget, tapi tetap perlu disesuaikan dengan bahan di rumah. Yang penting berani mencoba dulu.', imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?q=80&w=1200&auto=format&fit=crop', userId: 2, createdAt: now() },
      { id: 4, title: 'Cerita Gagal Membuat Kue', content: 'Kue pertama bantat karena takaran kurang tepat. Dari situ aku belajar pentingnya membaca langkah dengan teliti sebelum mulai.', imageUrl: 'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?q=80&w=1200&auto=format&fit=crop', userId: 2, createdAt: now() }
    ],
    favorites: [],
    comments: [],
    ratings: [],
    activities: [
      { id: 1, userId: 1, action: 'seed', description: 'Database awal ResepKita dibuat', createdAt: now() }
    ]
  };
};



function recipeVideoUrl(title) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent('cara memasak ' + (title || 'resep masakan') + ' resep indonesia')}`;
}

function detailedInstruction(title, mainIngredient, existing = '') {
  const base = String(existing || '').split(/\n|\. /).map(s => s.trim().replace(/\.$/, '')).filter(Boolean);
  const dish = title || 'resep ini';
  const main = mainIngredient || 'bahan utama';
  const steps = [
    `Siapkan semua bahan untuk ${dish}. Cuci bahan segar, tiriskan, dan letakkan di meja agar proses memasak lebih rapi.`,
    `Iris bawang, cabai, sayuran, dan bahan pelengkap sesuai kebutuhan. Potong ${main.toLowerCase()} dengan ukuran sedang supaya matang merata.`,
    `Panaskan wajan atau panci dengan api sedang, lalu masukkan minyak secukupnya. Tunggu sampai minyak cukup panas tetapi tidak berasap.`,
    base[0] || `Tumis bumbu dasar sampai harum dan warnanya mulai berubah. Jangan terburu-buru agar aroma bumbu keluar maksimal.`,
    base[1] || `Masukkan ${main.toLowerCase()} dan bahan utama lain. Aduk perlahan sampai seluruh bahan terkena bumbu.`,
    base[2] || `Tambahkan air, santan, kecap, saus, atau kaldu sesuai karakter resep. Masak dengan api sedang sampai bahan mulai empuk.`,
    `Tambahkan garam, gula, lada, dan bumbu pelengkap sedikit demi sedikit. Aduk rata lalu koreksi rasa.`,
    `Lanjutkan memasak sampai tekstur sesuai: kuah tidak terlalu encer, tumisan tidak terlalu basah, dan bahan utama matang sempurna.`,
    `Matikan api, diamkan sekitar 1-2 menit agar rasa lebih stabil dan tidak terlalu panas saat disajikan.`,
    base[base.length - 1] || `Sajikan ${dish} selagi hangat dengan nasi, sambal, lalapan, kerupuk, atau pelengkap favorit.`
  ];
  return [...new Set(steps)].join('\n');
}

function makeRecipeSeed(title, index) {
  const lower = title.toLowerCase();
  const category = lower.includes('nasi') ? 'Nasi' : lower.includes('mie') || lower.includes('kwetiau') || lower.includes('bihun') ? 'Mie' : lower.includes('ayam') ? 'Ayam' : lower.includes('sapi') || lower.includes('daging') || lower.includes('rendang') ? 'Daging' : lower.includes('ikan') || lower.includes('udang') || lower.includes('cumi') ? 'Seafood' : lower.includes('sayur') || lower.includes('tumis') || lower.includes('capcay') ? 'Sayur' : lower.includes('telur') ? 'Telur' : lower.includes('tahu') || lower.includes('tempe') ? 'Tahu & Tempe' : lower.includes('es') || lower.includes('jus') ? 'Minuman' : lower.includes('puding') || lower.includes('bolu') || lower.includes('pisang') ? 'Dessert' : lower.includes('bakwan') || lower.includes('risol') || lower.includes('martabak') || lower.includes('cireng') ? 'Camilan' : 'Lauk';
  const mainIngredient = category === 'Nasi' ? 'Nasi' : category === 'Mie' ? 'Mie' : category === 'Ayam' ? 'Ayam' : category === 'Daging' ? 'Daging Sapi' : category === 'Seafood' ? 'Ikan/Seafood' : category === 'Sayur' ? 'Sayuran' : category === 'Telur' ? 'Telur' : category === 'Tahu & Tempe' ? 'Tahu/Tempe' : category === 'Minuman' ? 'Buah/Minuman' : category === 'Dessert' ? 'Bahan Dessert' : 'Bahan Dapur';
  const times = [15, 20, 25, 30, 35, 40, 45, 50, 60];
  const difficulties = ['Mudah', 'Mudah', 'Sedang', 'Sedang', 'Sulit'];
  return {
    title,
    category,
    area: 'Indonesia',
    mainIngredient,
    ingredients: `${mainIngredient}\nBawang merah\nBawang putih\nCabai sesuai selera\nGaram\nGula\nMinyak secukupnya\nBumbu pelengkap`,
    instructions: detailedInstruction(title, mainIngredient),
    imageUrl: foodPhotoUrl(title),
    cookingTime: times[index % times.length],
    difficulty: difficulties[index % difficulties.length],
    tips: 'Gunakan api sedang agar bumbu matang merata dan tidak cepat gosong.',
    videoUrl: recipeVideoUrl(title),
    source: 'seed-100-plus',
    userId: 1,
    createdAt: now()
  };
}

function buildExtraRecipeSeeds() {
  const baseNames = [
    'Nasi Goreng Jawa','Nasi Goreng Kampung','Nasi Goreng Seafood','Nasi Goreng Teri','Nasi Goreng Telur','Nasi Goreng Sosis','Nasi Goreng Rendang','Nasi Uduk Betawi','Nasi Kuning Rumahan','Nasi Liwet Sunda','Nasi Bakar Ayam','Nasi Bakar Teri','Bubur Ayam Bandung','Lontong Sayur','Ketupat Sayur','Mie Goreng Jawa','Mie Goreng Aceh','Mie Ayam Jamur','Mie Kuah Pedas','Mie Tek Tek','Bihun Goreng','Kwetiau Goreng','Kwetiau Siram','Soto Ayam Lamongan','Soto Betawi','Soto Bandung','Sop Ayam','Sop Iga Sapi','Rawon Surabaya','Bakso Kuah','Sayur Asem','Sayur Lodeh','Sayur Bening Bayam','Tumis Kangkung','Tumis Buncis Wortel','Tumis Tauge Tahu','Capcay Kuah','Capcay Goreng','Oseng Tempe Kacang','Orek Tempe Basah','Orek Tempe Kering','Tahu Crispy','Tahu Gejrot','Tahu Telur','Telur Balado','Telur Dadar Padang','Telur Kecap','Telur Ceplok Sambal','Ayam Goreng Kuning','Ayam Bakar Madu','Ayam Bakar Taliwang','Ayam Kecap','Ayam Rica Rica','Ayam Geprek','Ayam Teriyaki','Ayam Suwir Pedas','Ayam Pop','Opor Ayam','Kare Ayam','Rendang Sapi','Semur Daging','Daging Teriyaki','Dendeng Balado','Sapi Lada Hitam','Gulai Daging','Iga Bakar','Ikan Bakar Kecap','Ikan Goreng Sambal','Ikan Asam Manis','Pepes Ikan','Pindang Ikan','Lele Goreng','Udang Saus Padang','Udang Asam Manis','Udang Goreng Tepung','Cumi Saus Tiram','Cumi Asam Manis','Cumi Hitam','Sate Ayam','Sate Taichan','Sate Sapi','Gado Gado','Karedok','Pecel Sayur','Urap Sayur','Bakwan Jagung','Bakwan Sayur','Perkedel Kentang','Risol Mayo','Martabak Telur Mini','Cireng Bumbu Rujak','Pempek Dos','Siomay Bandung','Batagor','Pisang Goreng Crispy','Pisang Coklat','Roti Bakar Coklat','Bolu Pisang','Puding Coklat','Puding Susu','Klepon','Onde Onde','Dadar Gulung','Es Buah','Es Campur','Es Teh Lemon','Es Jeruk','Jus Alpukat','Jus Mangga','Smoothie Pisang','Salad Buah','Sup Jagung','Sup Krim Ayam','Kentang Mustofa','Sambal Goreng Kentang','Bakmi Godog','Seblak Kuah','Cilok Bumbu Kacang','Combro','Misro','Lumpia Semarang','Ayam Mentega','Ayam Woku','Ayam Sambal Matah','Ikan Dabu Dabu','Tuna Suwir Pedas','Nasi Timbel','Nasi Tutug Oncom','Mie Shirataki Tumis','Tumis Jamur Tiram','Jamur Crispy'
  ];
  return baseNames.map((title, index) => makeRecipeSeed(title, index));
}

function topUpRecipes(db) {
  if (!Array.isArray(db.recipes)) db.recipes = [];
  const existing = new Set(db.recipes.map(item => String(item.title || '').toLowerCase()));
  let added = 0;
  buildExtraRecipeSeeds().forEach(recipe => {
    const key = recipe.title.toLowerCase();
    if (!existing.has(key)) {
      db.recipes.push({ ...recipe, id: nextId(db.recipes), createdAt: now() });
      existing.add(key);
      added += 1;
    }
  });
  return added;
}

function ensureDb() {
  if (!fs.existsSync(DB_PATH)) {
    const freshDb = defaultDb();
    topUpRecipes(freshDb);
    freshDb.recipes.forEach((recipe) => {
      recipe.imageUrl = foodPhotoUrl(recipe.title);
      if (!recipe.videoUrl) recipe.videoUrl = recipeVideoUrl(recipe.title);
      const stepCount = String(recipe.instructions || '').split(/\n|\. /).filter(Boolean).length;
      if (stepCount < 6) recipe.instructions = detailedInstruction(recipe.title, recipe.mainIngredient || recipe.category, recipe.instructions);
    });
    fs.writeFileSync(DB_PATH, JSON.stringify(freshDb, null, 2));
    return;
  }

  // Auto top-up seed data. Jadi kalau database lama sudah pernah dibuat,
  // resep baru tetap akan masuk tanpa harus hapus database manual.
  try {
    const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    const seed = defaultDb();
    let changed = false;

    if (!Array.isArray(db.recipes)) db.recipes = [];
    const existingRecipeTitles = new Set(db.recipes.map(item => String(item.title || '').toLowerCase()));
    seed.recipes.forEach(recipe => {
      const key = String(recipe.title || '').toLowerCase();
      if (!existingRecipeTitles.has(key)) {
        db.recipes.push({ ...recipe, id: nextId(db.recipes), createdAt: now() });
        existingRecipeTitles.add(key);
        changed = true;
      }
    });

    if (!Array.isArray(db.articles)) db.articles = [];
    if (!Array.isArray(db.journals)) db.journals = [];
    const addedRecipeCount = topUpRecipes(db);
    if (addedRecipeCount > 0) changed = true;

    if (!Array.isArray(db.favorites)) db.favorites = [];
    if (!Array.isArray(db.comments)) db.comments = [];
    if (!Array.isArray(db.ratings)) db.ratings = [];
    if (!Array.isArray(db.activities)) db.activities = [];

    // Perbaiki otomatis gambar menu agar memakai foto makanan asli, bukan SVG placeholder.
    // Dibuat stabil: tidak menulis ulang database kalau URL gambarnya sudah benar.
    db.recipes.forEach((recipe) => {
      const img = String(recipe.imageUrl || '');
      const desiredPhoto = foodPhotoUrl(recipe.title);
      const invalidImage = !img || img.startsWith('data:image') || img.includes('source.unsplash.com');
      const seedNeedsSync = ['seed', 'seed-100-plus', 'auto-seed'].includes(String(recipe.source || '')) && img !== desiredPhoto;
      if (invalidImage || seedNeedsSync) {
        recipe.imageUrl = desiredPhoto;
        changed = true;
      }
      if (!recipe.videoUrl) {
        recipe.videoUrl = recipeVideoUrl(recipe.title);
        changed = true;
      }
      const stepCount = String(recipe.instructions || '').split(/\n|\. /).filter(Boolean).length;
      if (stepCount < 6) {
        recipe.instructions = detailedInstruction(recipe.title, recipe.mainIngredient || recipe.category, recipe.instructions);
        changed = true;
      }
    });

    db.articles.forEach((article, index) => {
      if (!article.imageUrl || String(article.imageUrl).includes('source.unsplash.com') || String(article.imageUrl).startsWith('data:image')) {
        article.imageUrl = recipeImages[(index + 10) % recipeImages.length];
        changed = true;
      }
    });

    db.journals.forEach((journal, index) => {
      if (!journal.imageUrl || String(journal.imageUrl).includes('source.unsplash.com') || String(journal.imageUrl).startsWith('data:image')) {
        journal.imageUrl = recipeImages[(index + 18) % recipeImages.length];
        changed = true;
      }
    });

    if (changed) {
      db.activities.unshift({
        id: nextId(db.activities),
        userId: 1,
        action: 'seed_update',
        description: `Seed resep diperbarui otomatis. Total resep sekarang ${db.recipes.length}.`,
        createdAt: now()
      });
      fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
    }
  } catch (err) {
    console.error('Gagal membaca database lama. Membuat database baru:', err.message);
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDb(), null, 2));
  }
}

function readDb() {
  ensureDb();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function nextId(items) {
  return items.length ? Math.max(...items.map(item => Number(item.id) || 0)) + 1 : 1;
}

function publicUser(user) {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

function response(res, status, success, message, data = null, error = null) {
  const payload = { success, message };
  if (data !== null) payload.data = data;
  if (error !== null) payload.error = error;
  return res.status(status).json(payload);
}

function addActivity(db, userId, action, description) {
  db.activities.unshift({ id: nextId(db.activities), userId: userId || null, action, description, createdAt: now() });
  db.activities = db.activities.slice(0, 100);
}

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return response(res, 401, false, 'Token tidak ditemukan. Silakan login terlebih dahulu.');

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = readDb();
    const user = db.users.find(u => u.id === decoded.id);
    if (!user) return response(res, 401, false, 'User tidak ditemukan.');
    req.user = publicUser(user);
    next();
  } catch (err) {
    return response(res, 401, false, 'Token tidak valid atau sudah kedaluwarsa.');
  }
}

function adminMiddleware(req, res, next) {
  if (!req.user || req.user.role !== 'admin') return response(res, 403, false, 'Akses hanya untuk admin.');
  next();
}

const isValidEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase());

app.get('/', (req, res) => {
  response(res, 200, true, 'ResepKita Backend Server berjalan dengan baik', {
    status: 'online',
    api: `http://localhost:${PORT}/api`,
    database: 'JSON file database',
    docs: ['GET /api/recipes', 'GET /api/articles', 'GET /api/journals']
  });
});

app.get('/api/health', (req, res) => response(res, 200, true, 'API aktif', { status: 'ok', time: now() }));

app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || username.trim().length < 3) return response(res, 400, false, 'Username minimal 3 karakter.');
    if (!email || !isValidEmail(email)) return response(res, 400, false, 'Format email tidak valid.');
    if (!password || password.length < 6) return response(res, 400, false, 'Password minimal 6 karakter.');

    const db = readDb();
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();
    const duplicate = db.users.find(u => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanUsername.toLowerCase());
    if (duplicate) return response(res, 400, false, 'Username atau email sudah terdaftar.');

    const newUser = {
      id: nextId(db.users),
      username: cleanUsername,
      email: cleanEmail,
      passwordHash: await bcrypt.hash(password, 10),
      role: 'user',
      createdAt: now()
    };

    db.users.push(newUser);
    addActivity(db, newUser.id, 'register', `User baru mendaftar: ${newUser.email}`);
    writeDb(db);

    const user = publicUser(newUser);
    response(res, 201, true, 'Registrasi berhasil. Akun sudah bisa digunakan.', { token: signToken(newUser), user });
  } catch (err) {
    response(res, 500, false, 'Terjadi kesalahan saat register.', null, err.message);
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const identity = String(req.body.email || req.body.identity || req.body.username || '').trim().toLowerCase();
    const password = req.body.password;
    if (!identity || !password) return response(res, 400, false, 'Email/username dan password wajib diisi.');

    const db = readDb();
    const user = db.users.find(u => u.email.toLowerCase() === identity || u.username.toLowerCase() === identity);
    if (!user) return response(res, 401, false, 'Email atau password salah.');

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return response(res, 401, false, 'Email atau password salah.');

    addActivity(db, user.id, 'login', `${user.username} berhasil login`);
    writeDb(db);

    response(res, 200, true, 'Login berhasil.', { token: signToken(user), user: publicUser(user) });
  } catch (err) {
    response(res, 500, false, 'Terjadi kesalahan saat login.', null, err.message);
  }
});

app.get('/api/auth/me', authMiddleware, (req, res) => response(res, 200, true, 'Data user berhasil diambil.', req.user));

app.get('/api/recipes', (req, res) => {
  const db = readDb();
  let recipes = [...db.recipes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const { search, category, difficulty, time } = req.query;

  if (search) {
    const q = String(search).toLowerCase();
    recipes = recipes.filter(r => [r.title, r.category, r.area, r.mainIngredient].some(v => String(v || '').toLowerCase().includes(q)));
  }
  if (category && category !== 'Semua') recipes = recipes.filter(r => String(r.category).toLowerCase() === String(category).toLowerCase());
  if (difficulty && difficulty !== 'Semua') recipes = recipes.filter(r => String(r.difficulty).toLowerCase() === String(difficulty).toLowerCase());
  if (time && Number(time) > 0) recipes = recipes.filter(r => Number(r.cookingTime) <= Number(time));

  response(res, 200, true, 'Data resep berhasil diambil.', recipes);
});

app.get('/api/recipes/:id', (req, res) => {
  const db = readDb();
  const recipe = db.recipes.find(r => Number(r.id) === Number(req.params.id));
  if (!recipe) return response(res, 404, false, 'Resep tidak ditemukan.');
  const comments = db.comments.filter(c => Number(c.recipeId) === Number(recipe.id)).map(c => ({ ...c, user: publicUser(db.users.find(u => u.id === c.userId)) }));
  const ratings = db.ratings.filter(r => Number(r.recipeId) === Number(recipe.id));
  const avgRating = ratings.length ? Number((ratings.reduce((sum, item) => sum + Number(item.rating), 0) / ratings.length).toFixed(1)) : 0;
  response(res, 200, true, 'Detail resep berhasil diambil.', { ...recipe, videoUrl: recipe.videoUrl || recipeVideoUrl(recipe.title), comments, avgRating, ratingCount: ratings.length });
});

app.post('/api/recipes', authMiddleware, (req, res) => {
  try {
    const { title, category, area, mainIngredient, ingredients, instructions, imageUrl, cookingTime, difficulty, tips } = req.body;
    if (!title || !category || !ingredients || !instructions || !cookingTime || !difficulty) return response(res, 400, false, 'Judul, kategori, bahan, langkah, waktu, dan tingkat kesulitan wajib diisi.');

    const db = readDb();
    const newRecipe = {
      id: nextId(db.recipes),
      title: title.trim(),
      category: category.trim(),
      area: area || 'Rumahan',
      mainIngredient: mainIngredient || category.trim(),
      ingredients,
      instructions,
      imageUrl: imageUrl || foodPhotoUrl(title),
      cookingTime: Number(cookingTime),
      difficulty,
      tips: tips || 'Sesuaikan rasa dengan selera keluarga.',
      videoUrl: recipeVideoUrl(title.trim()),
      source: 'user',
      userId: req.user.id,
      createdAt: now()
    };
    db.recipes.push(newRecipe);
    addActivity(db, req.user.id, 'add_recipe', `${req.user.username} menambahkan resep ${newRecipe.title}`);
    writeDb(db);
    response(res, 201, true, 'Resep berhasil ditambahkan.', newRecipe);
  } catch (err) {
    response(res, 500, false, 'Gagal menambahkan resep.', null, err.message);
  }
});

app.put('/api/recipes/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const index = db.recipes.findIndex(r => Number(r.id) === Number(req.params.id));
  if (index === -1) return response(res, 404, false, 'Resep tidak ditemukan.');
  const recipe = db.recipes[index];
  if (req.user.role !== 'admin' && recipe.userId !== req.user.id) return response(res, 403, false, 'Tidak punya akses mengubah resep ini.');
  db.recipes[index] = { ...recipe, ...req.body, id: recipe.id, updatedAt: now() };
  addActivity(db, req.user.id, 'update_recipe', `${req.user.username} mengubah resep ${recipe.title}`);
  writeDb(db);
  response(res, 200, true, 'Resep berhasil diperbarui.', db.recipes[index]);
});

app.delete('/api/recipes/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const recipe = db.recipes.find(r => Number(r.id) === Number(req.params.id));
  if (!recipe) return response(res, 404, false, 'Resep tidak ditemukan.');
  if (req.user.role !== 'admin' && recipe.userId !== req.user.id) return response(res, 403, false, 'Tidak punya akses menghapus resep ini.');
  db.recipes = db.recipes.filter(r => Number(r.id) !== Number(req.params.id));
  db.favorites = db.favorites.filter(f => Number(f.recipeId) !== Number(req.params.id));
  addActivity(db, req.user.id, 'delete_recipe', `${req.user.username} menghapus resep ${recipe.title}`);
  writeDb(db);
  response(res, 200, true, 'Resep berhasil dihapus.', recipe);
});

app.get('/api/articles', (req, res) => {
  const db = readDb();
  const articles = db.articles.map(a => ({ ...a, user: publicUser(db.users.find(u => Number(u.id) === Number(a.authorId || a.userId))) })).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  response(res, 200, true, 'Data artikel berhasil diambil.', articles);
});
app.get('/api/articles/:id', (req, res) => {
  const db = readDb();
  const article = db.articles.find(a => Number(a.id) === Number(req.params.id));
  if (!article) return response(res, 404, false, 'Artikel tidak ditemukan.');
  response(res, 200, true, 'Detail artikel berhasil diambil.', { ...article, user: publicUser(db.users.find(u => Number(u.id) === Number(article.authorId || article.userId))) });
});
app.post('/api/articles', authMiddleware, (req, res) => {
  const { title, category, excerpt, content, imageUrl } = req.body;
  if (!title || !content) return response(res, 400, false, 'Judul dan isi artikel wajib diisi.');
  const db = readDb();
  const article = { id: nextId(db.articles), title, category: category || 'Tips Dapur', excerpt: excerpt || String(content).slice(0, 140), content, imageUrl: imageUrl || placeholderImg, authorId: req.user.id, createdAt: now() };
  db.articles.push(article);
  addActivity(db, req.user.id, 'add_article', `${req.user.username} menambahkan artikel ${title}`);
  writeDb(db);
  response(res, 201, true, 'Artikel berhasil ditambahkan.', { ...article, user: publicUser(req.user) });
});

app.put('/api/articles/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const index = db.articles.findIndex(a => Number(a.id) === Number(req.params.id));
  if (index === -1) return response(res, 404, false, 'Artikel tidak ditemukan.');
  const article = db.articles[index];
  const ownerId = article.authorId || article.userId;
  if (req.user.role !== 'admin' && Number(ownerId) !== Number(req.user.id)) return response(res, 403, false, 'Tidak punya akses mengubah artikel ini.');
  db.articles[index] = {
    ...article,
    ...req.body,
    id: article.id,
    authorId: ownerId || req.user.id,
    excerpt: req.body.excerpt || req.body.content?.slice(0, 140) || article.excerpt,
    updatedAt: now()
  };
  addActivity(db, req.user.id, 'update_article', `${req.user.username} mengubah artikel ${db.articles[index].title}`);
  writeDb(db);
  response(res, 200, true, 'Artikel berhasil diperbarui.', { ...db.articles[index], user: publicUser(req.user) });
});

app.delete('/api/articles/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const article = db.articles.find(a => Number(a.id) === Number(req.params.id));
  if (!article) return response(res, 404, false, 'Artikel tidak ditemukan.');
  const ownerId = article.authorId || article.userId;
  if (req.user.role !== 'admin' && Number(ownerId) !== Number(req.user.id)) return response(res, 403, false, 'Tidak punya akses menghapus artikel ini.');
  db.articles = db.articles.filter(a => Number(a.id) !== Number(req.params.id));
  addActivity(db, req.user.id, 'delete_article', `${req.user.username} menghapus artikel ${article.title}`);
  writeDb(db);
  response(res, 200, true, 'Artikel berhasil dihapus.', article);
});

app.get('/api/journals', (req, res) => {
  const db = readDb();
  const journals = db.journals.map(j => ({ ...j, user: publicUser(db.users.find(u => u.id === j.userId)) })).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  response(res, 200, true, 'Data jurnal berhasil diambil.', journals);
});
app.get('/api/journals/:id', (req, res) => {
  const db = readDb();
  const journal = db.journals.find(j => Number(j.id) === Number(req.params.id));
  if (!journal) return response(res, 404, false, 'Jurnal tidak ditemukan.');
  response(res, 200, true, 'Detail jurnal berhasil diambil.', { ...journal, user: publicUser(db.users.find(u => u.id === journal.userId)) });
});
app.post('/api/journals', authMiddleware, (req, res) => {
  const { title, content, imageUrl } = req.body;
  if (!title || !content) return response(res, 400, false, 'Judul dan isi jurnal wajib diisi.');
  const db = readDb();
  const journal = { id: nextId(db.journals), title, content, imageUrl: imageUrl || placeholderImg, userId: req.user.id, createdAt: now() };
  db.journals.push(journal);
  addActivity(db, req.user.id, 'add_journal', `${req.user.username} menulis jurnal ${title}`);
  writeDb(db);
  response(res, 201, true, 'Jurnal berhasil ditulis.', journal);
});
app.put('/api/journals/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const index = db.journals.findIndex(j => Number(j.id) === Number(req.params.id));
  if (index === -1) return response(res, 404, false, 'Jurnal tidak ditemukan.');
  const journal = db.journals[index];
  if (req.user.role !== 'admin' && journal.userId !== req.user.id) return response(res, 403, false, 'Tidak punya akses mengubah jurnal ini.');
  db.journals[index] = { ...journal, ...req.body, id: journal.id, userId: journal.userId, updatedAt: now() };
  addActivity(db, req.user.id, 'update_journal', `${req.user.username} mengubah jurnal ${db.journals[index].title}`);
  writeDb(db);
  response(res, 200, true, 'Jurnal berhasil diperbarui.', db.journals[index]);
});

app.delete('/api/journals/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const journal = db.journals.find(j => Number(j.id) === Number(req.params.id));
  if (!journal) return response(res, 404, false, 'Jurnal tidak ditemukan.');
  if (req.user.role !== 'admin' && journal.userId !== req.user.id) return response(res, 403, false, 'Tidak punya akses menghapus jurnal ini.');
  db.journals = db.journals.filter(j => Number(j.id) !== Number(req.params.id));
  writeDb(db);
  response(res, 200, true, 'Jurnal berhasil dihapus.', journal);
});

app.get('/api/favorites', authMiddleware, (req, res) => {
  const db = readDb();
  const favorites = db.favorites.filter(f => f.userId === req.user.id).map(f => ({ ...f, recipe: db.recipes.find(r => r.id === f.recipeId) })).filter(f => f.recipe);
  response(res, 200, true, 'Data favorit berhasil diambil.', favorites);
});
app.post('/api/favorites', authMiddleware, (req, res) => {
  const { recipeId } = req.body;
  if (!recipeId) return response(res, 400, false, 'recipeId wajib dikirim.');
  const db = readDb();
  const recipe = db.recipes.find(r => Number(r.id) === Number(recipeId));
  if (!recipe) return response(res, 404, false, 'Resep tidak ditemukan.');
  const exists = db.favorites.find(f => f.userId === req.user.id && Number(f.recipeId) === Number(recipeId));
  if (exists) return response(res, 400, false, 'Resep sudah ada di favorit.');
  const favorite = { id: nextId(db.favorites), userId: req.user.id, recipeId: Number(recipeId), createdAt: now() };
  db.favorites.push(favorite);
  addActivity(db, req.user.id, 'add_favorite', `${req.user.username} menyimpan favorit ${recipe.title}`);
  writeDb(db);
  response(res, 201, true, 'Resep berhasil disimpan ke favorit.', { ...favorite, recipe });
});
app.delete('/api/favorites/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const favorite = db.favorites.find(f => Number(f.id) === Number(req.params.id) && f.userId === req.user.id);
  if (!favorite) return response(res, 404, false, 'Favorit tidak ditemukan.');
  db.favorites = db.favorites.filter(f => Number(f.id) !== Number(req.params.id));
  addActivity(db, req.user.id, 'delete_favorite', `${req.user.username} menghapus favorit`);
  writeDb(db);
  response(res, 200, true, 'Favorit berhasil dihapus.', favorite);
});

app.get('/api/comments', (req, res) => {
  const db = readDb();
  let comments = [...db.comments];
  if (req.query.recipeId) comments = comments.filter(c => Number(c.recipeId) === Number(req.query.recipeId));
  response(res, 200, true, 'Komentar berhasil diambil.', comments.map(c => ({ ...c, user: publicUser(db.users.find(u => u.id === c.userId)) })));
});
app.post('/api/comments', authMiddleware, (req, res) => {
  const { recipeId, content } = req.body;
  if (!recipeId || !content) return response(res, 400, false, 'recipeId dan komentar wajib diisi.');
  const db = readDb();
  const comment = { id: nextId(db.comments), userId: req.user.id, recipeId: Number(recipeId), content, createdAt: now() };
  db.comments.push(comment);
  addActivity(db, req.user.id, 'add_comment', `${req.user.username} menulis komentar`);
  writeDb(db);
  response(res, 201, true, 'Komentar berhasil ditambahkan.', comment);
});
app.delete('/api/comments/:id', authMiddleware, (req, res) => {
  const db = readDb();
  const comment = db.comments.find(c => Number(c.id) === Number(req.params.id));
  if (!comment) return response(res, 404, false, 'Komentar tidak ditemukan.');
  if (req.user.role !== 'admin' && comment.userId !== req.user.id) return response(res, 403, false, 'Tidak punya akses menghapus komentar ini.');
  db.comments = db.comments.filter(c => Number(c.id) !== Number(req.params.id));
  writeDb(db);
  response(res, 200, true, 'Komentar berhasil dihapus.', comment);
});

app.post('/api/ratings', authMiddleware, (req, res) => {
  const { recipeId, rating } = req.body;
  if (!recipeId || !rating || Number(rating) < 1 || Number(rating) > 5) return response(res, 400, false, 'Rating harus bernilai 1 sampai 5.');
  const db = readDb();
  const existing = db.ratings.find(r => r.userId === req.user.id && Number(r.recipeId) === Number(recipeId));
  if (existing) existing.rating = Number(rating);
  else db.ratings.push({ id: nextId(db.ratings), userId: req.user.id, recipeId: Number(recipeId), rating: Number(rating), createdAt: now() });
  addActivity(db, req.user.id, 'add_rating', `${req.user.username} memberi rating ${rating}`);
  writeDb(db);
  response(res, 200, true, 'Rating berhasil disimpan.', { recipeId: Number(recipeId), rating: Number(rating) });
});
app.get('/api/ratings/:recipeId', (req, res) => {
  const ratings = readDb().ratings.filter(r => Number(r.recipeId) === Number(req.params.recipeId));
  const avg = ratings.length ? Number((ratings.reduce((sum, item) => sum + Number(item.rating), 0) / ratings.length).toFixed(1)) : 0;
  response(res, 200, true, 'Rating berhasil diambil.', { average: avg, count: ratings.length });
});

function buildAdminStats(db) {
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const startOfDay = (date) => {
    const copy = new Date(date);
    copy.setHours(0, 0, 0, 0);
    return copy;
  };

  const today = startOfDay(new Date());
  const registrations7Days = [];

  for (let i = 6; i >= 0; i--) {
    const day = new Date(today);
    day.setDate(today.getDate() - i);
    const nextDay = new Date(day);
    nextDay.setDate(day.getDate() + 1);

    const count = (db.users || []).filter(user => {
      const created = new Date(user.createdAt || user.updatedAt || new Date());
      return created >= day && created < nextDay;
    }).length;

    registrations7Days.push({
      label: dayNames[day.getDay()],
      date: day.toISOString().slice(0, 10),
      count
    });
  }

  const latestActivityId = (db.activities || []).length ? Math.max(...db.activities.map(a => Number(a.id || 0))) : 0;

  return {
    totalUsers: (db.users || []).length,
    totalRecipes: (db.recipes || []).length,
    totalArticles: (db.articles || []).length,
    totalJournals: (db.journals || []).length,
    totalFavorites: (db.favorites || []).length,
    totalComments: (db.comments || []).length,
    totalRatings: (db.ratings || []).length,
    registrations7Days,
    latestActivityId,
    updatedAt: now()
  };
}

app.get('/api/admin/stats', authMiddleware, adminMiddleware, (req, res) => {
  const db = readDb();
  response(res, 200, true, 'Statistik admin berhasil diambil.', buildAdminStats(db));
});

app.get('/api/admin/users', authMiddleware, adminMiddleware, (req, res) => {
  const db = readDb();
  const users = db.users.map(publicUser).sort((a, b) => Number(a.id) - Number(b.id));
  response(res, 200, true, 'Data user berhasil diambil.', users);
});

app.post('/api/admin/users', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    if (!username || username.trim().length < 3) return response(res, 400, false, 'Username minimal 3 karakter.');
    if (!email || !isValidEmail(email)) return response(res, 400, false, 'Format email tidak valid.');
    if (!password || password.length < 6) return response(res, 400, false, 'Password minimal 6 karakter.');
    const db = readDb();
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();
    const duplicate = db.users.find(u => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanUsername.toLowerCase());
    if (duplicate) return response(res, 400, false, 'Username atau email sudah terdaftar.');
    const newUser = {
      id: nextId(db.users),
      username: cleanUsername,
      email: cleanEmail,
      passwordHash: await bcrypt.hash(password, 10),
      role: role === 'admin' ? 'admin' : 'user',
      createdAt: now()
    };
    db.users.push(newUser);
    addActivity(db, req.user.id, 'admin_add_user', `${req.user.username} menambahkan user ${newUser.email}`);
    writeDb(db);
    response(res, 201, true, 'User berhasil ditambahkan.', publicUser(newUser));
  } catch (err) {
    response(res, 500, false, 'Gagal menambahkan user.', null, err.message);
  }
});

app.put('/api/admin/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const db = readDb();
    const index = db.users.findIndex(u => Number(u.id) === Number(req.params.id));
    if (index === -1) return response(res, 404, false, 'User tidak ditemukan.');
    const user = db.users[index];
    const { username, email, password, role } = req.body;

    if (username && username.trim().length < 3) return response(res, 400, false, 'Username minimal 3 karakter.');
    if (email && !isValidEmail(email)) return response(res, 400, false, 'Format email tidak valid.');

    const cleanUsername = username ? username.trim() : user.username;
    const cleanEmail = email ? email.trim().toLowerCase() : user.email;
    const duplicate = db.users.find(u => Number(u.id) !== Number(user.id) && (u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanUsername.toLowerCase()));
    if (duplicate) return response(res, 400, false, 'Username atau email sudah digunakan user lain.');

    const nextRole = role === 'admin' ? 'admin' : 'user';
    const adminCount = db.users.filter(u => u.role === 'admin').length;
    if (user.role === 'admin' && nextRole !== 'admin' && adminCount <= 1) return response(res, 400, false, 'Minimal harus ada satu admin.');

    db.users[index] = {
      ...user,
      username: cleanUsername,
      email: cleanEmail,
      role: nextRole,
      updatedAt: now()
    };
    if (password) {
      if (password.length < 6) return response(res, 400, false, 'Password minimal 6 karakter.');
      db.users[index].passwordHash = await bcrypt.hash(password, 10);
    }
    addActivity(db, req.user.id, 'admin_update_user', `${req.user.username} mengubah user ${db.users[index].email}`);
    writeDb(db);
    response(res, 200, true, 'User berhasil diperbarui.', publicUser(db.users[index]));
  } catch (err) {
    response(res, 500, false, 'Gagal memperbarui user.', null, err.message);
  }
});

app.delete('/api/admin/users/:id', authMiddleware, adminMiddleware, (req, res) => {
  const db = readDb();
  const user = db.users.find(u => Number(u.id) === Number(req.params.id));
  if (!user) return response(res, 404, false, 'User tidak ditemukan.');
  if (Number(user.id) === Number(req.user.id)) return response(res, 400, false, 'Admin tidak bisa menghapus akun sendiri saat sedang login.');
  const adminCount = db.users.filter(u => u.role === 'admin').length;
  if (user.role === 'admin' && adminCount <= 1) return response(res, 400, false, 'Minimal harus ada satu admin.');
  db.users = db.users.filter(u => Number(u.id) !== Number(req.params.id));
  db.favorites = db.favorites.filter(f => Number(f.userId) !== Number(user.id));
  db.comments = db.comments.filter(c => Number(c.userId) !== Number(user.id));
  db.ratings = db.ratings.filter(r => Number(r.userId) !== Number(user.id));
  addActivity(db, req.user.id, 'admin_delete_user', `${req.user.username} menghapus user ${user.email}`);
  writeDb(db);
  response(res, 200, true, 'User berhasil dihapus.', publicUser(user));
});

app.get('/api/admin/activities', authMiddleware, adminMiddleware, (req, res) => {
  const db = readDb();
  const limit = Math.min(Math.max(Number(req.query.limit || 20), 1), 100);
  const activities = db.activities.slice(0, limit).map(a => ({
    ...a,
    user: publicUser(db.users.find(u => Number(u.id) === Number(a.userId)))
  }));
  response(res, 200, true, 'Aktivitas berhasil diambil.', activities);
});


app.get('/api/admin/realtime', authMiddleware, adminMiddleware, (req, res) => {
  const db = readDb();
  const limit = Math.min(Math.max(Number(req.query.limit || 20), 1), 100);
  const since = Number(req.query.since || 0);
  const users = (db.users || []).map(publicUser).sort((a, b) => Number(a.id) - Number(b.id));
  const activities = (db.activities || []).slice(0, limit).map(a => ({
    ...a,
    user: publicUser((db.users || []).find(u => Number(u.id) === Number(a.userId)))
  }));
  const stats = buildAdminStats(db);
  const newCount = (db.activities || []).filter(a => Number(a.id || 0) > since).length;
  response(res, 200, true, 'Realtime admin berhasil diambil.', {
    latestActivityId: stats.latestActivityId,
    newCount,
    serverTime: now(),
    users,
    activities,
    stats
  });
});

app.use((req, res) => response(res, 404, false, `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`));

ensureDb();
app.listen(PORT, () => {
  console.log('===========================================');
  console.log(`✅ ResepKita Backend berjalan di http://localhost:${PORT}`);
  console.log(`✅ Database JSON: ${DB_PATH}`);
  console.log('===========================================');
});
