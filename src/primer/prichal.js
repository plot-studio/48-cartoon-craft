// Место: причал и бухта. Доски причала — y=0, вода — от -.55 вниз, дно — y=-2.8.
import { THREE, Mesto, tex, T, rnd, live, mat } from '../dvizhok/scena.js';
export const DNO = -2.8, VODA = -.55;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

function korpus(L, W, H, m) { // корпус лодки: сечения вдоль x
  const nu = 40, nv = 16, p = [], uv = [], ix = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu * 2 - 1, a = j / nv * Math.PI, w = W / 2 * (1 - Math.abs(u) ** 2.6) ** .62, top = H * (1 + .3 * u * u); p.push(L / 2 * u * (1 - .12 * Math.sin(a) ** 2), top * (1 - Math.sin(a) ** .55), w * Math.cos(a)); uv.push(u * 2, j / nv * 2); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j; ix.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const borta = (L, W, H, s) => Array.from({ length: 25 }, (_, i) => { const u = i / 12 - 1; return [L / 2 * u, H * (1 + .3 * u * u), s * W / 2 * (1 - Math.abs(u) ** 2.6) ** .62]; });
function lodka({ L = 3.2, W = 1.3, H = .7, tsvet = [205, 62, 42], poyas = '#fff3dc', rubka, machta, parus, belyo, seed = 1 }) {
  const m = new Mesto(), wood = { map: tex(512, 256, T.planks(28, 48, 48, 5, seed)), uv: .8 };
  m.add(korpus(L, W, H), { map: tex(512, 512, T.planks(...tsvet, 9, seed + 4)), side: 2, rough: .55 });
  for (const s of [-1, 1]) m.tube(borta(L, W, H, s), .035, { color: poyas, rough: .5 });
  m.box(L * .62, .04, W * .46, wood, 0, H * .2, 0, .01); for (const x of [-.26, .26]) m.box(.24, .05, W * .74, wood, x * L, H * .62, 0, .012);
  if (rubka) { m.box(L * .3, .72, W * .66, { map: tex(256, 256, T.noise(38, 40, 90, 3, 3)) }, -L * .14, H * .5, 0, .05); m.box(L * .36, .07, W * .76, { color: rubka, rough: .5 }, -L * .14, H * .5 + .72, 0, .03); for (const x of [-.22, -.08]) { m.cyl(.13, .13, .05, '#c9a24a', L * x, H * .5 + .38, W * .33, 24, Math.PI / 2); m.cyl(.1, .1, .06, { color: '#2a5675', rough: .1 }, L * x, H * .5 + .38, W * .33, 24, Math.PI / 2); } }
  if (machta) { m.cyl(.03, .045, machta, { map: tex(64, 256, T.planks(30, 50, 55, 3, 2)) }, L * .1, H * .3, 0, 10); m.cyl(.025, .025, L * .42, '#a8743c', -L * .1, H * .3 + 1.25, 0, 8, 0, 0, Math.PI / 2); m.tube([[L * .1, machta + .2, 0], [L * .32, machta * .55, 0], [L * .49, H * 1.3, 0]], .009, '#efe6d2'); m.tube([[L * .1, machta + .2, 0], [-L * .25, machta * .55, 0], [-L * .49, H * 1.3, 0]], .009, '#efe6d2');
    m.add(new THREE.ConeGeometry(.16, .42, 3), { color: '#ff5d5d', side: 2 }, L * .1 + .22, machta + .1, 0, 0, 0, -Math.PI / 2).scale.z = .15; }
  if (parus) for (let i = 0; i < 6; i++) m.ball(.12, { color: parus, rough: .9 }, -L * .28 + i * L * .062, H * .3 + 1.36, 0, .75);
  if (belyo) belyo.forEach(([c, w, h], i) => m.box(w, h, .015, { color: c, rough: .95 }, L * .16 + i * .36, 1.72 - h - i * .1, .02, .004, 0, 0, (i % 2 - .5) * .08));
  m.tor(.2, .065, { map: tex(256, 32, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#f0412f'; for (let i = 0; i < 4; i++) c.fillRect(i * w / 4, 0, w / 8, h); }) }, L * .3, H * .72, W * .43, .12);
  m.merge(); return m.g;
}
const dom = (m, x, z, w, h, stena, krysha, r) => { m.box(w, h, 2.4, { map: tex(256, 256, T.noise(...stena, 4, x + 40, 900)) }, x, .3, z, .03); const g = new THREE.CylinderGeometry(.01, w * .74, h * .42, 4); g.rotateY(Math.PI / 4); m.add(g, { map: tex(128, 128, T.tiles(krysha, 58, 48, 8, 3)) }, x, .3 + h * 1.2, z).scale.z = 2.4 / w;
  const n = Math.max(1, Math.round(w / 1.1)); for (let i = 0; i < n; i++) for (let j = 0; j < Math.floor(h / 1.2); j++) { const X = x + (i - (n - 1) / 2) * w / n; m.box(.5, .7, .06, '#fff7e8', X, .75 + j * 1.2, z + 1.2, .01); m.box(.38, .56, .06, { color: r() < .3 ? '#ffd98a' : '#35597a', rough: .2 }, X, .82 + j * 1.2, z + 1.22, .01); for (const s of [-1, 1]) m.box(.16, .7, .05, { color: `hsl(${krysha + 150},35%,42%)` }, X + s * .35, .75 + j * 1.2, z + 1.2, .01); } };

export function prichal() {
  const m = new Mesto(), r = rnd(11);
  // 1. Коробка: дно и вода
  m.part('s1');
  { const g = new THREE.PlaneGeometry(90, 60, 180, 120), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * .9 + y * .5) * .05 + Math.sin(x * .33 - y * .7) * .09 + Math.sin(x * 2.7 + y * 1.9) * .018); } g.computeVertexNormals();
    m.add(g, { map: tex(1024, 1024, (c, w, H) => { T.noise(38, 52, 68, 6, 5, 7000)(c, w, H); const q = rnd(4); c.lineCap = 'round'; for (let i = 0; i < 46; i++) { const y = i * H / 46; c.strokeStyle = 'hsla(32,45%,52%,.33)'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x / w * 6.283 * 3 + i * .6) * 7); c.stroke(); } for (let i = 0; i < 260; i++) { c.fillStyle = `hsl(${20 + q() * 30},${25 + q() * 30}%,${50 + q() * 38}%)`; c.beginPath(); c.ellipse(q() * w, q() * H, 3 + q() * 6, 2 + q() * 4, q() * 3, 0, 7); c.fill(); } }, 14, 10), rough: .8 }, 0, DNO, -4, -Math.PI / 2); }
  { const g = new THREE.PlaneGeometry(90, 60, 150, 110); m.voda = live(m.add(g, { map: tex(1024, 1024, (c, w, H) => { c.fillStyle = '#2ab4cb'; c.fillRect(0, 0, w, H); const q = rnd(9); c.lineCap = 'round'; for (let i = 0; i < 150; i++) { const x = q() * w, y = q() * H, l = 26 + q() * 80; c.strokeStyle = q() < .55 ? `rgba(225,255,250,${.35 + q() * .4})` : 'rgba(10,92,130,.32)'; c.lineWidth = 3 + q() * 5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 12, x + l, y); c.stroke(); } }, 16, 13), rough: .28 }, 0, VODA, -4, -Math.PI / 2)); m.voda.castShadow = false; m.voda.userData.p0 = g.attributes.position.array.slice(); }
  // 2. Большие формы и даль: набережная, дома, маяк, горы, облака
  m.part('s2');
  m.box(90, 3.4, 5, { map: tex(1024, 256, T.bricks(34, 20, 60, 6, 4), 18, 1), uv: 2.2 }, 0, -3.1, -33, .02); m.box(90, .14, 5.2, '#efe0c4', 0, .28, -33, .02);
  const cv = [[42, 70, 76], [12, 62, 72], [195, 40, 74], [345, 45, 78], [90, 30, 74], [28, 72, 68]]; let X = -36; for (let i = 0; i < 23; i++) { const w = 2.4 + r() * 1.4, h = 2.7 + r() * 2.8; dom(m, X + w / 2, -32.4 - r() * .8, w, h, cv[i % 6], [12, 20, 6][i % 3], r); X += w + .12 + (r() < .25 ? 1.2 : 0); }
  for (let i = 0; i < 12; i++) { const h = 6 + r() * 6, x = -34 + i * 6; m.add(new THREE.ConeGeometry(5 + r() * 3, h, 8), { color: ['#7fa88c', '#8fb79a', '#7499a8'][i % 3], rough: 1 }, x, h / 2 - .5, -46 - r() * 6, 0, r() * 3); }
  for (const [x, y, s] of [[-11, 9.6, 1.4], [2.5, 11.5, 1.1], [13, 9.2, 1.6]]) for (let i = 0; i < 6; i++) m.ball((.7 + r() * .6) * s, { color: '#fff', emis: '#fff', ei: .5, rough: 1 }, x + (i - 2.5) * .85 * s, y + r() * .5 + 1, -42, .6);
  for (let i = 0; i < 26; i++) m.ball(.6 + r() * .9, { color: ['#8d8478', '#a0968a', '#7b7469'][i % 3], rough: 1 }, 9.5 + r() * 7, -2.5 + r() * 2.1, -17 + r() * 3, .7);
  m.lathe([[1.15, 0], [.72, 5.2], [.95, 5.25], [.95, 5.42], [.001, 5.42]], { map: tex(64, 512, (c, w, h) => { for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fffaf0' : '#e8433f'; c.fillRect(0, i * h / 6, w, h / 6 + 1); } }) }, 12.6, -.6, -16); m.cyl(.5, .5, .9, { color: '#ffe9b0', emis: '#ffd880', ei: .6 }, 12.6, 4.8, -16); m.add(new THREE.ConeGeometry(.8, .7, 20), '#b5382f', 12.6, 6.05, -16);
  // 3. Вещи: причал, сваи, кнехты, ящики, сети
  m.part('s3'); const dos = [0, 1, 2, 3].map(i => ({ map: tex(256, 512, T.planks(27 + i * 2, 38 + i * 3, 52 + (i % 2) * 7, 1, i + 2)), rough: .85 }));
  for (let i = 0; i < 62; i++) { const x = 1.1 - i * .235; m.box(.215, .07, 2.3 + (r() - .5) * .12, dos[i % 4], x, -.07 + (r() - .5) * .012, (r() - .5) * .05, .012, (r() - .5) * .012); for (const z of [-.95, .95]) m.cyl(.012, .012, .01, '#4a4038', x, 0, z, 8); }
  for (const z of [-.85, .85]) m.box(14.6, .16, .16, { map: tex(512, 64, T.planks(26, 36, 38, 1, 4), 5, 1) }, -6.1, -.24, z, .01);
  const suhoe = { map: tex(128, 256, T.planks(27, 34, 44, 4, 6)) }, mokroe = { map: tex(128, 256, T.planks(95, 22, 24, 4, 7)), rough: .35 };
  for (let i = 0; i < 7; i++) for (const z of [-1.02, 1.02]) { const x = .98 - i * 2.2, v = i === 0 ? (z > 0 ? .1 : .36) : i === 1 && z < 0 ? .34 : -.02 + (r() < .4 ? .3 : 0); m.cyl(.13, .135, v - VODA, suhoe, x, VODA, z, 14); m.cyl(.137, .15, VODA - DNO + .2, mokroe, x, DNO - .2, z, 14); m.cyl(.135, .135, .03, '#efe0c4', x, v, z, 14);
    m.cyl(.155, .155, .05, { color: '#d8e6b0' }, x, VODA - .02, z, 14); for (let k = 0; k < 16; k++) { const a = r() * 6.28, y = VODA - .15 - r() * 1.6; m.ball(.028 + r() * .025, { color: ['#e9dfcc', '#c9beb0', '#5f8f3f'][k % 3], rough: 1 }, x + Math.cos(a) * .145, y, z + Math.sin(a) * .145); }
    if (z > 0) for (let k = 0; k < 4; k++) { const a = r() * 3.14; m.tube([[x + Math.cos(a) * .15, VODA - .1, z + Math.sin(a) * .15], [x + Math.cos(a) * .19, VODA - .5, z + Math.sin(a) * .18], [x + Math.cos(a) * .17 + .04, VODA - .8 - r() * .4, z + Math.sin(a) * .17]], .018, '#4d8a3c'); } }
  for (let i = 0; i < 6; i++) m.box(2.3, .09, .07, mokroe, -.1 - i * 2.2, -1.6, i % 2 ? 1.02 : -1.02, .01, 0, 0, i % 2 ? .75 : -.75);
  const yash = { map: tex(512, 512, T.planks(34, 52, 56, 4, 6)), uv: .55 }; for (const [x, y, z, a] of [[-1.55, 0, -.62, .1], [-2.15, 0, -.5, -.12], [-1.8, .32, -.58, .3]]) { m.box(.52, .3, .4, yash, x, y, z, .012, a); }
  for (let i = 0; i < 16; i++) m.ball(.055, { color: ['#ff8f5a', '#ffad7a'][i % 2], rough: .4 }, -1.98 + (i % 5) * .09, .64, -.7 + Math.floor(i / 5) * .09, .55); // улов
  m.cyl(.09, .11, .34, { color: '#2d3a4a', metal: .4, rough: .4 }, -.55, 0, -.85); m.cyl(.14, .14, .06, { color: '#2d3a4a', metal: .4, rough: .4 }, -.55, .32, -.85);
  m.cyl(.045, .06, 2.7, { color: '#1f5e63', rough: .4 }, -3.3, 0, -.9); m.box(.26, .3, .26, { color: '#ffe9b0', emis: '#ffd880', ei: .4 }, -3.3, 2.7, -.9, .03); m.add(new THREE.ConeGeometry(.26, .2, 4), '#1f5e63', -3.3, 3.1, -.9, 0, .78);
  m.box(.12, 1.1, .12, suhoe, -2.75, 0, .98 - 1.95, .01); // стойка спасательного круга
  // лестница до дна
  for (const z of [-.25, .25]) m.box(.05, 3.1, .05, { color: '#8a97a3', metal: .5, rough: .4 }, 1.27, -2.9, z, .01); for (let i = 0; i < 10; i++) m.cyl(.02, .02, .5, { color: '#8a97a3', metal: .5, rough: .4 }, 1.27, -2.85 + i * .3, 0, 8, Math.PI / 2);
  // дно, которого никто не видел: якорь, сундук, шина, тележка
  const rzh = { map: tex(128, 128, T.noise(18, 55, 34, 9, 4, 500)), rough: 1 }; m.cyl(.04, .04, 1.1, rzh, 2.6, DNO, -1.1, 10, 0, 0, .5); m.tor(.36, .05, rzh, 2.86, DNO + .3, -1.1, 0, 0, 3.14).rotation.z = Math.PI + .5; m.tor(.08, .02, rzh, 2.33, DNO + 1.06, -1.1);
  m.tor(.3, .11, { color: '#2b2d35', rough: .9 }, 3.1, DNO + .14, 2.4, 1.35, .2); m.box(.7, .34, .44, yash, 7.6, DNO - .02, -1.2, .02, -.4, 0, .1); m.box(.72, .06, .46, yash, 7.62, DNO + .5, -1.42, .02, -.4, -.7, .1); for (let i = 0; i < 22; i++) m.ball(.05, { color: '#ffcf4d', metal: .6, rough: .3 }, 7.4 + r() * .42, DNO + .34 + r() * .05, -1.35 + r() * .32, .5);
  m.lodki = {}; const add = (n, o, x, z, ry) => { const g = lodka(o); g.position.set(x, 0, z); g.rotation.y = ry; m.st.add(g); m.lodki[n] = live(g); g.userData = { ry }; };
  m.part('flot'); add('kap', { L: 3.4, W: 1.35, H: .72, tsvet: [150, 45, 38], poyas: '#ffd98a', seed: 3 }, 5.6, 1.0, 0); add('zh', { L: 4.2, W: 1.6, H: .85, tsvet: [214, 60, 44], rubka: '#e8433f', machta: 3.9, parus: '#fff3dc', belyo: [['#fff', .3, .42], ['#ffb03a', .28, .34], ['#8fd06a', .26, .4]], seed: 5 }, 2.35, -4.6, .12);
  add('kr', { L: 3.8, W: 1.4, H: .8, tsvet: [8, 66, 48], machta: 3.3, parus: '#ffd23f', seed: 8 }, -2.6, -5.6, -.2); add('dal', { L: 3.6, W: 1.4, H: .8, tsvet: [44, 80, 54], rubka: '#2f7f8c', machta: 2.9, seed: 9 }, 7.9, -8.2, .3); add('dal2', { L: 3, W: 1.2, H: .7, tsvet: [280, 30, 50], machta: 3.4, parus: '#fff', seed: 12 }, -7.5, -9.5, -.1);
  // 4. Следы жизни
  m.part('s4');
  for (let k = 0; k < 4; k++) m.tor(.17 - k * .012, .024, '#e8d3a4', -.95, .025 + k * .042, .62, Math.PI / 2, 0); m.tube([[-.78, .02, .62], [-.4, .015, .75], [-.55, .02, -.3], [-.55, .2, -.8]], .02, '#e8d3a4');
  m.lathe([[.001, .02], [.13, .02], [.17, .3], [.185, .3], [.185, .32], [.16, .32], [.12, .05], [.001, .05]], { color: '#3a8fd0', rough: .35 }, .05, 0, .55); // ведро
  for (const x of [-.2, -.02]) { m.box(.13, .26, .13, { color: '#3f9d58', rough: .4 }, x - .1, 0, -.62, .04); m.box(.13, .1, .24, { color: '#3f9d58', rough: .4 }, x - .1, 0, -.56, .04); } // чьи-то сапоги
  m.tor(.24, .07, { map: tex(256, 32, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#f0412f'; for (let i = 0; i < 4; i++) c.fillRect(i * w / 4, 0, w / 8, h); }) }, -2.75, .85, -.86);
  m.plane(.34, .5, { map: tex(200, 300, c => { c.fillStyle = '#fff6df'; c.fillRect(0, 0, 200, 300); c.fillStyle = '#b5382f'; c.font = '900 44px Arial'; c.textAlign = 'center'; c.fillText('LOST', 100, 60); c.fillStyle = '#e8a33a'; c.beginPath(); c.arc(100, 150, 48, 0, 7); c.fill(); c.fillStyle = '#5a4a3a'; c.fillRect(40, 225, 120, 10); c.fillRect(55, 250, 90, 10); }) }, -3.3, 1.45, -.83, 0, .05, .06);
  for (let i = 0; i < 9; i++) m.ball(.09, { color: i % 2 ? '#ff7a3a' : '#ffd23f', rough: .5 }, -2.6 + i * .19, .06, -.75 + Math.sin(i * 1.7) * .12); // поплавки от сети
  for (let i = 0; i < 15; i++) { const a = -2.9 + i * .13; m.tube([[a, .02, -.95], [a + .1, .1 + (i % 3) * .03, -.7], [a - .03, .02, -.42]], .008, '#2f8f86'); }
  const zv = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? .07 : .17; zv[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const zg = new THREE.ExtrudeGeometry(zv, { depth: .03, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 });
  for (const [x, z, c] of [[4.2, 3.1, '#ff6f5a'], [6.9, 2.6, '#ff9a3d'], [2.2, 1.9, '#e85a8a'], [8.4, .6, '#ff6f5a'], [3.4, -2.4, '#ff9a3d']]) m.add(zg, { color: c, rough: .8 }, x, DNO + .06, z, -Math.PI / 2, 0, x);
  for (let i = 0; i < 34; i++) { const x = -3 + r() * 14, z = -9 + r() * 14, n = 3 + Math.floor(r() * 3); if (Math.abs(z - 1) < 1.1 && x > 3.6 && x < 7.6) continue; for (let k = 0; k < n; k++) { const h = .25 + r() * .5, d = (r() - .5) * .3; m.tube([[x + k * .06, DNO, z], [x + k * .06 + d * .4, DNO + h * .6, z + .03], [x + k * .06 + d, DNO + h * .82, z + .08]], .022, ['#4d8a3c', '#6aa345', '#2f7f5c'][k % 3]); } }
  for (let i = 0; i < 40; i++) m.ball(.08 + r() * .2, { color: ['#b7a58c', '#9c8f80', '#cbb99c'][i % 3], rough: 1 }, -6 + r() * 20, DNO + .02, -13 + r() * 17.5 - (r() < .5 ? 3 : 0), .55);
  m.luzhi = new THREE.Group(); m.st.add(m.luzhi); for (const [x, z, a, b] of [[3.2, .4, .9, .42], [8.3, 2.0, 1.1, .5], [1.9, 3.3, .8, .36], [6.2, -2.7, 1.5, .6], [-.8, -3, 1.7, .6]]) { const q = new THREE.Mesh(new THREE.CircleGeometry(1, 36), mat({ color: '#4fc3d6', rough: .08 })); q.rotation.x = -Math.PI / 2; q.scale.set(a, b, 1); q.position.set(x, DNO + .1, z); q.receiveShadow = true; m.luzhi.add(q); }
  m.merge();
  m.sostoyanie = (t, uroven, sloj = 4) => { // уровень воды ведёт за собой лодки
    m.s2.visible = sloj > 1; m.s3.visible = m.flot.visible = sloj > 2; m.s4.visible = sloj > 3;
    const suho = uroven < DNO + .05, g = m.voda.geometry, p = g.attributes.position, p0 = m.voda.userData.p0; m.voda.visible = !suho; m.voda.position.y = uroven;
    if (!suho) { for (let i = 0; i < p.count; i++) { const x = p0[i * 3], y = p0[i * 3 + 1]; p.array[i * 3 + 2] = Math.sin(x * 1.3 + t * 2.1) * .03 + Math.sin(y * 1.9 - t * 1.7 + x * .4) * .026; } p.needsUpdate = true; g.computeVertexNormals(); }
    Object.values(m.lodki).forEach((l, i) => { const pl = uroven - .3, na_dne = clamp((DNO + .25 - pl) / .4), dno = DNO - .04; l.position.y = Math.max(pl, dno) + (1 - na_dne) * Math.sin(t * 1.9 + i * 2) * .025; l.rotation.set((1 - na_dne) * Math.sin(t * 1.4 + i) * .03 + na_dne * [0, .13, -.14, .16, -.12][i], l.userData.ry, (1 - na_dne) * Math.sin(t * 1.7 + i * 1.3) * .02 + na_dne * [.015, .05, -.06, .05, .04][i]); });
    m.luzhi.visible = suho; return m; };
  return m;
}
export const UTRO = { sun: '#ffe6b4', sunI: 4.0, sunDir: [-1.0, 1.25, 1.1], sunR: .035, sky: '#dcecff', skyI: 2.1, hemi: '#eef4ff', ground: '#e9c79a', hemiI: 1.2, area: 8, center: [2.5, -.6, 0], bg: '#5fb9f0', bg2: '#e3f5ff', sat: 1.16, glow: .45, vig: .26 };
