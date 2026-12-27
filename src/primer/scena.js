// Пример: «Пробка». Мальчик рыбачит, выдёргивает пробку моря и не замечает.
// Лист:  node src/dvizhok/snimok.mjs src/primer/stranica.html docs/design/raskadrovki/16.jpg "list()"
// Ролик: node src/dvizhok/render.mjs src/primer/stranica.html src/primer/plany.json probka.mp4 20
import * as S from '../dvizhok/scena.js';
import { INK, mix, clamp, ease, back, seg, blob, shade } from '../dvizhok/kukla.js';
import { plav, start, razgon, zhivoj, morg, holst, leska, bryzgi, krugi, vRuku } from '../dvizhok/priyomy.js';
import { prichal, UTRO, DNO, VODA } from './prichal.js';
import { rybak, kapitan, KAP, hozyajka, chajka, udochka, probka, poplavok, ryba } from './lyudi.js';
const { THREE, mesto, light, camera, kukla, snimi } = S, sin = Math.sin, cos = Math.cos, M = prichal(); window.S = S; S.scene.fog = new THREE.Fog('#d3edf6', 9, 62); // дымка: город за головой светлее и спокойнее
const zhiv = zhivoj;
const kisti = (o, k = .28) => ({ L: o.L && plav(o.L, o.tipL, k), R: o.R && plav(o.R, o.tipR, k) }); // середина кулака, куда движок ставит предмет

// ——— живые предметы: водоворот и чашка. Рисунок спирали общий: на нём держится склейка
const spiral = (a, b, beg, w) => S.tex(1024, 1024, (c, W) => { const g = c.createRadialGradient(W / 2, W / 2, 10, W / 2, W / 2, W / 2); g.addColorStop(0, b); g.addColorStop(.35, a); g.addColorStop(1, shadeHsl(a)); c.fillStyle = g; c.fillRect(0, 0, W, W); c.translate(W / 2, W / 2); for (let n = 0; n < 5; n++) { const T = i => { const u = i / 90, r = 10 + u * 480, f = n * 1.2566 + Math.log(r) * 2.1; return [cos(f) * r, sin(f) * r, w * (.3 + u * .95) * (n % 2 ? .6 : 1) * sin(Math.PI * clamp(.03 + u * .97)) ** .6]; }; c.fillStyle = beg; c.beginPath(); for (const e of [-1, 1]) for (let q = 0; q <= 90; q++) { const i = e < 0 ? q : 90 - q, a = T(i), b = T(Math.min(90, i + 1)), d = T(Math.max(0, i - 1)), l = Math.hypot(b[0] - d[0], b[1] - d[1]) || 1; c.lineTo(a[0] - (b[1] - d[1]) / l * a[2] / 2 * e, a[1] + (b[0] - d[0]) / l * a[2] / 2 * e); } c.fill(); } });
const shadeHsl = h => shade(h, .12), krutit = m => { m.wrapS = m.wrapT = THREE.ClampToEdgeWrapping; return m; };
const utka = (R, kray) => { const g = new THREE.Group(); const add = (geo, col, x, y, z) => { const q = new THREE.Mesh(geo, S.mat({ color: col, rough: .45 })); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; }; const b = add(new THREE.SphereGeometry(.2 * R, 24, 16), '#ffd22e', 0, .09 * R, 0); b.scale.set(1.25, .8, 1); add(new THREE.SphereGeometry(.125 * R, 24, 16), '#ffd22e', .14 * R, .26 * R, 0); const k = add(new THREE.ConeGeometry(.055 * R, .11 * R, 12), '#ff8a2e', .28 * R, .25 * R, 0); k.rotation.z = -Math.PI / 2; for (const s of [-1, 1]) add(new THREE.SphereGeometry(.025 * R, 10, 8), '#1f1238', .2 * R, .31 * R, s * .075 * R); const x = add(new THREE.ConeGeometry(.09 * R, .16 * R, 12), '#ffd22e', -.27 * R, .15 * R, 0); x.rotation.z = .9; return g; };
const vihr = new THREE.Group(), VX = 3.4, VZ = 5.6; { // воронка: чаша с настоящей глубиной
  const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(new THREE.Vector2(.02 + u * 1.12, -.95 * (1 - u) ** 2.2 + .03)); } const g = new THREE.LatheGeometry(pts, 80), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / 2.3, .5 - p.getZ(i) / 2.3); g.computeVertexNormals();
  const v = new THREE.Mesh(g, S.mat({ map: krutit(spiral('#2ab4cb', '#0b5f86', '#f2ffff', 24)), rough: .3, side: 2 })); v.receiveShadow = true; vihr.add(v); vihr.krug = v; const pena = new THREE.Mesh(new THREE.TorusGeometry(1.16, .075, 12, 90), S.mat({ color: '#f7ffff', rough: .7 })); pena.rotation.x = Math.PI / 2; pena.position.y = .035; pena.receiveShadow = true; vihr.add(pena); { const g = new THREE.RingGeometry(1.13, 26, 90, 1), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 90, p.getY(i) / 60); const q = new THREE.Mesh(g, M.voda.material); q.rotation.x = -Math.PI / 2; q.position.y = .02; q.receiveShadow = true; vihr.add(q); } vihr.ut = utka(1.15); vihr.add(vihr.ut); M.g.add(vihr); }
const CH = [5.05, -1.985, 1.22], RC = .2; const chashka = new THREE.Group(); { // эмалированная чашка: внутренний радиус RC
  const add = (g, m) => { const q = new THREE.Mesh(g, S.mat(m)); q.castShadow = q.receiveShadow = true; chashka.add(q); return q; }, L = a => new THREE.LatheGeometry(a.map(p => new THREE.Vector2(...p)), 60);
  add(L([[.001, 0], [RC * .86, 0], [RC * 1.0, .03], [RC * 1.06, .24], [RC, .24], [RC * .97, .2], [RC * .9, .04], [.001, .04]]), { color: '#f7fbff', rough: .3, side: 2 }); const o = add(new THREE.TorusGeometry(RC * 1.045, RC * .066, 12, 70), { color: '#f7ffff', rough: .3 }); o.rotation.x = Math.PI / 2; o.position.y = .24; const p = add(new THREE.CylinderGeometry(RC * 1.045, RC * 1.035, .035, 60, 1, true), { color: '#2f6fd0', rough: .35 }); p.position.y = .1; const r = add(new THREE.TorusGeometry(.068, .018, 10, 30), { color: '#f7fbff', rough: .3 }); r.position.set(RC * 1.2, .13, 0);
  const t = add(new THREE.CircleGeometry(RC * .99, 60), { map: krutit(spiral('#c8691c', '#8a3c10', '#ffe9c8', 20)), rough: .2 }); t.rotation.x = -Math.PI / 2; t.position.y = .212; chashka.chaj = t; const lim = new THREE.Mesh(new THREE.CylinderGeometry(RC * .24, RC * .24, .012, 30), [S.mat('#ffd22e'), S.mat({ map: S.tex(128, 128, (c, w) => { c.fillStyle = '#ffd22e'; c.fillRect(0, 0, w, w); c.translate(64, 64); c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(0, 0, 52, 0, 7); c.fill(); c.fillStyle = '#ffe25a'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(5, 0); c.arc(0, 0, 46, .1, .69); c.fill(); c.rotate(Math.PI / 4); } }) }), S.mat('#ffd22e')]); lim.castShadow = true; chashka.add(lim); chashka.lim = lim; M.g.add(chashka); }
const doska = new THREE.Mesh(new THREE.BoxGeometry(.62, .05, 1.5), S.mat({ map: S.tex(256, 512, S.T.planks(30, 48, 56, 2, 5)) })); doska.position.set(CH[0], CH[1] - .026, 1.0); doska.castShadow = doska.receiveShadow = true; M.g.add(doska);
const OB = -5.2, ugol = T => T * OB, orbita = .62; // T — время от склейки воронка/чашка, одно на два плана
const NAKLON = (g, a) => { g.rotation.y = a; };

function mir(t, uroven) { mesto(M.sostoyanie(t, uroven)); light(UTRO); vihr.visible = false; chashka.visible = doska.visible = uroven < DNO; }
const fon = (t, o = {}) => { // жизнь за спиной: чайка на свае, спящий рыбак
  if (!o.bezChajki) kukla(-1.22, .35, -1.02, 1, .8, c => chajka(c, { f: { d: o.d ?? 1, tilt: o.shock ? -.12 : sin(t * 1.7) * .05, shock: o.shock }, kr: o.shock ? .5 + .5 * sin(t * 30) : 0, s: .95 }), { base: .05 }); };

// ——— 1. Замах, рывок, контакт, оседание: вместо рыбы вылетает пробка
const X1 = .42;
function plan1(t) {
  mir(t, VODA); const d = seg(t, .3, .72), z = ease(d), r = start(seg(t, .74, .85)), os = t > .85 ? 1 : 0, lov = 1.42, kon = t > lov ? Math.exp(-(t - lov) * 7) * cos((t - lov) * 17) : 0;
  const nk = ease(seg(t, .95, 2.2)); camera([1.25 - .22 * nk, .86, 4.6 - .5 * nk], [1.1 - .22 * nk, .55, 0], 28.5, { ap: .026, fp: [.5, .8, .1] });
  const poklev = t < .72 ? .05 * Math.max(0, sin(t * 21)) * (1 - z * .4) : 0, WX = 2.4, WZ = .12;
  const ug = t < .74 ? mix(-.5, .12, z) : mix(.12, -2.15, r) + (t > .85 ? .25 * (1 - Math.exp(-(t - .85) * 5)) : 0), gn = t < .74 ? .12 + poklev * 2 + .16 * z : mix(.5, .0, seg(t, .74, .92)) + .06 * kon, L = 1.45, out = {}, NIZ = 1.1; // рисунок уходит ниже ног: удочка опускается к воде
  const hL = t < .74 ? plav([.24, .14], [.4, .2], z) : plav([.4, .2], [.12, -.02], r), vz = seg(t, 1.12, 1.36), hR = t < .74 ? plav([.02, .26], [.12, .3], z) : t < 1.12 ? plav([.12, .3], [.16, .22], r) : plav([.16, .22], [.3, -.12 + kon * .12], ease(vz));
  const pojmal = t >= lov, lean = t < .74 ? .3 * z : mix(.3, -.3, r) * (1 - .92 * ease(seg(t, 1.0, 1.38))) + kon * .05;
  kukla(X1, 0, .15, 4.4, 3.9, c => rybak(c, { ...zhiv(t), lean, crouch: (t < .74 ? .5 * z : .5 * (1 - r)) + Math.max(0, kon) * .4, squash: Math.max(0, kon) * .12, hL, hR, pL: 'grip', pR: t < 1.12 ? 'fist' : pojmal ? 'grip' : 'open', over: 'LR', out, propL: udochka(ug, L, gn), propR: pojmal ? c => { c.translate(.03, -.1); c.rotate(kon * .3); probka(c, .13); } : null,
    f: { turn: t < 1.0 ? .55 : t < 1.5 ? .45 : .35, look: t < .3 ? [.5, .3] : t < .86 ? [.85, .5] : t < lov ? [.8, -.7] : [.75, .25], lid: t < .25 ? .5 : t < 1.5 ? .12 : mix(.12, .5, seg(t, 1.6, 1.8)), blink: morg(t, 1.6), brow: t > .3 && t < .9 ? -.7 : 0, browUp: t > .9 && t < 1.6 ? .5 : 0, browAsym: t > 1.72 ? .8 : 0, mouth: t > .74 && t < 1.0 ? 'teeth' : t > 1.0 && t < 1.5 ? 'smile' : 'flat', open: t > 1.05 && t < 1.5 ? .45 : 0 } }), { ry: 0, base: NIZ });
  const k = kisti(out), tip = [X1 + k.L[0] + cos(ug) * L - sin(ug) * gn, -k.L[1] - sin(ug) * L - cos(ug) * gn];
  if (t < .78) { leska(tip, [WX, VODA + .1 - poklev], .05, .16); holst(WX, VODA + .02 - poklev * 1.6 - z * .06, .16, .4, .5, c => poplavok(c, .075), { shadow: false }); krugi(WX, VODA + .05, WZ, (t * 2.3) % 1, .42); }
  else if (!pojmal) { const q = seg(t, .78, lov), a = [WX, VODA + .1], b = [X1 + .55, .78], p = [mix(a[0], b[0], q), mix(a[1], b[1], q) + 1.12 * 4 * q * (1 - q) * .86], vx = b[0] - a[0], vy = b[1] - a[1] + 1.12 * 3.44 * (1 - 2 * q), sp = clamp(Math.abs(1 - 2 * q) + .25);
    leska(tip, [p[0], p[1] + .1], .05, .17); holst(p[0], p[1], .19, 1.7, 1.7, c => { const A = Math.atan2(-vy, vx); c.save(); c.rotate(A); const l = .75 * sp * clamp(q * 5); c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(-l * .4, -.1, 0, -.12); c.lineTo(0, .12); c.quadraticCurveTo(-l * .4, .1, -l, 0); c.fill(); c.scale(1 + .3 * sp, 1 - .2 * sp); c.rotate(-A); c.rotate(q * -6.283); probka(c, .15); c.restore(); }); }
  else leska(tip, [X1 + k.R[0] + .06, -k.R[1] + .2], .12, .17);
  bryzgi(WX, VODA, WZ + .1, seg(t, .78, 1.5), .95, 4); krugi(WX, VODA + .05, WZ, seg(t, .78, 1.6), 1.0); if (t > 1.3) { const w = ease(seg(t, 1.3, 2.2)); kukla(WX, VODA + .05 - .9, WZ, 1.8, 1.8, c => { c.translate(0, -.9); c.rotate(-t * 7); c.strokeStyle = '#f2ffff'; c.lineCap = 'round'; for (let n = 0; n < 3; n++) for (let i = 0; i < 22; i++) { const u = i / 22, R = (.05 + u * .75) * w; c.lineWidth = .05 * w * (1 - u * .5); c.beginPath(); c.arc(0, 0, R, n * 2.09 + u * 3.4, n * 2.09 + u * 3.4 + .2); c.stroke(); } }, { rx: -Math.PI / 2, ry: 0, base: 0, shadow: false }); }
  fon(t, { shock: t > .95 && t < 1.7 });
}
// ——— 2. Крупно: рассмотрел, не рыба, бросил. За спиной уезжает вниз лодка с хозяйкой
function plan2(t) {
  const u = mix(VODA, -2.1, ease(seg(t, .1, 2.0))); mir(t + 2.2, u); const pf = ease(seg(t, .78, 1.12)); camera([.72, .98, 3.05], [.98, .86, 0], 29, { ap: .032, fp: plav([.5, .8, .1], [2.3, .8, -4.6], pf) });
  const zam = ease(seg(t, .42, .64)), br = start(seg(t, .64, .74)), bros = t > .7, out = {};
  const hR = t < .42 ? [.2, -.1 + sin(t * 5) * .008] : t < .64 ? plav([.2, -.1], [.3, .12], zam) : plav([.3, .12], [-.02, -.38], br);
  kukla(.42, 0, .1, 2.6, 2.1, c => rybak(c, { ...zhiv(t), lean: t < .64 ? .1 * zam : mix(.1, -.1, br) * (1 - ease(seg(t, .85, 1.2))), hL: [.02, .28], hR: t > 1.0 ? plav([-.02, -.38], [.08, .27], ease(seg(t, 1.0, 1.35))) : hR, pR: bros ? 'open' : 'grip', over: 'R', out, elR: t < .64 ? 1 : 1, propR: bros ? null : c => { c.translate(.03, -.09); probka(c, .13); },
    f: { turn: t < .64 ? .4 : .1, look: t < .42 ? [.7, .35] : t < .64 ? [.2, 0] : [.0, .1], lid: t < .3 ? .45 : .5, blink: morg(t, .3) || (t > 1.28 ? 1 : 0), browAsym: t < .42 ? .7 : 0, mouth: t > 1.2 ? 'o' : 'flat', open: ease(seg(t, 1.2, 1.4)) * .75, pitch: 0 }, tilt: t > 1.2 ? -.07 * ease(seg(t, 1.2, 1.4)) : 0 }));
  if (bros && t < 1.0) { const q = seg(t, .7, .98), x = mix(.62, -.5, q), y = mix(1.05, .5, q) + 1.5 * q * (1 - q) * 1.6; holst(x, y, -.1 - q * .6, 1.2, 1.2, c => { c.rotate(-q * 7); c.scale(1.2, .85); probka(c, .13); }); }
  const lz = M.lodki.zh.position, s1 = seg(t, .8, .9), s2 = seg(t, 1.0, 1.1); kukla(lz.x + .62, lz.y + .2, lz.z + .1, 2, 2.4, c => hozyajka(c, { ...zhiv(t), hL: s2 ? [-.16, -.3] : [.1, -.28 + sin(t * 6) * .04], hR: s2 ? [.16, -.3] : [.2, -.36], pL: 'open', pR: 'open', over: 'LR', f: { turn: s1 ? -.2 : .5, look: s2 ? [-.2, .8] : s1 ? [-.7, .5] : [.6, -.4], lid: s1 ? 0 : .4, browUp: s2 * 1.0, mouth: s2 ? 'o' : 'flat', open: s2 * .7, pupil: s2 ? .65 : 1 } }));
}
// ——— 3–4. Круг в круг: воронка с уткой → чай с лимоном → капитан на сухом дне
function krugi34(T) { // T — секунды от склейки: до нуля море, после нуля чашка
  const a = ugol(T); if (T < 0) { mir(T + 9, -1.45); M.voda.visible = false; vihr.visible = true; vihr.position.set(VX, -1.42, VZ); NAKLON(vihr.krug, a); const g = vihr.ut; g.position.set(cos(-a) * orbita * 1.08, -.13, sin(-a) * orbita * 1.08); g.rotation.set(0, a - Math.PI / 2, 0); const D = 5.55 + .7 * (1 - start(clamp(1 + T))), y = -1.42 + D; camera([VX, y, VZ], [VX, -1.42, VZ - .001], 32, { ap: .02 }); return; }
  mir(T + 9, -3.4); chashka.position.set(...CH); const stop = T < .95 ? T : .95 + .35 * (1 - Math.exp(-(T - .95) / .35)), b = ugol(stop); NAKLON(chashka.chaj, 0); chashka.chaj.rotation.z = b; chashka.lim.position.set(cos(-b) * orbita * RC, .222, sin(-b) * orbita * RC); chashka.lim.rotation.y = b;
  const k = ease(seg(T, .1, .95)), D = 5.55 * RC / 1.12 * .999 + .24, C = [mix(CH[0], 5.12, k), mix(CH[1], -1.62, k), mix(CH[2], .8, k)], pol = mix(.0002, 1.538, k), az = .647 * k, q = mix(D, 3.7, k ** 1.3); // по дуге: через lookAt сверху кадр проворачивается рывком
  camera([C[0] + q * sin(pol) * sin(az), C[1] + q * cos(pol), C[2] + q * sin(pol) * cos(az)], C, mix(32, 28, k), { ap: mix(.012, .03, k), fp: plav([CH[0], CH[1] + .2, CH[2]], [5.2, -1.5, .62], k) });
  kap(T, {});
}
const KX = 5.22, KZ = .62, KY = DNO + .14;
function kap(T, o) { // капитан мешает чай, потом понимает
  const m = T < .95 || o.w !== undefined ? 1 : 0, w = o.w ?? T * 9, P = [CH[0] + cos(w) * (o.w ? .13 : .07) * m, CH[1] + (o.w ? .42 : .36), CH[2] + sin(w) * .05 * m], h = vRuku(P, [KX, KY, KZ], KAP, -1), g1 = start(seg(T, 1.12, 1.22)), g2 = start(seg(T, 1.4, 1.5));
  kukla(KX, KY, KZ, 2.4, 2.5, c => kapitan(c, { ...zhiv(T), hL: o.hR || h, pL: 'grip', over: 'L', hR: [.08, .34], propL: c => { c.lineCap = 'round'; for (const [q, z] of [[.045, INK], [.022, '#e4ebf2']]) { c.strokeStyle = z; c.lineWidth = q; c.beginPath(); c.moveTo(-.02, -.12); c.lineTo(.01, .2); c.stroke(); } blob(c, c => c.ellipse(.014, .235, .034, .055, 0, 0, 7), '#e4ebf2', .012); },
    f: o.f || { lid: T < 1.05 ? .55 : g2 ? 0 : .3, blink: morg(T, 1.02), look: T < 1.1 ? [.2, .6] : g2 ? [0, .1] : [-.9 * g1, .5], turn: g2 ? 0 : -.35 * g1, browUp: g2 * .75, pupil: g2 ? .75 : 1, mouth: 'flat', open: 0 } }));
}
const plan3 = t => krugi34(t - .9), plan4 = t => { krugi34(t); const h = Math.abs(sin(t * 7.5)); if (t > .3) holst(2.9, DNO + .2 + h * .34, -.9, .8, .8, c => ryba(c, sin(t * 7.5) * 1.2)); };
// ——— 5. Общий: бухты нет. Мальчик закидывает снова
function brosok(t, X = .5) { // общий для планов 5 и 6: удочка, леска, поплавок
  const z = ease(seg(t, .08, .42)), r = start(seg(t, .46, .56)), L = 1.5, ug = t < .46 ? mix(-.9, -2.5, z) : mix(-2.5, -.28, r) - .12 * sin(clamp(seg(t, .56, .9)) * Math.PI), gn = t < .46 ? .05 : mix(-.3, .1, seg(t, .5, .7)), out = {};
  kukla(X, 0, 1.02, 4.4, 2.9, c => rybak(c, { ...zhiv(t), lean: t < .46 ? -.24 * z : mix(-.24, .26, r) * (1 - .8 * ease(seg(t, .7, 1.1))), crouch: t < .46 ? .3 * z : 0, hL: t < .46 ? plav([.2, .1], [.02, -.2], z) : plav([.02, -.2], [.4, .04], r), hR: [.12, .24], pL: 'grip', pR: 'fist', over: 'LR', out, propL: udochka(ug, L, gn), f: { turn: .5, look: [.7, .3], lid: .5, mouth: 'smirk', browAsym: .3 } }), { ry: 0 });
  const k = kisti(out).L; return [X + k[0] + cos(ug) * L - sin(ug) * gn, -k[1] - sin(ug) * L - cos(ug) * gn];
}
const CP = [CH[0], CH[1] + .27, CH[2]];
function plan5(t) {
  mir(t + 11, -3.4); chashka.position.set(...CH); chashka.chaj.rotation.z = -6.6; chashka.lim.position.set(.1, .222, .06); const n = ease(seg(t, 0, 1.9)); camera([7.6 - .15 * n, -1.72, 8.0 - .4 * n], [3.0, -1.0, .4], 30, { ap: .012, fp: [4.6, -1.5, .7] });
  const tip = brosok(t), A = .5, B = 1.12, q = seg(t, A, B); let p; if (t < A) p = [tip[0] - .05, tip[1] - .45, 1.04]; else { p = [mix(tip[0], CP[0], q), mix(tip[1] + .1, CP[1], q * q) + sin(q * Math.PI) * .55, mix(1.04, CP[2], q)]; }
  leska(tip, [p[0], p[1] + .12], t < A ? 0 : .1 + .25 * q, 1.04, { w: 2 }); holst(p[0], p[1], p[2], .5, .6, c => { c.scale(1.35, 1.35); poplavok(c, .075); }, { ry: undefined }); bryzgi(CP[0], CP[1], CP[2] + .1, seg(t, B, B + .55), .55, 7, '#ffbe72');
  const vz = start(seg(t, 1.22, 1.34)); kap(1.4, { f: { lid: t < B ? 0 : .1, look: t < .55 ? [-.9, -.3] : t < B ? [-.7, -.6] : [-.1 - .0 * vz, .8], turn: t < B ? -.4 : -.1, browUp: t < B ? .6 : .2, pupil: .8, mouth: 'flat', blink: morg(t, B) } });
  fon(t, { d: 1, shock: 1 });
  const h = Math.abs(sin(t * 6.5)); holst(3.95, DNO + .2 + h * .3, 3.0, .8, .8, c => ryba(c, sin(t * 6.5) * 1.2), { ry: undefined });
}
// ——— 6. Крупно: поплавок в чае. Бровь. Клюёт
function plan6(t) {
  mir(t + 13, -3.4); const dr = t > .62 && t < .8 ? sin(t * 95) * .012 : 0, up = razgon(seg(t, .8, 1.02)) * 2.6, za = -.03 * ease(seg(t, .7, .8)); camera([7.0, -1.52, 3.55], [5.1, -1.52, .7], 31, { ap: .03, fp: [5.0, -1.5, .64] });
  chashka.position.set(CH[0] + dr, CH[1] + up + Math.min(0, za) * 0, CH[2]); chashka.rotation.z = dr * 5 + (up > 0 ? .25 * clamp(up) : 0); chashka.chaj.rotation.z = -6.6; chashka.lim.position.set(.1, .222, .06);
  const P = [CP[0] + dr, CP[1] + .01 + up + sin(t * 9) * .012, CP[2]], v = t > .8, g = start(seg(t, .28, .38)), e = start(seg(t, .9, 1.0)); leska([P[0] - 1.3, P[1] + 2.4], [P[0], P[1] + .12], v ? 0 : .16, CP[2], {}); holst(P[0], P[1], P[2], .4, .5, c => poplavok(c, .062), { ry: undefined });
  bryzgi(CP[0], CP[1], CP[2] + .08, seg(t, .8, 1.3), .45, 12, '#ffbe72');
  kap(1.4, { w: t > 1.12 ? 8.5 + (t - 1.12) * 9 : undefined, f: { lid: t < .28 ? .3 : v ? mix(0, .5, seg(t, 1.1, 1.2)) : .42, blink: morg(t, .2) || morg(t, 1.0), look: v && t < 1.03 ? [-.2, -.9] : v ? [0, 0] : [0, .85], turn: 0, browAsym: v && t < 1.03 ? 0 : g * .62, browUp: v && t < 1.03 ? .7 : 0, mouth: 'flat' } });
}
export const PLANY = [['Рывок', plan1, 2.1], ['Не рыба', plan2, 1.8], ['Воронка', plan3, .9], ['Чай', plan4, 1.8], ['Бухты нет', plan5, 1.76], ['Клюёт', plan6, 1.64]];
export function kadr(i, t, d, N = 20) { S.kuklaBegin(); chashka.rotation.set(0, 0, 0); const o = PLANY[i][1](t); snimi(N, o || {}); }
const L = [[0, .1, 'Клюёт. Он не торопится'], [0, .7, 'Замах: 0,42 с, тело к воде'], [0, .8, 'Рывок: 0,11 с'], [0, 1.05, 'Полёт: это не рыба'], [0, 1.44, 'Контакт: рука просела'], [0, 2.05, 'Оседание. Пробка?'], [1, .3, 'Не рыба. Лодка сзади уже ниже'], [1, .72, 'Выбросил, не оглянулся'], [1, 1.3, 'Резкость ушла к хозяйке'], [1, 1.72, 'Он зевает, она уезжает вниз'], [2, .3, 'Сверху: море уходит в дыру'], [2, .87, 'Последний кадр: круг, спираль, жёлтое'], [3, .02, 'Склейка: чай, спираль, лимон'], [3, .55, 'Камера съезжает с чашки'], [3, 1.3, 'Ложка встала. Почему не качает?'], [3, 1.72, 'Понял'], [4, .3, 'Бухты нет. Он замахивается снова'], [4, .85, 'Поплавок летит'], [4, 1.45, 'Плюх: вода осталась только в чашке'], [5, .5, 'Одна бровь'], [5, .9, 'Подсёк'], [5, 1.04, 'Чашки нет'], [5, 1.5, 'Мешает дальше']];
export function list(N = 20, vyb) { const K = vyb || L, n = 4, w = 640, h = 360, p = 48, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = n * (w + 12) + 12; c.height = 70 + Math.ceil(K.length / n) * (h + p); g.fillStyle = '#fbf6ec'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = INK; g.font = '900 36px "Segoe UI",Arial'; g.fillText('16. Пример сцены «Пробка»: он выдернул море и не заметил', 16, 48);
  K.forEach(([i, t, s], j) => { kadr(i, t, PLANY[i][2], N); const x = 12 + (j % n) * (w + 12), y = 70 + Math.floor(j / n) * (h + p); g.drawImage(S.gl.domElement, x, y, w, h); g.fillStyle = '#e8303a'; g.font = '800 22px "Segoe UI",Arial'; const T = `${i + 1} · ${t.toFixed(2).replace('.', ',')} с`; g.fillText(T, x + 2, y + h + 30); const a = g.measureText(T).width + 12; g.fillStyle = INK; g.font = '600 21px "Segoe UI",Arial'; g.fillText(s, x + a, y + h + 30, w - a - 4); }); window.LIST = c; return `${c.width}×${c.height}`; }
Object.assign(window, { kadr, list, PLANY, M, gotovo: 1 });
