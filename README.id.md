# EZ Logo Intro

[English](README.md) · **Bahasa Indonesia**

Agent Skill dan script Node untuk mengubah logo menjadi motion graphic pendek sebagai intro
video. Hasilnya bisa MP4, WebM, GIF, atau MOV berlatar transparan. Mesinnya
[Remotion](https://remotion.dev), jadi setiap frame dibuat dari kode dan tetap tajam di
ukuran berapa pun.

Bisa dipakai bersama AI agent (Claude, dan tool lain yang membaca `SKILL.md`). Minta dalam
Bahasa Indonesia atau Inggris, misalnya *"bikin animasi logo untuk intro Reels"* atau
*"animate my logo for a YouTube intro"*. Script-nya juga bisa dijalankan sendiri.

## Preset

| Preset | Gerakan | Kesan |
|---|---|---|
| `StrokeDraw` | garis tepi tergambar, lalu terisi warna | elegan, artistik |
| `MaskReveal` | ikon terbuka lewat lingkaran, huruf naik dari balik garis, kilau cahaya | premium, korporat |
| `PieceByPiece` | potongan terbang masuk sambil berputar, lalu menyatu | energik, ceria |
| `Glitch` | berkedip, terpotong-potong dan RGB split, lalu stabil | teknologi, gaming, streetwear |
| `ParticleAssemble` | titik-titik berputar masuk, menempel di garis tepi, lalu terisi warna | futuristik, magis |
| `SliceReveal` | logo terpotong jadi strip yang meluncur dari sisi bergantian | modern, tegas, editorial |
| `Spotlight` | lampu sorot menyapu logo yang gelap, lalu lampu menyala penuh | sinematik, premium |
| `DropBounce` | potongan jatuh, penyet sedikit, lalu memantul sampai diam | ceria, ramah |
| `NeonSign` | garis tepi menyala seperti neon dengan kedipan dan cahaya | retro, nightlife |
| `InkBleed` | tetesan tinta menyebar dengan tepi bergelombang membentuk tiap bentuk | organik, handmade |

## Kebutuhan
- Node.js 18+
- Chrome/Chromium. Remotion mengunduhnya otomatis. Kalau offline, isi
  `REMOTION_BROWSER_EXECUTABLE`.
- Opsional: `potrace` + ImageMagick untuk men-trace logo PNG/JPG

## Mulai cepat
```bash
git clone https://github.com/arwanod/ez-logo-intro.git
cd ez-logo-intro
npm install

# 1. siapkan logo (SVG, teks sudah di-outline)
node scripts/prepare_logo.mjs path/ke/logo.svg --lang id

# 2. pratinjau cepat 4 frame → out/<nama>-<preset>-preview.png
node scripts/render.mjs --preset MaskReveal --preview --lang id

# 3. render
node scripts/render.mjs --preset MaskReveal                 # MP4 16:9
node scripts/render.mjs --preset StrokeDraw --aspect 9:16   # Reels / TikTok
node scripts/render.mjs --preset PieceByPiece --transparent # MOV latar transparan
```
Untuk kontrol penuh, pakai file config (lihat `examples/` dan `references/config.md`):
```bash
node scripts/render.mjs --config examples/config.mask-dark.json --lang id
```
Pratinjau langsung sambil mengedit: `npm run studio`.

Bahasa pesan script mengikuti `--lang id|en`, variabel `LOGO_INTRO_LANG`, atau bahasa
sistem.

## Dipakai sebagai skill
Salin atau clone folder ini ke folder skill agent kamu (untuk Claude Code:
`~/.claude/skills/ez-logo-intro/`), atau unggah sebagai skill di Claude. Agent akan
membaca `SKILL.md` lalu menjalankan alurnya: siapkan → pilih → pratinjau → cek → render.

## Cara kerja
1. `prepare_logo.mjs` membaca SVG. Class CSS di-resolve, transform dibakar, dan compound
   path dipecah menjadi "pulau" (bentuk luar + lubangnya). Potongan lalu dikelompokkan
   menjadi **ikon / baris tulisan / tagline** dan disimpan ke `public/logo.json`.
2. `analyze_logo.mjs` (otomatis dijalankan oleh prepare) melaporkan warna, tata letak, dan
   saran latar, lalu mengurutkan preset yang paling cocok.
3. `render.mjs` mem-bundle proyek Remotion sekali, lalu me-render frame diam atau video
   final dengan config kamu sebagai props.
4. Preset di `src/presets/` menganimasikan potongan. `src/lib/stage.tsx` mengurus
   framing, timing, latar, tagline, audio, dan kilau cahaya.

## Lisensi
MIT untuk repo ini. **Remotion punya lisensi sendiri**: gratis untuk individu dan
organisasi sampai 3 orang; perusahaan yang lebih besar perlu Company License dari Remotion.
Lihat [remotion.dev/license](https://remotion.dev/license). Animasikan hanya logo milikmu
atau yang sudah kamu dapat izin.
