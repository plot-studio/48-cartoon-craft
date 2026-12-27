// Плоские куклы: люди. Единицы — метры, точка 0,0 — пол под ногами, вверх — минус Y.
export const INK = '#1f1238';
export const mix = (a, b, k) => a + (b - a) * k;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const back = k => { k = clamp(k); const c = 1.7; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
export const seg = (t, a, b) => clamp((t - a) / (b - a));
const TAU = Math.PI * 2;

export function shade(hex, k) { // k<0 темнее, k>0 светлее
  const n = parseInt(hex.slice(1), 16), f = c => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
export function limb(c, p, w, fill, lw = .016) { // конечность из круглых капсул с контуром, тенью и бликом
  const path = (dx = 0, dy = 0) => { c.beginPath(); c.moveTo(p[0][0] + dx, p[0][1] + dy); if (p.length === 3) { const [a, b, d] = p, k = .28;
    c.lineTo(mix(b[0], a[0], k) + dx, mix(b[1], a[1], k) + dy); c.quadraticCurveTo(b[0] + dx, b[1] + dy, mix(b[0], d[0], k) + dx, mix(b[1], d[1], k) + dy); c.lineTo(d[0] + dx, d[1] + dy); }
    else for (const q of p.slice(1)) c.lineTo(q[0] + dx, q[1] + dy); };
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = INK; c.lineWidth = w + lw * 2; path(); c.stroke();
  c.strokeStyle = shade(fill, -.2); c.lineWidth = w; path(); c.stroke();
  c.strokeStyle = fill; c.lineWidth = w * .74; path(-w * .1, -w * .07); c.stroke();
  c.strokeStyle = shade(fill, .28); c.lineWidth = w * .13; path(-w * .24, -w * .16); c.stroke();
}
export function ik(a, t, l1, l2, s) {
  let dx = t[0] - a[0], dy = t[1] - a[1], d = Math.hypot(dx, dy) || 1e-4; const m = (l1 + l2) * .999;
  if (d > m) { t = [a[0] + dx / d * m, a[1] + dy / d * m]; dx = t[0] - a[0]; dy = t[1] - a[1]; d = m; }
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return [[a[0] + dx / d * x - dy / d * h * s, a[1] + dy / d * x + dx / d * h * s], t];
}
export function blob(c, draw, fill, lw = .016, grad) {
  c.beginPath(); draw(c); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = lw * 2; c.stroke(); c.fillStyle = grad || fill; c.fill();
}
export function rr(c, x, y, w, h, r) { c.roundRect(x, y, w, h, r); }

export function hand(c, x, y, ang, pose, s, skin, flip = 1, lw = .013) { // ang — куда смотрят пальцы
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s * flip, s);
  const f = (x1, y1, x2, y2, w) => { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = w + lw * 2 / s; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = skin; c.lineWidth = w; c.stroke(); };
  const F = { open: [[-.03, .1, -.05, .19], [0, .11, 0, .215], [.032, .1, .05, .19]], fist: [[-.03, .06, -.03, .085], [0, .07, 0, .095], [.03, .06, .03, .085]],
    point: [[.03, .06, .03, .085], [0, .07, 0, .09], [-.03, .1, -.035, .24]], grip: [[-.035, .05, -.05, .1], [0, .06, -.012, .115], [.034, .055, .026, .105]] }[pose] || [];
  f(.045, .03, pose === 'open' ? .115 : .07, pose === 'open' ? .085 : .075, .042);
  for (const q of F) f(...q, .044);
  c.beginPath(); c.ellipse(0, .045, .062, .07, 0, 0, TAU); c.strokeStyle = INK; c.lineWidth = lw * 2 / s; c.stroke(); c.fillStyle = skin; c.fill();
  for (const q of F) { c.strokeStyle = skin; c.lineWidth = .044; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(mix(q[0], q[2], .4), mix(q[1], q[3], .4)); c.stroke(); }
  c.restore();
}

export function face(c, R, f, skin) { // лицо внутри круга радиуса R с центром в 0,0
  const { look = [0, 0], turn = 0, lid = .1, lidLow = 0, brow = 0, browUp = 0, browAsym = 0, mouth = 'smile', open = 0, eye = 1, pupil = 1, blush = .5, blink = 0, lw = .016, girl = 0, wrinkle = 0 } = f;
  const cx = turn * R * .34, q = 1 - Math.abs(turn) * .14, ey = -R * .02 + (f.pitch || 0) * R * .22;
  if (blush) for (const s of [-1, 1]) { c.fillStyle = `rgba(255,120,120,${.3 * blush})`; c.beginPath(); c.ellipse(cx + s * R * .56 * q, ey + R * .38, R * .16, R * .095, 0, 0, TAU); c.fill(); }
  for (const s of [-1, 1]) {
    const w = R * .235 * eye * (1 - Math.max(0, s * turn) * .28), h = R * .3 * eye, x = cx + s * R * .37 * q, L = clamp(Math.max(lid, blink));
    c.save(); c.beginPath(); c.ellipse(x, ey, w, h, 0, 0, TAU); if (L > .97) c.rect(0, 0, 0, 0); c.fillStyle = '#fff'; if (L <= .97) c.fill(); c.clip(); if (L > .97) c.beginPath(), c.clip();
    const px = x + look[0] * w * .5, py = ey + look[1] * h * .45, pr = w * .6 * pupil;
    c.fillStyle = '#1b1030'; c.beginPath(); c.ellipse(px, py, pr, pr * 1.18, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(px - pr * .32, py - pr * .45, pr * .3, 0, TAU); c.arc(px + pr * .36, py + pr * .4, pr * .13, 0, TAU); c.fill();
    c.fillStyle = shade(skin, -.06); const yl = ey - h + L * h * 2; c.beginPath(); c.rect(x - w * 1.3, ey - h * 1.3, w * 2.6, yl - ey + h * 1.3); c.fill();
    if (lidLow) { c.beginPath(); c.rect(x - w * 1.3, ey + h - lidLow * h * 1.6, w * 2.6, h * 2); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = lw * 1.5; if (L > .03) { c.beginPath(); c.moveTo(x - w * 1.2, yl); c.quadraticCurveTo(x, yl + h * .1, x + w * 1.2, yl); c.stroke(); }
    if (lidLow) { c.beginPath(); c.moveTo(x - w * 1.2, ey + h - lidLow * h * 1.6); c.quadraticCurveTo(x, ey + h - lidLow * h * 1.6 - h * .16, x + w * 1.2, ey + h - lidLow * h * 1.6); c.stroke(); }
    c.restore(); c.strokeStyle = INK; c.lineWidth = lw * 1.25; c.beginPath(); c.ellipse(x, ey, w, h, 0, 0, TAU); if (L < .97) c.stroke(); else { c.lineWidth = lw * 1.9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w * .95, ey + h * .2); c.quadraticCurveTo(x, ey + h * .62, x + w * .95, ey + h * .2); c.stroke(); }
    if (girl) { c.lineWidth = lw * 1.5; c.lineCap = 'round'; for (const k of [.25, .6]) { const a = -Math.PI / 2 + s * (.75 + k * .6); c.beginPath(); c.moveTo(x + Math.cos(a) * w, ey + Math.sin(a) * h); c.lineTo(x + Math.cos(a) * w * 1.32, ey + Math.sin(a) * h * 1.25); c.stroke(); } }
    const by = ey - h * 1.38 - browUp * R * .2 - (s > 0 ? browAsym * R * .22 : 0); c.lineCap = 'round'; c.lineWidth = R * .085; c.strokeStyle = f.browColor || INK;
    c.beginPath(); c.moveTo(x - w * .95, by + (s < 0 ? -1 : 1) * brow * -R * .13); c.quadraticCurveTo(x, by - R * .07, x + w * .95, by + (s < 0 ? 1 : -1) * brow * -R * .13 * -1 * -1); c.stroke();
  }
  const my = ey + R * .56, m = R * .2; c.lineCap = c.lineJoin = 'round'; c.lineWidth = lw * 1.7; c.strokeStyle = INK;
  if (open > .06) { const oh = R * (.05 + open * .24), ow = R * (mouth === 'o' ? .13 : .2 + open * .05); c.beginPath();
    if (mouth === 'o') c.ellipse(cx, my, ow, oh * 1.1, 0, 0, TAU); else { c.moveTo(cx - ow, my - oh * .5); c.quadraticCurveTo(cx, my - oh * (mouth === 'sad' ? 1.3 : .3), cx + ow, my - oh * .5); c.quadraticCurveTo(cx + ow * .85, my + oh * 1.1, cx, my + oh * 1.1); c.quadraticCurveTo(cx - ow * .85, my + oh * 1.1, cx - ow, my - oh * .5); }
    c.fillStyle = '#5a1230'; c.fill(); c.stroke(); c.save(); c.clip(); c.fillStyle = '#ff7b86'; c.beginPath(); c.ellipse(cx, my + oh * 1.15, ow * .7, oh * .7, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; if (mouth !== 'o') c.fillRect(cx - ow * .82, my - oh * .5, ow * 1.64, oh * .3); c.restore(); }
  else { c.beginPath(); if (mouth === 'smile') { c.moveTo(cx - m, my - m * .2); c.quadraticCurveTo(cx, my + m * .75, cx + m, my - m * .2); }
    else if (mouth === 'smirk') { c.moveTo(cx - m * .7, my + m * .1); c.quadraticCurveTo(cx + m * .3, my + m * .45, cx + m, my - m * .45); }
    else if (mouth === 'sad') { c.moveTo(cx - m, my + m * .35); c.quadraticCurveTo(cx, my - m * .5, cx + m, my + m * .35); }
    else if (mouth === 'wave') { c.moveTo(cx - m, my); c.quadraticCurveTo(cx - m * .5, my - m * .5, cx, my); c.quadraticCurveTo(cx + m * .5, my + m * .5, cx + m, my); }
    else if (mouth === 'teeth') { c.roundRect(cx - m * 1.5, my - m * .55, m * 3, m * 1.1, m * .4); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.lineWidth = lw * .8; c.beginPath(); c.moveTo(cx - m * 1.4, my); c.lineTo(cx + m * 1.4, my); for (const k of [-.8, 0, .8]) { c.moveTo(cx + k * m, my - m * .5); c.lineTo(cx + k * m, my + m * .5); } }
    else { c.moveTo(cx - m * .6, my); c.lineTo(cx + m * .6, my); } c.stroke(); }
  if (f.sweat) for (const [sx, sy, k] of [[.78, -.38, 1], [-.82, -.1, .75]]) { c.fillStyle = '#8fdcff'; c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); const x = sx * R, y = sy * R + (f.sweat % 1) * R * .3, r = R * .09 * k; c.moveTo(x, y - r * 1.9); c.quadraticCurveTo(x + r * 1.2, y, x, y + r * .8); c.quadraticCurveTo(x - r * 1.2, y, x, y - r * 1.9); c.fill(); c.stroke(); }
}

// o: рост, цвета, поза. ruka — длина рук, 1 обычная, 1.5–1.9 для вытянутой вверх. Руки: hL,hR — цель кисти относительно плеча (или null). leg: {ph,amp} шаг; sit; back — вид со спины
export function person(c, o) {
  const { h = 1.15, R = .27, skin = '#fff4ea', top = '#e8303a', pants = '#33416e', shoe = '#ffffff', lean = 0, bob = 0, f = {}, view = 'front', ph = null, amp = .5, dir = 1, crouch = 0, hood = true, wide = 1 } = o;
  const lw = .0165, legL = (h - R * 1.75) * .43, tor = (h - R * 1.75) * .57, sw = (.118 + h * .06) * wide, lim = .062 + h * .034, hip = -legL * (1 - crouch * .55) - .03 + bob;
  c.save(); c.lineJoin = 'round';
  // ноги
  const foot = s => { if (ph === null) return [s * sw * .56, -.035, 0]; const a = ph * TAU + (s > 0 ? 0 : Math.PI), st = Math.sin(a), up = Math.max(0, Math.cos(a)); return view === 'side' ? [st * legL * amp * dir + s * .01, -.035 - up * legL * .3 * amp * 1.4, -up * .45 * dir] : [s * sw * .56, -.035 - up * legL * .34 * amp, 0]; };
  for (const s of [-1, 1]) { const [fx, fy, fa] = foot(s), hx = s * sw * (view === 'side' ? .2 : .52), a = [hx, hip], k = ik(a, [fx, fy - .05], legL * .56, legL * .56, view === 'side' ? -dir : -s * .35 || 1);
    limb(c, [a, view === 'side' || crouch ? k[0] : [mix(hx, fx, .5) + s * .008, mix(hip, fy, .5)], k[1]], lim * 1.08, s < 0 && view === 'side' ? shade2(pants, -.18) : pants, lw);
    c.save(); c.translate(fx, fy); c.rotate(fa); const L = view === 'side' ? .15 : .115, dx = view === 'side' ? dir * .038 : s * .012; c.beginPath(); c.roundRect(dx - L / 2 - .008, -.055, L + .016, .09, [.05, .05, .02, .02]); c.fillStyle = shoe; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 1.6; c.stroke(); c.fillStyle = o.shoe2 || '#e8303a'; c.fillRect(dx - L / 2, -.012, L, .02); c.restore(); }
  c.translate(0, hip); c.rotate(lean); const sh = -tor;
  // рука
  const arm = (s, front) => { const t = s < 0 ? o.hL : o.hR, p = s < 0 ? o.pL : o.pR, S = [s * sw * (view === 'side' ? .15 : .93), sh + lim * .7], len = (tor * .5 + .035) * (o.ruka || 1), sg = view === 'side' ? (dir) : (s < 0 ? 1 : -1) * (o.elbow || 1) * ((s < 0 ? o.elL : o.elR) || 1); // elL/elR = -1: локоть вниз, когда кисть у груди или у рта
    const T = t ? [S[0] + t[0], S[1] + t[1]] : [S[0] + s * .075 + (ph !== null && view === 'side' ? -Math.sin(ph * TAU + (s > 0 ? 0 : Math.PI)) * .16 * amp * dir : 0), S[1] + len * 1.6], k = ik(S, T, len, len, sg);
    const an = Math.atan2(k[1][1] - k[0][1], k[1][0] - k[0][0]) - Math.PI / 2 + ((s < 0 ? o.aL : o.aR) || 0);
    const pr = s < 0 ? o.propL : o.propR; if (o.out) { const cL = Math.cos(lean), sL = Math.sin(lean), q = (x, y) => [x * cL - y * sL, hip + x * sL + y * cL], d = .24 * (o.hs || (.64 + h * .17)); o.out[s < 0 ? 'L' : 'R'] = q(...k[1]); o.out[s < 0 ? 'tipL' : 'tipR'] = q(k[1][0] - Math.sin(an) * d - Math.cos(an) * s * .02, k[1][1] + Math.cos(an) * d); }
    if (pr) { c.save(); c.translate(k[1][0] - Math.sin(an) * .055, k[1][1] + Math.cos(an) * .055); if (!pr.krut) c.rotate(-lean); else c.rotate(an); pr(c); c.restore(); } // предмет рисуется под пальцами: поэтому он «в руке»
    hand(c, k[1][0], k[1][1], an, p || 'fist', o.hs || (.64 + h * .17), skin, s, .013); limb(c, [S, k[0], k[1]], lim * .98, view === 'side' && !front ? shade2(top, -.16) : top, lw);
    c.strokeStyle = shade2(top, -.35); c.lineWidth = lw * .8; const u = [Math.cos(an), Math.sin(an)], b = [k[1][0] + u[1] * .035, k[1][1] - u[0] * .035]; c.beginPath(); c.moveTo(b[0] - u[0] * lim * .42, b[1] - u[1] * lim * .42); c.lineTo(b[0] + u[0] * lim * .42, b[1] + u[1] * lim * .42); c.stroke(); };
  const over = o.over || ''; // какие руки рисовать поверх туловища: 'L','R','LR'
  if (view === 'side') arm(-dir, false); else for (const s of [-1, 1]) if (!(over + (o.top_ || '')).includes(s < 0 ? 'L' : 'R')) arm(s, false);
  // капюшон сзади
  if (hood && view !== 'back') blob(c, c => c.ellipse(0, sh + .01, sw * 1.05, tor * .3, 0, 0, TAU), shade2(top, -.25), lw);
  // туловище
  const g = c.createLinearGradient(-sw * 1.2, 0, sw * 1.3, 0); g.addColorStop(0, shade2(top, .12)); g.addColorStop(.55, top); g.addColorStop(1, shade2(top, -.24));
  const w1 = sw * (view === 'side' ? .82 : 1), w2 = w1 * (o.skirt ? 1.45 : 1.12);
  blob(c, c => { c.moveTo(-w1 * .8, sh); c.quadraticCurveTo(-w1 * 1.22, sh + .02, -w1 * 1.16, sh + tor * .4); c.lineTo(-w2, lim * .5); c.quadraticCurveTo(0, lim * .82, w2, lim * .5); c.lineTo(w1 * 1.16, sh + tor * .4); c.quadraticCurveTo(w1 * 1.22, sh + .02, w1 * .8, sh); c.closePath(); }, top, lw, g);
  if (view !== 'back') { c.strokeStyle = shade2(top, -.34); c.lineWidth = lw * .9; if (hood) { c.beginPath(); c.moveTo(-w1 * .6, -tor * .02); c.lineTo(-w1 * .44, -tor * .32); c.lineTo(w1 * .44, -tor * .32); c.lineTo(w1 * .6, -tor * .02); c.stroke();
      for (const s of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = lw * 1.75; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * sw * .26, sh + .07); c.quadraticCurveTo(s * sw * .34, sh + tor * .25, s * sw * .27, sh + tor * .42); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = lw * .9; c.stroke(); } }
    if (o.apron) blob(c, c => c.roundRect(-w1 * .72, sh + tor * .28, w1 * 1.44, tor * .85, .05), o.apron, lw); if (o.badge) { blob(c, c => c.roundRect(w1 * .2, sh + tor * .3, .09, .06, .01), '#fff', lw * .6); } }
  else if (hood) blob(c, c => c.ellipse(0, sh + .06, sw * .8, tor * .32, 0, 0, TAU), shade2(top, -.1), lw);
  o.mid && o.mid(c, { sh, sw, tor });
  if (view === 'side') arm(dir, true); else for (const s of [-1, 1]) if (over.includes(s < 0 ? 'L' : 'R') && !(o.top_ || '').includes(s < 0 ? 'L' : 'R')) arm(s, true);
  // голова
  c.save(); c.translate((o.hx || 0), sh - R * .8 + (o.hy || 0)); c.rotate((o.tilt || 0) - lean * .5); const q = o.squash || 0; c.scale(1 + q * .5, 1 - q * .5);
  o.hairBack && o.hairBack(c, R, f);
  const hg = c.createRadialGradient(-R * .3, -R * .4, R * .2, 0, 0, R * 1.05); hg.addColorStop(0, o.golova ? shade2(skin, .35) : '#fff'); hg.addColorStop(.62, skin); hg.addColorStop(1, shade2(skin, -.13));
  if (o.golova) { // своя форма: щёки шире лба, маленький подбородок, уши
    const t = (f.turn || 0) * R; for (const e of [-1, 1]) if (view !== 'side' || e === -Math.sign(t || 1)) { blob(c, c => c.ellipse(e * R * .99 - t * .14, R * .12, R * .17, R * .23, e * .15, 0, TAU), shade2(skin, -.06), lw); c.strokeStyle = shade2(skin, -.3); c.lineWidth = lw * .8; c.beginPath(); c.arc(e * R * 1.0 - t * .14, R * .12, R * .08, e > 0 ? -1.6 : 1.5, e > 0 ? 1.5 : 4.7); c.stroke(); }
    blob(c, c => { c.moveTo(0, -R); c.bezierCurveTo(R * .62, -R, R * .97, -R * .62, R * .99, -R * .05); c.bezierCurveTo(R * 1.02, R * .55, R * .62, R * .98, 0, R * .98); c.bezierCurveTo(-R * .62, R * .98, -R * 1.02, R * .55, -R * .99, -R * .05); c.bezierCurveTo(-R * .97, -R * .62, -R * .62, -R, 0, -R); }, skin, lw * 1.1, hg);
  } else blob(c, c => c.arc(0, 0, R, 0, TAU), skin, lw * 1.1, hg);
  if (view !== 'back') face(c, R, { ...f, lw }, skin);
  o.hair && o.hair(c, R, view === 'back' ? { ...f, back: 1 } : f); c.restore(); if (o.top_) for (const s of [-1, 1]) if (o.top_.includes(s < 0 ? 'L' : 'R')) arm(s, true); c.restore();
}
const shade2 = (hex, k) => hex[0] === '#' ? shade(hex, k) : hex;

export const hairYou = (c, R, f) => { if (!f.back) { c.save(); c.translate((.46 + (f.turn || 0) * .2) * R, -R * .66); c.rotate(.5); c.beginPath(); c.roundRect(-R * .2, -R * .075, R * .4, R * .15, R * .07); c.fillStyle = '#f4b183'; c.fill(); c.strokeStyle = INK; c.lineWidth = R * .032; c.stroke(); c.fillStyle = '#fbd9b8'; c.fillRect(-R * .07, -R * .06, R * .14, R * .12); c.restore(); } c.lineCap = 'round'; for (const [a, l, b] of [[-.16, .34, -.5], [.12, .42, .55]]) { c.strokeStyle = INK; c.lineWidth = R * .085; c.beginPath(); c.moveTo(a * R, -R * .98); c.quadraticCurveTo(a * R + b * R * .1, -R * (1 + l * .75), a * R + b * R * .5, -R * (1 + l)); c.stroke(); } };
export const hairMom = col => ({ hairBack: (c, R) => blob(c, c => { c.moveTo(-R * 1.05, -R * .2); c.bezierCurveTo(-R * 1.5, R * .6, -R * 1.3, R * 1.35, -R * .8, R * 1.25); c.lineTo(R * .8, R * 1.25); c.bezierCurveTo(R * 1.3, R * 1.35, R * 1.5, R * .6, R * 1.05, -R * .2); c.closePath(); }, shade(col, -.2)),
  hair: (c, R, f) => { if (f.back) { blob(c, c => { c.moveTo(-R * 1.09, 0); c.bezierCurveTo(-R * 1.2, -R * 1.4, R * 1.2, -R * 1.4, R * 1.09, 0); c.bezierCurveTo(R * 1.15, R * .8, R * .9, R * 1.05, R * .7, R * 1.0); c.quadraticCurveTo(0, R * 1.2, -R * .7, R * 1.0); c.bezierCurveTo(-R * .9, R * 1.05, -R * 1.15, R * .8, -R * 1.09, 0); c.closePath(); }, col); c.strokeStyle = shade(col, .22); c.lineWidth = R * .05; c.lineCap = 'round'; for (const k of [-.5, -.1, .35]) { c.beginPath(); c.moveTo(k * R, -R * .8); c.quadraticCurveTo(k * R * 1.5, 0, k * R * 1.4, R * .7); c.stroke(); } return; } const t = (f.turn || 0) * R * .3; blob(c, c => { c.moveTo(-R * 1.07, R * .15); c.bezierCurveTo(-R * 1.3, -R * 1.45, R * 1.3, -R * 1.45, R * 1.07, R * .15); c.bezierCurveTo(R * 1.0, -R * .3, R * .75, -R * .6, R * .3 + t, -R * .72); c.bezierCurveTo(-R * .2 + t, -R * .5, -R * .8, -R * .45, -R * 1.07, R * .15); c.closePath(); }, col); c.strokeStyle = shade(col, .3); c.lineWidth = R * .05; c.beginPath(); c.arc(0, 0, R * .98, -2.3, -1.7); c.stroke(); } });
export const hairBun = col => ({ hairBack: (c, R) => blob(c, c => c.arc(0, -R * 1.2, R * .42, 0, TAU), col), hair: (c, R, f) => { hairMom(col).hair(c, R, f); if (f.back) return; const t = (f.turn || 0) * R * .34; c.strokeStyle = '#c8453f'; c.lineWidth = R * .055; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(t + s * R * .37, R * -.02, R * .33, R * .36, 0, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(t - R * .06, -R * .05); c.lineTo(t + R * .06, -R * .05); c.stroke(); } });
