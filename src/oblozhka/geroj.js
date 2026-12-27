// Лист главного героя. node src/dvizhok/snimok.mjs src/oblozhka/geroj.html geroj.jpg "geroj()"
import * as S from '../dvizhok/scena.js'; import { oopsik, oopsikFilm, oopsikNoch } from '../dvizhok/oopsik.js'; import { ulitsa, DEN } from '../mesta/ulitsa.js';
const { mesto, light, camera, kukla, snimi, gl } = S, U = ulitsa();
const L = [
  [-1.2, { hL: [-.27, -.16], elL: -1, pL: 'open', ruka: 1.15, top_: 'L', f: { lid: .1, browUp: .4, mouth: 'smile', open: .6 } }],
  [-.42, { hL: [-.04, .27], hR: [.04, .27], f: { lid: .55, browAsym: .7, mouth: 'smirk', look: [.5, 0], turn: .3 } }],
  [.36, { h: .84, R: .27, hL: [-.17, -.1], hR: [.17, -.1], elL: -1, elR: -1, pL: 'open', pR: 'open', top_: 'LR', f: { lid: 0, browUp: .5, mouth: 'smile', open: .8 } }],
  [1.18, { hL: [-.1, -.1], hR: [.1, -.1], elL: -1, elR: -1, pL: 'open', pR: 'open', top_: 'LR', f: { lid: 0, browUp: 1.2, pupil: .5, mouth: 'o', open: .9 } }]];
window.geroj = (N = 48) => { S.kuklaBegin(); mesto(U.sloj(4)); light({ ...DEN, bg: '#58b8ff', bg2: '#d5f1ff', sat: 1.42, sunI: 4.6, skyI: 2.4, vig: .1, glow: .7 }); camera([-.06, .85, 3.5], [-.06, .84, 0], 34, { ap: .055, fp: [0, .9, .1] }); for (const [x, o] of L) kukla(x, 0, .1, 2.2, 2.4, c => oopsik(c, o)); snimi(N); const m = document.createElement('canvas'); m.width = 1920; m.height = 1080; m.getContext('2d').drawImage(gl.domElement, 0, 0, 1920, 1080); window.LIST = m; return 'ок'; };
// Аватар канала: node src/dvizhok/snimok.mjs src/oblozhka/geroj.html avatar.jpg "avatar()"
window.avatar = () => { const m = document.createElement('canvas'); m.width = m.height = 800; const c = m.getContext('2d'), g = c.createRadialGradient(400, 330, 60, 400, 400, 560); g.addColorStop(0, '#fff27a'); g.addColorStop(1, '#ffc21a'); c.fillStyle = g; c.fillRect(0, 0, 800, 800);
  c.translate(385, 1165); c.scale(720, 720); oopsik(c, { R: .3, tilt: -.06, hL: null, f: { lid: .1, browAsym: .9, browUp: .3, mouth: 'smirk', look: [.25, 0] } }); window.LIST = m; return 'ок'; };
window.gotovo = 1;
// Лист героя для фильма: node src/dvizhok/snimok.mjs src/oblozhka/geroj.html list.jpg "listFilm()"
window.listFilm = () => { const m = document.createElement('canvas'); m.width = 1920; m.height = 1080; const c = m.getContext('2d'); c.fillStyle = '#fdf3dc'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#f0dfb8'; c.fillRect(0, 610, 1920, 26);
  const st = (x, y, s, fn, o) => { c.save(); c.translate(x, y); c.scale(s, s); fn(c, o); c.restore(); }, A = { h: 1.24, R: .29, f: { lid: .2, mouth: 'smile' } }, B = { h: .84, R: .27, f: { lid: 0, browUp: .4, mouth: 'smile', open: .5 } };
  st(150, 620, 345, oopsikFilm, A); st(425, 620, 345, oopsikFilm, { ...A, f: { lid: .55, browAsym: .7, mouth: 'smirk', turn: .55, look: [.5, 0] } }); st(700, 620, 345, oopsikFilm, { ...A, view: 'side', f: { turn: .95, lid: .2, mouth: 'smile' } }); st(975, 620, 345, oopsikFilm, { ...A, view: 'back', f: {} });
  st(1255, 620, 345, oopsikFilm, B); st(1510, 620, 345, oopsikNoch, { ...B, vid: 'polosa' }); st(1772, 620, 345, oopsikNoch, { h: 1.0, R: .28, vid: 'rakety', f: { blink: 1, mouth: 'o', open: .8, browUp: .7 } });
  const F = [{ lid: .55, mouth: 'smirk', browAsym: .8 }, { blink: 1, mouth: 'o', open: .95, browUp: .8 }, { lid: 0, browUp: 1.2, pupil: .5, mouth: 'o', open: .7 }, { lid: .1, browUp: .4, mouth: 'smile', open: .8 }, { lid: .35, brow: .8, mouth: 'sad', look: [0, .6] }, { lid: .3, brow: -.9, mouth: 'teeth', sweat: .4 }];
  F.forEach((f, i) => { c.save(); c.beginPath(); c.rect(i * 320, 640, 320, 440); c.clip(); st(160 + i * 320, 1270, 400, oopsikFilm, { R: .3, h: 1.12, f }); c.restore(); }); window.LIST = m; return 'ок'; };
