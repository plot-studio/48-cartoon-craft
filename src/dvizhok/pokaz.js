// Подключение своих планов к съёмке: window.kadr для render.mjs, window.list для snimok.mjs.
// pokaz(PLANY) — PLANY: [['Название', функция(t, d), длина], …]. Функция может вернуть { kamera: q => … } для смаза.
import * as S from './scena.js';
export function pokaz(PLANY) {
  const kadr = (i, t, d = PLANY[i][2], N = 24) => { S.kuklaBegin(); S.snimi(+N, PLANY[i][1](t, d) || {}); return 'ок'; };
  // list([0, 1], 20, 6): планы, проходов, кадров на план. Строка листа — один план
  const list = (nomera = PLANY.map((_, i) => i), N = 16, n = 6) => {
    const w = 480, h = 270, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w * n; c.height = (h + 30) * nomera.length; g.fillStyle = '#fbf6ec'; g.fillRect(0, 0, c.width, c.height);
    nomera.forEach((i, y) => { for (let k = 0; k < n; k++) { const d = PLANY[i][2], t = d * (k + .5) / n; kadr(i, t, d, N); g.drawImage(S.gl.domElement, k * w, y * (h + 30), w, h); g.fillStyle = '#1f1238'; g.font = '700 18px "Segoe UI",Arial'; g.fillText(`${i} · ${PLANY[i][0]} · ${t.toFixed(2)} с`, k * w + 6, y * (h + 30) + h + 21); } });
    window.LIST = c; return 'ок'; };
  Object.assign(window, { S, kadr, list, PLANY, gotovo: 1 });
}
