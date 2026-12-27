// Проверка ролика глазами и числом. Нужен ffmpeg.
//   node src/dvizhok/proverka.mjs lenta rolik.mp4 out.jpg [шаг, с]      раскадровка любого ролика
//   node src/dvizhok/proverka.mjs styk  rolik.mp4 out.jpg 1.3,3.9       три кадра до и три после каждой склейки
//   node src/dvizhok/proverka.mjs mini  rolik.mp4 out.jpg [шаг, с]      кадры 168×94: понятно ли, кто и что делает
//   node src/dvizhok/proverka.mjs zamer rolik.mp4|kadr.jpg              насыщенность картинки, медиана по кадрам
import { execFileSync as ex } from 'node:child_process';
const [, , chto, f, out, p] = process.argv, ff = a => ex('ffmpeg', ['-v', 'error', '-y', ...a], { maxBuffer: 2 ** 31 }), pr = (...a) => ex('ffprobe', ['-v', 'error', ...a, '-of', 'csv=p=0', f]).toString().trim();
const dlina = () => parseFloat(pr('-show_entries', 'format=duration')) || 0;
const setka = (w, h, kol, shag) => { const n = Math.max(1, Math.ceil(dlina() / shag)); ff(['-i', f, '-vf', `fps=1/${shag}:start_time=0:round=up,scale=${w}:${h},tile=${kol}x${Math.ceil(n / kol)}:padding=6:color=white`, '-frames:v', '1', '-q:v', '2', out]); console.log(out, '— слева направо, шаг', shag, 'с, в строке', kol); };
if (chto === 'lenta') setka(384, 216, 8, +(p || .5));
else if (chto === 'mini') setka(168, 94, 10, +(p || 1));
else if (chto === 'styk') {
  const T = p.split(',').map(Number), [a, b] = pr('-select_streams', 'v', '-show_entries', 'stream=r_frame_rate').split('/').map(Number), fps = a / (b || 1);
  const F = T.map((t, i) => `[${i}:v]trim=end_frame=6,scale=480:270,tile=6x1:padding=6:color=white[s${i}]`).join(';') + ';' + T.map((_, i) => `[s${i}]`).join('') + (T.length > 1 ? `vstack=inputs=${T.length}` : 'null');
  ff([...T.flatMap(t => ['-ss', String(Math.max(0, (Math.round(t * fps) - 3) / fps - .001)), '-i', f]), '-filter_complex', F, '-frames:v', '1', '-q:v', '2', out]); console.log(out, '— строка на склейку, стык посередине');
} else if (chto === 'zamer') {
  const W = 320, H = 180, n = W * H, d = dlina(), B = ff(['-i', f, '-vf', `${d > 1 ? 'fps=2,' : ''}scale=${W}:${H}:flags=area`, '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-']), R = [];
  for (let o = 0; o + n * 3 <= B.length; o += n * 3) { const Y = new Float32Array(n), q = new Uint32Array(512); let sat = 0, yar = 0, kr = 0;
    for (let i = 0; i < n; i++) { const r = B[o + i * 3], g = B[o + i * 3 + 1], b = B[o + i * 3 + 2], mx = Math.max(r, g, b); Y[i] = .299 * r + .587 * g + .114 * b; yar += Y[i] / 255; sat += mx ? (mx - Math.min(r, g, b)) / mx : 0; q[(r >> 5) << 6 | (g >> 5) << 3 | b >> 5]++; }
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) { const i = y * W + x; if (Math.abs(Y[i] - Y[i + 1]) > 24 || Math.abs(Y[i] - Y[i + W]) > 24) kr++; }
    R.push([100 * kr / n, q.filter(v => v > n / 1000).length, 100 * sat / n, 100 * yar / n]); }
  const med = k => { const a = R.map(r => r[k]).sort((a, b) => a - b); return a[a.length >> 1].toFixed(0); };
  console.log(`кадров ${R.length}: резких краёв ${med(0)} %, цветов ${med(1)}, насыщенность ${med(2)} %, яркость ${med(3)} %`);
} else console.log('lenta | styk | mini | zamer — порядок вызова в начале файла');
