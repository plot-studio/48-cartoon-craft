// Уроки. Каждый урок — функция времени t (секунды от начала). Один и тот же t всегда даёт один и тот же кадр.
// Лист кадров:  node src/dvizhok/snimok.mjs src/uroki/stranica.html docs/design/raskadrovki/01.jpg "list(1)"
import * as S from '../dvizhok/scena.js';
import { INK, mix, clamp, ease, back, seg, blob, shade, limb } from '../dvizhok/kukla.js';
import { ty, mama, sosedka, pekar, malysh, kist, KOZHA } from '../dvizhok/geroj.js';
import { dog, POTATO } from '../dvizhok/sobaka.js';
import { ulitsa, DEN, VECHER, OSEN } from '../mesta/ulitsa.js';
const { THREE, mesto, light, camera, kukla, snimi } = S, sin = Math.sin, cos = Math.cos, U = ulitsa(); window.S = S;

const plav = (a, b, k) => a.map((v, i) => mix(v, b[i], k));                              // точка между двумя точками
const start = k => 1 - (1 - clamp(k)) ** 3, razgon = k => clamp(k) ** 3;                 // мягкая посадка / разгон
const zhivoj = (t, k = 0) => ({ bob: sin(t * 3.1 + k) * .006 });                         // дыхание
const G = (x, y, z, o = {}, k = {}, kto = ty) => kukla(x, y, z, k.w || 2.2, k.h || 2.5, c => kto(c, { ...o }), k);
const P = (x, y, z, o = {}, k = {}) => kukla(x, y, z, 1.7, 1.5, c => dog(c, { d: POTATO, collar: '#2f7df6', ...o }), k);
const linija = (a, b, w, col) => kukla((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .5, (a[2] + b[2]) / 2, Math.abs(b[0] - a[0]) + .4, Math.abs(b[1] - a[1]) + 1.4, c => { const x = (b[0] - a[0]) / 2, y = -(b[1] - a[1]) / 2; c.translate(0, -.5); c.lineCap = 'round'; for (const [q, s] of [[w + .022, INK], [w, col]]) { c.strokeStyle = s; c.lineWidth = q; c.beginPath(); c.moveTo(-x, -y); c.quadraticCurveTo(0, Math.max(-y, y) + .05, x, y); c.stroke(); } }, { ry: 0, base: 0 });
const pyl = (x, y, z, k, s = 1, seed = 1) => k > 0 && k < 1 && kukla(x, y, z, 2.4 * s, 1.3 * s, c => { const r = S.rnd(seed); for (let i = 0; i < 8; i++) { const a = (i / 7 - .5) * 1.9 * s * (.4 + k), q = (.1 + r() * .11) * s * (1 - k * .75); blob(c, c => c.arc(a, -.08 - r() * .5 * k * s, q, 0, 7), i % 2 ? '#fff6e4' : '#efe0c4', .012); } }, { shadow: false });
const lozh = (n, x, y, z, R, draw) => kukla(x, y, z, R, R, draw, n);

// ————— 1. Годы в одной склейке: рука на том же месте, меняются размер, поводок и время года
function gody(t) {
  const pozzhe = t >= 1.6, u = pozzhe ? t - 1.6 : t; mesto(U.sloj(4)); light(pozzhe ? { ...OSEN, bg2: '#ffe9c8' } : { ...DEN, bg2: '#dff2ff' });
  const tug = pozzhe ? .02 * sin(u * 5) : (t > .5 && t < 1.2 ? .05 * sin((t - .5) * 22) * (1 - seg(t, .5, 1.2)) : 0);
  camera([.4, 1.25, 3.1], [.4, 1.22, 0], 24, { ap: .075, focus: 2.2 });
  kukla(.4, .72, .9, 2.4, 1.2, c => { c.translate(-.12 + tug, -.45); const s = pozzhe ? .3 : .175; c.scale(s, s);
    c.save(); c.lineCap = 'round'; const y = .1, d = pozzhe ? 0 : .6; for (const [w, q] of [[.3, INK], [.22, pozzhe ? '#8a5a35' : '#2f7df6'], [.05, pozzhe ? '#c99566' : '#8fc0ff']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(.75, y); c.bezierCurveTo(1.6, y + .1 + d, 3, y + .1 + d, 5.4, y - .5); c.stroke(); } c.restore();
    kist(c, { szhat: pozzhe ? 1 : mix(.55, 1, ease(seg(t, .25, .6))), vozrast: pozzhe ? 1 : 0, lw: pozzhe ? .034 : .05 });
    c.strokeStyle = INK; c.lineWidth = .3; c.lineCap = 'round'; c.beginPath(); c.moveTo(.98, .36); c.quadraticCurveTo(1.15, .75, .82, .95); c.stroke(); c.strokeStyle = pozzhe ? '#8a5a35' : '#2f7df6'; c.lineWidth = .21; c.stroke(); }, { base: 0 });
}
// ————— 2. Круг в круг: миска воды сверху → фонтан сверху → камера поднимается и открывает площадь
function krug(t) {
  mesto(U.sloj(4)); U.fontan.visible = true; light({ ...DEN, bg2: '#e6f5ff' });
  if (t < 1.5) { miska.visible = true; const k = t / 1.5, y = 2.05 - .25 * ease(k); camera([-4.6, y, 3.2], [-4.6, 0, 3.19], 32, { ap: .02 }); miska.rotation.y = t * .5;
    if (t < 1.15) kukla(-4.6, .4, 3.75 + razgon(seg(t, .6, 1.15)) * 1.4, .95, .95, c => { c.translate(0, -.42 + sin(t * 16) * .012); blob(c, c => c.ellipse(0, .1, .27, .3, 0, 0, 7), POTATO.fur, .014); for (const s of [-1, 1]) blob(c, c => c.ellipse(s * .25, .06, .09, .17, s * .5, 0, 7), shade(POTATO.fur, -.25), .013); blob(c, c => c.ellipse(0, -.2, .13, .15, 0, 0, 7), POTATO.light, .013); blob(c, c => c.ellipse(0, -.31, .055, .04, 0, 0, 7), '#2a2233', .006); }, { rx: -Math.PI / 2, ry: 0, base: 0, shadow: false }); return; }
  miska.visible = false; const u = t - 1.5, k = ease(seg(u, .5, 3)); const h = mix(6.1, 2.1, k), z = mix(2.21, 9.4, k); camera([mix(0, -2.4, k), h, z], [0, mix(0, 1.35, k), mix(2.2, -1.2, k)], mix(32, 38, k), { ap: .03, focus: mix(6, 7.5, k) });
  const x = mix(3.2, .4, start(seg(u, 1.4, 3.2))); if (u > 1.2) { G(x, 0, .4, { view: 'side', dir: -1, ph: u * 1.5, f: { turn: -.8, look: [-.4, 0], lid: .35, mouth: 'smirk' } }); P(x - 1.1, 0, .5, { pose: 'stand', s: .72, ph: u * 2, f: { lid: .42 } }); }
}
const miska = S.live(new THREE.Mesh(new THREE.LatheGeometry([[.001, .02], [.5, .02], [.56, .16], [.5, .16], [.45, .07], [.001, .07]].map(p => new THREE.Vector2(...p)), 48), S.mat({ color: '#ff6b4a', rough: .35 }))); { const v = new THREE.Mesh(new THREE.CircleGeometry(.475, 40), U.voda.material); v.rotation.x = -Math.PI / 2; v.position.y = .115; miska.add(v); miska.position.set(-4.6, 0, 3.2); miska.castShadow = miska.receiveShadow = true; U.g.add(miska); miska.visible = false; }

// ————— 3. Вход в экран: рамка телефона растёт, пока не уйдёт за края, действие внутри не прерывается
function ekran(t) {
  mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' }); const k = ease(seg(t, .7, 1.75)); camera(plav([.2, 1.5, 4.8], [.4, 1.2, 2.9], k), [.35, mix(1.05, .85, k), 0], 34, { ap: .02, fp: [.35, 1, -.3] });
  brosokSceny(t - .2);
  const s = mix(1, 4.6, k); if (s < 4.5) { const d = new THREE.Vector3(0, 0, -1).applyQuaternion(S.cam.quaternion), q = S.cam.position.clone().addScaledVector(d, 1.0); // телефон висит в метре от объектива
    kukla(q.x, q.y - .5, q.z, 2.4, 1.2, c => { c.translate(0, -.5 + sin(t * 4) * .003); c.scale(s, s); const w = .56, h = .34;
      c.fillStyle = '#1d1a2e'; c.strokeStyle = INK; c.lineWidth = .012; c.beginPath(); c.roundRect(-w / 2 - .03, -h / 2 - .028, w + .06, h + .056, .05); c.roundRect(-w / 2, -h / 2, w, h, .026); c.fill('evenodd'); c.stroke();
      if (s < 1.02) { c.beginPath(); c.rect(-1.2, -.6, 2.4, 1.2); c.roundRect(-w / 2 - .03, -h / 2 - .028, w + .06, h + .056, .05); c.fillStyle = '#6b5a8c'; c.fill('evenodd'); }
      for (const e of [-1, 1]) { c.save(); c.translate(e * (w / 2 + .05), .06); c.scale(e * -.12, .12); c.rotate(-.5); kist(c, { szhat: .5, skin: '#ffe0c4', rukav: '#f2a65a' }); c.restore(); }
      c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(-w / 2 + .03, -h / 2 + .03, .009, 0, 7); c.fill(); }, { base: 0, shadow: false, ry: Math.atan2(-d.x, -d.z), rx: 0, tint: '#fff', gain: 1 }); }
}
function brosokSceny(t) { // мальчик бросает мяч собаке, она ловит. Одно действие — для уроков 3 и 8
  const zam = ease(seg(t, .15, .5)), ryv = start(seg(t, .5, .62)), os = back(seg(t, .62, .95)), let_ = seg(t, .58, 1.12);
  const h = t < .5 ? plav([.12, .2], [-.34, -.3], zam) : t < .62 ? plav([-.34, -.3], [.4, -.24], ryv) : plav([.4, -.24], [.2, .24], clamp(os));
  G(-.9, 0, 0, { ...zhivoj(t), view: 'front', lean: t < .5 ? -.2 * zam : mix(-.2, .24, ryv) * (1 - .85 * ease(seg(t, .75, 1.2))), crouch: t < .5 ? .25 * zam : .25 * (1 - ryv), hR: h, pR: t < .58 ? 'grip' : 'open', hL: t < .5 ? [-.3 * zam, .14] : [-.16, .3], over: 'R', f: { turn: mix(.3, .7, zam), look: [.7, t > .6 && t < 1.1 ? -.35 : 0], lid: t < .15 ? .35 : t < 1.2 ? .08 : .45, mouth: t > .5 && t < .75 ? 'o' : 'smirk', open: t > .5 && t < .75 ? .6 : 0, browUp: t > .5 ? .5 : 0 } });
  const lov = seg(t, .98, 1.12), poj = t > 1.12, q = poj ? ease(seg(t, 1.12, 1.45)) : 0; const px = 1.75, prig = lov > 0 ? sin(Math.min(1, lov * .5 + q * .5) * Math.PI) * .42 : 0, pris = ease(seg(t, .7, .98)) * (1 - ease(seg(t, .98, 1.04)));
  P(px, prig, .1, { pose: prig > .05 ? 'stand' : 'sit', s: .8, f: { turn: -.5, look: [-.7, t < 1 ? -.3 : .1], lid: t < .7 ? .45 : poj && q > .8 ? .5 : .1, browUp: t > .7 && t < 1.2 ? .6 : 0, open: lov > 0 && !poj ? .8 : 0 }, bob: pris * .05 });
  const ruka = [-.9 + .11 + h[0], 1.12 * .5 - h[1] + .05, .12], past = [px - .2, .78 + prig, .3]; let m = null; if (t < .58) m = ruka; else if (!poj) { m = plav([-.38, .86, .2], past, let_); m[1] += sin(let_ * Math.PI) * .55; } else m = past;
  if (m) kukla(m[0], m[1] - .3, m[2], 1.6, .8, c => { c.translate(0, -.3 + .0); if (t > .58 && !poj) { const a = Math.atan2(-(cos(let_ * Math.PI) * .55 * Math.PI + .1), 2.1); c.rotate(a); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(-.62, 0); c.lineTo(-.02, -.075); c.lineTo(-.02, .075); c.fill(); c.scale(1.28, .82); } blob(c, c => c.arc(0, 0, .085, 0, 7), '#d6ee3a', .013); c.strokeStyle = '#fff'; c.lineWidth = .014; c.beginPath(); c.arc(-.07, -.03, .08, -.6, 1); c.stroke(); }, { base: .0 });
}
// ————— 4. Заслон: прохожий проходит у самого объектива, за его спиной меняется время суток
function zaslon(t) {
  const x = mix(-3.2, 3.2, seg(t, .55, 1.55)), posle = x > 0; mesto(U.sloj(4)); light(posle ? VECHER : { ...DEN, bg2: '#dff2ff' }); camera([0, 1.25, 4.6], [0, 1.05, 0], 34, { ap: .03, fp: [0, 1, -.2] });
  if (!posle) { G(-.35, 0, -.2, { ...zhivoj(t), hR: [.16, .02], pR: 'point', f: { turn: .4, look: [.6, .2], lid: .15, mouth: 'smile', open: .3 } }); P(.75, 0, -.1, { pose: 'sit', s: .8, f: { lid: .5, turn: -.3, look: [-.5, -.3] } }); }
  else { G(-.35, 0, -.2, { ...zhivoj(t), tilt: .22, hy: .02, hL: [-.02, .28], hR: [.02, .28], f: { lid: .75, look: [0, .4], mouth: 'flat', pitch: .15 } }); P(.55, 0, -.1, { pose: 'lie', s: .8, f: { lid: .97 } }); }
  if (x > -3.1 && x < 3.1) kukla(x, -.35, 3.1, 1.9, 2.9, c => mama(c, { view: 'side', dir: 1, ph: t * 1.7, h: 2.1, R: .33, top: '#3b4a7a', f: { turn: .8 } }), {});
}
// ————— 5. Рывок камеры: два места в одном плане, между ними смаз
function ryvok(t) {
  mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' }); const g = u => { const k = u < .8 ? 0 : 1 - (1 - seg(u, .8, 1.06)) ** 2.4, o = sin(clamp((u - 1.06) / .28) * Math.PI) * -.05 * (u > 1.06 ? 1 : 0), a = mix(-.62, .66, k) + o; camera([0, 1.35, 4.2], [sin(a) * 5, 1.2, 4.2 - cos(a) * 5], 32, { ap: .015, focus: 4.6 }); };
  g(t); G(-2.75, 0, .1, { ...zhivoj(t), hR: [.3, -.2], pR: 'point', over: 'R', f: { turn: .6, look: [.8, 0], lid: 0, browUp: .9, mouth: 'o', open: .7 } });
  kukla(3.0, 0, 0, 2.2, 2.6, c => pekar(c, { ...zhivoj(t), hL: [-.1, -.02], hR: [.1, -.02], pL: 'grip', pR: 'grip', over: 'LR', f: { turn: t > 1.3 ? -.5 : 0, look: [t > 1.3 ? -.8 : 0, .3], lid: t > 1.25 ? .1 : .5, mouth: 'flat', browAsym: t > 1.3 ? .8 : 0 } })); P(3.95, 0, .3, { pose: 'sit', s: .8, f: { lid: .6, turn: -.3, look: [-.4, 0] } });
  return { kamera: q => g(t + (q - .5) * .034) };
}
// ————— 6. Отъезд открывает правду: крупно подвиг, общий план смеётся над ним
function otezd(t) {
  mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' }); const k = ease(seg(t, 1.1, 2.3)); camera(plav([-1.35, 1.15, 2.3], [.55, 1.45, 6.2], k), plav([-1.35, 1.0, 0], [.5, .85, -.4], k), mix(30, 34, k), { ap: mix(.045, .02, k), fp: [-1.3, .9, 0] });
  const dr = sin(t * 34) * .006 * (t < 2.6 ? 1 : .3); G(-1.35, 0, 0, { lean: -.3 + dr, crouch: .5, hL: [.2, -.0], hR: [.3, .02], pL: 'fist', pR: 'fist', over: 'LR', tilt: dr * 3, f: { turn: .5, look: [.6, .1], lid: .3, brow: -.8, mouth: 'teeth', sweat: t } });
  linija([-1.05, .66, .1], [1.95, .36, .1], .035, '#2f7df6'); P(2.45, 0, .05, { pose: 'lie', s: .62, f: { lid: t > 2.75 && t < 3.05 ? .55 : .97 } });
  if (k > .3) { kukla(1.05, 0, -1.2, 2.2, 2.5, c => pekar(c, { ...zhivoj(t), hR: [.12, .0], pR: 'grip', over: 'R', f: { turn: t > 2.7 ? -.5 : .3, look: [t > 2.7 ? -.7 : .5, .4], lid: .5, mouth: 'flat', browAsym: .8 } })); }
}
// ————— 7. Цвет в цвет: красная толстовка заполняет кадр → красный навес → лавка
function tsvet(t) {
  mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' });
  if (t < 1) { const k = razgon(seg(t, .25, 1)); camera(plav([-1.6, 1.05, 3.4], [-1.6, .56, .55], k), plav([-1.6, .95, 0], [-1.6, .56, 0], k), 32, { ap: .02 }); G(-1.6, 0, 0, { ...zhivoj(t), hood: true, f: { lid: .3, look: [.4, -.5], mouth: 'smirk' } }); return; }
  const u = t - 1, k = start(seg(u, 0, 1.3)); camera(plav([-2.1, 2.14, -1.35], [-.3, 1.5, 3.4], k), plav([-2.1, 2.14, -2.4], [0, 1.65, -2.5], k), 36, { ap: .02 }); G(-1.0, 0, -.7, { ...zhivoj(t), view: 'back' }, {}); kukla(1.3, 0, -1.65, 2.2, 2.6, c => pekar(c, { ...zhivoj(t), hL: [-.18, -.1], pL: 'open', f: { turn: -.4, look: [-.6, .3], lid: .3, mouth: 'smile' } }));
}
// ————— 8. Замах, рывок, контакт, оседание
function brosok(t) { mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' }); camera([.4, 1.2, 4.7], [.42, .95, 0], 34, { ap: .02 }); brosokSceny(t); }
// ————— 9. Мысль меняется через моргание
function mysl(t) {
  mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' }); camera([-.2, 1.2, 2.5], [-.2, 1.1, 0], 26, { ap: .05, focus: 2.5 });
  const m = t > 1.0 && t < 1.12 ? 1 : 0, p = t >= 1.12, k = start(seg(t, 1.12, 1.4)), gol = start(seg(t, 1.32, 1.7));
  G(-.2, 0, 0, { ...zhivoj(t), hR: t < 1.12 ? [.1, -.08] : plav([.1, -.08], [.16, .02], k), pR: 'grip', over: 'R', tilt: mix(.0, .13, gol), hy: p ? -.012 * (1 - k) : 0, f: { blink: m, turn: mix(.1, -.35, gol), look: !p ? [.1, .25] : [mix(.1, -.85, k), mix(.25, .35, k)], lid: !p ? .3 : mix(.02, .52, seg(t, 1.5, 1.8)), browAsym: p ? 1 * seg(t, 1.5, 1.8) : 0, browUp: p ? .6 * (1 - seg(t, 1.5, 1.8)) : 0, mouth: !p ? 'smile' : 'flat', open: !p ? .22 + .2 * Math.abs(sin(t * 13)) : 0 } });
  kukla(.13, .72 + (p ? -.1 * k : 0), .16, .5, .5, c => { c.translate(0, -.2); c.rotate(-.35); c.fillStyle = '#e6a052'; blob(c, c => c.roundRect(-.12, -.035, .24, .085, .04), '#e6a052', .012); if (t < 1.0) blob(c, c => c.roundRect(-.15, -.055, .3, .05, .025), '#c2452d', .012); }, { base: 0 });
  const n = t > .45 ? 1 : 0; if (n) P(-1.0 + start(seg(t, .45, .8)) * .12, -.02, .25, { pose: 'sit', s: .74, f: { turn: .2, look: [t < 1.6 ? .0 : .6, 0], lid: .5, open: t > .75 && t < 1.05 ? .4 : 0 } });
}
// ————— 10. Реакция по цепочке: трое видят одно и то же, каждый понимает со своей задержкой
function svideteli(t) {
  mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' }); camera([.1, 1.45, 5.4], [.1, 1.05, 0], 35, { ap: .02, fp: [0, 1, 0] }); const pod = back(seg(t, .3, .7));
  skam.visible = true; skam.position.set(-1.45, .02 + 1.27 * pod, .05); skam.rotation.z = -.05 * pod + sin(t * 2) * .015;
  G(-1.75, 0, .1, { ...zhivoj(t), hR: [.2, mix(.2, -.62, pod)], pR: pod > .5 ? 'point' : 'grip', aR: 0, over: 'R', hL: [-.05, -.02], pL: 'grip', f: { lid: .55, look: [.2, .5], mouth: 'smirk', turn: .1 } });
  const r = (k, z) => ({ s: start(seg(t, k, k + .16)), z }), a = r(.62), b = r(1.0), v = r(1.95);
  kukla(.15, 0, -.35, 1.6, 1.9, c => malysh(c, { ...zhivoj(t), hy: -.05 * sin(a.s * Math.PI), hL: a.s ? [-.2, -.16] : null, hR: a.s ? [.2, -.16] : null, pL: 'open', pR: 'open', f: { turn: -.5, look: [-.7, a.s ? -.4 : .2], lid: a.s ? 0 : .3, browUp: a.s, mouth: a.s ? 'smile' : 'flat', open: a.s * .9 } }));
  kukla(1.05, 0, -.5, 2.0, 2.5, c => sosedka(c, { ...zhivoj(t, 1), hy: -.04 * sin(b.s * Math.PI), hR: b.s ? [.02, -.3] : null, pR: 'open', over: 'R', f: { turn: -.55, look: [-.7, b.s ? -.3 : .1], lid: b.s ? 0 : .35, browUp: b.s * .9, mouth: 'o', open: b.s * .6 } }));
  kukla(2.15, 0, -.4, 2.2, 2.7, c => { pekar(c, { ...zhivoj(t, 2), hR: [.0, t < 1.6 ? -.2 : -.02], pR: 'grip', over: 'R', f: { turn: v.s ? -.5 : .15, look: [v.s ? -.8 : .2, 0], lid: v.s ? .5 : .75, mouth: 'flat', browAsym: v.s * 1.2, pitch: 0 } }); c.save(); c.translate(.17, t < 1.6 ? -1.13 : -.95); blob(c, c => c.roundRect(-.07, -.08, .14, .14, .03), '#fff', .012); c.fillStyle = '#e8433f'; c.fillRect(-.06, -.03, .12, .03); c.restore(); });
}
const skam = new THREE.Group(); { const m = new S.Mesto(), w = { map: S.tex(256, 256, S.T.planks(12, 60, 48, 4, 6)), uv: .6 }; m.box(1.7, .07, .42, w, 0, .46, 0, .02); m.box(1.7, .36, .06, w, 0, .62, -.2, .02); for (const s of [-1, 1]) m.box(.08, .46, .4, { color: '#2d3a4a', rough: .4 }, s * .7, 0, 0, .015); skam.add(m.g); skam.visible = false; U.g.add(skam); }
// ————— 11. Старт с места: присел, исчез, осталась пыль, потом дошёл ветер
function beg(t) {
  mesto(U.sloj(4)); light({ ...DEN, bg2: '#dff2ff' }); camera([.3, 1.25, 5], [.3, .95, 0], 36, { ap: .02 }); const z = ease(seg(t, .3, .72)), u = t > .8 ? razgon(seg(t, .78, 1.02)) : 0, x = -1.7 + u * 7;
  if (x < 4.4) { G(x, 0, .1, { view: 'side', dir: 1, ph: t < .78 ? .1 : t * 5, amp: t < .78 ? .35 + z * .3 : 1.15, crouch: z * .55, lean: t < .78 ? -.22 * z : .5, hL: t < .78 ? [-.25 * z, .2 - .1 * z] : null, f: { turn: .8, look: [.7, 0], lid: t < .3 ? .4 : .15, brow: z ? -.6 : 0, mouth: 'smirk' } });
    if (u > .02) kukla(x - 1.4, .3, .05, 2.8, 1.3, c => { c.fillStyle = 'rgba(232,48,58,.95)'; for (const [y, w, h] of [[-.2, 2.2, .1], [-.42, 2.6, .16], [-.72, 2.0, .09], [-.95, 1.6, .06]]) { c.beginPath(); c.moveTo(1.35 - w, y); c.quadraticCurveTo(.6, y - h, 1.35, y - h * .6); c.lineTo(1.35, y + h * .6); c.quadraticCurveTo(.6, y + h, 1.35 - w, y); c.fill(); } }, { shadow: false, base: 0 }); }
  pyl(-1.5, 0, .3, seg(t, .82, 1.9), 1.25, 3); pyl(-.2, 0, .3, seg(t, .92, 1.8), .8, 5); const w = t > .95 ? Math.exp(-(t - .95) * 2.4) * sin((t - .95) * 13) : 0;
  kukla(1.7, 0, -.7, 2.2, 2.6, c => pekar(c, { ...zhivoj(t), lean: w * .16, tilt: w * .1, hL: [-.06, .02], pL: 'grip', over: 'L', f: { turn: t < 1.35 ? -.4 : .6, look: [t < 1.3 ? -.6 : .8, .1], lid: t < 1.05 ? .5 : t < 1.7 ? 0 : .5, browUp: t > 1.05 && t < 1.7 ? .9 : 0, mouth: t > 1.05 && t < 1.7 ? 'o' : 'flat', open: t > 1.05 && t < 1.7 ? .4 : 0, browAsym: t > 1.7 ? .9 : 0 } }));
}
// ————— 12. Слои фона: одно и то же место, четыре ступени насыщенности
function sloi(t) { const n = Math.min(4, 1 + Math.floor(t)); mesto(U.sloj(n)); const g = n === 1 ? { ...DEN, sunI: 0, skyI: 1.2, hemiI: 1.9, bg: '#cfe4f2' } : n === 2 ? { ...DEN, sunI: 2.2, bg2: '#dff2ff' } : { ...DEN, bg2: '#dff2ff' }; light(g); camera([-.9, 1.55, 5.6], [.1, 1.45, -1], 40, { ap: n < 4 ? .001 : .03, fp: [-.6, 1, .3] });
  G(-.7, 0, .3, { ...zhivoj(t), hR: n > 3 ? [.12, -.05] : null, pR: 'grip', over: 'R', f: { lid: .4, look: [.5, 0], turn: .3, mouth: 'smirk' } }); if (n > 3) { P(.45, 0, .5, { pose: 'sit', s: .78, f: { lid: .45, turn: -.3, look: [-.6, -.4] } }); kukla(1.75, 0, -1.55, 2.2, 2.6, c => pekar(c, { ...zhivoj(t), hL: [-.15, -.05], pL: 'grip', over: 'L', f: { turn: -.4, look: [-.6, .3], lid: .4, mouth: 'smile' } })); kukla(-3.9, 0, -.9, 2, 2.5, c => sosedka(c, { view: 'side', dir: 1, ph: .13, f: { turn: .7, lid: .4 } })); kukla(4.4, 0, -1.2, 1.7, 2, c => malysh(c, { view: 'side', dir: -1, ph: .4, f: { turn: -.8, open: .5 } })); } }

export const UROKI = { 1: ['Годы в одной склейке', gody, [[0, 'Малыш берёт поводок'], [.4, 'Пальцы сжались'], [.8, 'Поводок дёрнули: там кто-то живой'], [1.56, 'Последний кадр: рука ровно здесь'], [1.62, 'Склейка. Рука там же, прошли годы'], [2.4, 'Осень, старый поводок, большая рука']]],
  2: ['Круг в круг', krug, [[.2, 'Миска сверху, пёс пьёт'], [.95, 'Пёс убрал морду'], [1.48, 'Остался один круг воды'], [1.55, 'Склейка: круг того же размера — фонтан'], [2.7, 'Камера уходит вниз и назад'], [3.4, 'Открылась площадь'], [4.0, 'В кадр входят герои'], [4.7, 'Новая сцена началась без пояснений']]],
  3: ['Вход в экран', ekran, [[.1, 'Кто-то снимает на телефон'], [.62, 'Внутри экрана идёт действие'], [1.05, 'Камера едет в экран'], [1.3, 'Рамка уходит за края'], [1.6, 'Мы уже внутри'], [2.0, 'Действие не прерывалось']]],
  4: ['Заслон', zaslon, [[.2, 'День: команда «сидеть»'], [.72, 'У объектива появился прохожий'], [.98, 'Он закрыл середину кадра'], [1.12, 'За его спиной уже вечер'], [1.36, 'Прохожий уходит'], [1.7, 'Пёс так и не сел, уснули оба']]],
  5: ['Рывок камеры', ryvok, [[.4, 'Мальчик в ужасе показывает'], [.78, 'Пауза перед рывком'], [.86, 'Рывок: смаз'], [.94, 'Смаз слабеет'], [1.12, 'Камера проскочила и вернулась'], [1.7, 'Пекарь поднял одну бровь. Больше ничего']]],
  6: ['Отъезд открывает правду', otezd, [[.3, 'Подвиг крупно: он еле держит'], [1.0, 'Держим, чтобы поверили'], [1.5, 'Камера отъезжает'], [1.9, 'Поводок ведёт взгляд'], [2.4, 'На том конце спят'], [2.9, 'Пёс приоткрыл глаз, свидетель посмотрел']]],
  7: ['Цвет в цвет', tsvet, [[.1, 'Герой что-то заметил'], [.75, 'Камера летит в толстовку'], [.97, 'Весь кадр красный'], [1.03, 'Склейка: красный уже навес'], [1.3, 'Отъезд'], [2.2, 'Мы у лавки']]],
  8: ['Замах, рывок, контакт, оседание', brosok, [[.05, 'Покой'], [.32, 'Замах: 0,35 с, тело назад'], [.5, 'Дальняя точка замаха'], [.58, 'Рывок: 0,12 с'], [.8, 'Полёт: мяч вытянут, след'], [1.06, 'Контакт'], [1.28, 'Приземление'], [1.7, 'Оседание и довольное лицо']]],
  9: ['Мысль меняется через моргание', mysl, [[.2, 'Болтает, хот-дог в руке'], [.8, 'Пёс рядом, герой не видит'], [1.05, 'Моргание 0,12 с, сосиски уже нет'], [1.16, 'Глаза шире: понял'], [1.36, 'Сначала глаза'], [1.55, 'Потом голова'], [1.8, 'Веко вниз, одна бровь вверх'], [2.4, 'Держим взгляд: смешно здесь']]],
  10: ['Реакция по цепочке', svideteli, [[.1, 'Обычный двор'], [.55, 'Скамейка на одном пальце'], [.85, 'Ребёнок понял первым'], [1.3, 'Соседка — вторая'], [1.75, 'Пекарь пьёт кофе'], [2.3, 'Пекарь: одна бровь. Он — шутка']]],
  11: ['Старт с места', beg, [[.1, 'Покой'], [.7, 'Присел назад: 0,4 с'], [.92, 'Рывок: 0,1 с, цветной след'], [1.04, 'Его уже нет, стоит пыль'], [1.25, 'Ветер дошёл до свидетеля'], [2.0, 'Свидетель делает вид, что привык']]],
  12: ['Слои фона', sloi, [[.5, '1. Коробка: пол и стена. Так делать нельзя'], [1.5, '2. Большие формы и даль'], [2.5, '3. Вещи: чем здесь живут'], [3.5, '4. Следы жизни, свет, прохожие, резкость']]] };
export function kadr(n, t, N = 16) { S.kuklaBegin(); skam.visible = false; const o = UROKI[n][1](t); snimi(N, o || {}); }
export async function list(n, N = 16, cols) { // раскадровка: кадры с подписями
  const [imya, , K] = UROKI[n]; cols ||= K.length === 4 ? 2 : K.length === 6 ? 3 : 4; const w = K.length === 4 ? 800 : 600, h = w * 9 / 16, p = 58, c = document.createElement('canvas'), R = Math.ceil(K.length / cols); c.width = cols * w + (cols + 1) * 14; c.height = 74 + R * (h + p + 10); const g = c.getContext('2d'); g.fillStyle = '#fbf6ec'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#1f1238'; g.font = '900 38px "Segoe UI",Arial'; g.fillText(`${n}. ${imya}`, 18, 50);
  K.forEach(([t, s], i) => { kadr(n, t, N); const x = 14 + (i % cols) * (w + 14), y = 74 + Math.floor(i / cols) * (h + p + 10); g.drawImage(S.gl.domElement, x, y, w, h); g.fillStyle = '#e8303a'; g.font = '800 23px "Segoe UI",Arial'; const T = t.toFixed(2).replace('.', ',') + ' с'; g.fillText(T, x + 2, y + h + 32); const a = g.measureText(T).width + 12; g.fillStyle = '#1f1238'; g.font = '600 22px "Segoe UI",Arial'; g.fillText(s, x + a, y + h + 32, w - a - 4); }); window.LIST = c; return [c.width, c.height]; }
Object.assign(window, { kadr, list, UROKI, gotovo: 1 });
