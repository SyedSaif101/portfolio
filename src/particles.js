// One particle for each of the 15,955 SDSS spectra downloaded for the research project.
// Every particle is a spring. A scene only says where its particle wants to be, so scenes
// can be interrupted, scrubbed by scrolling, and pushed around by the pointer.
import spectrum from "./quasar-spectrum.json";

export const COUNT = 15955;
const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smoothstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// Fixed random numbers, so a particle keeps its place in every scene.
let seed = 533;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const column = () => Float32Array.from({ length: COUNT }, random);
const A = column(), B = column(), C = column(), D = column();
const bell = (a, b) => Math.sqrt(-2 * Math.log(a + 1e-6)) * Math.cos(TAU * b);

const ramp = (stops) => (t, out) => {
  const at = clamp(t) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(at));
  for (let k = 0; k < 3; k++) out[k] = mix(stops[i][k], stops[i + 1][k], at - i);
};
// Hot gas: blue-white at the inner edge, deep red at the rim.
const heat = ramp([[0.86, 0.92, 1], [1, 0.86, 0.62], [1, 0.56, 0.2], [0.85, 0.26, 0.08], [0.45, 0.1, 0.05]]);
// Violet to red, the order in which the telescope's detector received this light.
const visible = ramp([[0.5, 0.3, 1], [0.2, 0.5, 1], [0.1, 0.9, 0.8], [0.45, 1, 0.3], [1, 0.9, 0.2], [1, 0.5, 0.12], [1, 0.2, 0.14]]);

const rgb = [0, 0, 0];

/* ---------- precomputed shapes ---------- */

const FIRST = spectrum.raw[0][0];
const LAST = spectrum.raw[spectrum.raw.length - 1][0];
export const FLUX_TOP = 50;
export const waveToUnit = (wave) => (wave - FIRST) / (LAST - FIRST);
export const peakNear = (wave) => Math.max(...spectrum.smooth.filter(([w]) => Math.abs(w - wave) < 22).map(([, high]) => high));

const spec = { u: new Float32Array(COUNT), raw: new Float32Array(COUNT), smooth: new Float32Array(COUNT), fill: new Uint8Array(COUNT) };
for (let i = 0; i < COUNT; i++) {
  const at = Math.min(spectrum.raw.length - 1, Math.floor(A[i] * spectrum.raw.length));
  const [, rawHigh, rawLow] = spectrum.raw[at];
  const [, high, low] = spectrum.smooth[Math.min(at, spectrum.smooth.length - 1)];
  spec.u[i] = A[i];
  spec.fill[i] = B[i] < 0.42 ? 1 : 0;
  // The filled particles hang below the curve, the rest sit on the trace itself.
  spec.raw[i] = spec.fill[i] ? C[i] * rawLow : mix(rawLow, rawHigh, C[i]);
  spec.smooth[i] = spec.fill[i] ? C[i] * low : mix(low, high, 0.5 + (C[i] - 0.5) * 0.5);
}

const layers = [4, 7, 7, 3];
const nodes = layers.map((n, layer) => Array.from({ length: n }, (_, k) => {
  const angle = (k / n) * TAU + layer;
  const r = n > 4 ? 0.62 : 0.4;
  return [mix(-0.95, 0.95, layer / 3), Math.sin(angle) * r, Math.cos(angle) * r];
}));
const net = Array.from({ length: COUNT }, (_, i) => {
  if (A[i] < 0.36) {
    const layer = nodes[Math.floor(B[i] * 4)];
    const n = layer[Math.floor(C[i] * layer.length)];
    const z = D[i] * 2 - 1, q = Math.sqrt(1 - z * z), a = (A[i] / 0.36) * TAU;
    return { a: [n[0] + q * Math.cos(a) * 0.065, n[1] + q * Math.sin(a) * 0.065, n[2] + z * 0.065], b: null };
  }
  const l = Math.floor(B[i] * 3);
  const from = nodes[l][Math.floor(C[i] * nodes[l].length)];
  const to = nodes[l + 1][Math.floor(D[i] * nodes[l + 1].length)];
  return { a: from, b: to };
});

const lock = new Float32Array(COUNT * 3);
for (let i = 0; i < COUNT; i++) {
  let x, y, z;
  if (A[i] < 0.3) {
    const u = B[i] * (Math.PI + 1.1), tube = C[i] * TAU, r = 0.36, t = 0.075;
    if (u < 0.55 || u > Math.PI + 0.55) {
      const side = u < 0.55 ? 1 : -1, down = side > 0 ? u : u - Math.PI - 0.55;
      x = side * r + Math.cos(tube) * t; y = 0.38 - down * 0.62; z = Math.sin(tube) * t;
    } else {
      const v = u - 0.55;
      x = Math.cos(v) * (r + Math.cos(tube) * t); y = 0.38 + Math.sin(v) * (r + Math.cos(tube) * t); z = Math.sin(tube) * t;
    }
  } else {
    const w = 0.58, top = 0.06, bottom = -0.8, depth = 0.22;
    const face = C[i];
    x = (B[i] * 2 - 1) * w; y = mix(bottom, top, D[i]); z = (i % 2 ? 1 : -1) * depth;
    if (face < 0.18) { x = Math.sign(x) * w; z = ((face / 0.18) * 2 - 1) * depth; }
    else if (face < 0.34) { y = i % 4 < 2 ? top : bottom; z = (((face - 0.18) / 0.16) * 2 - 1) * depth; }
    else {
      const hole = Math.hypot(x, y + 0.3) < 0.13 || (Math.abs(x) < 0.055 && y < -0.3 && y > -0.6);
      if (hole) {
        // Outline of the keyhole: an open circle on top of a slot.
        const run = (A[i] * 97) % 1;
        z = depth;
        if (run < 0.6) { const a = -1.17 + (run / 0.6) * (TAU - 0.8); x = Math.cos(a) * 0.13; y = -0.3 + Math.sin(a) * 0.13; }
        else if (run < 0.7) { x = mix(-0.055, 0.055, (run - 0.6) / 0.1); y = -0.6; }
        else { x = i % 4 < 2 ? 0.055 : -0.055; y = mix(-0.6, -0.42, (run - 0.7) / 0.3); }
      }
    }
  }
  lock.set([x, y, z], i * 3);
}

const gears = [
  { x: -0.42, y: 0.2, r: 0.62, teeth: 14, turn: 1, phase: 0 },
  { x: 0.6, y: -0.35, r: 0.4417, teeth: 10, turn: -1.4, phase: 0.12 },
];
const gear = Array.from({ length: COUNT }, (_, i) => {
  const g = gears[A[i] < 0.64 ? 0 : 1];
  const angle = B[i] * TAU;
  const wave = (((angle * g.teeth) / TAU) % 1 + 1) % 1;
  const outer = wave < 0.5 ? g.r * 1.12 : g.r * 0.93;
  const pick = C[i];
  let r, z = (D[i] * 2 - 1) * 0.1;
  if (pick < 0.42) r = outer;
  else if (pick < 0.56) r = g.r * 0.28;
  else if (pick < 0.72) r = g.r * 0.74;
  else { r = mix(g.r * 0.74, outer, (pick - 0.72) / 0.28); z = Math.sign(z) * 0.1; }
  return { g, r, angle, z };
});

/* ---------- scenes: each fills T (position) and K (colour times brightness) ---------- */

const scenes = {
  quasar(T, K, t, v) {
    const s = v.wide ? 0.82 : 0.6;
    const cx = v.wide ? v.aspect * 0.36 : 0.02, cy = v.wide ? 0.2 : 0.4;
    const tilt = 0.23 + v.py * 0.12, roll = -0.3 + v.px * 0.1;
    const ct = Math.cos(tilt), st = Math.sin(tilt), cr = Math.cos(roll), sr = Math.sin(roll);
    const hole = 0.26;
    for (let i = 0, j = 0; i < COUNT; i++, j += 3) {
      let x, y, z, light;
      if (A[i] < 0.7) {
        const f = B[i] ** 1.7, r = mix(0.34, 1.5, f);
        const angle = C[i] * TAU + (t * 0.42) / r ** 1.5;
        const lx = Math.cos(angle) * r, lz = Math.sin(angle) * r, ly = (D[i] - 0.5) * 0.05 * r;
        x = lx; y = ly * ct + lz * st * -1; z = ly * st + lz * ct;
        heat(f * 1.15, rgb);
        // The side turning towards us is brighter, as in a real disc.
        light = (1.15 - 0.62 * f) * (1 - 0.5 * Math.cos(angle));
        if (z < 0 && Math.hypot(x, y) < hole * 1.08) light = 0;
      } else if (A[i] < 0.86) {
        // Light from the far side, bent around the hole.
        const angle = C[i] * TAU + t * 0.25, r = hole * (1.12 + B[i] ** 3 * 0.75);
        x = Math.cos(angle) * r; y = Math.sin(angle) * r; z = -0.02;
        heat(0.1 + B[i] * 0.45, rgb);
        light = 0.95 * (1 - 0.4 * Math.cos(angle));
      } else {
        const side = i % 2 ? 1 : -1, run = (B[i] + t * (0.07 + D[i] * 0.09)) % 1;
        const wide = 0.012 + run * 0.1, a = C[i] * TAU + run * 9;
        x = Math.cos(a) * wide * D[i]; z = Math.sin(a) * wide * D[i];
        const up = side * mix(hole * 0.9, 1.75, run);
        y = up * ct + z * st; z = z * ct - up * st;
        rgb[0] = 0.55; rgb[1] = 0.75; rgb[2] = 1;
        light = Math.sin(run * Math.PI) * 0.75;
      }
      T[j] = cx + (x * cr - y * sr) * s; T[j + 1] = cy + (x * sr + y * cr) * s; T[j + 2] = z * s;
      K[j] = rgb[0] * light; K[j + 1] = rgb[1] * light; K[j + 2] = rgb[2] * light;
    }
  },

  spectrum(T, K, t, v) {
    const { base, top } = spectrumFrame(v.wide), smooth = v.smooth;
    for (let i = 0, j = 0; i < COUNT; i++, j += 3) {
      const u = spec.u[i], fill = spec.fill[i];
      const flux = mix(spec.raw[i], spec.smooth[i], smooth);
      const shimmer = (1 - smooth) * 0.012 * Math.sin(t * (7 + D[i] * 9) + D[i] * 40);
      T[j] = (u * 2 - 1) * v.aspect * 1.002;
      T[j + 1] = base + (flux / FLUX_TOP) * (top - base) + shimmer;
      T[j + 2] = fill ? (D[i] - 0.5) * 0.1 : 0;
      visible(u, rgb);
      const pulse = 1 + 0.5 * Math.max(0, Math.sin(u * 5 - t * 1.4)) ** 12;
      const light = fill ? 0.34 : mix(0.62, 1.05, smooth) * pulse;
      const pale = mix(0.42, 0.1, smooth);
      for (let k = 0; k < 3; k++) K[j + k] = mix(rgb[k], 0.8, pale) * light;
    }
  },

  // Stars drifting past. Scrolling faster flies faster.
  stars(T, K, t, v) {
    for (let i = 0, j = 0; i < COUNT; i++, j += 3) {
      const depth = (C[i] + v.travel * 0.12 + t * 0.012) % 1;
      const z = mix(-7, 2.4, (depth + 1) % 1);
      T[j] = (A[i] * 2 - 1) * v.aspect * 3.2; T[j + 1] = (B[i] * 2 - 1) * 3.2; T[j + 2] = z;
      heat(D[i] * 0.7, rgb);
      const light = Math.sin(((depth + 1) % 1) * Math.PI) * (D[i] > 0.9 ? 2.6 : 0.8);
      K[j] = rgb[0] * light; K[j + 1] = rgb[1] * light; K[j + 2] = rgb[2] * light;
    }
  },

  ai(T, K, t, v) {
    place(v, t * 0.22, 0.12, 0.72);
    for (let i = 0, j = 0; i < COUNT; i++, j += 3) {
      const { a, b } = net[i];
      let light;
      if (b) {
        const run = (A[i] * 7 + t * (0.1 + D[i] * 0.12)) % 1;
        put(T, j, mix(a[0], b[0], run), mix(a[1], b[1], run), mix(a[2], b[2], run));
        light = 0.16 + 0.75 * Math.max(0, Math.sin(run * Math.PI * 2 - t * 2 + a[1] * 4)) ** 6;
      } else { put(T, j, a[0], a[1], a[2]); light = 0.8 + 0.35 * Math.sin(t * 2.2 - a[0] * 3); }
      K[j] = 0.45 * light; K[j + 1] = 0.68 * light; K[j + 2] = light;
    }
  },

  astro(T, K, t, v) {
    place(v, 0, 1.02, 0.78);
    for (let i = 0, j = 0; i < COUNT; i++, j += 3) {
      let r, angle, y;
      if (A[i] < 0.22) { r = Math.abs(bell(B[i], C[i])) * 0.11; angle = (A[i] / 0.22) * TAU; y = bell(D[i], B[i]) * 0.06; }
      else {
        r = 0.12 + B[i] ** 0.75 * 0.98;
        const arm = Math.floor(C[i] * 2) * Math.PI;
        angle = arm + Math.log(r / 0.1) * 2.5 + bell(D[i], C[i]) * mix(0.42, 0.2, r);
        y = bell(C[i], D[i]) * 0.016;
      }
      angle -= t * 0.16;
      put(T, j, Math.cos(angle) * r, y, Math.sin(angle) * r);
      const warm = clamp(1 - r * 1.7), light = (0.42 + 0.7 * warm) * (D[i] > 0.93 ? 2 : 1);
      K[j] = mix(0.5, 1, warm) * light; K[j + 1] = mix(0.68, 0.82, warm) * light; K[j + 2] = mix(1, 0.6, warm) * light;
    }
  },

  security(T, K, t, v) {
    place(v, Math.sin(t * 0.5) * 0.7, 0.1, 0.8);
    const scan = Math.sin(t * 1.1) * 0.95;
    for (let i = 0, j = 0; i < COUNT; i++, j += 3) {
      const y = lock[j + 1];
      put(T, j, lock[j], y, lock[j + 2]);
      const light = 0.42 + 1.1 * Math.exp(-(((y - scan) / 0.07) ** 2));
      K[j] = 0.35 * light; K[j + 1] = 1 * light; K[j + 2] = 0.72 * light;
    }
  },

  automation(T, K, t, v) {
    place(v, Math.sin(t * 0.3) * 0.45 - 0.25, 0.2, 0.72);
    for (let i = 0, j = 0; i < COUNT; i++, j += 3) {
      const { g, r, angle, z } = gear[i];
      const a = angle + g.phase + t * 0.35 * g.turn;
      put(T, j, g.x + Math.cos(a) * r, g.y + Math.sin(a) * r, z);
      const light = 0.45 + 0.4 * D[i];
      K[j] = light; K[j + 1] = (g.turn > 0 ? 0.6 : 0.42) * light; K[j + 2] = (g.turn > 0 ? 0.24 : 0.14) * light;
    }
  },

  // A signal crossing the screen. It swells near the pointer.
  wave(T, K, t, v) {
    const y0 = v.wide ? -0.02 : 0.08;
    for (let i = 0, j = 0; i < COUNT; i++, j += 3) {
      const u = A[i] * 2 - 1, strand = Math.floor(B[i] * 5);
      const near = Math.exp(-(((u - v.px) / 0.32) ** 2));
      const size = (0.06 + 0.24 * near) * (1 - strand * 0.16);
      T[j] = u * v.aspect * 1.02;
      T[j + 1] = y0 + Math.sin(u * (5 + strand) * (v.wide ? 1.6 : 0.8) - t * (1.5 + strand * 0.3)) * size + (C[i] - 0.5) * 0.02;
      T[j + 2] = strand * -0.12;
      visible(A[i], rgb);
      const light = (0.3 + 0.75 * near) * (1 - strand * 0.13);
      K[j] = mix(rgb[0], 1, 0.15) * light; K[j + 1] = mix(rgb[1], 1, 0.15) * light; K[j + 2] = mix(rgb[2], 1, 0.15) * light;
    }
  },
};

export const spectrumFrame = (wide) => (wide ? { base: -0.72, top: 0.36 } : { base: -0.62, top: 0.2 });

// Turns a track's shape and puts it in the free half of the screen.
const P = { cx: 0, cy: 0, s: 1, cy1: 1, sy1: 0, cx1: 1, sx1: 0 };
function place(v, turnY, turnX, scale) {
  const y = turnY + v.px * 0.35, x = turnX - v.py * 0.25;
  // Beside a project list the shape sits left. In the index it previews in the space that is free there.
  P.s = v.wide ? Math.min(scale, v.aspect * scale * 0.56) : scale * Math.min(0.7, v.aspect * 1.12);
  P.cx = v.wide ? v.aspect * (v.preview ? 0.5 : -0.5) : 0; P.cy = v.wide ? (v.preview ? 0 : 0.1) : v.preview ? -0.42 : 0.16;
  P.cy1 = Math.cos(y); P.sy1 = Math.sin(y); P.cx1 = Math.cos(x); P.sx1 = Math.sin(x);
}
function put(T, j, x, y, z) {
  const x1 = x * P.cy1 + z * P.sy1, z1 = z * P.cy1 - x * P.sy1;
  T[j] = P.cx + x1 * P.s; T[j + 1] = P.cy + (y * P.cx1 - z1 * P.sx1) * P.s; T[j + 2] = (y * P.sx1 + z1 * P.cx1) * P.s;
}

/* ---------- the engine ---------- */

const VERTEX = `attribute vec3 p; attribute vec3 c; attribute float r; uniform float aspect, size, dim; varying vec3 v;
void main(){ float w = 1.0 - p.z / 3.2; gl_Position = vec4(p.x / aspect, p.y, 0.0, max(w, 0.02)); gl_PointSize = min(size * (0.7 + r * 0.9) / max(w, 0.2), size * 5.0); v = c * dim; }`;
const FRAGMENT = `precision mediump float; varying vec3 v;
void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.1, d); gl_FragColor = vec4(v * a, 0.0); }`;

// Draws with the graphics card. Returns null where the browser has none to offer.
function cardRenderer(canvas, X, L) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  let at, buffers, ready = false;
  const setup = () => {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.linkProgram(program); gl.useProgram(program);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    at = Object.fromEntries(["aspect", "size", "dim"].map((name) => [name, gl.getUniformLocation(program, name)]));
    const attribute = (name, data, n, usage) => {
      const buffer = gl.createBuffer(), slot = gl.getAttribLocation(program, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, n, gl.FLOAT, false, 0, 0);
      return buffer;
    };
    buffers = [attribute("p", X, 3, gl.DYNAMIC_DRAW), attribute("c", L, 3, gl.DYNAMIC_DRAW)];
    attribute("r", D, 1, gl.STATIC_DRAW);
    ready = true;
  };
  setup();
  // Phones take the graphics card away from background tabs, and hand it back later.
  canvas.addEventListener("webglcontextlost", (event) => { event.preventDefault(); ready = false; });
  canvas.addEventListener("webglcontextrestored", setup);
  return {
    maxDensity: 2,
    draw(view, dim, size) {
      if (!ready) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(at.aspect, view.aspect); gl.uniform1f(at.size, size); gl.uniform1f(at.dim, dim);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, X);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[1]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, L);
      gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, COUNT);
    },
  };
}

// The same picture without a graphics card: every particle is added into a plain image.
function plainRenderer(canvas, X, L) {
  const context = canvas.getContext("2d");
  if (!context) return null;
  let image;
  return {
    maxDensity: 1,
    draw(view, dim) {
      const { width: w, height: h } = canvas;
      if (!w || !h) return;
      if (!image || image.width !== w || image.height !== h) image = context.createImageData(w, h);
      const { data } = image;
      data.fill(0);
      for (let j = 0; j < COUNT * 3; j += 3) {
        const far = 1 - X[j + 2] / 3.2;
        if (far < 0.05) continue;
        const px = Math.round((X[j] / view.aspect / far + 1) * 0.5 * w), py = Math.round((1 - X[j + 1] / far) * 0.5 * h);
        if (px < 0 || py < 0 || px >= w - 1 || py >= h - 1) continue;
        for (const at of [(py * w + px) * 4, (py * w + px + 1) * 4, ((py + 1) * w + px) * 4]) {
          data[at] += L[j] * dim * 190; data[at + 1] += L[j + 1] * dim * 190; data[at + 2] += L[j + 2] * dim * 190;
          data[at + 3] = Math.max(data[at], data[at + 1], data[at + 2]);
        }
      }
      // Alpha carries the brightness, so the colour itself goes back to full strength.
      for (let at = 0; at < data.length; at += 4) {
        const alpha = data[at + 3];
        if (alpha) { const up = 255 / alpha; data[at] *= up; data[at + 1] *= up; data[at + 2] *= up; }
      }
      context.putImageData(image, 0, 0);
    },
  };
}

// Phones, and narrow upright windows, get the single-column page. The stylesheet uses the same rule.
export const STACKED = "(max-width: 640px), (max-width: 860px) and (orientation: portrait)";

export function startParticles(canvas, read) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)"), stacked = window.matchMedia(STACKED);
  const X = new Float32Array(COUNT * 3), V = new Float32Array(COUNT * 3), T = new Float32Array(COUNT * 3);
  const L = new Float32Array(COUNT * 3), K = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) X.set([(A[i] - 0.5) * 9, (B[i] - 0.5) * 6, (C[i] - 0.5) * 4], i * 3);

  const renderer = cardRenderer(canvas, X, L) || plainRenderer(canvas, X, L);
  if (!renderer) return () => {};

  const view = { aspect: 1, wide: true, px: 0, py: 0, smooth: 0, travel: 0, preview: false };
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, heat: 0, blast: 0 };
  let density = renderer.maxDensity, dotSize = 2;
  const resize = () => {
    const dpr = Math.min(density, window.devicePixelRatio || 1), { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    view.aspect = w / h; view.wide = !stacked.matches;
    dotSize = Math.max(1.4, view.wide ? h / 330 : 2.1) * dpr;
  };
  const move = (event) => {
    const touch = event.touches ? event.touches[0] : event;
    if (!touch) return;
    pointer.tx = (touch.clientX / canvas.clientWidth) * 2 - 1;
    pointer.ty = 1 - (touch.clientY / canvas.clientHeight) * 2;
    pointer.heat = 1;
  };
  const press = (event) => { move(event); pointer.x = pointer.tx; pointer.y = pointer.ty; pointer.blast = 1; };

  view.preview = read().preview;
  let last = 0, slow = 16, frames = 0, t = 0, scene = null, since = 0, dim = 0, scroll = window.scrollY, frame = 0;
  const tick = (now) => {
    frame = requestAnimationFrame(tick);
    const gap = now - last, dt = Math.min(0.033, gap / 1000 || 0.016); last = now;
    // On a slow device draw fewer pixels, never fewer particles.
    if (gap < 250) { slow = slow * 0.96 + gap * 0.04; frames += 1; }
    if (frames > 90 && slow > 26 && density > 1) { density = Math.max(1, density * 0.7); frames = 0; resize(); }
    const calm = still.matches, want = read();
    if (want.scene !== scene || want.preview !== view.preview) { scene = want.scene; since = 0; }
    t = calm ? 4 : t + dt; since += dt;

    const speed = (window.scrollY - scroll) / Math.max(1, window.innerHeight); scroll = window.scrollY;
    view.travel += speed; view.smooth = want.smooth; view.preview = want.preview;
    const ease = 1 - Math.exp(-dt * 7);
    pointer.x += (pointer.tx - pointer.x) * ease; pointer.y += (pointer.ty - pointer.y) * ease;
    view.px = calm ? 0 : pointer.x; view.py = calm ? 0 : pointer.y;
    dim += (want.dim - dim) * (calm ? 1 : 1 - Math.exp(-dt * 4));

    scenes[scene](T, K, t, view);

    // Arrivals are loose at first and then tighten, so shapes assemble instead of snapping.
    const stiff = mix(16, 95, smoothstep(0.1, 1.6, since)), drag = Math.exp(-dt * mix(5.5, 13, smoothstep(0.1, 1.6, since)));
    const tint = 1 - Math.exp(-dt * 4.5), settled = since > 1.8;
    const mx = pointer.x * view.aspect, my = pointer.y, reach = view.wide ? 0.3 : 0.24;
    const push = calm ? 0 : pointer.heat * 24, blast = calm ? 0 : pointer.blast * 70, shake = calm ? 0 : clamp(speed * 9, -1.2, 1.2);
    for (let i = 0, j = 0; i < COUNT; i++, j += 3) {
      const hidden = K[j] + K[j + 1] + K[j + 2] < 0.06;
      if (calm || (settled && hidden)) {
        X[j] = T[j]; X[j + 1] = T[j + 1]; X[j + 2] = T[j + 2]; V[j] = V[j + 1] = V[j + 2] = 0;
      } else {
        const k = stiff * (0.55 + D[i] * 0.9) * dt;
        V[j] += (T[j] - X[j]) * k; V[j + 1] += (T[j + 1] - X[j + 1]) * k + shake * (C[i] - 0.2) * dt * 5; V[j + 2] += (T[j + 2] - X[j + 2]) * k;
        const dx = X[j] - mx, dy = X[j + 1] - my, d = Math.sqrt(dx * dx + dy * dy) + 1e-4;
        if (push > 0.05 && d < reach) {
          const f = ((1 - d / reach) ** 2 * push * dt) / d;
          V[j] += (dx - dy * 0.8) * f; V[j + 1] += (dy + dx * 0.8) * f; V[j + 2] += (B[i] - 0.4) * f * d * 1.5;
        }
        if (blast > 0.2) {
          const f = (Math.exp(-d * 2.6) * blast * dt) / d;
          V[j] += dx * f; V[j + 1] += dy * f; V[j + 2] += (B[i] - 0.5) * f * d * 2;
        }
        V[j] *= drag; V[j + 1] *= drag; V[j + 2] *= drag;
        X[j] += V[j] * dt * 3; X[j + 1] += V[j + 1] * dt * 3; X[j + 2] += V[j + 2] * dt * 3;
      }
      const c = calm ? 1 : tint;
      L[j] += (K[j] - L[j]) * c; L[j + 1] += (K[j + 1] - L[j + 1]) * c; L[j + 2] += (K[j + 2] - L[j + 2]) * c;
    }
    pointer.heat *= Math.exp(-dt * 0.7); pointer.blast *= Math.exp(-dt * 9);

    renderer.draw(view, dim, dotSize);
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas); resize();
  const passive = { passive: true };
  window.addEventListener("pointermove", move, passive);
  window.addEventListener("touchmove", move, passive);
  window.addEventListener("pointerdown", press, passive);
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame); observer.disconnect();
    window.removeEventListener("pointermove", move); window.removeEventListener("touchmove", move); window.removeEventListener("pointerdown", press);
  };
}
