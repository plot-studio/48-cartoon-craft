// Уроки. Каждый урок — функция времени t (секунды от начала). Один и тот же t всегда даёт один и тот же кадр.
// Лист кадров:  node src/dvizhok/snimok.mjs src/uroki/stranica.html docs/design/raskadrovki/01.jpg "list(1)"
import * as S from '../dvizhok/scena.js';
import { INK, mix, clamp, ease, back, seg, blob, shade, limb } from '../dvizhok/kukla.js';
import { ty, mama, sosedka, pekar, malysh, kist, KOZHA } from '../dvizhok/geroj.js';
import { dog, POTATO } from '../dvizhok/sobaka.js';
import { person } from '../dvizhok/kukla.js';
import { ulitsa, DEN, VECHER, OSEN } from '../mesta/ulitsa.js';
const { THREE, mesto, light, camera, kukla, snimi } = S, sin = Math.sin, cos = Math.cos, U = ulitsa(); window.S = S;

const plav = (a, b, k) => a.map((v, i) => mix(v, b[i], k));                              // точка между двумя точками
const start = k => 1 - (1 - clamp(k)) ** 3, razgon = k => clamp(k) ** 3;                 // мягкая посадка / разгон
const zhivoj = (t, k = 0) => ({ bob: sin(t * 3.1 + k) * .006 });                         // дыхание
const G = (x, y, z, o = {}, k = {}, kto = ty) => kukla(x, y, z, k.w || 2.2, k.h || 2.5, c => kto(c, { ...o }), k);
const P = (x, y, z, o = {}, k = {}) => kukla(x, y, z, 1.7, 1.5, c => dog(c, { d: POTATO, collar: '#2f7df6', ...o }), k);
const linija = (a, b, w, col) => kukla((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .5, (a[2] + b[2]) / 2, Math.abs(b[0] - a[0]) + .4, Math.abs(b[1] - a[1]) + 1.4, c => { const x = (b[0] - a[0]) / 2, y = -(b[1] - a[1]) / 2; c.translate(0, -.5); c.lineCap = 'round'; for (const [q, s] of [[w + .022, INK], [w, col]]) { c.strokeStyle = s; c.lineWidth = q; c.beginPath(); c.moveTo(-x, -y); c.quadraticCurveTo(0, Math.max(-y, y) + .05, x, y); c.stroke(); } }, { ry: 0, base: 0 });
const oblako = (c, L, fill) => { c.fillStyle = INK; for (const [x, y, q] of L) { c.beginPath(); c.arc(x, y, q + .014, 0, 7); c.fill(); } c.fillStyle = shade(fill, -.14); for (const [x, y, q] of L) { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } c.fillStyle = fill; for (const [x, y, q] of L) { c.beginPath(); c.arc(x - q * .1, y - q * .16, q * .84, 0, 7); c.fill(); } }; // сначала все контуры, потом все заливки: облако, а не бусы
const pyl = (x, y, z, k, s = 1, seed = 1) => k > 0 && k < 1 && kukla(x, y, z, 3 * s, 1.5 * s, c => { const r = S.rnd(seed), sh = 1 - k * k; for (let g = 0; g < 4; g++) { const gx = (g - 1.4) * .52 * s * (.55 + k * .75), gy = -.12 - k * .3 * s * (g % 2 ? 1 : .55), L = []; for (let i = 0; i < 5; i++) L.push([gx + (r() - .5) * .3 * s, gy - r() * .16 * s, (.09 + r() * .09) * s * sh]); oblako(c, L, g % 2 ? '#fff8ea' : '#f3e6cd'); } }, { shadow: false });
const myach = (c, r = .085) => { blob(c, c => c.arc(0, 0, r, 0, 7), '#d6ee3a', .013); c.strokeStyle = '#fff'; c.lineWidth = r * .17; c.beginPath(); c.arc(-r * .85, -r * .35, r * .95, -.6, 1); c.stroke(); };
const hotdog = (sos) => c => { c.rotate(-.3); blob(c, c => c.roundRect(-.15, -.05, .3, .1, .05), '#eab062', .013); if (sos) { blob(c, c => c.roundRect(-.19, -.085, .38, .07, .035), '#c2452d', .012); c.strokeStyle = '#ffd23f'; c.lineWidth = .016; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 7; i++) c.lineTo(-.14 + i * .047, -.05 + (i % 2 ? -.016 : .012)); c.stroke(); } blob(c, c => c.roundRect(-.15, -.02, .3, .07, .035), '#f4c27c', .012); };
const chashka = c => { c.scale(1.45, 1.45); c.translate(0, -.03); c.strokeStyle = INK; c.lineWidth = .04; c.beginPath(); c.arc(-.09, -.02, .035, 0, 7); c.stroke(); blob(c, c => c.roundRect(-.075, -.1, .15, .15, .03), '#fff', .012); c.fillStyle = '#e8433f'; c.fillRect(-.066, -.045, .132, .035); };
const lozh = (n, x, y, z, R, draw) => kukla(x, y, z, R, R, draw, n);

// ————— 1. Годы в одной склейке: рука на том же месте, меняются размер, поводок и время года
function gody(t) {
  const pozzhe = t >= 1.6, u = pozzhe ? t - 1.6 : t; mesto(U.sloj(4, pozzhe)); light(pozzhe ? { ...OSEN, bg2: '#ffe9c8' } : { ...DEN, bg2: '#dff2ff' });
  const tug = pozzhe ? .012 * sin(u * 5) : (t > .5 && t < 1.25 ? .05 * Math.abs(sin((t - .5) * 15)) * (1 - seg(t, .5, 1.25)) : 0);
  camera([2.5, 1.2, 3.2], [2.5, 1.32, 0], 25, { ap: .06, focus: 2.3 });
  kukla(2.5, .72, .9, 2.8, 1.3, c => { const s = pozzhe ? .3 : .15; c.translate(-.06 + tug - .75 * s, -.52); c.scale(s, s);
    const col = pozzhe ? '#7a5236' : '#2f7df6'; c.lineCap = 'round'; for (const [w, q] of [[pozzhe ? .26 : .34, INK], [pozzhe ? .18 : .23, col], [.05, shade(col, .4)]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(.75, .12); if (pozzhe) c.bezierCurveTo(2, .3, 3.4, .5, 6, .1); else c.bezierCurveTo(2.2, 1.0 - tug * 14, 4.6, .9 - tug * 14, 11, -1.2); c.stroke(); }
    if (pozzhe) for (const x of [1.7, 2.05]) { c.strokeStyle = shade(col, -.5); c.lineWidth = .05; c.beginPath(); c.moveTo(x, .13); c.lineTo(x + .1, .4); c.stroke(); }
    kist(c, { szhat: pozzhe ? 1 : mix(.35, 1, ease(seg(t, .2, .5))), vozrast: pozzhe ? 1 : 0, lw: pozzhe ? .034 : .055 }); }, { base: 0 });
}
// ————— 2. Круг в круг: миска воды сверху → фонтан сверху → камера поднимается и открывает площадь
function krug(t) {
  mesto(U.sloj(4)); U.fontan.visible = true; light({ ...DEN, bg2: '#e6f5ff' });
  if (t < 1.5) { miska.visible = true; const y = 2.05 + .12 * (1 - ease(t / 1.4)); camera([-4.6, y, 3.2], [-4.6, 0, 3.19], 32, { ap: .02 }); miska.rotation.y = t * .5;
    if (t < 1.15) kukla(-4.6, .4, 3.62 + razgon(seg(t, .6, 1.15)) * 1.4, .95, .95, c => { c.translate(0, -.42 + sin(t * 16) * .012); blob(c, c => c.ellipse(0, .1, .27, .3, 0, 0, 7), POTATO.fur, .014); for (const s of [-1, 1]) blob(c, c => c.ellipse(s * .25, .06, .09, .17, s * .5, 0, 7), shade(POTATO.fur, -.25), .013); blob(c, c => c.ellipse(0, -.2, .13, .15, 0, 0, 7), POTATO.light, .013); blob(c, c => c.ellipse(0, -.31, .055, .04, 0, 0, 7), '#2a2233', .006); }, { rx: -Math.PI / 2, ry: 0, base: 0, shadow: false }); return; }
  miska.visible = false; const u = t - 1.5, k = ease(seg(u, .5, 3)); const h = mix(4.92, 1.9, k), z = mix(2.21, 8.3, k); camera([mix(0, -1.9, k), h, z], [mix(0, -.5, k), mix(0, 1.2, k), mix(2.2, -1.2, k)], mix(32, 38, k), { ap: .02, focus: mix(4.7, 5.5, k) });
  const x = mix(-6.2, -2.35, start(seg(u, 1.2, 3.2))); if (u > 1) { const st = u > 3.1; G(x, 0, 3.1, { view: st ? 'front' : 'side', dir: 1, ph: st ? null : u * 1.5, f: { turn: .7, look: [.5, 0], lid: .35, mouth: 'smirk' } }); P(x + 1.0, 0, 3.3, { pose: st ? 'sit' : 'stand', s: .8, ph: u * 2, f: { lid: .42, turn: .4 } }); }
}
const miska = S.live(new THREE.Mesh(new THREE.LatheGeometry([[.001, .02], [.5, .02], [.56, .16], [.5, .16], [.45, .07], [.001, .07]].map(p => new THREE.Vector2(...p)), 48), S.mat({ color: '#ff6b4a', rough: .35 }))); { const v = new THREE.Mesh(new THREE.CircleGeometry(.475, 40), U.voda.material); v.rotation.x = -Math.PI / 2; v.position.y = .115; miska.add(v); miska.position.set(-4.6, 0, 3.2); miska.castShadow = miska.receiveShadow = true; U.g.add(miska); miska.visible = false; }

// ————— 3. Вход в экран: рамка телефона растёт, пока не уйдёт за края, действие внутри не прерывается
function ekran(t) {
  mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' }); const k = ease(seg(t, .55, 1.5)); camera(plav([.3, 1.5, 6.6], [.35, 1.25, 4.4], k), [.4, mix(.85, .9, k), 0], 34, { ap: k < 1 ? .002 : .02, fp: [.35, 1, 0] });
  brosokSceny(t - .2);
  const s = mix(1, 4.6, k * k); if (s < 4.5) { const d = new THREE.Vector3(0, 0, -1).applyQuaternion(S.cam.quaternion), q = S.cam.position.clone().addScaledVector(d, 1.0); // телефон висит в метре от объектива
    kukla(q.x, q.y - .5, q.z, 2.4, 1.2, c => { c.translate(0, -.5 + sin(t * 4) * .003); c.scale(s, s); const w = .68, h = .39, ram = () => { c.roundRect(-w / 2 - .034, -h / 2 - .026, w + .068, h + .052, .05); c.roundRect(-w / 2, -h / 2, w, h, .024); };
      if (s < 2.2) { c.beginPath(); c.rect(-1.2, -.6, 2.4, 1.2); c.roundRect(-w / 2, -h / 2, w, h, .024); const g = c.createLinearGradient(0, -.4, 0, .4); g.addColorStop(0, '#8a78b8'); g.addColorStop(1, '#5b4a86'); c.fillStyle = g; c.fill('evenodd'); }
      c.fillStyle = '#1d1a2e'; c.strokeStyle = INK; c.lineWidth = .012; c.beginPath(); ram(); c.fill('evenodd'); c.stroke(); c.strokeStyle = '#6f6a92'; c.lineWidth = .005; c.beginPath(); c.roundRect(-w / 2 - .026, -h / 2 - .018, w + .052, h + .036, .044); c.stroke();
      for (const e of [-1, 1]) { c.save(); c.translate(e * (w / 2 + .16), .13); c.scale(e * -.125, .125); c.rotate(-.42); kist(c, { szhat: .8, bolshoj: 1, skin: '#ffe0c4', rukav: '#f2a65a' }); c.restore(); }
      c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(-w / 2 + .03, -h / 2 + .03, .009, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 .026px Arial'; c.save(); c.translate(-w / 2 + .047, -h / 2 + .039); c.scale(.001, .001); c.font = '700 26px Arial'; c.fillText('REC', 0, 0); c.restore(); }, { base: 0, shadow: false, ry: Math.atan2(-d.x, -d.z), rx: 0, tint: '#fff', gain: 1 }); }
}
function brosokSceny(t) { // мальчик бросает мяч собаке, она ловит. Одно действие — для уроков 3 и 8
  const zam = ease(seg(t, .15, .5)), ryv = start(seg(t, .5, .62)), os = ease(seg(t, .66, 1.05)), X = -.75;
  const ug = t < .5 ? mix(1.75, 3.7, zam) : t < .62 ? mix(3.7, 6.15, ryv) : mix(6.15, 7.75, os), dl = t < .5 ? mix(.27, .38, zam) : mix(.4, .29, os), h = [cos(ug) * dl, sin(ug) * dl], out = {}, v_ruke = t < .57;
  G(X, 0, 0, { ...zhivoj(t), lean: t < .5 ? -.26 * zam : mix(-.26, .3, ryv) * (1 - .9 * ease(seg(t, .72, 1.2))), crouch: t < .5 ? .3 * zam : .3 * (1 - ryv), hL: h, pL: v_ruke ? 'grip' : 'open', propL: v_ruke ? c => { c.translate(0, .02); myach(c); } : null, out, hR: t < .5 ? plav([.1, .25], [.3, -.02], zam) : t < .62 ? plav([.3, -.02], [.06, .25], ryv) : [.08, .26], over: 'L', f: { turn: mix(.3, .7, zam), look: [.7, t > .6 && t < 1.1 ? -.35 : 0], lid: t < .15 ? .35 : t < 1.2 ? .08 : .45, brow: t > .15 && t < .6 ? -.5 : 0, mouth: t > .5 && t < .75 ? 'o' : 'smirk', open: t > .5 && t < .75 ? .6 : 0, browUp: t > .6 && t < 1.2 ? .5 : 0 } }, { ry: 0 });
  const A = .57, B = 1.12, let_ = seg(t, A, B), poj = t >= B, px = 1.75, s = .95, pry = clamp((t - .97) / .36), vys = sin(pry * Math.PI) * .42, vozduh = pry > 0 && pry < 1, pris = ease(seg(t, .7, .95)) * (1 - seg(t, .95, 1));
  const past = [px - .27 * s, .42 * s + sin((B - .97) / .36 * Math.PI) * .42, .1], sk = t > 1.33 ? 1 - ease(seg(t, 1.33, 1.6)) : 0;
  P(px, vys, .08, { pose: vozduh ? 'stand' : 'sit', dir: -1, s, bob: pris * .05 + sk * .03, tail: t > 1.35 ? t * 3 : 0, tilt: vozduh ? -.25 : 0, f: { turn: vozduh ? .75 : -.5, look: [vozduh ? .6 : -.7, t < .9 ? -.4 : .1], lid: t < .62 ? .45 : poj && t > 1.45 ? .5 : .05, browUp: t > .62 && t < 1.3 ? .7 : 0, open: t > .97 && !poj ? .9 : 0, vo_rtu: poj ? c => myach(c, .07) : null } });
  if (!v_ruke && !poj) { const o0 = [X + .46, .8, .1], m = plav(o0, past, let_); m[1] += sin(let_ * Math.PI) * .42; const dx = past[0] - o0[0], dy = past[1] - o0[1] + cos(let_ * Math.PI) * Math.PI * .42; kukla(m[0], m[1] - .5, m[2], 2, 1, c => { c.translate(0, -.5); c.rotate(Math.atan2(-dy, dx)); const L = Math.min(.55, let_ * 2); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.moveTo(-L - .05, 0); c.quadraticCurveTo(-.2, -.07, 0, -.075); c.lineTo(0, .075); c.quadraticCurveTo(-.2, .07, -L - .05, 0); c.fill(); c.scale(1.3, .8); myach(c); }, { base: 0, ry: 0 }); }
}
// ————— 4. Заслон: у самого объектива проносят коробку, за ней меняется время суток
function zaslon(t) {
  const x = mix(-3.1, 3.1, seg(t, .5, 1.6)), posle = x > 0; mesto(U.sloj(4)); light(posle ? VECHER : { ...DEN, bg2: '#dff2ff' }); camera([0, 1.1, 4.2], [0, .82, 0], 32, { ap: .012, fp: [0, .8, -.1] });
  if (!posle) { G(-.4, 0, -.1, { ...zhivoj(t), hR: [.22, .06], pR: 'point', over: 'R', f: { turn: .4, look: [.6, .3], lid: .1, mouth: 'smile', open: .3 + .2 * Math.abs(sin(t * 12)) } }); P(.72, 0, 0, { pose: 'stand', dir: -1, s: .95, tail: t, f: { lid: .5, look: [.6, -.3] } }); }
  else { G(-.4, 0, -.1, { ...zhivoj(t), tilt: .24, hy: .02, hL: [-.02, .28], hR: [.02, .28], f: { lid: .8, look: [0, .4], mouth: 'flat', pitch: .15 } }); P(.62, 0, 0, { pose: 'stand', dir: -1, s: .95, f: { lid: .97 } }); }
  if (Math.abs(x) < 3) kukla(x, -.25, 2.7, 3.2, 2.6, c => { const ph = t * 2; for (const e of [-1, 1]) { const a = sin(ph * 6.283 + (e > 0 ? 0 : Math.PI)) * .22; limb(c, [[e * .1, -.7], [e * .1 + a * .5, -.35], [e * .1 + a, -.03]], .15, '#4b6a8a', .02); blob(c, c => c.roundRect(e * .1 + a - .09, -.09, .24, .1, .04), '#fff', .016); }
    c.translate(0, sin(ph * 12.5) * .02); const g = c.createLinearGradient(-1.1, 0, 1.1, 0); g.addColorStop(0, '#d9a566'); g.addColorStop(1, '#b98447'); blob(c, c => c.roundRect(-1.12, -2.1, 2.24, 1.62, .04), '#c98f55', .022, g); c.fillStyle = '#ecd6a4'; c.fillRect(-1.1, -1.42, 2.2, .17); c.fillStyle = '#8a5a30'; c.save(); c.translate(-.55, -.72); c.scale(.01, .01); c.font = '900 27px "Arial Black",Arial'; c.fillText('FRAGILE', -30, 0); c.restore(); c.strokeStyle = shade('#c98f55', -.3); c.lineWidth = .012; for (const y of [-1.9, -1.0, -.6]) { c.beginPath(); c.moveTo(-1.05, y); c.lineTo(-.5, y + .01); c.stroke(); }
    for (const e of [-1, 1]) for (let q = 0; q < 4; q++) limb(c, [[e * 1.14, -1.16 + q * .085], [e * (1.0 - (q === 1 ? .03 : 0)), -1.16 + q * .085]], .07, '#ffe0c4', .016); }, {}); // за ребро держатся только пальцы: руки остаются за коробкой
}
// ————— 5. Рывок камеры: два места в одном плане, между ними смаз
function ryvok(t) {
  mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' }); const g = u => { const k = u < .8 ? 0 : 1 - (1 - seg(u, .8, 1.06)) ** 2.4, o = sin(clamp((u - 1.06) / .28) * Math.PI) * -.05 * (u > 1.06 ? 1 : 0), a = mix(-.62, .66, k) + o; camera([0, 1.35, 4.2], [sin(a) * 5, 1.2, 4.2 - cos(a) * 5], 32, { ap: .015, focus: 4.6 }); };
  g(t); G(-2.75, 0, .1, { ...zhivoj(t), hR: [.3, -.2], pR: 'point', over: 'R', f: { turn: .6, look: [.8, 0], lid: 0, browUp: .9, mouth: 'o', open: .7 } });
  kukla(3.0, 0, 0, 2.2, 2.6, c => pekar(c, { ...zhivoj(t), hR: [.13, .09], pR: 'grip', propR: chashka, elR: -1, over: 'R', f: { turn: t > 1.3 ? -.5 : 0, look: [t > 1.3 ? -.8 : 0, .3], lid: t > 1.25 ? .1 : .5, mouth: 'flat', browAsym: t > 1.3 ? .8 : 0 } })); P(3.95, 0, .3, { pose: 'sit', s: .8, f: { lid: .6, turn: -.3, look: [-.4, 0] } });
  return { kamera: q => g(t + (q - .5) * .034) };
}
// ————— 6. Отъезд открывает правду: крупно подвиг, общий план смеётся над ним
function otezd(t) {
  mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' }); const k = ease(seg(t, 1.1, 2.2)); camera(plav([-1.0, 1.05, 2.3], [.45, 1.15, 4.9], k), plav([-1.0, .92, 0], [.42, .82, -.2], k), mix(30, 33, k), { ap: mix(.045, .015, k), fp: [-1.1, .9, 0] });
  const dr = sin(t * 34) * .006 * (t < 2.5 ? 1 : .3), out = {}; G(-1.2, 0, 0, { lean: -.32 + dr, crouch: .5, hL: [.33, .06], hR: [.24, .02], pL: 'fist', pR: 'fist', over: 'LR', tilt: dr * 3, out, f: { turn: .5, look: [.6, .1], lid: .3, brow: -.8, mouth: 'teeth', sweat: t } }, { ry: 0 });
  const h = out.R || [.4, -.6]; linija([-1.2 + h[0], -h[1], .06], [1.86, .3, .06], .035, '#2f7df6'); P(1.95, 0, .1, { pose: 'lie', s: .95, bob: sin(t * 3) * .006, f: { lid: t > 2.65 && t < 2.98 ? .55 : .97 } });
  if (t > 1.2) kukla(.95, 0, -1.2, 2.2, 2.5, c => pekar(c, { ...zhivoj(t), hR: [.13, .09], pR: 'grip', propR: chashka, elR: -1, over: 'R', f: { turn: t > 2.7 ? -.5 : .3, look: [t > 2.7 ? -.7 : .5, .4], lid: .5, mouth: 'flat', browAsym: t > 2.7 ? 1 : 0 } }));
}
// ————— 7. Цвет в цвет: красная толстовка заполняет кадр → красный навес → лавка
function tsvet(t) {
  mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' });
  if (t < 1) { const k = razgon(seg(t, .25, .93)); camera(plav([-1.6, 1.0, 3.0], [-1.6, .4, .24], k), plav([-1.6, .85, 0], [-1.6, .4, 0], k), 32, { ap: .012 }); G(-1.6, 0, 0, { ...zhivoj(t), f: { lid: t < .25 ? .4 : .05, browUp: t < .25 ? 0 : .8, look: [.5, -.6], mouth: 'o', open: t < .25 ? 0 : .3 } }); return; }
  const u = t - 1, k = ease(seg(u, .05, 1.2)); camera(plav([-1.63, 2.42, -1.98], [-.2, 1.45, 2.9], k), plav([-1.63, 2.16, -2.3], [0, 1.45, -2.5], k), 36, { ap: .012 }); G(-1.0, 0, -.9, { ...zhivoj(t), view: 'back' }, {}); kukla(1.1, 0, -1.6, 2.2, 2.6, c => pekar(c, { ...zhivoj(t), hL: [-.26, -.12], pL: 'open', f: { turn: -.4, look: [-.6, .3], lid: .3, mouth: 'smile' } }));
}
// ————— 8. Замах, рывок, контакт, оседание
function brosok(t) { mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' }); camera([.45, .95, 4.1], [.48, .72, 0], 32, { ap: .02 }); brosokSceny(t); }
// ————— 9. Мысль меняется через моргание
function mysl(t) {
  mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' }); camera([.12, 1.1, 2.6], [.12, 1.0, 0], 27, { ap: .04, focus: 2.6 });
  const m = t > 1.0 && t < 1.12 ? 1 : 0, p = t >= 1.12, gl = start(seg(t, 1.32, 1.42)), gol = start(seg(t, 1.45, 1.75)), v = seg(t, 1.7, 1.95), sos = t < .98, hR = p ? plav([.14, -.02], [.16, -.0], gol) : [.14, -.02 + .012 * sin(t * 9)];
  G(-.2, 0, 0, { ...zhivoj(t), hR, pR: 'grip', propR: hotdog(sos), over: 'R', tilt: mix(0, .1, gol), f: { blink: m, turn: mix(-.25, .45, gol), look: !p ? [-.5, .0] : [mix(.0, .85, gl), mix(0, .35, gl)], lid: !p ? .28 : mix(.0, .5, v), browAsym: v * 1.1, browUp: p ? .7 * (1 - v) : 0, mouth: !p ? 'smile' : 'flat', open: !p ? .22 + .22 * Math.abs(sin(t * 13)) : 0 } }, { ry: 0 });
  const vyl = back(seg(t, .3, .62)), zh = t > .98; // пёс стоит на ящике: в кадр входит только голова
  P(.58, -.3 + .84 * vyl - .03 * start(seg(t, .98, 1.1)), .12, { pose: 'sit', s: .95, bob: zh ? Math.abs(sin(t * 9)) * .01 : 0, f: { turn: zh ? .3 : -.7, look: [zh ? .8 : -.8, zh ? -.3 : 0], lid: zh ? .45 : .05, browUp: zh ? .3 : .7, open: t > .78 && t < .98 ? 1 : 0, vo_rtu: zh && t < 2.1 ? c => blob(c, c => c.roundRect(-.02, -.03, .16 * (1 - seg(t, 1.2, 2.1)) + .02, .06, .03), '#c2452d', .011) : null } });
}
// ————— 10. Реакция по цепочке: трое видят одно и то же, каждый понимает со своей задержкой
function svideteli(t) {
  mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' }); camera([.1, 1.45, 5.4], [.1, 1.05, 0], 35, { ap: .02, fp: [0, 1, 0] }); const pod = back(seg(t, .3, .7));
  const out = {}; G(-1.35, 0, .1, { ...zhivoj(t), hR: [.16, mix(.2, -.6, pod)], pR: 'point', over: 'R', out, f: { lid: .55, look: [.2, .5], mouth: 'smirk', turn: .1 } }, { ry: 0 });
  const tp = out.tipR || [.2, -1]; skam.visible = true; skam.rotation.z = -.04 * pod + sin(t * 2) * .015; skam.position.set(-1.35 + tp[0] * pod, Math.max(0, -tp[1] - .455) * pod, mix(-.5, .1, pod)); // точка опоры скамейки = кончик пальца
  const r = (k, z) => ({ s: start(seg(t, k, k + .16)), z }), a = r(.62), b = r(1.0), v = r(1.95);
  kukla(.15, 0, -.35, 1.6, 1.9, c => malysh(c, { ...zhivoj(t), hy: -.05 * sin(a.s * Math.PI), hL: a.s ? [-.2, -.16] : null, hR: a.s ? [.2, -.16] : null, pL: 'open', pR: 'open', f: { turn: -.5, look: [-.7, a.s ? -.4 : .2], lid: a.s ? 0 : .3, browUp: a.s, mouth: a.s ? 'smile' : 'flat', open: a.s * .9 } }));
  kukla(1.05, 0, -.5, 2.0, 2.5, c => sosedka(c, { ...zhivoj(t, 1), hy: -.04 * sin(b.s * Math.PI), hR: b.s ? [.02, -.3] : null, pR: 'open', over: 'R', f: { turn: -.55, look: [-.7, b.s ? -.3 : .1], lid: b.s ? 0 : .35, browUp: b.s * .9, mouth: 'o', open: b.s * .6 } }));
  kukla(2.15, 0, -.4, 2.2, 2.7, c => { pekar(c, { ...zhivoj(t, 2), hR: plav([-.1, -.2], [.13, .09], ease(seg(t, 1.8, 2))), pR: 'grip', propR: chashka, elR: -1, top_: t < 1.97 ? 'R' : '', over: 'R', f: { turn: v.s ? -.5 : .15, look: [v.s ? -.8 : .2, 0], lid: v.s ? .5 : .75, mouth: 'flat', browAsym: v.s * 1.2, pitch: 0 } }); });
}
const skam = new THREE.Group(); { const m = new S.Mesto(), w = { map: S.tex(256, 256, S.T.planks(12, 60, 48, 4, 6)), uv: .6 }; m.box(1.7, .07, .42, w, 0, .46, 0, .02); m.box(1.7, .36, .06, w, 0, .62, -.2, .02); for (const s of [-1, 1]) m.box(.08, .46, .4, { color: '#2d3a4a', rough: .4 }, s * .7, 0, 0, .015); skam.add(m.g); skam.visible = false; U.g.add(skam); }
// ————— 11. Старт с места: присел, исчез, осталась пыль, потом дошёл ветер
function beg(t) {
  mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' }); camera([.3, 1.25, 5], [.3, .95, 0], 36, { ap: .02 }); const z = ease(seg(t, .3, .72)), u = t > .8 ? razgon(seg(t, .78, 1.02)) : 0, x = -1.7 + u * 7;
  if (x < 4.4) { G(x, 0, .1, { view: 'side', dir: 1, ph: t < .78 ? .1 : t * 5, amp: t < .78 ? .35 + z * .3 : 1.15, crouch: z * .55, lean: t < .78 ? -.22 * z : .5, hL: t < .78 ? [-.25 * z, .2 - .1 * z] : null, f: { turn: .8, look: [.7, 0], lid: t < .3 ? .4 : .15, brow: z ? -.6 : 0, mouth: 'smirk' } });
    if (u > .02) kukla(x - 1.38, .2, -.02, 3.6, 1.4, c => { const L = Math.min(3.2, .3 + (x + 1.7) * 1.1); for (const [y, h, q, col] of [[-.86, .2, .72, '#e8303a'], [-.5, .26, 1, '#ff5a50'], [-.24, .16, .85, '#33416e'], [-.66, .05, .95, '#fff']]) { c.fillStyle = col; c.beginPath(); c.moveTo(1.6, y - h / 2); c.quadraticCurveTo(1.6 - L * q * .5, y - h * .42, 1.6 - L * q, y); c.quadraticCurveTo(1.6 - L * q * .5, y + h * .42, 1.6, y + h / 2); c.fill(); } }, { shadow: false, base: 0, ry: 0 }); }
  pyl(-1.5, 0, .3, seg(t, .82, 1.9), 1.25, 3); pyl(-.2, 0, .3, seg(t, .92, 1.8), .8, 5); const w = t > .95 ? Math.exp(-(t - .95) * 2.4) * sin((t - .95) * 13) : 0;
  kukla(1.7, 0, -.7, 2.2, 2.6, c => pekar(c, { ...zhivoj(t), lean: w * .16, tilt: w * .1, hR: [.13, .09], pR: 'grip', propR: chashka, elR: -1, over: 'R', f: { turn: t < 1.35 ? -.4 : .6, look: [t < 1.3 ? -.6 : .8, .1], lid: t < 1.05 ? .5 : t < 1.7 ? 0 : .5, browUp: t > 1.05 && t < 1.7 ? .9 : 0, mouth: t > 1.05 && t < 1.7 ? 'o' : 'flat', open: t > 1.05 && t < 1.7 ? .4 : 0, browAsym: t > 1.7 ? .9 : 0 } }));
}
// ————— 12. Слои фона: одно и то же место, четыре ступени насыщенности
function sloi(t) { const n = Math.min(4, 1 + Math.floor(t)); mesto(U.sloj(n)); const g = n === 1 ? { ...DEN, sunI: 0, skyI: 1.2, hemiI: 1.9, bg: '#cfe4f2' } : n === 2 ? { ...DEN, sunI: 2.2, bg2: '#dff2ff' } : { ...DEN, bg2: '#dff2ff' }; light(g); camera([-.9, 1.55, 5.6], [.1, 1.45, -1], 40, { ap: n < 4 ? .001 : .03, fp: [-.6, 1, .3] });
  G(-.7, 0, .3, { ...zhivoj(t), hR: n > 3 ? [.12, -.05] : null, pR: 'grip', over: 'R', f: { lid: .4, look: [.5, 0], turn: .3, mouth: 'smirk' } }); if (n > 3) { P(.45, 0, .5, { pose: 'sit', s: .78, f: { lid: .45, turn: -.3, look: [-.6, -.4] } }); kukla(1.75, 0, -1.55, 2.2, 2.6, c => pekar(c, { ...zhivoj(t), hL: [-.15, -.05], pL: 'grip', over: 'L', f: { turn: -.4, look: [-.6, .3], lid: .4, mouth: 'smile' } })); kukla(-3.9, 0, -.9, 2, 2.5, c => sosedka(c, { view: 'side', dir: 1, ph: .13, f: { turn: .7, lid: .4 } })); kukla(4.4, 0, -1.2, 1.7, 2, c => malysh(c, { view: 'side', dir: -1, ph: .4, f: { turn: -.8, open: .5 } })); } }

export const UROKI = { 1: ['Годы в одной склейке', gody, [[0, 'Малыш берёт поводок'], [.4, 'Пальцы сжались'], [.8, 'Поводок дёрнули: там кто-то живой'], [1.56, 'Последний кадр: рука ровно здесь'], [1.62, 'Склейка. Рука там же, прошли годы'], [2.4, 'Осень, старый поводок, большая рука']]],
  2: ['Круг в круг', krug, [[.2, 'Миска сверху, пёс пьёт'], [.95, 'Пёс убирает морду'], [1.48, 'Остался один круг воды'], [1.55, 'Склейка: круг того же размера — фонтан'], [2.7, 'Камера уходит вниз и назад'], [3.4, 'Открылась площадь'], [4.0, 'В кадр входят герои'], [4.7, 'Новая сцена началась без пояснений']]],
  3: ['Вход в экран', ekran, [[.1, 'Кто-то снимает на телефон'], [.62, 'Внутри экрана идёт действие'], [1.0, 'Камера едет в экран'], [1.18, 'Рамка уходит за края'], [1.36, 'Мы уже внутри, мяч пойман'], [2.0, 'Действие не прерывалось']]],
  4: ['Заслон', zaslon, [[.2, 'Днём он учит пса команде «сидеть»'], [.72, 'У объектива появился край коробки'], [1.0, 'Коробка закрывает почти всё'], [1.05, 'Полный заслон: здесь меняем свет'], [1.3, 'Коробка уходит, а там уже вечер'], [1.7, 'Пёс так и не сел. Уснули оба']]],
  5: ['Рывок камеры', ryvok, [[.4, 'Мальчик в ужасе показывает'], [.78, 'Пауза перед рывком'], [.86, 'Рывок: смаз'], [.94, 'Смаз слабеет'], [1.12, 'Камера проскочила и вернулась'], [1.7, 'Пекарь поднял одну бровь. Больше ничего']]],
  6: ['Отъезд открывает правду', otezd, [[.3, 'Подвиг крупно: он еле держит'], [1.0, 'Держим, чтобы поверили'], [1.5, 'Камера отъезжает'], [1.75, 'Поводок ведёт взгляд'], [2.4, 'На том конце спят'], [2.85, 'Пёс приоткрыл глаз, свидетель посмотрел']]],
  7: ['Цвет в цвет', tsvet, [[.1, 'Герой что-то заметил'], [.7, 'Камера летит в толстовку'], [.97, 'Весь кадр красный'], [1.03, 'Склейка: красный уже навес'], [1.55, 'Отъезд'], [2.2, 'Мы у лавки']]],
  8: ['Замах, рывок, контакт, оседание', brosok, [[.05, 'Покой'], [.32, 'Замах: 0,35 с, тело назад'], [.5, 'Дальняя точка замаха'], [.58, 'Рывок: 0,12 с'], [.8, 'Полёт: мяч вытянут, белый след'], [1.13, 'Контакт в верхней точке'], [1.3, 'Приземление'], [1.7, 'Оседание и довольное лицо']]],
  9: ['Мысль меняется через моргание', mysl, [[.2, 'Болтает, хот-дог в руке'], [.85, 'Пёс вынырнул, герой не видит'], [1.05, 'Моргание 0,12 с, сосиски уже нет'], [1.2, 'Глаза шире: что-то не так'], [1.43, 'Сначала глаза'], [1.68, 'Потом голова'], [1.96, 'Веко вниз, одна бровь вверх'], [2.4, 'Держим взгляд: смешно здесь']]],
  10: ['Реакция по цепочке', svideteli, [[.1, 'Обычный двор'], [.55, 'Скамейка на одном пальце'], [.85, 'Ребёнок понял первым'], [1.3, 'Соседка — вторая'], [1.75, 'Пекарь пьёт кофе'], [2.3, 'Пекарь: одна бровь. Он — шутка']]],
  11: ['Старт с места', beg, [[.1, 'Покой'], [.7, 'Присел назад: 0,4 с'], [.92, 'Рывок: 0,1 с, цветной след'], [1.04, 'Его уже нет, стоит пыль'], [1.25, 'Ветер дошёл до свидетеля'], [2.0, 'Свидетель делает вид, что привык']]],
  12: ['Слои фона', sloi, [[.5, '1. Коробка: пол и стена. Так делать нельзя'], [1.5, '2. Большие формы и даль'], [2.5, '3. Вещи: чем здесь живут'], [3.5, '4. Следы жизни, свет, прохожие, резкость']]] };
export function kadr(n, t, N = 16) { S.kuklaBegin(); skam.visible = false; const o = UROKI[n][1](t); snimi(N, o || {}); }
export async function list(n, N = 16, cols) { // раскадровка: кадры с подписями
  const [imya, , K] = UROKI[n]; cols ||= K.length === 4 ? 2 : K.length === 6 ? 3 : 4; const w = K.length === 4 ? 800 : 600, h = w * 9 / 16, p = 58, c = document.createElement('canvas'), R = Math.ceil(K.length / cols); c.width = cols * w + (cols + 1) * 14; c.height = 74 + R * (h + p + 10); const g = c.getContext('2d'); g.fillStyle = '#fbf6ec'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#1f1238'; g.font = '900 38px "Segoe UI",Arial'; g.fillText(`${n}. ${imya}`, 18, 50);
  K.forEach(([t, s], i) => { kadr(n, t, N); const x = 14 + (i % cols) * (w + 14), y = 74 + Math.floor(i / cols) * (h + p + 10); g.drawImage(S.gl.domElement, x, y, w, h); g.fillStyle = '#e8303a'; g.font = '800 23px "Segoe UI",Arial'; const T = t.toFixed(2).replace('.', ',') + ' с'; g.fillText(T, x + 2, y + h + 32); const a = g.measureText(T).width + 12; g.fillStyle = '#1f1238'; g.font = '600 22px "Segoe UI",Arial'; g.fillText(s, x + a, y + h + 32, w - a - 4); }); window.LIST = c; return [c.width, c.height]; }
export const DLINA = [0, 2.8, 5.2, 2.6, 2.3, 2.3, 3.3, 2.8, 2.2, 2.8, 3, 2.5, 4];
Object.assign(window, { DLINA });
Object.assign(window, { kadr, list, UROKI, gotovo: !window.LISTY });
