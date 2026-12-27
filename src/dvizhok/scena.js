// Движок: каждый кадр — среднее многих проходов с дрожащими солнцем, небом, лампой и объективом.
// Отсюда настоящие мягкие тени, затенение в углах, размытие по глубине и сглаживание — на любой видеокарте.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE };
export const W = 1920, H = 1080;
export const rnd = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const R2 = (i, k) => { const g = [0.7548776662466927, 0.5698402909980532, 0.8191725133961645, 0.6710436067037893, 0.5497004779019703, 0.9120, 0.3819660, 0.2360680]; return (0.5 + g[k % 8] * (i + 1) + k * .137) % 1; };

export const gl = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
gl.setSize(W, H, false); gl.setPixelRatio(1); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.shadowMap.autoUpdate = true; gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping;
gl.domElement.id = 'c'; document.body.appendChild(gl.domElement);

export function tex(w, h, draw, rx = 1, ry = 1, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
export const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
export const T = { // нарисованные кодом поверхности
  planks(h, s, l, n = 6, seed = 1) { return (c, w, H) => { const r = rnd(seed), k = H / n; for (let i = 0; i < n; i++) { let x = -r() * w * .6; while (x < w) { const L = w * (.45 + r() * .4), dl = (r() - .5) * 9, dh = (r() - .5) * 6; c.fillStyle = hsl(h + dh, s, l + dl); c.fillRect(x, i * k, L, k); c.save(); c.beginPath(); c.rect(x, i * k, L, k); c.clip();
      for (let j = 0; j < 16; j++) { const y = i * k + r() * k, a = r() * 6; c.strokeStyle = hsl(h - 4, s + 4, l + dl - 9 - r() * 7, .16 + r() * .2); c.lineWidth = .7 + r() * 2.2; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + L * .3, y + a, x + L * .6, y - a, x + L, y + (r() - .5) * 5); c.stroke(); } if (r() < .45) { const kx = x + L * r(), ky = i * k + k * (.3 + r() * .4); for (let q = 3; q > 0; q--) { c.strokeStyle = hsl(h - 6, s, l + dl - 16, .35); c.lineWidth = 1.4; c.beginPath(); c.ellipse(kx, ky, q * 5, q * 2.6, 0, 0, 7); c.stroke(); } }
      c.restore(); c.fillStyle = hsl(h, s, l - 26, .75); c.fillRect(x + L - 1.5, i * k, 2.5, k); c.fillStyle = hsl(h, s, l + 14, .35); c.fillRect(x, i * k + 2, L, 1.6); x += L; } c.fillStyle = hsl(h, s, l - 28, .8); c.fillRect(0, (i + 1) * k - 2.4, w, 2.8); } }; },
  noise(h, s, l, amp = 5, seed = 2, n = 5000) { return (c, w, H) => { const r = rnd(seed); c.fillStyle = hsl(h, s, l); c.fillRect(0, 0, w, H); for (let i = 0; i < n; i++) { const q = 1 + r() * r() * w * .05; c.fillStyle = hsl(h + (r() - .5) * 8, s, l + (r() - .5) * amp * 2, .16); c.beginPath(); c.arc(r() * w, r() * H, q, 0, 7); c.fill(); } }; },
  tiles(h, s, l, n = 4, seed = 3, h2, s2, l2) { return (c, w, H) => { const r = rnd(seed), k = w / n; c.fillStyle = hsl(h, s * .4, l - 22); c.fillRect(0, 0, w, H); for (let y = 0; y < H / k; y++) for (let x = 0; x < n; x++) { const alt = h2 !== undefined && (x + y) % 2, dl = (r() - .5) * 6, a = k * .025; c.fillStyle = alt ? hsl(h2, s2, l2 + dl) : hsl(h, s, l + dl); c.beginPath(); c.roundRect(x * k + a, y * k + a, k - 2 * a, k - 2 * a, k * .05); c.fill(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = k * .018; c.beginPath(); c.moveTo(x * k + a * 3, (y + 1) * k - a * 4); c.lineTo(x * k + a * 3, y * k + a * 3); c.lineTo((x + 1) * k - a * 4, y * k + a * 3); c.stroke(); for (let j = 0; j < 12; j++) { c.fillStyle = hsl(h, s, l - 12, .12); c.beginPath(); c.arc(x * k + r() * k, y * k + r() * k, 1 + r() * k * .05, 0, 7); c.fill(); } } }; },
  stripes(a, b, n = 6, motif) { return (c, w, H) => { c.fillStyle = a; c.fillRect(0, 0, w, H); c.fillStyle = b; const k = w / n; for (let i = 0; i < n; i += 2) c.fillRect(i * k, 0, k, H); c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < n; i++) c.fillRect(i * k - 1, 0, 2, H); if (motif) for (let i = 1; i < n; i += 2) for (let y = 0; y < 4; y++) motif(c, (i + .5) * k, (y + (i % 4 === 1 ? .25 : .75)) * H / 4, k * .3); }; },
  bricks(h, s, l, n = 4, seed = 5) { return (c, w, H) => { const r = rnd(seed), kh = H / (n * 2), kw = w / n; c.fillStyle = hsl(h, s * .3, l + 18); c.fillRect(0, 0, w, H); for (let y = 0; y < n * 2; y++) for (let x = -1; x <= n; x++) { c.fillStyle = hsl(h + (r() - .5) * 8, s, l + (r() - .5) * 12); c.beginPath(); c.roundRect((x + (y % 2) * .5) * kw + 3, y * kh + 3, kw - 6, kh - 6, 5); c.fill(); } }; },
  quilt(cols, n = 6, seed = 6) { return (c, w, H) => { const r = rnd(seed), k = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { c.fillStyle = cols[Math.floor(r() * cols.length)]; c.fillRect(x * k, y * k, k, k); const m = Math.floor(r() * 3); c.fillStyle = 'rgba(255,255,255,.35)'; if (m === 0) for (let i = 0; i < 9; i++) { c.beginPath(); c.arc((x + .2 + (i % 3) * .3) * k, (y + .2 + Math.floor(i / 3) * .3) * k, k * .05, 0, 7); c.fill(); } if (m === 1) for (let i = 0; i < 4; i++) c.fillRect(x * k, (y + i / 4 + .06) * k, k, k * .08); c.setLineDash([k * .06, k * .05]); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = k * .022; c.strokeRect((x + .04) * k, (y + .04) * k, k * .92, k * .92); c.setLineDash([]); } }; },
};
const matCache = new Map();
export function mat(o) { if (o.isMaterial) return o; const { map, color = '#ffffff', rough = .8, metal = 0, emis, ei = 1, bump, bs = 1, side, op } = typeof o === 'string' ? { color: o } : o; const key = [map?.uuid, color, rough, metal, emis, ei, bump?.uuid, bs, side, op].join(); if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial({ map: map || null, color, roughness: rough, metalness: metal, emissive: emis || '#000', emissiveIntensity: emis ? ei : 0, bumpMap: bump || null, bumpScale: bs, side: side === 2 ? THREE.DoubleSide : THREE.FrontSide, transparent: op !== undefined, opacity: op ?? 1 })); return matCache.get(key); }

export class Mesto { // место действия: сборщик предметов
  constructor(o = {}) { this.g = new THREE.Group(); this.o = o; this.st = this.g; }
  part(name) { const g = this[name] = new THREE.Group(); this.g.add(g); this.st = g; return this; }
  add(geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const q = new THREE.Mesh(geo, mat(m)); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = q.receiveShadow = true; this.st.add(q); return q; }
  box(w, h, d, m, x, y, z, r = .015, ry = 0, rx = 0, rz = 0) { r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const g = r > .001 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d); if (typeof m === 'object' && m.map && m.uv) uvBox(g, m.uv); return this.add(g, m, x, y + h / 2, z, rx, ry, rz); }
  cyl(r1, r2, h, m, x, y, z, seg = 24, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y + h / 2, z, rx, ry, rz); }
  ball(r, m, x, y, z, sy = 1) { const q = this.add(new THREE.SphereGeometry(r, 28, 20), m, x, y, z); q.scale.y = sy; return q; }
  lathe(pts, m, x, y, z, seg = 32) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg), m, x, y, z); }
  tor(R, r, m, x, y, z, rx = 0, ry = 0, arc = 7) { return this.add(new THREE.TorusGeometry(R, r, 12, 40, Math.min(arc, Math.PI * 2)), m, x, y, z, rx, ry); }
  plane(w, h, m, x, y, z, rx = 0, ry = 0, rz = 0) { const q = this.add(new THREE.PlaneGeometry(w, h), m, x, y, z, rx, ry, rz); q.castShadow = false; return q; }
  tube(pts, r, m) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 40, r, 8), m); }
  merge() { // склеить неподвижное по материалам — в разы меньше вызовов
    const walk = g => { const by = new Map(), rest = []; for (const c of [...g.children]) { if (c.isGroup) { walk(c); rest.push(c); continue; } if (!c.isMesh || c.userData.live) { rest.push(c); continue; } c.updateMatrix(); const k = c.material.uuid + c.castShadow; if (!by.has(k)) by.set(k, []); by.get(k).push(c); }
      for (const l of by.values()) { const gs = l.map(c => { const q = (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone()).applyMatrix4(c.matrix); for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(n)) q.deleteAttribute(n); return q; }); const m = new THREE.Mesh(mergeGeometries(gs), l[0].material); m.castShadow = l[0].castShadow; m.receiveShadow = true; l.forEach(c => g.remove(c)); g.add(m); } }; walk(this.g); return this; }
}
function uvBox(g, s) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay > ax && ay > az) u.setXY(i, p.getX(i) / s, p.getZ(i) / s); else if (ax > az) u.setXY(i, p.getZ(i) / s, p.getY(i) / s); else u.setXY(i, p.getX(i) / s, p.getY(i) / s); } }
export const live = m => { m.userData.live = 1; return m; };

export const scene = new THREE.Scene(); export const cam = new THREE.PerspectiveCamera(35, W / H, .05, 120);
const lamp = (cls, size) => { const l = cls === 's' ? new THREE.SpotLight('#fff', 1, 0, .9, .6, 1.6) : new THREE.DirectionalLight('#fff', 1); l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.bias = -.0006; l.shadow.normalBias = .018; scene.add(l, l.target); return l; };
const sun = lamp('d', 2048), sky = lamp('d', 1024), spot = lamp('s', 1024), hemi = new THREE.HemisphereLight('#fff', '#fff', .3); scene.add(hemi); sky.shadow.normalBias = .03;

const kp = []; let kn = 0; // пул плоских кукол
export function kuklaBegin() { for (const k of kp) k.m.visible = false; kn = 0; }
export function kukla(x, y, z, w, h, draw, o = {}) { // плоскость w×h, низ на 7 см ниже точки опоры
  let k = kp[kn++]; if (!k) { const c = document.createElement('canvas'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; const mt = new THREE.MeshBasicMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide }), m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mt); m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: .5, side: THREE.DoubleSide }); scene.add(m); kp.push(k = { c, t, m }); }
  const b = o.base ?? .07, d = cam.position.distanceTo(new THREE.Vector3(x, y + h / 2, z)), den = Math.min(1700 / Math.max(w, h), 1.35 * H / (2 * Math.tan(cam.fov * Math.PI / 360) * Math.max(.25, d - .1)) * (o.den || 1));
  const cw = Math.max(8, Math.ceil(w * den)), ch = Math.max(8, Math.ceil(h * den)); if (k.c.width !== cw || k.c.height !== ch) { k.c.width = cw; k.c.height = ch; k.t.dispose(); }
  const c = k.c.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cw, ch); c.setTransform(den, 0, 0, den, cw / 2, ch - b * den); draw(c); k.t.needsUpdate = true;
  k.m.visible = true; k.m.scale.set(w, h, 1); k.m.position.set(x, y + h / 2 - b, z); k.m.rotation.set(o.rx || 0, o.ry ?? Math.atan2(cam.position.x - x, cam.position.z - z), o.rz || 0); k.m.material.color.set(o.tint || svet.tint || '#fff').multiplyScalar(o.gain || svet.gain || 1.08); k.m.castShadow = o.shadow !== false; k.m.renderOrder = o.order || 0; return k.m; }

export let svet = {}; let cur = null;
export function mesto(m) { if (cur !== m) { if (cur) scene.remove(cur.g); scene.add(m.g); cur = m; } }
export function light(o) { svet = o; }

const fq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), fs = new THREE.Scene(), fc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); fs.add(fq); fq.frustumCulled = false;
const V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }), acc = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false }), b1 = new THREE.WebGLRenderTarget(W / 4, H / 4, { type: THREE.HalfFloatType, depthBuffer: false }), b2 = b1.clone();
const mAdd = new THREE.ShaderMaterial({ uniforms: { t: { value: rt.texture }, k: { value: 1 } }, vertexShader: V, fragmentShader: 'uniform sampler2D t;uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(6.))*k,1.);}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false, transparent: true });
const mBlur = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } }, vertexShader: V, fragmentShader: 'uniform sampler2D t;uniform vec2 d;uniform float th;varying vec2 u;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/32.);vec3 c=texture2D(t,u+d*float(i)).rgb;s+=max(c-th,0.)*g;w+=g;}gl_FragColor=vec4(s/w,1.);}', depthTest: false });
const mOut = new THREE.ShaderMaterial({ uniforms: { t: { value: acc.texture }, b: { value: b1.texture }, e: { value: 1 }, vig: { value: .25 }, sat: { value: 1.1 }, lift: { value: new THREE.Color(0, 0, 0) }, fade: { value: 0 }, gl: { value: .6 } }, vertexShader: V, fragmentShader: `uniform sampler2D t,b;uniform float e,vig,sat,fade,gl;uniform vec3 lift;varying vec2 u;
vec3 sh(vec3 x){vec3 a=vec3(.8);vec3 y=a+(1.-a)*(1.-exp(-1.7*(x-a)/(1.-a)));return mix(x,y,step(a,x));}
void main(){vec3 c=texture2D(t,u).rgb*e+texture2D(b,u).rgb*gl;vec2 q=(u-.5)*vec2(1.,.8);c*=1.-vig*smoothstep(.12,.55,dot(q,q)*2.2);c=sh(c);float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,sat),0.);c=c+lift*(1.-c)*(1.-l);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c*(1.-fade),1.);}`, depthTest: false });
const pass = (m, to) => { fq.material = m; gl.setRenderTarget(to); gl.render(fs, fc); };

export function camera(p, look, fov = 35, o = {}) { cam.fov = fov; cam.position.set(...p); cam.up.set(Math.sin(o.roll || 0), Math.cos(o.roll || 0), 0); cam.lookAt(...look); cam.focus_ = o.focus ?? cam.position.distanceTo(new THREE.Vector3(...look)); if (o.fp) cam.focus_ = new THREE.Vector3(...o.fp).sub(cam.position).dot(new THREE.Vector3(...look).sub(cam.position).normalize()); cam.ap = o.ap ?? .02; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const neba = new Map(); function nebo(a, b) { if (!b) return new THREE.Color(a); const k = a + b; if (!neba.has(k)) neba.set(k, tex(4, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(.75, b); c.fillStyle = g; c.fillRect(0, 0, w, h); })); return neba.get(k); }
export function snimi(N = 24, o = {}) {
  const S = { sun: '#fff2dc', sunI: 3, sunDir: [-1, 1.6, 1], sunR: .05, sky: '#dfeaff', skyI: 1.6, hemi: '#fff4e4', ground: '#c9a27a', hemiI: .5, area: 5, center: [0, 0, 0], bg: '#bfe3ff', spotI: 0, ...svet }, C = new THREE.Vector3(...S.center);
  scene.background = S.bg ? nebo(S.bg, S.bg2) : null; hemi.color.set(S.hemi); hemi.groundColor.set(S.ground); hemi.intensity = S.hemiI;
  const sd = new THREE.Vector3(...S.sunDir).normalize(), up = Math.abs(sd.y) > .95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), sx = new THREE.Vector3().crossVectors(up, sd).normalize(), sy = new THREE.Vector3().crossVectors(sd, sx);
  sun.visible = S.sunI > 0; sun.color.set(S.sun); sun.intensity = S.sunI; sky.color.set(S.sky); spot.visible = S.spotI > 0; if (S.spotI) { spot.color.set(S.spot || '#ffd59a'); spot.intensity = S.spotI; spot.angle = S.spotA || 1; spot.penumbra = .7; }
  for (const l of [sun, sky]) { const a = S.area, q = l.shadow.camera; if (q.right !== a) { q.left = q.bottom = -a; q.right = q.top = a; q.near = .1; q.far = 40; q.updateProjectionMatrix(); } }
  const P = cam.position.clone(), Q = cam.quaternion.clone(), cx = new THREE.Vector3(1, 0, 0).applyQuaternion(Q), cy = new THREE.Vector3(0, 1, 0).applyQuaternion(Q), cz = new THREE.Vector3(0, 0, -1).applyQuaternion(Q), foc = P.clone().addScaledVector(cz, cam.focus_);
  gl.setRenderTarget(acc); gl.setClearColor(0, 1); gl.clear(); gl.autoClear = true;
  for (let i = 0; i < N; i++) {
    if (o.kamera) { o.kamera((i + .5) / N); P.copy(cam.position); Q.copy(cam.quaternion); cx.set(1, 0, 0).applyQuaternion(Q); cy.set(0, 1, 0).applyQuaternion(Q); } // смаз: у каждого прохода своё положение камеры внутри одного кадра
    const r1 = Math.sqrt(R2(i, 0)), a1 = R2(i, 1) * 6.2832; sun.position.copy(C).addScaledVector(sd, 18).addScaledVector(sx, r1 * Math.cos(a1) * S.sunR * 18).addScaledVector(sy, r1 * Math.sin(a1) * S.sunR * 18); sun.target.position.copy(C);
    const z = Math.sqrt(1 - R2(i, 2) * .94), a2 = R2(i, 3) * 6.2832, rr = Math.sqrt(1 - z * z); let dx = rr * Math.cos(a2), dz = rr * Math.sin(a2); if (S.front && dz * S.front < 0) dz = -dz; sky.position.copy(C).add(new THREE.Vector3(dx, z, dz).multiplyScalar(16)); sky.target.position.copy(C); sky.intensity = S.skyI;
    if (S.spotI) { const r = Math.sqrt(R2(i, 6)) * (S.spotR || .08), a = R2(i, 7) * 6.2832; spot.position.set(S.spotP[0] + r * Math.cos(a), S.spotP[1], S.spotP[2] + r * Math.sin(a)); spot.target.position.set(...S.spotT); }
    const r3 = Math.sqrt(R2(i, 4)) * cam.ap, a3 = R2(i, 5) * 6.2832, ox = r3 * Math.cos(a3), oy = r3 * Math.sin(a3); cam.position.copy(P).addScaledVector(cx, ox).addScaledVector(cy, oy); cam.quaternion.copy(Q); cam.updateMatrixWorld();
    const h = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.focus_, jx = R2(i, 1) - .5, jy = R2(i, 2) - .5; cam.setViewOffset(W, H, jx - ox / h * H, jy + oy / h * H, W, H);
    gl.setRenderTarget(rt); gl.render(scene, cam); gl.autoClear = false; mAdd.uniforms.k.value = 1 / N; pass(mAdd, acc); gl.autoClear = true;
  }
  cam.clearViewOffset(); cam.position.copy(P); cam.quaternion.copy(Q);
  mBlur.uniforms.t.value = acc.texture; mBlur.uniforms.th.value = S.bloomT ?? .85; mBlur.uniforms.d.value.set(1.6 / (W / 4), 0); pass(mBlur, b2); mBlur.uniforms.t.value = b2.texture; mBlur.uniforms.th.value = 0; mBlur.uniforms.d.value.set(0, 1.6 / (H / 4)); pass(mBlur, b1);
  const u = mOut.uniforms; u.e.value = S.exp || 1; u.vig.value = S.vig ?? .28; u.sat.value = S.sat || 1.12; u.lift.value.set(S.lift || '#000'); u.fade.value = o.fade || 0; u.gl.value = S.glow ?? .55; pass(mOut, null);
}
