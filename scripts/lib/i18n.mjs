// Tiny bilingual message helper (Bahasa Indonesia / English).
// Language: --lang id|en, else LOGO_INTRO_LANG env, else system LANG, else English.
export function detectLang(argv = process.argv) {
  const i = argv.indexOf('--lang');
  const v = (i > -1 ? argv[i + 1] : process.env.LOGO_INTRO_LANG || process.env.LANG || 'en').toLowerCase();
  return v.startsWith('id') ? 'id' : 'en';
}

const M = {
  usagePrepare: {
    en: 'Usage: node scripts/prepare_logo.mjs <logo.svg> [--out public/logo.json] [--no-split] [--lang id|en]',
    id: 'Cara pakai: node scripts/prepare_logo.mjs <logo.svg> [--out public/logo.json] [--no-split] [--lang id|en]',
  },
  usageAnalyze: {
    en: 'Usage: node scripts/analyze_logo.mjs <logo.svg|logo.json> [--bg "#ffffff"] [--json] [--lang id|en]',
    id: 'Cara pakai: node scripts/analyze_logo.mjs <logo.svg|logo.json> [--bg "#ffffff"] [--json] [--lang id|en]',
  },
  notSvg: {
    en: 'This is not an SVG. Vectorize it first: bash scripts/vectorize.sh <image.png>',
    id: 'File ini bukan SVG. Ubah ke vektor dulu: bash scripts/vectorize.sh <gambar.png>',
  },
  noShapes: {
    en: 'No drawable shapes found in the SVG (empty, text-only, or embedded image).',
    id: 'Tidak ada bentuk yang bisa digambar di SVG ini (kosong, hanya teks, atau gambar tertanam).',
  },
  saved: { en: 'Manifest saved', id: 'Manifest disimpan' },
  pieces: { en: 'Animatable pieces', id: 'Jumlah potongan yang bisa dianimasikan' },
  layout: { en: 'Layout', id: 'Tata letak' },
  colors: { en: 'Colors (share of area)', id: 'Warna (porsi luas)' },
  clusters: { en: 'Groups', id: 'Kelompok' },
  rows: { en: 'rows', id: 'baris' },
  recBg: { en: 'Suggested background', id: 'Saran latar' },
  recPresets: { en: 'Preset fit', id: 'Kecocokan preset' },
  recolorHint: {
    en: 'For a dark background, recolor dark parts with',
    id: 'Untuk latar gelap, ganti warna bagian gelap dengan',
  },
  lowContrast: {
    en: 'Low contrast against background',
    id: 'Kontras rendah terhadap latar',
  },
  roles: {
    en: { icon: 'icon', text: 'wordmark', mixed: 'logo', wordmark: 'wordmark', tagline: 'tagline' },
    id: { icon: 'ikon', text: 'tulisan', mixed: 'logo', wordmark: 'tulisan', tagline: 'tagline' },
  },
  warn: {
    en: {
      'text-element': 'SVG contains live <text>. Convert text to outlines/curves first, otherwise it is skipped.',
      'embedded-image': 'SVG contains an embedded raster image; it is skipped. Use a pure vector logo.',
      'use-element': 'SVG uses <use> references; they are skipped. Expand/ungroup symbols before export.',
      'gradient-simplified': 'Gradients were simplified to their first color.',
      'bad-path': 'Some paths could not be parsed and were skipped.',
      'many-pieces': 'Logo has many pieces (>400); PieceByPiece may look busy. Try --no-split or StrokeDraw.',
    },
    id: {
      'text-element': 'SVG berisi <text> yang masih teks. Ubah teks jadi outline/curves dulu, kalau tidak akan dilewati.',
      'embedded-image': 'SVG berisi gambar raster tertanam; bagian itu dilewati. Gunakan logo vektor murni.',
      'use-element': 'SVG memakai referensi <use>; dilewati. Expand/ungroup simbol sebelum ekspor.',
      'gradient-simplified': 'Gradien disederhanakan menjadi warna pertamanya.',
      'bad-path': 'Beberapa path gagal dibaca dan dilewati.',
      'many-pieces': 'Logo punya sangat banyak potongan (>400); PieceByPiece bisa terlihat ramai. Coba --no-split atau StrokeDraw.',
    },
  },
  presetWhy: {
    en: {
      StrokeDraw: 'outlines draw themselves, then fill in — elegant, works for almost any logo',
      MaskReveal: 'clean wipes + light sweep — premium/corporate, safest for complex or 1-piece logos',
      PieceByPiece: 'pieces fly in and snap together — energetic, needs several separate pieces',
      Glitch: 'flicker + RGB split that stabilizes — techy, gaming, streetwear',
      ParticleAssemble: 'dots swirl in and form the logo — futuristic, magical, works best on dark backgrounds',
      SliceReveal: 'logo cut into strips that slide in from alternating sides — modern, bold, editorial',
      Spotlight: 'a searchlight sweeps over the logo and reveals it, then the lights come up — cinematic, premium, best on dark',
      DropBounce: 'pieces drop in, squash and bounce to rest — playful, friendly, food/kids/community',
      NeonSign: 'outlines ignite like neon tubes with a flicker and glow — retro, nightlife, best on dark',
      InkBleed: 'ink blots spread out with ragged edges to form each shape — organic, handmade, best on light/paper',
    },
    id: {
      StrokeDraw: 'garis tepi tergambar lalu terisi warna — elegan, cocok untuk hampir semua logo',
      MaskReveal: 'wipe bersih + kilau cahaya — premium/korporat, paling aman untuk logo rumit atau 1 potong',
      PieceByPiece: 'potongan terbang masuk lalu menyatu — energik, butuh beberapa potongan terpisah',
      Glitch: 'berkedip + RGB split lalu stabil — kesan teknologi, gaming, streetwear',
      ParticleAssemble: 'titik-titik berputar masuk membentuk logo — futuristik, magis, paling bagus di latar gelap',
      SliceReveal: 'logo terpotong jadi strip yang meluncur dari sisi bergantian — modern, tegas, editorial',
      Spotlight: 'lampu sorot menyapu dan menyingkap logo, lalu lampu menyala penuh — sinematik, premium, paling bagus di latar gelap',
      DropBounce: 'potongan jatuh, penyet sedikit, lalu memantul sampai diam — ceria, ramah, cocok untuk makanan/anak/komunitas',
      NeonSign: 'garis tepi menyala seperti lampu neon dengan kedipan dan cahaya — retro, nightlife, paling bagus di latar gelap',
      InkBleed: 'tetesan tinta menyebar dengan tepi bergelombang membentuk tiap bentuk — organik, handmade, paling bagus di latar terang/kertas',
    },
  },
  rendering: { en: 'Rendering', id: 'Me-render' },
  done: { en: 'Done', id: 'Selesai' },
  previewDone: { en: 'Preview frames saved', id: 'Frame pratinjau disimpan' },
  missingManifest: {
    en: 'Logo manifest not found. Run prepare_logo.mjs first.',
    id: 'Manifest logo tidak ditemukan. Jalankan prepare_logo.mjs dulu.',
  },
  unknownPreset: { en: 'Unknown preset', id: 'Preset tidak dikenal' },
};

export function t(lang, key, sub) {
  const e = M[key];
  if (!e) return key;
  const v = e[lang] ?? e.en;
  return sub !== undefined ? v[sub] ?? M[key].en[sub] ?? sub : v;
}
