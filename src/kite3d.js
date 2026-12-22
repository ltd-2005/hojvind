// All 3D kites. One WebGL renderer draws every view on the page and hands finished frames to each canvas.
// Nothing is drawn unless a view changed and is on screen.
import * as THREE from 'three';

/** Drop a GLB in public/models/ and name it here to replace a drawn kite, e.g. { diamond: 'models/skarv.glb' } */
export const MODEL_FILES = {};

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const mir = (pts) => pts.map(([x, y]) => [-x, y]).reverse();
const both = (pts, c) => [[pts, c], [mir(pts), c]];
// Panels are flat outlines; `bow` bends them back from the centre line. c = index into the kite's colours.
const SHAPES = {
  diamond: { bow: 0.2, billow: 0.09, scale: 1, panels: [
    ...both([[0, 2.1], [0, 0.72], [-0.74, 0.72], [-0.74, 1.46]], 0), ...both([[-0.74, 1.46], [-0.74, 0.72], [-1.5, 0.72]], 1),
    ...both([[-1.5, 0.72], [-0.74, 0.72], [-0.74, -0.68]], 0), ...both([[-0.74, 0.72], [0, 0.72], [0, -0.45], [-0.74, -0.2]], 1),
    ...both([[-0.74, -0.2], [0, -0.45], [0, -0.95], [-0.74, -0.68]], 3), [[[-0.74, -0.68], [0, -0.95], [0, -2.1]], 2], [[[0, -0.95], [0.74, -0.68], [0, -2.1]], 2]],
    spars: [[[0, 2.16], [0, -2.16]], [[-1.56, 0.72], [1.56, 0.72]]], bridle: [[0, 1.2], [0, -1.1]], tails: [[-0.05, -2.1], [0.05, -2.1]], tail: 3.6 },
  delta: { bow: 0.17, billow: 0.12, scale: 0.86, panels: [
    ...both([[0, 1.5], [0, -0.75], [-0.75, -0.95], [-0.75, 0.62]], 0), ...both([[-0.75, 0.62], [-0.75, -0.95], [-1.6, -0.75], [-1.6, -0.37]], 1), ...both([[-1.6, -0.37], [-1.6, -0.75], [-2.55, -1.48]], 2)],
    spars: [[[0, 1.54], [0, -0.8]], [[0, 1.5], [-2.55, -1.48]], [[0, 1.5], [2.55, -1.48]], [[-1.3, -0.02], [1.3, -0.02]]], keel: 3, bridle: null, tails: [[-0.75, -0.95], [0.75, -0.95]], tail: 1.6 },
  rokkaku: { bow: 0.24, billow: 0.07, scale: 0.97, panels: [
    ...both([[0, 2.1], [0, 1.2], [-1.45, 1.2]], 0), ...both([[-1.45, 1.2], [0, 1.2], [0, 0.45], [-1.45, 0.45]], 1), ...both([[-1.45, 0.45], [0, 0.45], [0, -0.05], [-1.45, -0.05]], 2),
    ...both([[-1.45, -0.05], [0, -0.05], [0, -1.2], [-1.45, -1.2]], 1), ...both([[-1.45, -1.2], [0, -1.2], [0, -2.1]], 0)],
    spars: [[[0, 2.16], [0, -2.16]], [[-1.52, 1.2], [1.52, 1.2]], [[-1.52, -1.2], [1.52, -1.2]]], bridle: [[-0.6, 1.2], [0.6, 1.2], [-0.6, -1.2], [0.6, -1.2]], tails: [], tail: 0 },
  sled: { bow: -0.3, billow: 0.16, scale: 1, panels: [
    ...both([[0, 1.7], [0, -1.7], [-0.45, -1.7], [-0.45, 1.7]], 0), ...both([[-0.45, 1.7], [-0.45, -1.7], [-0.9, -1.7], [-0.9, 1.7]], 1), ...both([[-0.9, 1.7], [-0.9, -1.7], [-1.65, 0.55]], 2)],
    spars: [[[-0.9, 1.75], [-0.9, -1.75]], [[0.9, 1.75], [0.9, -1.75]]], bridle: [[-1.65, 0.55], [1.65, 0.55]], tails: [[-0.9, -1.7], [0.9, -1.7]], tail: 1.9 },
  stunt: { bow: 0.1, billow: 0.1, scale: 0.9, panels: [
    ...both([[0, 1.35], [0, -0.55], [-0.6, -0.75], [-0.6, 0.72]], 0), ...both([[-0.6, 0.72], [-0.6, -0.75], [-1.15, -0.6], [-1.15, 0.1]], 1), ...both([[-1.15, 0.1], [-1.15, -0.6], [-1.42, -0.66], [-1.42, -0.2]], 3), ...both([[-1.42, -0.2], [-1.42, -0.66], [-2.6, -1.5]], 2)],
    spars: [[[0, 1.4], [0, -0.6]], [[0, 1.38], [-2.6, -1.5]], [[0, 1.38], [2.6, -1.5]], [[-1.1, 0.12], [1.1, 0.12]], [[-0.45, 0.88], [0.45, 0.88]]], bridle: [[-0.9, 0.1], [0.9, 0.1]], two: true, tails: [], tail: 0 },
  box: { scale: 1 },
};

function subdivide(tris, n) { // each corner carries w: 1 at the panel's middle, 0 on its edge
  for (; n > 0; n--) { const out = []; for (const [a, b, c] of tris) { const m = (p, q) => p.map((v, i) => (v + q[i]) / 2), ab = m(a, b), bc = m(b, c), ca = m(c, a); out.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]); } tris = out; }
  return tris;
}
function panelGeometry(pts, place) {
  // Outlines must run anticlockwise, or the shadow offset points the wrong way and the cloth shades itself.
  if (pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) pts = [...pts].reverse();
  const n = pts.length, mid = [0, 1, 2].map((i) => pts.reduce((s, p) => s + (p[i] || 0), 0) / n), tris = [];
  pts.forEach((p, i) => { const q = pts[(i + 1) % n]; tris.push([[...mid, 1], [p[0], p[1], p[2] || 0, 0], [q[0], q[1], q[2] || 0, 0]]); });
  const map = new Map(), pos = [], uv = [], idx = [];
  for (const t of subdivide(tris, 3)) for (const v of t) { const k = v.slice(0, 3).map((x) => x.toFixed(4)).join(); if (!map.has(k)) { map.set(k, pos.length / 3); const w = place(v[0], v[1], v[2], v[3]); pos.push(w.x, w.y, w.z); uv.push(v[0] + v[2], v[1]); } idx.push(map.get(k)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const tube = (pts, r, seg = 24) => new THREE.TubeGeometry(pts.length === 2 ? new THREE.LineCurve3(...pts) : new THREE.CatmullRomCurve3(pts), pts.length === 2 ? 1 : seg, r, 7);

let weaveTex;
function weave() { // ripstop: a fine grid of thicker threads
  if (weaveTex) return weaveTex; const s = 64, d = new Uint8Array(s * s * 4);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const g = x % 16 < 2 || y % 16 < 2, v = (g ? 232 : 251) + ((x + y) % 2 ? 4 : -4); d.set([v, v, v, 255], (y * s + x) * 4); }
  weaveTex = new THREE.DataTexture(d, s, s); weaveTex.wrapS = weaveTex.wrapT = THREE.RepeatWrapping; weaveTex.repeat.set(5, 5); weaveTex.magFilter = THREE.LinearFilter; weaveTex.minFilter = THREE.LinearMipmapLinearFilter; weaveTex.generateMipmaps = true; weaveTex.anisotropy = 8; weaveTex.needsUpdate = true; return weaveTex;
}
const cloth = (color) => { // cloth glows a little when the light is behind it
  const m = new THREE.MeshStandardMaterial({ color, map: weave(), roughness: 0.62, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS > 0
    reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * max(0.0, dot(-normal, directionalLights[0].direction)) * 0.2;
    #endif`); };
  m.customProgramCacheKey = () => 'cloth'; return m;
};
const dark = () => new THREE.MeshStandardMaterial({ color: '#1d2126', roughness: 0.45 });

export function makeKite(shape, colors) {
  const root = new THREE.Group(), S = SHAPES[shape], parts = [], mats = [0, 1, 2, 3, 4].map((i) => cloth(colors[i])), rod = dark(), wood = new THREE.MeshStandardMaterial({ color: '#c9924f', roughness: 0.7 }), thread = new THREE.MeshStandardMaterial({ color: '#fff8ea', roughness: 0.9 });
  root.userData = { mats, parts, tails: [], shape };
  const add = (geo, mat, dir, name) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.name = name; root.add(m); parts.push({ m, dir }); return m; };
  if (shape === 'box') {
    const a = 0.95, zc = [[1.95, 0.75], [-0.75, -1.95]], cs = [[-a, 0], [0, a], [a, 0], [0, -a]];
    zc.forEach(([t, b], cell) => cs.forEach((p, i) => { const q = cs[(i + 1) % 4], h = (t + b) / 2 + 0.16;
      add(panelGeometry([[p[0], t, p[1]], [q[0], t, q[1]], [q[0], h, q[1]], [p[0], h, p[1]]], V), mats[cell ? 0 : i % 2 ? 1 : 0], V((p[0] + q[0]) * 0.7, cell ? -0.5 : 0.5, (p[1] + q[1]) * 0.7), 'cell');
      add(panelGeometry([[p[0], h, p[1]], [q[0], h, q[1]], [q[0], b, q[1]], [p[0], b, p[1]]], V), mats[cell ? 3 : 0], V((p[0] + q[0]) * 0.9, cell ? -0.8 : 0.2, (p[1] + q[1]) * 0.9), 'cell'); }));
    cs.forEach((p) => add(tube([V(p[0], 2.1, p[1]), V(p[0], -2.1, p[1])], 0.035), wood, V(p[0] * 0.4, 0, p[1] * 0.4), 'spar'));
    [1.35, -1.35].forEach((y) => { add(tube([V(-a, y, 0), V(a, y, 0)], 0.025), wood, V(0, 0, 0), 'spar'); add(tube([V(0, y, -a), V(0, y, a)], 0.025), wood, V(0, 0, 0), 'spar'); });
    root.scale.setScalar(S.scale); return root;
  }
  const bow = (x) => -S.bow * Math.abs(x) ** 1.7;
  const place = (x, y, z, w = 0) => V(x, y, bow(x) - S.billow * w * (2 - w) + z);
  const sewn = new Set();
  S.panels.forEach(([pts, c], i) => { const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    add(panelGeometry(pts, place), mats[c], V(mx * 0.85, my * 0.42, 0.5 + (i >> 1) % 4 * 0.34), 'panel');
    pts.forEach((p, j) => { const q = pts[(j + 1) % pts.length]; if (p[0] + q[0] > 0 && !(p[0] === 0 && q[0] === 0)) return; // seams once per side
      const edge = [p, q].map((v) => v.map((n) => n.toFixed(2)).join()).sort().join('|'); if (sewn.has(edge)) return; sewn.add(edge); // neighbours share an edge, so sew it once; partly shared ones get their own height
      const seg = Array.from({ length: 19 }, (_, k) => { const t = k / 18, v = place(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, 0.02 + i * 0.005); return v; });
      for (const s of p[0] === 0 && q[0] === 0 ? [1] : [1, -1]) { const o = add(tube(seg.map((v) => V(v.x * s, v.y, v.z)), 0.013, 18), mats[c], V(mx * 0.85 * s, my * 0.42, 0.5 + (i >> 1) % 4 * 0.34), 'seam'); o.castShadow = false; } }); });
  S.spars.forEach(([a, b], i) => { const pts = Array.from({ length: 13 }, (_, k) => { const t = k / 12, x = a[0] + (b[0] - a[0]) * t; return V(x, a[1] + (b[1] - a[1]) * t, bow(x) - 0.055 - S.billow * 0.35); });
    const dir = V(0, i ? 0.35 : 0, -0.9 - i * 0.55); add(tube(pts, i ? 0.034 : 0.042), i ? rod : wood, dir, 'spar');
    [pts[0], pts[12]].forEach((p) => { const c = add(new THREE.CapsuleGeometry(0.045, 0.05, 4, 10), rod, dir, 'cap'); c.position.copy(p); c.userData.home = p.clone(); c.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2; }); });
  if (S.keel !== undefined) { const k = (x, y, z) => V(x, y, z); add(panelGeometry([[0, 0.95, 0], [0, -0.5, 0], [0, 0.05, 0.95]], k), mats[S.keel], V(0, 0, 1.2), 'keel'); }
  const tow = S.keel !== undefined ? V(0, 0.05, 0.95) : V(0, S.bridle[0][1] * 0.35, 1.25); root.userData.tow = tow;
  if (S.bridle) (S.two ? [[S.bridle[0], V(-0.9, 0, 0.9)], [S.bridle[1], V(0.9, 0, 0.9)]] : S.bridle.map((b) => [b, tow])).forEach(([b, t]) => { const o = add(tube([place(b[0], b[1], 0), t], 0.0085), thread, V(0, 0, 1.6), 'line'); o.castShadow = false; });
  S.tails.forEach(([x, y], i) => { const N = 46, g = new THREE.BufferGeometry(), pos = new Float32Array(N * 6), idx = [], uv = new Float32Array(N * 4);
    for (let k = 0; k < N; k++) { uv.set([0, k * 0.1, 0.2, k * 0.1], k * 4); if (k < N - 1) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = add(g, i ? mats[3] : mats[4], V(0, -0.9, 0), 'tail'); m.frustumCulled = false; root.userData.tails.push({ m, x, y, z: bow(x), i, len: S.tail }); });
  setTail(root, 0, 0); root.scale.setScalar(S.scale); return root;
}
/** Tails are a pure function of phase and pull, so any scroll position always looks the same. */
function setTail(kite, phase, pull) {
  for (const t of kite.userData.tails) { const a = t.m.geometry.attributes.position, N = a.count / 2;
    for (let k = 0; k < N; k++) { const u = k / (N - 1), s = u * t.len, amp = 0.34 * Math.min(1, u * 2.2), ph = phase + t.i * 1.9, x = t.x + (t.i ? 1 : -1) * u * 0.45 + Math.sin(s * 2.3 - ph) * amp + pull * u * u * 1.6, y = t.y - s * (0.86 - Math.abs(pull) * 0.2) + Math.cos(s * 3.1 - ph) * 0.09 * u, z = t.z + Math.cos(s * 1.9 - ph * 0.8) * amp * 0.8, tw = s * 1.5 - ph * 0.7, w = 0.105 * (1 - u * 0.35);
      a.setXYZ(k * 2, x - Math.cos(tw) * w, y, z - Math.sin(tw) * w); a.setXYZ(k * 2 + 1, x + Math.cos(tw) * w, y, z + Math.sin(tw) * w); }
    a.needsUpdate = true; t.m.geometry.computeVertexNormals(); }
}
function explode(kite, e, spread = 1) { for (const { m, dir } of kite.userData.parts) { const h = m.userData.home; m.position.set((h?.x || 0) + dir.x * e * spread, (h?.y || 0) + dir.y * e * spread, (h?.z || 0) + dir.z * e * spread); } }

// A slow device gets a coarser shadow, never a softer picture: the drawing resolution does not change during a visit.
const QUALITY = [{ shadow: 512 }, { shadow: 1024 }, { shadow: 2048 }];
export function createStudio(gsap) {
  const off = typeof OffscreenCanvas !== 'undefined' && !new URLSearchParams(location.search).has('onscreen') && 'transferToImageBitmap' in OffscreenCanvas.prototype;
  const surface = off ? new OffscreenCanvas(16, 16) : document.createElement('canvas');
  const coarse = matchMedia('(pointer:coarse)').matches, low = coarse || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const context = surface.getContext('webgl2', { alpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!context) throw new Error('no WebGL 2');
  const renderer = new THREE.WebGLRenderer({ canvas: surface, context, alpha: true, antialias: true });
  const soft = (() => { try { const g = renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|software|basic render/i.test(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch { return false; } })();
  let level = soft ? 0 : low ? 1 : 2; try { level = Math.min(level, +(sessionStorage.hvq ?? 2)); } catch { /* private mode */ }
  const cap = soft ? 1 : coarse ? 1.5 : 2;
  const force = new URLSearchParams(location.search).get('quality'); if (force !== null) level = Math.min(2, Math.max(0, +force || 0));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 1, 60);
  const sun = new THREE.DirectionalLight('#fff1d8', 3.0); sun.position.set(-5, 6.5, 8); sun.castShadow = true; sun.shadow.radius = 5; sun.shadow.bias = -0.002; sun.shadow.normalBias = 0.07;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 24 }); sun.shadow.mapSize.setScalar(QUALITY[level].shadow);
  scene.add(sun, sun.target, new THREE.HemisphereLight('#eef4ff', '#ffd9bd', 1.5));
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: '#4a1020', opacity: 0.34 })); wall.receiveShadow = true; scene.add(wall);
  const cache = new Map(), views = new Set();
  const kiteFor = (shape, colors, key) => { let k = cache.get(key); if (!k) { k = makeKite(shape, colors); cache.set(key, k); scene.add(k); k.visible = false; } return k; };

  function draw(v) {
    const w = v.canvas.clientWidth, h = v.canvas.clientHeight; if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, cap), W = Math.round(w * d), H = Math.round(h * d);
    if (surface.width !== W || surface.height !== H) renderer.setSize(W, H, false);
    for (const k of cache.values()) k.visible = k === v.kite;
    const s = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, e: 0, spread: 1, phase: 0, pull: 0, dist: 13, wall: 0, ...v.pose(v.p, w / h, v) }, k = v.kite, base = SHAPES[k.userData.shape].scale;
    k.position.set(s.x, s.y, s.z); k.rotation.set(s.rx, s.ry, s.rz, 'YXZ'); k.scale.setScalar(base * s.s); explode(k, s.e, s.spread); setTail(k, s.phase, s.pull);
    wall.visible = !!s.wall; wall.position.z = -s.wall; wall.material.opacity = 0.34 * (s.shade ?? 1);
    cam.aspect = w / h; cam.position.set(0, 0, s.dist); cam.updateProjectionMatrix(); renderer.render(scene, cam);
    if (off) { v.ctx ||= v.canvas.getContext('bitmaprenderer'); v.ctx.transferFromImageBitmap(surface.transferToImageBitmap()); }
    else { v.ctx ||= v.canvas.getContext('2d'); if (v.canvas.width !== W || v.canvas.height !== H) { v.canvas.width = W; v.canvas.height = H; } else v.ctx.clearRect(0, 0, W, H); v.ctx.drawImage(surface, 0, 0); }
    if (!v.drawn) { v.drawn = true; v.el.classList.add('ready'); v.onready?.(); }
  }
  // Only ever steps down, and only while frames are really being drawn.
  let sum = 0, n = 0, prev = 0, compiled = null;
  const tick = (time) => { if (compiled !== true) return; let any = false; for (const v of views) if (v.dirty && v.visible) { v.dirty = false; draw(v); any = true; }
    if (any && prev) { sum += Math.min(200, (time - prev) * 1000); if (++n >= 90) { if (sum / n > 40 && level > 0 && force === null) { level--; sun.shadow.map?.dispose(); sun.shadow.map = null; sun.shadow.mapSize.setScalar(QUALITY[level].shadow); try { sessionStorage.hvq = level; } catch { /* private mode */ } } sum = n = 0; } }
    prev = any ? time : 0; };
  gsap.ticker.add(tick);
  const io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target.__view; v.visible = e.isIntersecting; if (v.visible) v.dirty = true; }), { rootMargin: '12% 0px' });
  const ro = new ResizeObserver((es) => es.forEach((e) => { e.target.__view.dirty = true; }));
  return {
    add(el, { shape, colors, pose, p = 0, onready }) {
      const v = { el, canvas: el.querySelector('canvas'), pose, p, onready, visible: false, dirty: true, kite: kiteFor(shape, colors, shape + colors) };
      el.__view = v; views.add(v); io.observe(el); ro.observe(el);
      // Shaders compile in the background before the first frame, with a limit so nothing can hold the page up.
      if (!compiled) compiled = Promise.race([renderer.compileAsync(scene, cam), new Promise((r) => setTimeout(r, 2000))]).catch(() => {}).then(() => { compiled = true; });
      return Object.assign(v, { set(x) { if (Math.abs(x - v.p) > 1e-5) { v.p = x; v.dirty = true; } }, touch() { v.dirty = true; }, now() { draw(v); }, model(s, c) { v.kite = kiteFor(s, c, s + c); v.dirty = true; },
        paint(c) { v.kite.userData.mats.forEach((m, i) => m.color.set(c[i])); v.dirty = true; } });
    },
    /** Jobs for quiet moments: draw each view once, so its first frame is not made while someone scrolls to it. */
    chores: () => [...views].filter((v) => !v.drawn).map((v) => () => { if (!v.drawn) draw(v); }),
    stats: () => ({ level, soft, ...renderer.info.render, geometries: renderer.info.memory.geometries }),
  };
}
