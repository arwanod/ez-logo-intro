<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
    <img src="assets/logo.svg" alt="SHUKIRO logo, the EZ Logo Intro project logo" width="200">
  </picture>
</p>

<h1 align="center">EZ Logo Intro</h1>

<p align="center"><a href="README.md">English</a> · <b>Bahasa Indonesia</b></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT"></a>
  <a href="https://remotion.dev"><img src="https://img.shields.io/badge/made%20with-Remotion-0B84F3" alt="Made with Remotion"></a>
  <img src="https://img.shields.io/badge/Agent-Skill-8A5CF6" alt="Agent Skill">
  <img src="https://img.shields.io/badge/presets-10-e11d48" alt="10 presets">
  <img src="https://img.shields.io/badge/lang-ID%20%7C%20EN-16a34a" alt="Languages: Indonesian and English">
  <a href="https://github.com/arwanod/ez-logo-intro/stargazers"><img src="https://img.shields.io/github/stars/arwanod/ez-logo-intro?style=flat" alt="GitHub stars"></a>
</p>

<p align="center">
  <img src="assets/previews/hero.gif" alt="EZ Logo Intro demo: the SHUKIRO logo animated with the MaskReveal preset" width="720">
</p>

Agent Skill dan script Node untuk mengubah logo menjadi motion graphic pendek sebagai intro
video. Hasilnya bisa MP4, WebM, GIF, atau MOV berlatar transparan. Mesinnya
[Remotion](https://remotion.dev), jadi setiap frame dibuat dari kode dan tetap tajam di
ukuran berapa pun.

Bisa dipakai bersama AI agent (Claude, dan tool lain yang membaca `SKILL.md`). Minta dalam
Bahasa Indonesia atau Inggris, misalnya *"bikin animasi logo untuk intro Reels"* atau
*"animate my logo for a YouTube intro"*. Script-nya juga bisa dijalankan sendiri.

## Preset

<table>
  <tr>
    <td align="center" width="50%"><img src="assets/previews/StrokeDraw.gif" alt="StrokeDraw" width="360"><br><b><code>StrokeDraw</code></b> · elegan, artistik<br><sub>Garis tepi tergambar, lalu terisi warna</sub></td>
    <td align="center" width="50%"><img src="assets/previews/MaskReveal.gif" alt="MaskReveal" width="360"><br><b><code>MaskReveal</code></b> · premium, korporat<br><sub>Ikon terbuka lewat lingkaran, huruf naik dari balik garis</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="assets/previews/PieceByPiece.gif" alt="PieceByPiece" width="360"><br><b><code>PieceByPiece</code></b> · energik, ceria<br><sub>Potongan terbang masuk sambil berputar, lalu menyatu</sub></td>
    <td align="center" width="50%"><img src="assets/previews/Glitch.gif" alt="Glitch" width="360"><br><b><code>Glitch</code></b> · teknologi, gaming<br><sub>Berkedip, terpotong dan RGB split, lalu stabil</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="assets/previews/ParticleAssemble.gif" alt="ParticleAssemble" width="360"><br><b><code>ParticleAssemble</code></b> · futuristik, magis<br><sub>Titik-titik berputar masuk, menempel di garis tepi, lalu terisi</sub></td>
    <td align="center" width="50%"><img src="assets/previews/SliceReveal.gif" alt="SliceReveal" width="360"><br><b><code>SliceReveal</code></b> · modern, editorial<br><sub>Strip meluncur dari sisi bergantian</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="assets/previews/Spotlight.gif" alt="Spotlight" width="360"><br><b><code>Spotlight</code></b> · sinematik, premium<br><sub>Lampu sorot menyapu logo gelap, lalu menyala penuh</sub></td>
    <td align="center" width="50%"><img src="assets/previews/DropBounce.gif" alt="DropBounce" width="360"><br><b><code>DropBounce</code></b> · ceria, ramah<br><sub>Potongan jatuh, penyet, lalu memantul sampai diam</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="assets/previews/NeonSign.gif" alt="NeonSign" width="360"><br><b><code>NeonSign</code></b> · retro, nightlife<br><sub>Garis tepi menyala seperti neon dengan kedipan dan cahaya</sub></td>
    <td align="center" width="50%"><img src="assets/previews/InkBleed.gif" alt="InkBleed" width="360"><br><b><code>InkBleed</code></b> · organik, handmade<br><sub>Tetesan tinta menyebar dengan tepi bergelombang</sub></td>
  </tr>
</table>

Tiap pratinjau memakai latar yang paling cocok untuk logonya. Logo SHUKIRO gelap dan merah, jadi paling bagus di latar terang; `Spotlight`, `NeonSign` dan `ParticleAssemble` butuh latar gelap, jadi bagian gelap logo diganti warna krem.

## Vertikal dan rasio lain

Semua preset juga bisa dibuat **vertikal 9:16** (Reels, TikTok, Shorts), serta persegi 1:1 dan 4:5 untuk feed. Tata letaknya menyesuaikan bingkai, jadi logo ditata ulang, bukan sekadar dipotong. Galeri di atas berformat 16:9; di bawah ini logo yang sama dalam 9:16.

<table>
  <tr>
    <td align="center"><img src="assets/previews/vertical-MaskReveal.gif" alt="MaskReveal 9:16" width="200"><br><sub><code>MaskReveal</code></sub></td>
    <td align="center"><img src="assets/previews/vertical-PieceByPiece.gif" alt="PieceByPiece 9:16" width="200"><br><sub><code>PieceByPiece</code></sub></td>
    <td align="center"><img src="assets/previews/vertical-DropBounce.gif" alt="DropBounce 9:16" width="200"><br><sub><code>DropBounce</code></sub></td>
  </tr>
</table>

```bash
node scripts/render.mjs --preset MaskReveal --aspect 9:16
```
Pilihan: `16:9` (bawaan), `9:16`, `1:1`, `4:5`, `4k`. Atau isi `"aspect"` di file konfigurasi.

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
node scripts/render.mjs --preset InkBleed --format gif      # GIF teroptimasi (butuh ffmpeg)
```
Untuk kontrol penuh, pakai file config (lihat `examples/` dan `references/config.md`):
```bash
node scripts/render.mjs --config examples/config.mask-dark.json --lang id
```
Config siap pakai di `examples/` (semuanya memakai logo SHUKIRO; ganti `"logo"` dengan logomu):

| File | Menunjukkan |
|---|---|
| `config.stroke.json` | Latar solid terang |
| `config.mask-dark.json` | Latar gelap dengan `recolor` |
| `config.radial.json` | Latar gradien radial dengan fade-out |
| `config.tagline.json` | Baris tagline di bawah logo |
| `config.transparent.json` | MOV transparan (ProRes 4444) untuk editor video |
| `config.pieces-vertical.json` | Vertikal 9:16 |
| `config.neon.json` | Papan neon di latar gelap |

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

Logo SHUKIRO (`assets/`, `examples/shukiro.svg`) adalah identitas proyek ini dan tidak
termasuk lisensi MIT, yang hanya berlaku untuk kode.
