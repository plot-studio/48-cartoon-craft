// Образец своей сцены: место, герой, два сцепленных плана. Скопируй папку, переименуй и меняй всё.
// Лист:  node src/dvizhok/snimok.mjs src/shablon/stranica.html list.jpg "list()"
// Ролик: node src/dvizhok/render.mjs src/shablon/stranica.html src/shablon/plany.json rolik.mp4 24
import * as S from '../dvizhok/scena.js';
import { mix, ease, back, seg, person, blob } from '../dvizhok/kukla.js';
import { start, razgon, zhivoj, morg, pyl, holst } from '../dvizhok/priyomy.js';
import { pokaz } from '../dvizhok/pokaz.js';
const { Mesto, T, tex, light, camera, kukla, mesto } = S;

// ——— место: пол, стена, стол. Дальше добавляй сам: крупные формы, предметы, следы жизни
const M = new Mesto();
M.plane(14, 14, { map: tex(1024, 1024, T.planks(28, 45, 58, 8, 1), 2, 2) }, 0, 0, 0, -Math.PI / 2);
M.box(14, 5, .2, { map: tex(1024, 1024, T.bricks(18, 48, 66, 5, 2)), uv: 2.4 }, 0, 0, -3);
M.box(1.5, .07, .8, { map: tex(512, 256, T.planks(24, 55, 46, 4, 3)), uv: .8 }, 1.5, .72, -.4);
for (const [x, z] of [[.85, -.1], [2.15, -.1], [.85, -.7], [2.15, -.7]]) M.cyl(.035, .03, .72, '#8a5430', x, 0, z);
M.lathe([[.001, 0], [.1, 0], [.13, .16], [.115, .16], [.09, .02], [.001, .02]], '#2f9fb0', 1.95, .79, -.4);
M.merge();
const DEN = { sun: '#ffe6bd', sunI: 4, sunDir: [-1.1, 1.3, 1], sky: '#dfeaff', skyI: 2, hemiI: .9, bg: '#8ecbf5', bg2: '#e6f5ff', area: 6, center: [0, 1, 0], sat: 1.15 };

// ——— герой: рост, голова, цвета, волосы. Придумай три знака, по которым его узнают
const geroj = (c, o = {}) => person(c, { h: 1.2, R: .29, golova: 1, skin: '#ffe0c2', top: '#2f7df6', pants: '#3b3560', ...o,
  hair: (c, R) => blob(c, c => { c.moveTo(-R * .95, -R * .35); c.quadraticCurveTo(-R * .7, -R * 1.45, R * .2, -R * 1.12); c.quadraticCurveTo(R * 1.05, -R * 1.0, R * .95, -R * .3); c.quadraticCurveTo(R * .3, -R * .75, -R * .95, -R * .35); }, '#7a3f1d', .015) });
const yabloko = c => { blob(c, c => c.arc(0, 0, .075, 0, 7), '#e8303a', .012); blob(c, c => c.ellipse(.03, -.09, .035, .016, -.5, 0, 7), '#5fb04d', .008); };

// ——— планы
function podbros(t) { // замах 0,3 с → бросок → яблоко ушло вверх за кадр, камера за ним
  mesto(M); light(DEN); const zamah = ease(seg(t, .3, .6)), vverh = razgon(seg(t, .6, .72)), letit = t > .7, y = seg(t, .7, 1.3);
  kukla(0, 0, 0, 2.2, 2.6, c => geroj(c, { ...zhivoj(t), over: 'R', hR: [.16, mix(mix(-.02, .14, zamah), -.36, vverh)], pR: letit ? 'open' : 'grip', propR: letit ? null : yabloko, crouch: zamah * .5 * (1 - vverh),
    f: { lid: .4, look: [.3, mix(.4, -1, vverh)], mouth: 'smirk', pitch: -.4 * vverh, blink: morg(t, .12) } }), { ry: 0 });
  if (letit) holst(.36, 1.05 + start(y) * 1.9, .1, .5, .5, yabloko);
  const k = ease(seg(t, .75, 1.3)); camera([0, 1.05 + k * .9, 3.6], [0, .95 + k * 1.1, 0], 34, { ap: .03, fp: [0, 1, 0] });
}
function mimo(t) { // яблоко падает мимо руки в чашку за спиной: он не заметил
  mesto(M); light(DEN); const p = seg(t, .1, .55), upalo = t > .55;
  kukla(0, 0, 0, 2.2, 2.6, c => geroj(c, { ...zhivoj(t), over: 'R', hR: [.2, -.1], pR: 'open', f: { lid: upalo ? .5 : .15, look: [upalo && t < 1.2 ? .2 : -.1, -.9 + seg(t, 1.25, 1.35) * .9], mouth: 'flat', browAsym: seg(t, 1.3, 1.4), blink: morg(t, 1.2) } }), { ry: 0 });
  holst(1.95, upalo ? .96 + Math.abs(Math.sin((t - .55) * 14)) * .1 * Math.exp(-(t - .55) * 7) : mix(2.9, .96, p * p), -.4, .5, .5, yabloko); pyl(1.95, .8, -.2, seg(t, .55, .95), .3);
  camera([.75, 1.15, 3.9 - .15 * t], [.75, 1.0, 0], 34, { ap: .025, fp: [0, 1, 0] });
}
pokaz([['Подброс', podbros, 1.3], ['Мимо', mimo, 2]]);
