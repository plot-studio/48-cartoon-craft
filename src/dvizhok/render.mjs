// Фильм целиком: node src/dvizhok/render.mjs <страница.html> <plany.json> <выход.mp4> [проходов] [с кадра] [по кадр]
// Страница объявляет window.kadr(i, t, d, N): номер плана, секунда плана, длина плана, проходов. plany.json: { "end": 71.7, "plany": [{ "i": 0, "t": 0, "d": 1.8 }, …] }
import { serve, browser } from './server.mjs'; import fs from 'node:fs'; import { spawn } from 'node:child_process';
const [, , str, pj, out, N = 24, a0 = 0, b0 = 1e9] = process.argv, P = JSON.parse(fs.readFileSync(pj)), FPS = 25, total = Math.round(P.end * FPS), a = +a0, b = Math.min(+b0, total);
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '25', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const { s, port } = await serve(async (u, buf) => { if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }), B = await browser(`http://127.0.0.1:${port}/${str}`), t0 = Date.now();
await B.ev(`window.R=async(n,i,t,d,N)=>{kadr(i,t,d,N);const q=await new Promise(r=>S.gl.domElement.toBlob(r,'image/jpeg',.96));await fetch('/k',{method:'POST',body:q})}`);
const STEP = +(process.env.STEP || 1); // STEP=5 — каждый пятый кадр, быстрый просмотр движения
const spisok = process.env.KADRY ? process.env.KADRY.split(',').map(Number) : Array.from({ length: Math.ceil((b - a) / STEP) }, (_, i) => a + i * STEP); // KADRY=236,303 — только эти кадры
for (const n of spisok) { const T = n / FPS + .001, k = P.plany.findLast(p => p.t <= T) || P.plany[0]; await B.ev(`R(${n},${k.i},${T - k.t},${k.d},${N})`); if (n % 100 === 0) console.log(n, '/', b, ((Date.now() - t0) / 1000 / (n - a + 1)).toFixed(2), 'с/кадр'); }
ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('готово', out, spisok.length, 'кадров за', Math.round((Date.now() - t0) / 1000), 'с'); await B.close(); s.close(); process.exit(0);
