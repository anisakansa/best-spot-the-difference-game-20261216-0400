# 🏮 Pasar Malam Lentera Danau

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/anisakansa/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/anisakansa/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Game **cari perbedaan** di pasar malam tepi danau: bianglala, pagoda, lapak
makanan, lentera gantung, perahu dan bebek di danau. Dua gambar nyaris
identik berdampingan — tandai semua perbedaan sebelum lentera padam.

## Cara main

- **Klik** perbedaan di gambar mana pun (asli atau ubahan); ring emas dan
  centang menandai yang sudah ketemu di kedua gambar.
- Counter merah **SISA PERBEDAAN** selalu menunjukkan berapa yang belum ketemu.
- Klik salah: −50 poin dan −5 detik, gambar bergoyang.
- **Petunjuk** (tombol atau `H`, 3× per level, −30 poin) melingkari satu
  perbedaan dengan garis putus-putus.
- Kombo: temuan beruntun bernilai makin besar; sisa waktu jadi bonus.
- Keyboard penuh: `←↑↓→` gerakkan kursor, `Enter` tandai, `Tab` ganti
  gambar, `P` jeda, `R` ulang, `M` suara.

## Level

Lima pasar dengan palet berbeda — Senja Ungu, Malam Biru, Festival Merah,
Fajar Emas, Puncak Lentera — dari 5 sampai 12 perbedaan per level, dipilih
dari 26 titik perbedaan (warna berubah, objek hilang, motif berganti) dengan
RNG seeded sehingga setiap level deterministik dan adil diulang. Sesudah
level 5, pasar terus berlanjut dengan perbedaan yang makin banyak.

## Teknis

- Statis murni di `game/` (HTML + CSS + modul JS, tanpa network request,
  tanpa aset eksternal); scene digambar prosedural di canvas, suara
  disintesis WebAudio.
- `main.ts` (Node 22) menyalin `game/` + `screenshots/` ke
  `MAKEFUN_OUTPUT_DIR` (atau `/output`) dan menulis `dossier.json` dengan
  `vendor/makefun-game.ts` dari kit, tanpa diubah.
- Main lokal: `node serve.ts` lalu buka http://localhost:8080
- Hand-in lokal: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

## Lisensi

MIT — lihat `LICENSE`.
