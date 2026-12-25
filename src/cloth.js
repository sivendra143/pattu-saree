import * as THREE from '../vendor/three.module.min.js';

/* ---------------------------------------------------------------------------
   Real-time saree cloth.
   A verlet mass-spring sheet, pinned along its top edge, rendered with a
   procedural silk + zari shader. Everything (sheen, shot-silk two-tone,
   border motifs, butta) is computed in the shader from UV space, so the
   cloth stays sharp at any zoom and costs no image bytes.
--------------------------------------------------------------------------- */

const VERT = /* glsl */`
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vN = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const FRAG = /* glsl */`
  precision highp float;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vView;

  uniform vec3 uColorA;     // lit face of the shot silk
  uniform vec3 uColorB;     // shadowed face
  uniform vec3 uGold;
  uniform vec3 uGoldHi;
  uniform float uTime;
  uniform float uBorder;    // border band height in uv
  uniform float uMotif;     // motif density
  uniform float uFlash;     // brief highlight when a silk is chosen

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  // a temple / diamond motif, drawn in band-local uv
  float diamond(vec2 p) {
    vec2 q = abs(p) - vec2(0.34, 0.30);
    float d = max(q.x, q.y);
    return smoothstep(0.06, -0.02, d);
  }

  void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(vView);
    // the sheet is drawn from both sides: always light the face we can see
    if (dot(N, V) < 0.0) N = -N;

    // ---- shot silk: the two faces of the yarn ----
    float facing = dot(N, normalize(vec3(0.25, 0.55, 0.8)));
    float shot = smoothstep(-0.55, 0.65, facing);
    vec3 base = mix(uColorB, uColorA, shot);

    // ---- woven micro structure ----
    float warp = sin(vUv.x * 1180.0) * 0.5 + 0.5;
    float weft = sin(vUv.y * 960.0) * 0.5 + 0.5;
    float weave = warp * weft;
    base *= 0.93 + 0.09 * weave;

    // ---- light ----
    vec3 L1 = normalize(vec3(-0.42, 0.78, 0.62));
    vec3 L2 = normalize(vec3(0.7, -0.25, 0.4));
    float d1 = max(dot(N, L1), 0.0);
    float d2 = max(dot(N, L2), 0.0);
    vec3 H = normalize(L1 + V);
    float spec = pow(max(dot(N, H), 0.0), 64.0);
    float streak = 0.55 + 0.45 * sin(vUv.y * 520.0 + vUv.x * 40.0);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.2);

    vec3 col = base * (0.42 + 0.86 * d1 + 0.18 * d2);
    col += base * fres * 0.75;
    col += vec3(1.0, 0.95, 0.86) * spec * streak * 0.85;

    // ---- butta: small gold motifs on a staggered grid ----
    vec2 cellSize = vec2(9.0, 12.0) * uMotif;
    vec2 grid = vUv * cellSize;
    vec2 cell = floor(grid);
    vec2 f = fract(grid) - 0.5;
    f.x += mod(cell.y, 2.0) * 0.25;
    float present = step(0.70, hash(cell));
    vec2 q = abs(f) * vec2(1.0, 1.35);
    float dia = q.x * 0.9 + q.y * 0.75;
    float butta = present * smoothstep(0.105, 0.050, dia);
    col = mix(col, uGoldHi * (0.55 + 0.55 * d1) + uGoldHi * fres * 0.7, butta * 0.95);

    // ---- zari border: a band at the foot and along both selvedges ----
    float foot = smoothstep(1.0 - uBorder - 0.004, 1.0 - uBorder + 0.004, vUv.y);
    float sw = 0.020;
    float sideL = smoothstep(sw + 0.003, sw - 0.003, vUv.x);
    float sideR = smoothstep(1.0 - sw - 0.003, 1.0 - sw + 0.003, vUv.x);
    float band = clamp(foot + sideL + sideR, 0.0, 1.0);

    // the zari band: two rails, a row of gopuram motifs, a row of dots
    float t = (vUv.y - (1.0 - uBorder)) / max(uBorder, 0.001);
    float rail = smoothstep(0.05, 0.015, t) + smoothstep(0.95, 0.985, t);

    // gopuram: a run of little temple peaks
    float gx = vUv.x * 30.0;
    float tri = abs(fract(gx) - 0.5) * 2.0;
    float peak = clamp((0.74 - t) / 0.5, 0.0, 1.0);
    float gopuram = step(tri, peak) * step(0.16, t) * step(t, 0.76);

    // a row of small diamonds under the peaks
    vec2 dc = vec2((fract(vUv.x * 30.0) - 0.5) * 2.0, (t - 0.86) * 3.4);
    float dots = smoothstep(1.05, 0.85, abs(dc.x) + abs(dc.y));

    float zari = clamp(rail + gopuram * 0.95 + dots * 0.8, 0.0, 1.0);

    float sparkle = 0.7 + 0.6 * hash(floor(vUv * 1400.0));
    vec3 bandBase = uGold * (0.26 + 0.44 * d1) + uGold * fres * 0.18;
    vec3 bandRelief = uGoldHi * (0.82 + 0.5 * d1) + uGoldHi * spec * sparkle * 0.9 + uGoldHi * fres * 0.9;
    vec3 borderCol = mix(bandBase, bandRelief, zari);

    // selvedge lines
    float selL = smoothstep(0.010, 0.0, abs(vUv.x - 0.008));
    float selR = smoothstep(0.010, 0.0, abs(vUv.x - 0.992));
    vec3 goldCol = uGold * (0.42 + 0.8 * d1) + uGoldHi * (0.25 + 0.8 * spec * sparkle) + uGoldHi * fres * 0.6;

    col = mix(col, borderCol, band);
    col = mix(col, goldCol, max(selL, selR) * 0.85);

    // a chosen silk flashes once
    col += uGoldHi * uFlash * 0.18 * (0.4 + weave);

    // gentle falloff so the cloth sits into the dark ground
    col *= 1.0 - 0.25 * smoothstep(0.62, 1.0, vUv.y) * (1.0 - band);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const SILKS = {
  magenta: { a: 0xd22a83, b: 0x4a1470, name: 'Magenta shot · zari border' },
  oxblood: { a: 0xb01a34, b: 0x3d0812, name: 'Oxblood · gold zari border' },
  peacock: { a: 0x14798c, b: 0x06222c, name: 'Peacock · gold zari border' },
  kumkum: { a: 0xe8562f, b: 0x6d1a10, name: 'Kumkum · gold zari border' },
  indigo: { a: 0x3a4794, b: 0x0d1230, name: 'Indigo · gold zari border' },
  sandal: { a: 0xd9a760, b: 0x6b4622, name: 'Sandal · gold zari border' },
};

export function createCloth(canvas, opts = {}) {
  const fill = !!opts.fill;
  const isSmall = window.matchMedia('(max-width: 760px)').matches;
  const COLS = isSmall ? 30 : 46;
  const ROWS = isSmall ? 40 : 62;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isSmall,
    alpha: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: new URLSearchParams(location.search).has('capture'),
  });
  const maxDpr = isSmall ? 1.6 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 9.4);

  // ---- cloth state ----
  const count = COLS * ROWS;
  const pos = new Float32Array(count * 3);
  const prev = new Float32Array(count * 3);
  const restPose = new Float32Array(count * 3);
  const pin = new Float32Array(count); // 1 = pinned
  const pinned = new Uint8Array(count);

  const W = 7.6;
  const H = 6.4;
  const x0 = -W / 2;
  const y0 = 4.9;

  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const k = j * COLS + i;
      const u = i / (COLS - 1);
      const v = j / (ROWS - 1);
      const x = x0 + u * W;
      const y = y0 - v * H;
      // pleats: vertical folds that deepen toward the hem, like a pallu let down
      const pleat = Math.sin(u * Math.PI * 9.0 + v * 0.5);
      const pleat2 = Math.sin(u * Math.PI * 17.0 + 1.7);
      const z = pleat * (0.14 + 0.46 * v) + pleat2 * 0.05 * v;
      pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
      prev[k * 3] = x; prev[k * 3 + 1] = y; prev[k * 3 + 2] = z;
      restPose[k * 3] = x; restPose[k * 3 + 1] = y; restPose[k * 3 + 2] = z;
      if (j === 0) pinned[k] = 1;
    }
  }

  // constraint pairs
  const cons = [];
  const add = (a, b, stiff) => cons.push(a, b, stiff);
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const k = j * COLS + i;
      if (i < COLS - 1) add(k, k + 1, 1.0);
      if (j < ROWS - 1) add(k, k + COLS, 1.0);
      if (i < COLS - 1 && j < ROWS - 1) {
        add(k, k + COLS + 1, 0.55);
        add(k + 1, k + COLS, 0.55);
      }
      if (i < COLS - 2) add(k, k + 2, 0.16);
      if (j < ROWS - 2) add(k, k + COLS * 2, 0.12);
    }
  }
  const cIdx = new Uint32Array(cons.length / 3 * 2);
  const cRest = new Float32Array(cons.length / 3);
  const cStiff = new Float32Array(cons.length / 3);
  const nc = cons.length / 3;
  for (let c = 0; c < nc; c++) {
    const a = cons[c * 3], b = cons[c * 3 + 1], s = cons[c * 3 + 2];
    cIdx[c * 2] = a; cIdx[c * 2 + 1] = b; cStiff[c] = s;
    const dx = pos[a * 3] - pos[b * 3];
    const dy = pos[a * 3 + 1] - pos[b * 3 + 1];
    const dz = pos[a * 3 + 2] - pos[b * 3 + 2];
    cRest[c] = Math.hypot(dx, dy, dz);
  }

  // ---- geometry ----
  const geo = new THREE.BufferGeometry();
  const verts = new Float32Array(count * 3);
  const norms = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const k = j * COLS + i;
      uvs[k * 2] = i / (COLS - 1);
      uvs[k * 2 + 1] = j / (ROWS - 1);
    }
  }
  const index = [];
  for (let j = 0; j < ROWS - 1; j++) {
    for (let i = 0; i < COLS - 1; i++) {
      const a = j * COLS + i, b = a + 1, c = a + COLS, d = c + 1;
      index.push(a, c, b, b, c, d);
    }
  }
  geo.setIndex(index);
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(norms, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

  const uniforms = {
    uColorA: { value: new THREE.Color(SILKS.magenta.a) },
    uColorB: { value: new THREE.Color(SILKS.magenta.b) },
    uGold: { value: new THREE.Color(0xc9a24a) },
    uGoldHi: { value: new THREE.Color(0xf2dca4) },
    uTime: { value: 0 },
    uBorder: { value: 0.135 },
    uMotif: { value: 1.0 },
    uFlash: { value: 0 },
  };

  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.x = isSmall || fill ? 0 : 2.5;
  if (fill) mesh.scale.setScalar(1.22);
  mesh.rotation.y = -0.10;
  mesh.rotation.x = 0.03;
  mesh.rotation.z = -0.035;
  scene.add(mesh);

  // ---- pointer ----
  const pointer = { x: 0, y: 0, px: 0, py: 0, active: false, down: false };
  const ray = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  const ndc = new THREE.Vector2();
  let scrollP = 0;

  function setPointer(e) {
    const r = canvas.getBoundingClientRect();
    ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    const rc = new THREE.Raycaster();
    rc.setFromCamera(ndc, camera);
    if (rc.ray.intersectPlane(ray, hit)) {
      pointer.px = pointer.x; pointer.py = pointer.y;
      pointer.x = hit.x; pointer.y = hit.y;
      pointer.active = true;
    }
  }

  canvas.addEventListener('pointermove', (e) => { setPointer(e); }, { passive: true });
  canvas.addEventListener('pointerdown', (e) => {
    pointer.down = true; setPointer(e);
    canvas.setPointerCapture?.(e.pointerId);
  });
  window.addEventListener('pointerup', () => { pointer.down = false; });
  canvas.addEventListener('pointerleave', () => { pointer.active = false; pointer.down = false; });

  // ---- simulation ----
  const GRAV = -3.4;
  const DAMP = 0.965;
  const ITER = isSmall ? 4 : 6;
  const MAXV = 0.085;   // per-step velocity clamp, keeps the sheet from flying
  const MEMORY = 0.0055; // pull back towards the rest drape
  let time = 0;

  function step(dt) {
    const t = time;
    const windAmp = 0.55 + scrollP * 1.1;
    const windX = Math.sin(t * 0.7) * 0.35 + Math.sin(t * 1.9 + 1.3) * 0.12;
    const windZ = Math.cos(t * 0.55) * 0.5 + Math.sin(t * 1.4 + 0.6) * 0.2;

    // integrate
    for (let k = 0; k < count; k++) {
      if (pinned[k]) {
        const i = k % COLS;
        const u = i / (COLS - 1);
        pos[k * 3] = x0 + u * W + Math.sin(t * 0.6 + u * 2.2) * 0.06;
        pos[k * 3 + 1] = y0;
        pos[k * 3 + 2] = Math.cos(t * 0.5 + u * 1.7) * 0.05;
        prev[k * 3] = pos[k * 3]; prev[k * 3 + 1] = pos[k * 3 + 1]; prev[k * 3 + 2] = pos[k * 3 + 2];
        continue;
      }
      const ix = k * 3;
      let vx = (pos[ix] - prev[ix]) * DAMP;
      let vy = (pos[ix + 1] - prev[ix + 1]) * DAMP;
      let vz = (pos[ix + 2] - prev[ix + 2]) * DAMP;
      const vlen = Math.hypot(vx, vy, vz);
      if (vlen > MAXV) { const s = MAXV / vlen; vx *= s; vy *= s; vz *= s; }
      prev[ix] = pos[ix]; prev[ix + 1] = pos[ix + 1]; prev[ix + 2] = pos[ix + 2];

      // depth-scaled wind: the hem swings more than the pin line
      const depth = 0.35 + 0.65 * (k / count);
      pos[ix] += vx + windX * windAmp * 0.00075 * depth;
      pos[ix + 1] += vy + GRAV * dt * dt;
      pos[ix + 2] += vz + windZ * windAmp * 0.00075 * depth;
      // shape memory: the drape remembers roughly where it hangs
      pos[ix] += (restPose[ix] - pos[ix]) * MEMORY;
      pos[ix + 1] += (restPose[ix + 1] - pos[ix + 1]) * MEMORY;
      pos[ix + 2] += (restPose[ix + 2] - pos[ix + 2]) * MEMORY;
    }

    // pointer: a soft hand on the cloth
    if (pointer.active) {
      const R = pointer.down ? 1.35 : 1.0;
      const R2 = R * R;
      for (let k = 0; k < count; k++) {
        if (pinned[k]) continue;
        const ix = k * 3;
        const dx = pos[ix] - pointer.x;
        const dy = pos[ix + 1] - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const f = (1 - d2 / R2);
          const push = (pointer.down ? 0.055 : 0.02) * f;
          pos[ix] += dx * push * 0.5 + (pointer.x - pointer.px) * f * (pointer.down ? 0.55 : 0.18);
          pos[ix + 1] += dy * push * 0.5 + (pointer.y - pointer.py) * f * (pointer.down ? 0.55 : 0.18);
          pos[ix + 2] += f * (pointer.down ? 0.05 : 0.02);
        }
      }
    }

    // constraints
    for (let it = 0; it < ITER; it++) {
      for (let c = 0; c < nc; c++) {
        const a = cIdx[c * 2], b = cIdx[c * 2 + 1];
        const ia = a * 3, ib = b * 3;
        const dx = pos[ib] - pos[ia];
        const dy = pos[ib + 1] - pos[ia + 1];
        const dz = pos[ib + 2] - pos[ia + 2];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < 1e-5) continue;
        const diff = (d - cRest[c]) / d * 0.5 * cStiff[c];
        const pa = pinned[a] ? 0 : 1;
        const pb = pinned[b] ? 0 : 1;
        const tot = pa + pb;
        if (!tot) continue;
        const ka = diff * (pa / tot) * 2;
        const kb = diff * (pb / tot) * 2;
        pos[ia] += dx * ka; pos[ia + 1] += dy * ka; pos[ia + 2] += dz * ka;
        pos[ib] -= dx * kb; pos[ib + 1] -= dy * kb; pos[ib + 2] -= dz * kb;
      }
    }
  }

  function upload() {
    // positions + normals from the grid
    for (let k = 0; k < count; k++) {
      verts[k * 3] = pos[k * 3];
      verts[k * 3 + 1] = pos[k * 3 + 1];
      verts[k * 3 + 2] = pos[k * 3 + 2];
    }
    for (let j = 0; j < ROWS; j++) {
      for (let i = 0; i < COLS; i++) {
        const k = j * COLS + i;
        const kl = j * COLS + Math.max(0, i - 1);
        const kr = j * COLS + Math.min(COLS - 1, i + 1);
        const ku = Math.max(0, j - 1) * COLS + i;
        const kd = Math.min(ROWS - 1, j + 1) * COLS + i;
        const ax = pos[kr * 3] - pos[kl * 3];
        const ay = pos[kr * 3 + 1] - pos[kl * 3 + 1];
        const az = pos[kr * 3 + 2] - pos[kl * 3 + 2];
        const bx = pos[kd * 3] - pos[ku * 3];
        const by = pos[kd * 3 + 1] - pos[ku * 3 + 1];
        const bz = pos[kd * 3 + 2] - pos[ku * 3 + 2];
        let nx = ay * bz - az * by;
        let ny = az * bx - ax * bz;
        let nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1;
        norms[k * 3] = nx / l; norms[k * 3 + 1] = ny / l; norms[k * 3 + 2] = nz / l;
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.normal.needsUpdate = true;
  }

  // settle the cloth before the first paint
  for (let s = 0; s < 70; s++) { time += 1 / 60; step(1 / 60); }
  upload();

  // ---- colour changes ----
  let targetA = new THREE.Color(SILKS.magenta.a);
  let targetB = new THREE.Color(SILKS.magenta.b);
  let flash = 0;

  function setSilk(key) {
    const s = SILKS[key] || SILKS.magenta;
    targetA = new THREE.Color(s.a);
    targetB = new THREE.Color(s.b);
    flash = 1;
    return s.name;
  }

  // ---- resize ----
  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the pallu filling the frame on tall and wide screens alike
    camera.position.z = fill ? 6.2 : (camera.aspect < 0.8 ? 12.6 : 11.3);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- loop ----
  let running = true;
  let last = performance.now();
  let raf = 0;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!running) return;
    const dt = Math.min(0.033, (now - last) / 1000) || 0.016;
    last = now;
    time += dt;
    uniforms.uTime.value = time;

    step(dt);
    upload();

    // colour easing
    uniforms.uColorA.value.lerp(targetA, 0.06);
    uniforms.uColorB.value.lerp(targetB, 0.06);
    flash *= 0.94;
    uniforms.uFlash.value = flash;

    // the camera drifts a little as the page is scrolled
    camera.position.y = scrollP * 0.35;
    camera.lookAt(0, fill ? 1.5 : -0.2, 0);
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);

  return {
    debug: { renderer, geo, camera, pos, count },
    setSilk,
    setScroll(p) { scrollP = Math.max(0, Math.min(1, p)); },
    setRunning(v) { running = v; if (v) last = performance.now(); },
    dispose() { cancelAnimationFrame(raf); renderer.dispose(); },
  };
}
