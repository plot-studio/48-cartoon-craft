// Обложка целиком кодом: силач тянет поводок, ты зеваешь с собакой под мышкой.
// node src/dvizhok/snimok.mjs src/oblozhka/sobaka-1000.html oblozhka.jpg "oblozhka()"
import * as S from '../dvizhok/scena.js';
import { person, blob, INK, limb, hand } from '../dvizhok/kukla.js';
import { ty, KOZHA } from '../dvizhok/geroj.js';
import { oopsikFilm } from '../dvizhok/oopsik.js';
import { dog, POTATO } from '../dvizhok/sobaka.js';
import { ulitsa, DEN } from '../mesta/ulitsa.js';
const { mesto, light, camera, kukla, snimi, gl } = S, U = ulitsa(), F = '"Arial Black","Segoe UI Black",sans-serif';
const disk = (c, r) => { const g = c.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r * 1.05); g.addColorStop(0, '#6d7494'); g.addColorStop(.4, '#333853'); g.addColorStop(1, '#15172b'); blob(c, c => c.arc(0, 0, r, 0, 7), '#222', .018, g); c.strokeStyle = '#8f98b8'; c.lineWidth = .009; c.beginPath(); c.arc(0, 0, r * .88, 0, 7); c.stroke();
  c.save(); c.scale(r / 100, r / 100); c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#0c0818'; c.fillStyle = '#ffe02e'; for (const [s, z, y] of [['1000', 70, 14], ['LB', 40, 58]]) { c.font = `900 ${z}px ${F}`; c.lineWidth = 14; c.strokeText(s, 0, y); c.fillText(s, 0, y); } c.restore(); };
const silach = (c, o) => person(c, { h: 1.62, R: .27, wide: 1.95, golova: 1, skin: '#ff9c80', top: '#ff9c80', hood: false, pants: '#2d3a78', shoe: '#2b2340', shoe2: '#ffd23f',
  mid: (c, { sh, sw, tor }) => { blob(c, c => { c.moveTo(-sw * .62, sh); c.lineTo(-sw * .4, sh); c.quadraticCurveTo(0, sh + tor * .42, sw * .4, sh); c.lineTo(sw * .62, sh); c.quadraticCurveTo(sw * .72, sh + tor * .4, sw * 1.12, sh + tor * .5); c.lineTo(sw * 1.1, .04); c.quadraticCurveTo(0, .09, -sw * 1.1, .04); c.lineTo(-sw * 1.12, sh + tor * .5); c.quadraticCurveTo(-sw * .72, sh + tor * .4, -sw * .62, sh); }, '#ffc928', .016); blob(c, c => c.roundRect(-sw * 1.1, -.03, sw * 2.2, .085, .02), '#6b3f2a', .014); blob(c, c => c.roundRect(-.07, -.045, .14, .115, .02), '#ffd91a', .012); },
  hair: (c, R, f) => { const t = (f.turn || 0) * R * .34; c.strokeStyle = '#d9402f'; c.lineWidth = R * .06; c.lineCap = 'round'; for (const [x, y] of [[-.62, -.72], [.52, -.78]]) { c.beginPath(); c.moveTo(x * R, y * R); c.lineTo((x + .1) * R, (y + .12) * R); c.lineTo((x + .02) * R, (y + .22) * R); c.stroke(); } blob(c, c => { c.moveTo(t, R * .34); c.bezierCurveTo(t + R * .3, R * .16, t + R * .62, R * .3, t + R * .78, R * .1); c.quadraticCurveTo(t + R * .7, R * .62, t, R * .5); c.quadraticCurveTo(t - R * .7, R * .62, t - R * .78, R * .1); c.bezierCurveTo(t - R * .62, R * .3, t - R * .3, R * .16, t, R * .34); }, '#4a2b20', R * .045); }, ...o });
const TR = [[[1390, 1062], [1290, 1052], [1200, 1070], [1100, 1058]], [[1690, 1045], [1780, 1015], [1870, 1050]], [[1780, 1015], [1815, 978], [1900, 965]]]; // трещины
window.oblozhka = (N = 96, novyj = 0) => { const geroj = novyj ? oopsikFilm : ty, koz = novyj ? '#ffd8b4' : KOZHA, ruk = novyj ? '#13b8ab' : '#e8303a'; S.kuklaBegin(); mesto(U.sloj(4)); light({ ...DEN, bg: '#58b8ff', bg2: '#d5f1ff', sat: 1.42, sunI: 4.6, skyI: 2.4, vig: .1, glow: .7 }); camera([0, .82, 2.7], [0, .8, 0], 32, { ap: .055, fp: [0, .9, .1] });
  const o1 = {}, o2 = {}, K = [-.9, -.05], T = [.8, .1];
  kukla(K[0], 0, K[1], 3, 2.4, c => silach(c, { h: 1.5, R: .26, lean: -.26, crouch: .4, hR: [.2, .2], elR: -1, hL: [.62, .16], elL: -1, ruka: 1.3, pL: 'fist', pR: 'fist', over: 'LR', out: o1, f: { lid: .2, lidLow: .3, brow: -1, mouth: 'teeth', sweat: .4, turn: .4, look: [.7, .1], blush: 1.6 } }));
  kukla(T[0], 0, T[1], 2.6, 2.2, c => geroj(c, { h: 1.16, R: .33, tilt: .08, hR: [.02, .3], hL: [.06, .02], out: o2, f: { blink: 1, mouth: 'o', open: .95, browUp: .8, blush: 1 } }));
  const X = .13, Y = .345, s = 1.3; // собака сидит на ладони
  const R1 = [K[0] + o1.R[0], -o1.R[1]], L1 = [K[0] + o1.L[0], -o1.L[1]], sheya = [X - .08, Y + .37 * s];
  kukla(0, 0, .16, 3, 2.2, c => { c.lineCap = 'round'; for (const [w, q] of [[.062, INK], [.036, '#2f7df6'], [.009, '#a9d0ff']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(R1[0] - .02, -R1[1] + .01); c.lineTo(sheya[0], -sheya[1]); c.stroke(); } hand(c, R1[0] - .02, -R1[1] + .03, -2.2, 'fist', 1.25, '#ff9c80'); });
  kukla(X, Y, .2, 1.7, 1.5, c => { dog(c, { d: POTATO, pose: 'sit', s, coat: '#ff3b30', collar: '#ffd91a', f: { lid: .26, look: [0, 0], browL: .9, browR: 0 } }); c.translate(0, -.225); disk(c, .2); });
  // рука держит снизу, под лапами
  kukla(0, 0, .17, 3, 2.2, c => { hand(c, X + .13, -.29, 1.62, 'open', 1.3, koz, -1); limb(c, [[T[0] - .19, -.52], [T[0] - .27, -.235], [X + .15, -.29]], .115, ruk); });
  snimi(N); const m = document.createElement('canvas'); m.width = 1920; m.height = 1080; const g = m.getContext('2d'); g.drawImage(gl.domElement, 0, 0, 1920, 1080); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#1f1238'; for (const L of TR) for (let i = 1; i < L.length; i++) { g.lineWidth = 15 - i * 4; g.beginPath(); g.moveTo(...L[i - 1]); g.lineTo(...L[i]); g.stroke(); } window.LIST = m; return JSON.stringify(o1); };
window.gotovo = 1;
