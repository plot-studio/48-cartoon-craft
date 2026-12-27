// Площадь маленького города: лавка, дома, фонтан, деревья, горы.
// Собирается слоями. sloj(1..4) включает их по очереди — см. урок «Слои фона».
import { THREE, Mesto, tex, T, rnd, live, mat } from '../dvizhok/scena.js';
const FONT = '"Arial Black","Segoe UI Black",sans-serif';

const nadpis = (text, bg, fg, w = 512, h = 128) => tex(w, h, (c) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 9; c.strokeRect(9, 9, w - 18, h - 18);
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${h * .56}px ${FONT}`; c.fillText(text, w / 2, h * .54, w - 50);
});
const pol = (h1, s, l) => tex(1024, 1024, (c, w, H) => { // мостовая: камни разного тона, трещины, мох в швах
  const r = rnd(7); c.fillStyle = `hsl(${h1},16%,${l - 24}%)`; c.fillRect(0, 0, w, H); const n = 9, k = w / n;
  for (let y = 0; y < n; y++) for (let x = -1; x < n; x++) { const ox = (y % 2) * k * .5, a = 3 + r() * 3, q = l + (r() - .5) * 11;
    c.fillStyle = `hsl(${h1 + (r() - .5) * 14},${s}%,${q}%)`; c.beginPath(); c.roundRect(x * k + ox + a, y * k + a, k - a * 2, k - a * 2, 14 + r() * 14); c.fill();
    c.strokeStyle = `hsla(${h1},${s}%,${q + 11}%,.7)`; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x * k + ox + a + 14, y * k + a + 4); c.lineTo(x * k + ox + k - a - 16, y * k + a + 4); c.stroke();
    if (r() < .22) { c.strokeStyle = `hsla(${h1},20%,${l - 26}%,.5)`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x * k + ox + k * r(), y * k + a); c.lineTo(x * k + ox + k * r(), y * k + k * .6); c.stroke(); } }
}, 4, 3);
const cherepitsa = (h1) => tex(512, 512, (c, w, H) => { const r = rnd(5), n = 8, k = w / n; c.fillStyle = `hsl(${h1},52%,30%)`; c.fillRect(0, 0, w, H);
  for (let y = 0; y < n + 1; y++) for (let x = -1; x < n + 1; x++) { c.fillStyle = `hsl(${h1 + (r() - .5) * 9},58%,${49 + (r() - .5) * 13}%)`; c.beginPath(); c.roundRect((x + (y % 2) * .5) * k + 2, y * k - k * .35, k - 4, k * 1.25, [0, 0, k * .5, k * .5]); c.fill(); } }, 3, 1.5);

function okno(m, x, y, z, stavni, zhizn) { // окно со ставнями, шторами и цветами
  m.box(.94, 1.2, .1, { color: '#fff7e8', rough: .5 }, x, y, z, .02);
  m.plane(.76, 1.02, { map: tex(200, 260, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#4b7fa6'); g.addColorStop(1, '#23405f'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(20, h); c.lineTo(90, 0); c.lineTo(130, 0); c.lineTo(60, h); c.fill();
    c.fillStyle = '#fff3dc'; for (const s of [0, 1]) { c.beginPath(); c.moveTo(s * w, 0); c.quadraticCurveTo(s ? w - 80 : 80, h * .5, s ? w - 26 : 26, h); c.lineTo(s * w, h); c.fill(); } }), rough: .2 }, x, y + .6, z + .056);
  m.box(.05, 1.04, .05, { color: '#fff7e8', rough: .5 }, x, y + .08, z + .05, .006); m.box(.78, .05, .05, { color: '#fff7e8', rough: .5 }, x, y + .6, z + .05, .006);
  for (const s of [-1, 1]) { m.box(.42, 1.16, .05, { color: stavni, rough: .6 }, x + s * .7, y + .02, z + .03, .012); for (let i = 0; i < 8; i++) m.box(.32, .035, .03, { color: stavni, rough: .5 }, x + s * .7, y + .16 + i * .115, z + .06, .008, 0, .5); }
  if (zhizn) { m.box(1.0, .17, .24, { color: '#b8653c', rough: .8 }, x, y - .2, z + .15, .02); const r = rnd(x * 31 + 5); for (let i = 0; i < 26; i++) m.ball(.045 + r() * .035, { color: r() < .45 ? '#4d9a45' : ['#ff5d73', '#ffd23f', '#ff8fc0'][i % 3], rough: .8 }, x - .44 + r() * .88, y + r() * .15, z + .1 + r() * .16); }
}
function dom(m, x, w, h, z, stena, krysha, stavni, zhizn, okna = 2) {
  m.box(w, h + .16, 2, { map: tex(512, 512, T.noise(...stena, 4, x * 3 + 9, 2600), 2, 2) }, x, 0, z - 1, .03);
  m.box(w + .02, .5, 2.04, { map: tex(512, 256, T.bricks(34, 22, 62, 5, 4), 2, 1) }, x, 0, z - 1, .03);
  { const sh = new THREE.Shape([[.02, 0], [-1.3, .74], [-2.2, 0]].map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(sh, { depth: w - .06, bevelEnabled: false }); g.rotateY(-Math.PI / 2); m.add(g, { color: '#e9cfa2', rough: .9 }, x + w / 2 - .03, h + .02, z); } // фронтон закрывает щель
  m.box(w + .5, .1, 1.9, { map: cherepitsa(krysha) }, x, h + .42, z - .55, .01, 0, .52); m.box(w + .3, .1, .1, { color: '#8b4a30', rough: .8 }, x, h - .02, z + .26, .02);
  m.box(.42, .95, .42, { map: tex(256, 256, T.bricks(16, 40, 50, 3, 2)) }, x + w * .27, h + .5, z - 1, .02); m.box(.52, .1, .52, '#6d4334', x + w * .27, h + 1.42, z - 1, .02);
  for (let i = 0; i < okna; i++) okno(m, x + (i - (okna - 1) / 2) * w / okna, h - 1.6, z + .02, stavni, zhizn);
}
// Крона: крупные комья задают силуэт, сотни листьев по поверхности — детализацию. Осенью меняется только цвет.
function derevo(m, x, z, s = 1, hue = 105, osen = 0) { const r = rnd(x * 13 + z * 7 + 3), stvol = { map: tex(128, 256, T.planks(26, 40, 34, 5, 3)) };
  m.cyl(.1 * s, .18 * s, 1.75 * s, stvol, x, 0, z, 12); for (const a of [-.7, .55, .1]) m.cyl(.04 * s, .075 * s, .95 * s, stvol, x + a * .36 * s, 1.35 * s, z + (a - .1) * .2, 8, 0, 0, -a);
  const tsv = (y, k) => osen ? `hsl(${Math.round(16 + k * 34)},${78 + Math.round(k * 10)}%,${40 + Math.round(y * 13 + k * 6)}%)` : `hsl(${Math.round(hue - 12 + k * 20 - y * 14)},${50 + Math.round(k * 10)}%,${26 + Math.round(y * 17 + k * 5)}%)`, list = new THREE.CircleGeometry(.075 * s, 6); list.scale(1, .62, 1);
  for (let i = 0; i < 17; i++) { const a = i * 2.4, v = i / 16, q = Math.sin(Math.PI * (.18 + v * .72)), R = (.34 + r() * .16) * s, cx = x + Math.cos(a) * q * .82 * s, cy = (1.75 + v * 1.45) * s, cz = z + Math.sin(a) * q * .6 * s;
    m.add(new THREE.IcosahedronGeometry(R, 3), { color: tsv(v, Math.round(r() * 3) / 3 * .6), rough: 1 }, cx, cy, cz);
    for (let j = 0; j < 62; j++) { const u = r() * 2 - 1, f = r() * 6.283, w = Math.sqrt(1 - u * u), n = [w * Math.cos(f), u, w * Math.sin(f)], K = Math.round(r() * 4) / 4, l = m.add(list, { color: tsv(Math.round(clamp01(v + u * .22) * 6) / 6, K), rough: .9, side: 2 }, cx + n[0] * R * 1.03, cy + n[1] * R * 1.03, cz + n[2] * R * 1.03); l.lookAt(cx + n[0] * 3 + (r() - .5) * 2.4, cy + n[1] * 3 + (r() - .2) * 2, cz + n[2] * 3 + (r() - .5) * 2.4); } } }
const clamp01 = v => Math.min(1, Math.max(0, v));

export function ulitsa() {
  const m = new Mesto(), r = rnd(21), wood = { map: tex(512, 512, T.planks(28, 50, 50, 4, 6)), uv: .7 };
  // 1. Коробка: пол и стена
  m.part('s1'); m.plane(34, 22, { map: pol(38, 24, 68), rough: .9 }, 0, 0, 3, -Math.PI / 2);
  m.part('pusto'); m.box(9, 4.2, 2, { color: '#f3ddb0', rough: .9 }, 0, 0, -4, 0);
  // 2. Большие формы и даль: дома разной высоты, крыши, деревья, горы, облака
  m.part('s2');
  dom(m, 0, 5.6, 3.7, -3, [42, 62, 78], 14, '#2f7f8c', 0, 0); dom(m, -5.6, 4.6, 4.5, -3.6, [18, 58, 74], 8, '#3b8a5a', 0, 0); dom(m, 5.7, 4.8, 3.2, -3.3, [200, 34, 76], 18, '#d9743c', 0, 0);
  for (let i = 0; i < 11; i++) { const h = 5 + r() * 6, x = -26 + i * 5.2; m.add(new THREE.ConeGeometry(3.4 + r() * 2.4, h, 7), { color: ['#7f9fc4', '#8fb0d0', '#769ac0'][i % 3], rough: 1 }, x, h / 2 - .3, -23 - r() * 6, 0, r() * 3); m.add(new THREE.ConeGeometry(1.25, h * .3, 7), { color: '#f7fbff', rough: 1 }, x, h * .86 - .3, -22.9 - r() * 6, 0, r() * 3); }
  for (let i = 0; i < 26; i++) { const s = .8 + r() * .9, x = -20 + i * 1.6 + r(), z = -11 - r() * 5; for (let k = 0; k < 3; k++) m.add(new THREE.ConeGeometry((1 - k * .24) * s, 1.4 * s, 9), { color: ['#2f7a52', '#3a8a5c', '#276b49'][k], rough: 1 }, x, (1 + k * .75) * s, z); }
  for (const [x, y, s] of [[-7, 9.4, 1.2], [4, 10.6, 1.5], [12, 8.6, 1]]) for (let i = 0; i < 6; i++) m.ball((.7 + r() * .55) * s, { color: '#fff', emis: '#ffffff', ei: .55, rough: 1 }, x + (i - 2.5) * .8 * s, y + r() * .4, -19, .62);
  for (const [n, o] of [['zelen', 0], ['osen', 1]]) { m.part(n); derevo(m, 3.6, -1.7, 1.15, 105, o); derevo(m, -8.6, -1.4, 1.35, 96, o); derevo(m, 9.2, -.8, 1.2, 112, o); if (o) { const q = rnd(8); for (let i = 0; i < 260; i++) { const l = m.add(new THREE.CircleGeometry(.06 + q() * .05, 6), { color: ['#e0922f', '#d2572b', '#f0b83a', '#b8441f'][i % 4], side: 2, rough: 1 }, -6 + q() * 13, .012 + q() * .03, -2.4 + q() * 6, -Math.PI / 2 + (q() - .5) * .6, q()); l.castShadow = false; } } }
  // 3. Вещи: чем здесь живут
  m.part('s3');
  m.box(1.06, 2.1, .12, { color: '#23566b', rough: .5 }, -.1, 0, -2.98, .02); m.box(.86, 1.9, .1, { map: tex(256, 512, T.planks(196, 48, 34, 3, 2)) }, -.1, .02, -2.92, .015); m.ball(.045, { color: '#ffcf4d', metal: .7, rough: .3 }, .22, 1, -2.84);
  okno(m, -1.75, 2.1, -2.98, '#2f7f8c', 1); okno(m, 1.65, 2.1, -2.98, '#2f7f8c', 1); okno(m, -6.6, 2.8, -3.58, '#3b8a5a', 1); okno(m, -4.6, 2.8, -3.58, '#3b8a5a', 1); okno(m, 4.7, 1.5, -3.28, '#d9743c', 1); okno(m, 6.7, 1.5, -3.28, '#d9743c', 1); okno(m, -4.6, .75, -3.58, '#3b8a5a', 0);
  for (let i = 0; i < 12; i++) { const c = i % 2 ? '#fffaf0' : '#e8433f', x = -2.55 + i * .46; m.box(.46, .035, 1.25, { color: c, rough: .8 }, x, 2.2, -2.42, .004, 0, .3); m.add(new THREE.CircleGeometry(.23, 24, Math.PI, Math.PI), { color: c, rough: .8, side: 2 }, x, 2.05, -1.812); }
  m.plane(1.9, .46, { map: nadpis('BAKERY', '#fff6df', '#8a3b2a') }, 0, 3.42, -2.96); m.box(2, .54, .04, '#8a3b2a', 0, 3.15, -3, .02);
  m.box(1.5, .8, .5, wood, 1.75, 0, -2.4, .02); for (let i = 0; i < 9; i++) { m.box(.24, .11, .15, { color: ['#d98a3d', '#c97a30', '#e6a052'][i % 3], rough: .7 }, 1.25 + (i % 5) * .25, .8 + (i > 4 ? .11 : 0), -2.45 + (i % 2) * .13, .05, i); }
  for (const [x, z, col] of [[-1.35, -2.35, '#f08a2c'], [-1.95, -2.35, '#d8433b'], [-1.65, -1.95, '#86b83c']]) { m.box(.54, .3, .38, wood, x, 0, z, .012); for (let i = 0; i < 14; i++) m.ball(.07, { color: col, rough: .6 }, x - .19 + (i % 5) * .095, .31 + (i > 9 ? .07 : 0), z - .1 + Math.floor(i / 5) * .1); }
  m.cyl(.05, .07, 3, { color: '#2d3a4a', rough: .4, metal: .5 }, -3.35, 0, -1.6); m.box(.32, .4, .32, { color: '#ffe9b0', emis: '#ffd880', ei: .5 }, -3.35, 3, -1.6, .04); m.add(new THREE.ConeGeometry(.3, .24, 4), '#2d3a4a', -3.35, 3.5, -1.6, 0, .78);
  const by = -2.0; m.box(1.7, .07, .42, wood, 5.6, .46, by, .02); m.box(1.7, .4, .06, wood, 5.6, .62, by - .2, .02); for (const s of [-1, 1]) m.box(.08, .46, .4, { color: '#2d3a4a', rough: .4 }, 5.6 + s * .7, 0, by, .015);
  // фонтан: круг в центре площади, нужен уроку «Круг в круг»
  m.part('fontan'); m.lathe([[1.16, 0], [1.3, 0], [1.3, .42], [1.36, .46], [1.36, .54], [1.1, .54], [1.1, .3], [1.1, .02]], { map: tex(512, 256, T.bricks(36, 14, 70, 6, 3), 4, 1) }, 0, 0, 2.2, 56);
  m.voda = live(m.plane(2.24, 2.24, { map: tex(512, 512, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 20, w / 2, w / 2, w / 2); g.addColorStop(0, '#9be4f2'); g.addColorStop(1, '#3fb0cf'); c.fillStyle = g; c.fillRect(0, 0, w, w); c.lineWidth = 6; for (let i = 1; i < 6; i++) { c.strokeStyle = `rgba(255,255,255,${.75 - i * .1})`; c.beginPath(); c.arc(w / 2, w / 2, i * 42, i, i + 4.6); c.stroke(); } }), rough: .15 }, 0, .4, 2.2, -Math.PI / 2));
  m.voda.geometry = new THREE.CircleGeometry(1.11, 48);
  // 4. Следы жизни: то, что кто-то забыл, повесил, уронил
  m.part('s4');
  for (let k = 0; k < 2; k++) for (let i = 0; i < 24; i++) { const u = i / 23, x = -7.4 + u * 14.6, y = 4.25 - .75 * Math.sin(u * Math.PI) + k * .35, z = -1.6 + k * .7; m.add(new THREE.ConeGeometry(.15, .28, 3), { color: ['#ff5d5d', '#ffc83d', '#4aa3d8', '#6cbf6a', '#ff9ecb'][(i + k) % 5], rough: .8 }, x, y, z, Math.PI).scale.z = .12; }
  [-7.4, 7.2].forEach(x => m.tube([[x, 4.27, -1.6], [x * .5, 3.72, -1.6], [0, 3.52, -1.6]], .008, '#6b5a4a'));
  const belyo = [['#fff', .5, .62], ['#ffd23f', .4, .5], ['#6fb7e8', .56, .44], ['#fff', .3, .56], ['#ff8f7a', .5, .6]]; belyo.forEach(([c, w, h], i) => m.box(w, h, .015, { color: c, rough: .95 }, -7.3 + i * .72, 2.35 - h + Math.abs(i - 2) * .03, -3.05, .004, (i % 2 - .5) * .12)); m.tube([[-7.8, 2.4, -3.05], [-5.9, 2.33, -3.05], [-4, 2.4, -3.05]], .01, '#efe6d2');
  for (let i = 0; i < 46; i++) { const q = m.add(new THREE.CircleGeometry(.05 + r() * .04, 5), { color: ['#e0922f', '#c9632b', '#8fae3c'][i % 3], side: 2, rough: 1 }, -8 + r() * 17, .012 + r() * .02, -2 + r() * 6.5, -Math.PI / 2 + (r() - .5) * .5, r() * 2); q.castShadow = false; }
  m.box(.56, .84, .04, wood, -2.75, .02, -1.75, .015, .25, -.16); m.plane(.46, .66, { map: tex(300, 420, (c, w, h) => { c.fillStyle = '#26352f'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `900 50px ${FONT}`; c.fillText('TODAY', w / 2, 80); c.fillStyle = '#ffd23f'; c.fillText('BUNS', w / 2, 175); c.strokeStyle = '#ff8f7a'; c.lineWidth = 9; c.beginPath(); c.arc(w / 2, 285, 52, 0, 7); c.arc(w / 2, 285, 26, 0, 7); c.stroke(); }) }, -2.74, .47, -1.72, -.16, .25);
  for (const [x, z, R] of [[2.75, -2.3, .35]]) for (const s of [-1, 1]) { m.tor(R, .024, '#26303c', x + s * .52, R, z, 0, .1); m.tor(R * .93, .01, '#d7dde4', x + s * .52, R, z, 0, .1); for (let i = 0; i < 5; i++) m.cyl(.004, .004, R * 1.85, '#c9d2dc', x + s * .52, R - R * .925, z, 5, 0, 0, i * .63); }
  for (const [a, b] of [[[2.23, .35, -2.3], [2.6, .82, -2.32]], [[2.6, .82, -2.32], [3.08, .84, -2.34]], [[2.23, .35, -2.3], [2.8, .34, -2.32]], [[2.8, .34, -2.32], [2.56, .95, -2.32]], [[2.8, .34, -2.32], [3.1, .95, -2.34]], [[3.27, .35, -2.35], [3.06, 1.02, -2.34]]]) m.tube([a, a.map((v, i) => (v + b[i]) / 2), b], .021, { color: '#ff6b4a', rough: .35 }); m.box(.26, .06, .13, '#5a3524', 2.54, .95, -2.32, .03); m.tube([[2.96, 1.05, -2.2], [3.05, 1.04, -2.34], [2.98, 1.05, -2.5]], .018, '#26303c');
  m.box(.38, .2, .26, wood, 3.12, .78, -2.34, .02); m.cyl(.035, .035, .42, '#d98a3d', 3.05, .85, -2.33, 10, 0, 0, .5); m.cyl(.035, .035, .4, '#c97a30', 3.16, .85, -2.33, 10, 0, 0, .25);
  m.lathe([[.001, 0], [.14, 0], [.2, .32], [.22, .32], [.22, .37], [.001, .3]], '#cf6b43', .75, 0, -2.6); for (let i = 0; i < 18; i++) { const a = i * 2.4; m.ball(.075, { color: i % 4 ? '#4f9d4a' : '#ffd23f', rough: .9 }, .75 + Math.cos(a) * .15, .42 + (i % 5) * .07, -2.6 + Math.sin(a) * .13); }
  m.merge();
  m.sloj = (n, osen = 0) => { m.pusto.visible = n < 2; m.s2.visible = n > 1; m.zelen.visible = n > 1 && !osen; m.osen.visible = n > 1 && !!osen; m.s3.visible = n > 2; m.s4.visible = n > 3; m.fontan.visible = false; return m; };
  return m.sloj(4);
}
export const DEN = { sun: '#ffe2ad', sunI: 4.1, sunDir: [-1.1, 1.25, 1.0], sunR: .035, sky: '#e6efff', skyI: 2.1, hemi: '#f2f4ff', ground: '#f0c9a0', hemiI: 1.25, area: 9, center: [0, 1.2, 0], bg: '#8ecbf5', sat: 1.18, glow: .5 };
export const VECHER = { ...DEN, sun: '#ff9d57', sunI: 5, sunDir: [-1.7, .62, .9], sky: '#c7b6ff', skyI: 1.15, hemi: '#ffd9c0', ground: '#a8788a', hemiI: .5, bg: '#ffb98a', tint: '#ffe9d8', vig: .38 };
export const OSEN = { ...DEN, sun: '#ffc27a', sunI: 4.4, sunDir: [-1.5, .9, 1], bg: '#cfe0e6', sky: '#ffeccf', sat: 1.12 };
export const NOCH = { ...DEN, sun: '#8fa6ff', sunI: 1.5, sunDir: [1.2, 1.5, .9], sky: '#6f7be0', skyI: .95, hemi: '#8f93ff', ground: '#4a3f7a', hemiI: .5, bg: '#1c1f55', bg2: '#4a4a9c', spotI: 26, spot: '#ffc978', spotP: [-3.1, 3.2, -1.2], spotT: [-1.2, 0, .8], spotA: 1.05, spotR: .12, tint: '#c9ccff', sat: 1.2, vig: .4, glow: .9 };
