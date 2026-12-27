// Все приёмы одним роликом: node src/uroki/rolik.mjs <выход.mp4> [проходов] [номера через запятую]
import { serve, browser } from '../dvizhok/server.mjs'; import { spawn } from 'node:child_process';
const [, , out, N = 24, kakie] = process.argv, FPS = 25;
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '25', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const { s, port } = await serve(async (u, b) => { if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); }), B = await browser(`http://127.0.0.1:${port}/src/uroki/stranica.html`), t0 = Date.now(); let k = 0;
await B.ev(`window.M=document.createElement('canvas');M.width=1280;M.height=720;window.R=async(n,t,N)=>{kadr(n,t,N);const g=M.getContext('2d');g.drawImage(S.gl.domElement,0,0,1280,720);const s=n+'. '+UROKI[n][0];g.font='800 30px "Segoe UI",Arial';const w=g.measureText(s).width;g.fillStyle='rgba(251,246,236,.94)';g.beginPath();g.roundRect(22,22,w+36,52,12);g.fill();g.fillStyle='#1f1238';g.fillText(s,40,59);const q=await new Promise(r=>M.toBlob(r,'image/jpeg',.94));await fetch('/k',{method:'POST',body:q})}`);
const L = kakie ? kakie.split(',').map(Number) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
for (const n of L) { const D = await B.ev(`DLINA[${n}]`); for (let i = 0; i < D * FPS; i++, k++) await B.ev(`R(${n},${i / FPS + .001},${N})`); }
ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('готово', out, k, 'кадров за', Math.round((Date.now() - t0) / 1000), 'с'); await B.close(); s.close(); process.exit(0);
