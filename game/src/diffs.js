// The difference pool: every spot where the right-hand picture may quietly
// disagree with the left. Each entry names the scene element it mutates, the
// click target (x, y, radius in panel coordinates) and a short label shown
// when the player finds it. scene.js reads the same ids to draw the change,
// so a difference is always exactly what its label says.

export const PANEL_W = 600;
export const PANEL_H = 450;

export const DIFF_POOL = [
  { id: 'moon-color', x: 512, y: 62, r: 34, label: 'Bulan berubah warna' },
  { id: 'bright-star', x: 448, y: 40, r: 22, label: 'Bintang terang hilang' },
  { id: 'kite', x: 238, y: 66, r: 30, label: 'Layangan hilang' },
  { id: 'ferris-cabin', x: 128, y: 58, r: 26, label: 'Gondola bianglala berganti warna' },
  { id: 'ferris-bulbs', x: 214, y: 208, r: 30, label: 'Lampu bianglala berubah pola' },
  { id: 'pagoda-flag', x: 502, y: 110, r: 24, label: 'Bendera pagoda hilang' },
  { id: 'pagoda-window', x: 505, y: 224, r: 26, label: 'Jendela pagoda padam' },
  { id: 'lantern-pink', x: 300, y: 98, r: 26, label: 'Lentera gantung jadi merah muda' },
  { id: 'lantern-gone', x: 396, y: 82, r: 26, label: 'Satu lentera gantung hilang' },
  { id: 'banner-dots', x: 352, y: 152, r: 34, label: 'Motif spanduk berubah' },
  { id: 'house-window', x: 62, y: 214, r: 24, label: 'Jendela rumah padam' },
  { id: 'tree-blossom', x: 38, y: 252, r: 32, label: 'Bunga pohon berubah warna' },
  { id: 'fireflies', x: 436, y: 266, r: 30, label: 'Kunang-kunang hilang' },
  { id: 'balloon', x: 198, y: 282, r: 26, label: 'Balon anak berganti warna' },
  { id: 'umbrella', x: 164, y: 302, r: 32, label: 'Payung lapak berubah' },
  { id: 'awning-blue', x: 92, y: 316, r: 38, label: 'Tenda lapak jadi biru' },
  { id: 'stall-sign', x: 254, y: 298, r: 30, label: 'Papan lapak berganti gambar' },
  { id: 'stall-lanterns', x: 414, y: 320, r: 30, label: 'Lentera lapak berkurang satu' },
  { id: 'person-hat', x: 302, y: 348, r: 26, label: 'Topi pengunjung berganti warna' },
  { id: 'cat', x: 334, y: 354, r: 26, label: 'Kucing di atas peti hilang' },
  { id: 'drum', x: 374, y: 362, r: 28, label: 'Gendang berganti warna' },
  { id: 'crate-stack', x: 550, y: 350, r: 32, label: 'Tumpukan peti berkurang' },
  { id: 'boat-sail', x: 148, y: 388, r: 34, label: 'Layar perahu kehilangan garis' },
  { id: 'boat-lantern', x: 454, y: 394, r: 26, label: 'Lentera perahu hilang' },
  { id: 'moon-reflection', x: 512, y: 408, r: 30, label: 'Pantulan bulan di danau hilang' },
  { id: 'duck', x: 320, y: 420, r: 26, label: 'Bebek di danau hilang' },
];

// Level ladder: more differences, less time per find, subtler palettes.
export const LEVELS = [
  { name: 'Senja Ungu', diffs: 5, seconds: 150, theme: 0 },
  { name: 'Malam Biru', diffs: 7, seconds: 170, theme: 1 },
  { name: 'Festival Merah', diffs: 9, seconds: 190, theme: 2 },
  { name: 'Fajar Emas', diffs: 11, seconds: 210, theme: 3 },
  { name: 'Puncak Lentera', diffs: 12, seconds: 220, theme: 4 },
];

export function levelConfig(level) {
  const base = LEVELS[Math.min(level - 1, LEVELS.length - 1)];
  const extra = Math.max(0, level - LEVELS.length);
  return {
    name: base.name,
    diffs: Math.min(DIFF_POOL.length, base.diffs + extra),
    seconds: base.seconds + extra * 10,
    theme: (base.theme + extra) % 5,
  };
}
