// Свой герой и крупная кисть руки. Герой узнаётся по красной толстовке, пластырю и двум волоскам.
import { person, hairYou, hairMom, hairBun, INK, shade, mix, clamp, ease, back, seg, blob } from './kukla.js';
export const KOZHA = '#ffd8b4';
export const ty = (c, o = {}) => person(c, { h: 1.12, golova: 1, skin: KOZHA, top: '#e8303a', hair: hairYou, ...o });
export const mama = (c, o = {}) => person(c, { h: 1.62, R: .28, golova: 1, skin: '#ffe0c4', top: '#f2a65a', hood: false, pants: '#4b6a8a', shoe: '#8a5a44', shoe2: '#6b4434', ...hairMom('#7a3f22'), ...o, f: { girl: 1, ...o.f } });
export const sosedka = (c, o = {}) => person(c, { h: 1.55, R: .28, golova: 1, skin: '#c98d62', top: '#2aa39a', hood: false, pants: '#3b4268', ...hairBun('#30334d'), ...o, f: { girl: 1, ...o.f } });
const usy = c => (c, R, f) => { const t = (f.turn || 0) * R * .34; c.fillStyle = '#5a3a28'; c.strokeStyle = INK; c.lineWidth = R * .05; c.beginPath(); c.moveTo(t, R * .36); c.bezierCurveTo(t + R * .22, R * .26, t + R * .42, R * .4, t + R * .5, R * .56); c.quadraticCurveTo(t + R * .2, R * .6, t, R * .46); c.quadraticCurveTo(t - R * .2, R * .6, t - R * .5, R * .56); c.bezierCurveTo(t - R * .42, R * .4, t - R * .22, R * .26, t, R * .36); c.fill(); c.stroke();
  blob(c, c => { c.moveTo(-R * .98, -R * .42); c.bezierCurveTo(-R * .95, -R * 1.5, R * .95, -R * 1.5, R * .98, -R * .42); c.quadraticCurveTo(0, -R * .72, -R * .98, -R * .42); }, '#fffaf0', R * .05); };
export const pekar = (c, o = {}) => person(c, { h: 1.7, R: .3, golova: 1, skin: '#ffcfa6', top: '#fffaf0', hood: false, apron: '#e8433f', pants: '#4a4f63', wide: 1.2, hair: usy(), ...o });
export const malysh = (c, o = {}) => person(c, { h: .8, R: .25, golova: 1, skin: '#ffe0c4', top: '#ffd23f', pants: '#3f7ec9', hair: (c, R) => { c.fillStyle = '#d8743a'; c.strokeStyle = INK; c.lineWidth = R * .07; c.beginPath(); c.moveTo(-R * .9, -R * .4); for (let i = 0; i <= 6; i++) { const a = Math.PI * (1.12 + i * .127); c.quadraticCurveTo(Math.cos(a - .1) * R * 1.35, Math.sin(a - .1) * R * 1.3, Math.cos(a) * R * 1.02, Math.sin(a) * R); } c.quadraticCurveTo(0, -R * .5, -R * .9, -R * .4); c.fill(); c.stroke(); }, ...o });

// Крупная кисть: пальцы по отдельности, у каждого три звена. szhat 0 — раскрыта, 1 — кулак. Для планов «рука держит».
// Точка 0,0 — запястье, пальцы смотрят вправо, большой палец сверху. Размер ладони около 1.
export function kist(c, { szhat = 1, skin = KOZHA, rukav = '#e8303a', vozrast = 1, po = [0, 0, 0, 0], lw = .034, bolshoj = szhat } = {}) {
  const L = mix(.36, .46, vozrast), W = mix(.215, .19, vozrast), ten = shade(skin, -.2), svet = shade(skin, .45);
  const palets = (x, y, a, l, w, k) => { // три звена, каждое сгибается
    const p = [[x, y]]; let u = a, X = x, Y = y; for (const [q, g] of [[.42, .15], [.33, 1.35], [.27, 1.2]]) { u += k * g; X += Math.cos(u) * l * q; Y += Math.sin(u) * l * q; p.push([X, Y]); }
    const path = (dx = 0, dy = 0) => { c.beginPath(); c.moveTo(p[0][0] + dx, p[0][1] + dy); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0] + dx, p[i][1] + dy, (p[i][0] + p[i + 1][0]) / 2 + dx, (p[i][1] + p[i + 1][1]) / 2 + dy); c.lineTo(p[3][0] + dx, p[3][1] + dy); };
    c.lineCap = c.lineJoin = 'round'; for (const [col, ww, dx, dy] of [[INK, w + lw * 2, 0, 0], [ten, w, 0, 0], [skin, w * .8, -w * .06, -w * .09], [svet, w * .16, -w * .08, -w * .27]]) { c.strokeStyle = col; c.lineWidth = ww; path(dx, dy); c.stroke(); }
    const e = p[3], n = p[2], b = Math.atan2(e[1] - n[1], e[0] - n[0]); if (k < .75) { c.save(); c.translate(e[0], e[1]); c.rotate(b); c.fillStyle = svet; c.strokeStyle = shade(skin, -.35); c.lineWidth = lw * .5; c.beginPath(); c.ellipse(w * .16, -w * .1, w * .24, w * .2, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
    c.strokeStyle = shade(skin, -.42); c.lineWidth = lw * .55; for (const i of [1, 2]) { c.beginPath(); c.arc(p[i][0], p[i][1], w * .3, u - 2.2, u - 1.2); c.stroke(); } };
  c.save();
  const lad = c.createLinearGradient(0, -.4, 0, .5); lad.addColorStop(0, shade(skin, .2)); lad.addColorStop(.5, skin); lad.addColorStop(1, ten);
  blob(c, c => { c.moveTo(-.55, -.27); c.quadraticCurveTo(-.1, -.3, .1, -.37); c.quadraticCurveTo(.5, -.46, .7, -.32); c.lineTo(.74, .36); c.quadraticCurveTo(.4, .5, .05, .36); c.quadraticCurveTo(-.2, .27, -.55, .27); c.closePath(); }, skin, lw, lad);
  c.strokeStyle = shade(skin, -.25); c.lineWidth = lw * .55; for (const y of [-.17, 0, .17]) { c.beginPath(); c.moveTo(.18, y * .8); c.quadraticCurveTo(.4, y * 1.1, .6, y * 1.25); c.stroke(); }
  for (let i = 3; i >= 0; i--) palets(.66 + (i === 1 ? .03 : 0), -.26 + i * .185, (i - 1.5) * .1 * (1 - szhat), L * 1.5 * [1, 1.08, 1, .82][i], W, clamp(szhat + po[i]));
  palets(.16, -.3, mix(-1.0, -.35, bolshoj), L * 1.35, W * 1.08, bolshoj * .42);
  // рукав: манжета в рубчик, складки
  const rg = c.createLinearGradient(0, -.5, 0, .5); rg.addColorStop(0, shade(rukav, .18)); rg.addColorStop(.45, rukav); rg.addColorStop(1, shade(rukav, -.32));
  blob(c, c => { c.moveTo(-7, -.95); c.quadraticCurveTo(-1.6, -.52, -.72, -.43); c.lineTo(-.72, .43); c.quadraticCurveTo(-1.6, .57, -7, 1.05); c.closePath(); }, rukav, lw, rg);
  c.strokeStyle = shade(rukav, -.4); c.lineWidth = lw * .8; for (const [x, k] of [[-1.05, .2], [-1.4, -.15], [-2.0, .1], [-2.9, 0]]) { c.beginPath(); c.moveTo(x, -.4); c.quadraticCurveTo(x - .16, -.1 + k, x + .02, .12 + k); c.stroke(); }
  blob(c, c => c.roundRect(-.78, -.41, .34, .82, .1), shade(rukav, -.1), lw, rg); c.strokeStyle = shade(rukav, -.42); c.lineWidth = lw * .6; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-.74, -.3 + i * .12); c.lineTo(-.48, -.3 + i * .12); c.stroke(); }
  c.restore();
}
