// Procedural surface detail, drawn once per seed on a 2D canvas: circuit-board traces with 45°
// bends, vias and pads; a die floorplan (cores, cache arrays, wiring, colour variation); the studio
// backdrop. Same seed → same texture. No image files.
import * as THREE from "three";
import { rnd } from "./core";

const cache = new Map<string, THREE.CanvasTexture>();

export function canvasTexture(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true): THREE.CanvasTexture {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  cache.set(key, t);
  return t;
}

/** A board top: solder mask, copper traces routed with 45° bends, pads, vias, silkscreen boxes.
 * `kind`: "map" (colour) or "rough" (roughness: copper shinier than the mask). */
export function pcbTexture(seed: string, kind: "map" | "rough" = "map", mask = "#123c2c", size = 1024): THREE.CanvasTexture {
  return canvasTexture(`pcb|${seed}|${kind}|${mask}|${size}`, size, size, (g) => {
    const map = kind === "map";
    g.fillStyle = map ? mask : "#c8c8c8";
    g.fillRect(0, 0, size, size);
    const copper = map ? "#c98a4b" : "#3a3a3a";
    const n = 140;
    g.lineCap = "round";
    g.lineJoin = "round";
    for (let i = 0; i < n; i++) {
      let x = rnd(seed, i * 7) * size, y = rnd(seed, i * 7 + 1) * size;
      g.strokeStyle = copper;
      g.globalAlpha = map ? 0.55 + rnd(seed, i * 7 + 6) * 0.35 : 1;
      g.lineWidth = 2 + Math.floor(rnd(seed, i * 7 + 2) * 3) * 2;
      g.beginPath();
      g.moveTo(x, y);
      const segs = 2 + Math.floor(rnd(seed, i * 7 + 3) * 4);
      for (let k = 0; k < segs; k++) {
        const len = 30 + rnd(seed, i * 31 + k) * 160;
        const dir = Math.floor(rnd(seed, i * 37 + k) * 8) * (Math.PI / 4);
        x += Math.cos(dir) * len; y += Math.sin(dir) * len;
        g.lineTo(x, y);
      }
      g.stroke();
      // a via at the end
      g.globalAlpha = 1;
      g.fillStyle = map ? "#d9a35f" : "#2a2a2a";
      g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = map ? "#0a1a12" : "#ffffff";
      g.beginPath(); g.arc(x, y, 2.5, 0, Math.PI * 2); g.fill();
    }
    // pad rows and silkscreen outlines
    for (let i = 0; i < 26; i++) {
      const x = rnd(seed, 900 + i) * size, y = rnd(seed, 950 + i) * size, horiz = rnd(seed, 990 + i) > 0.5;
      const count = 4 + Math.floor(rnd(seed, 1030 + i) * 10);
      g.fillStyle = map ? "#e0b067" : "#202020";
      for (let k = 0; k < count; k++) g.fillRect(x + (horiz ? k * 12 : 0), y + (horiz ? 0 : k * 12), 7, 7);
      if (map) {
        g.strokeStyle = "rgba(235,240,230,0.55)";
        g.lineWidth = 1.5;
        g.strokeRect(x - 8, y - 8, (horiz ? count * 12 : 7) + 14, (horiz ? 7 : count * 12) + 14);
      }
    }
    g.globalAlpha = 1;
  }, kind === "map");
}

/** A die floorplan: core blocks with their own sub-structure, cache arrays (fine regular grids),
 * an interconnect fabric, IO ring, and a slight colour drift across the die (as on a real wafer). */
export function dieTexture(seed: string, cores: [number, number] = [2, 4], size = 1024): THREE.CanvasTexture {
  return canvasTexture(`die|${seed}|${cores.join("x")}|${size}`, size, size, (g) => {
    const grad = g.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, "#2a2f5e"); grad.addColorStop(0.5, "#24385a"); grad.addColorStop(1, "#3a2c5c");
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    // IO ring
    g.fillStyle = "#8a7a4a";
    for (let k = 0; k < 64; k++) {
      const u = (k + 0.5) / 64 * size;
      g.fillRect(u - 4, 6, 8, 18); g.fillRect(u - 4, size - 24, 8, 18);
      g.fillRect(6, u - 4, 18, 8); g.fillRect(size - 24, u - 4, 18, 8);
    }
    const pad = 48, inner = size - pad * 2;
    const [cx, cz] = cores;
    const coreH = inner * 0.62;
    const cw = inner / cx, ch = coreH / cz;
    for (let ix = 0; ix < cx; ix++) for (let iz = 0; iz < cz; iz++) {
      const x0 = pad + ix * cw + 8, y0 = pad + iz * ch + 8, w = cw - 16, h = ch - 16;
      const hue = 235 + (rnd(seed, ix * 10 + iz) - 0.5) * 40;
      g.fillStyle = `hsl(${hue}, 45%, ${30 + rnd(seed, 50 + ix * 10 + iz) * 10}%)`;
      g.fillRect(x0, y0, w, h);
      // sub-blocks inside a core
      for (let b = 0; b < 9; b++) {
        const bx = x0 + rnd(seed, 100 + ix * 97 + iz * 13 + b) * w * 0.7;
        const by = y0 + rnd(seed, 200 + ix * 97 + iz * 13 + b) * h * 0.7;
        g.fillStyle = `hsla(${hue + 20 + b * 7}, 55%, ${38 + b * 3}%, 0.85)`;
        g.fillRect(bx, by, w * (0.12 + rnd(seed, 300 + b) * 0.2), h * (0.12 + rnd(seed, 400 + b) * 0.2));
      }
      // L2 array: a fine grid strip
      g.fillStyle = "rgba(200,190,255,0.22)";
      for (let k = 0; k < w; k += 5) g.fillRect(x0 + k, y0 + h * 0.82, 2, h * 0.15);
    }
    // shared cache: a big regular array
    const cy0 = pad + coreH + 16, cH = inner - coreH - 16;
    g.fillStyle = "#5a4a2a";
    g.fillRect(pad, cy0, inner, cH);
    g.fillStyle = "rgba(255,220,140,0.35)";
    for (let y = cy0 + 4; y < cy0 + cH - 4; y += 6) for (let x = pad + 4; x < pad + inner - 4; x += 6) g.fillRect(x, y, 3, 3);
    // interconnect: thin horizontal/vertical metal lines over everything
    g.strokeStyle = "rgba(180,220,255,0.10)";
    g.lineWidth = 1;
    for (let k = 0; k < 120; k++) {
      const v = rnd(seed, 600 + k) * size;
      g.beginPath();
      if (k % 2) { g.moveTo(pad, v); g.lineTo(size - pad, v); } else { g.moveTo(v, pad); g.lineTo(v, size - pad); }
      g.stroke();
    }
  });
}

/** The studio backdrop as a texture for scene.background: a vertical gradient and a soft glow. */
export function backdropTexture(top: string, bottom: string, glow: string): THREE.CanvasTexture {
  return canvasTexture(`bg|${top}|${bottom}|${glow}`, 256, 512, (g) => {
    const lin = g.createLinearGradient(0, 0, 0, 512);
    lin.addColorStop(0, top); lin.addColorStop(1, bottom);
    g.fillStyle = lin; g.fillRect(0, 0, 256, 512);
    const rad = g.createRadialGradient(128, 290, 10, 128, 290, 260);
    rad.addColorStop(0, glow); rad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rad; g.fillRect(0, 0, 256, 512);
  });
}

/** A fan's blades (seen from the front) as an alpha texture, so a fan is one cheap disc. */
export function fanTexture(blades = 9): THREE.CanvasTexture {
  return canvasTexture(`fan|${blades}`, 512, 512, (g) => {
    g.translate(256, 256);
    g.fillStyle = "#1c1e24";
    for (let i = 0; i < blades; i++) {
      g.save();
      g.rotate((i / blades) * Math.PI * 2);
      g.beginPath();
      g.moveTo(40, -10);
      g.quadraticCurveTo(160, -70, 238, -20);
      g.quadraticCurveTo(170, 30, 50, 22);
      g.closePath();
      g.fill();
      g.restore();
    }
    g.fillStyle = "#2a2d35";
    g.beginPath(); g.arc(0, 0, 62, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#444a56"; g.lineWidth = 4;
    g.beginPath(); g.arc(0, 0, 50, 0, Math.PI * 2); g.stroke();
  });
}

// ---- imperfection maps ----------------------------------------------------------------------------
// Real surfaces are never perfectly even: a little roughness variation (smudges, fingerprints),
// fine scratches, brushed streaks, a micro surface and soft grime in the creases. These are data maps
// (linear, not sRGB), tileable (RepeatWrapping, periodic noise), seeded and cached like the rest.
// Roughness maps sit mostly between 0.78 and 1.0 (mean ≈ ROUGH_MAP_MEAN) because three multiplies
// `roughness` by the map: materials.ts divides the base roughness by the mean so the look keeps its
// overall gloss and only gains variation.

export const ROUGH_MAP_MEAN = 0.9;

/** Periodic value noise in [0,1] over a size×size grid: octaves of `cells` lattice cells across
 * the tile (integers keep it tileable), smoothstep-interpolated, weighted by `amp`. */
function noiseField(seed: string, size: number, octaves: { cells: number; amp: number; sx?: number }[]): Float32Array {
  const out = new Float32Array(size * size);
  let total = 0;
  for (const [o, { cells, amp, sx = 1 }] of octaves.entries()) {
    total += amp;
    const cx = Math.max(1, Math.round(cells * sx)), cy = Math.max(1, cells);
    const lat = new Float32Array(cx * cy);
    for (let i = 0; i < lat.length; i++) lat[i] = rnd(`${seed}~${o}`, i);
    for (let y = 0; y < size; y++) {
      const fy = (y / size) * cy, y0 = Math.floor(fy), ty = fy - y0, sy = ty * ty * (3 - 2 * ty);
      const r0 = (y0 % cy) * cx, r1 = ((y0 + 1) % cy) * cx;
      for (let x = 0; x < size; x++) {
        const fx = (x / size) * cx, x0 = Math.floor(fx), tx = fx - x0, s = tx * tx * (3 - 2 * tx);
        const a = x0 % cx, b = (x0 + 1) % cx;
        const top = lat[r0 + a]! + (lat[r0 + b]! - lat[r0 + a]!) * s;
        const bot = lat[r1 + a]! + (lat[r1 + b]! - lat[r1 + a]!) * s;
        out[y * size + x]! += (top + (bot - top) * sy) * amp;
      }
    }
  }
  for (let i = 0; i < out.length; i++) out[i] = out[i]! / total;
  return out;
}

function putGray(g: CanvasRenderingContext2D, size: number, v: (i: number) => number) {
  const img = g.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const c = Math.max(0, Math.min(255, Math.round(v(i) * 255)));
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = c;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}

/** A tangent-space normal map from a height field (wrapped differences, so it tiles). */
function putNormal(g: CanvasRenderingContext2D, size: number, h: Float32Array, strength: number) {
  const img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const l = h[y * size + ((x - 1 + size) % size)]!, r = h[y * size + ((x + 1) % size)]!;
    const u = h[((y - 1 + size) % size) * size + x]!, d = h[((y + 1) % size) * size + x]!;
    const nx = (l - r) * strength, ny = (d - u) * strength, nz = 1;
    const len = Math.hypot(nx, ny, nz);
    const i = (y * size + x) * 4;
    img.data[i] = Math.round((nx / len * 0.5 + 0.5) * 255);
    img.data[i + 1] = Math.round((ny / len * 0.5 + 0.5) * 255);
    img.data[i + 2] = Math.round((nz / len * 0.5 + 0.5) * 255);
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}

function tile(t: THREE.CanvasTexture): THREE.CanvasTexture {
  if (t.wrapS !== THREE.RepeatWrapping) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.needsUpdate = true;
  }
  return t;
}

/** Draw soft fingerprint whorls and wipe smears (darker = glossier, as skin oil is). Wrapped: each
 * mark is drawn at its 9 tile offsets so it crosses edges seamlessly. */
function prints(g: CanvasRenderingContext2D, seed: string, size: number, n: number) {
  g.save();
  g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = rnd(seed, i * 11) * size, y = rnd(seed, i * 11 + 1) * size;
    const r = size * (0.025 + rnd(seed, i * 11 + 2) * 0.03), rot = rnd(seed, i * 11 + 3) * Math.PI;
    const smear = rnd(seed, i * 11 + 4) > 0.55;
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      g.save();
      g.translate(x + ox, y + oy); g.rotate(rot);
      if (smear) {
        const grd = g.createLinearGradient(-r * 3, 0, r * 3, 0);
        grd.addColorStop(0, "rgba(0,0,0,0)"); grd.addColorStop(0.5, "rgba(0,0,0,0.10)"); grd.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = grd;
        g.beginPath(); g.ellipse(0, 0, r * 3, r * 0.7, 0, 0, Math.PI * 2); g.fill();
      } else {
        g.strokeStyle = "rgba(0,0,0,0.09)";
        g.lineWidth = Math.max(1, size / 700);
        for (let k = 1; k < 9; k++) { g.beginPath(); g.ellipse(0, 0, r * k / 8, r * k / 8 * 0.72, 0, 0.2 * k, Math.PI * 2 - 0.15 * k); g.stroke(); }
      }
      g.restore();
    }
  }
  g.restore();
}

/** Fine scratches: `directional` mostly along one axis (machined, wiped), else random. Lighter
 * = rougher. Wrapped across tile edges. */
function scratches(g: CanvasRenderingContext2D, seed: string, size: number, n: number, directional: boolean, alpha = 0.22) {
  g.save();
  g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = rnd(seed, i * 7) * size, y = rnd(seed, i * 7 + 1) * size;
    const ang = directional ? (rnd(seed, i * 7 + 2) - 0.5) * 0.25 : rnd(seed, i * 7 + 2) * Math.PI;
    const len = size * (0.03 + Math.pow(rnd(seed, i * 7 + 3), 2) * 0.25);
    const bend = (rnd(seed, i * 7 + 4) - 0.5) * len * 0.15;
    g.strokeStyle = `rgba(255,255,255,${alpha * (0.3 + rnd(seed, i * 7 + 5) * 0.7)})`;
    g.lineWidth = Math.max(0.6, size / 1400) * (0.6 + rnd(seed, i * 7 + 6));
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      const dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2;
      g.beginPath();
      g.moveTo(x + ox - dx, y + oy - dy);
      g.quadraticCurveTo(x + ox - dy * 0 + bend, y + oy + bend, x + ox + dx, y + oy + dy);
      g.stroke();
    }
  }
  g.restore();
}

/** Roughness variation: low-frequency cloudy noise and a few fingerprints/smears. */
export function smudgeRoughTexture(seed = "smudge", size = 512): THREE.CanvasTexture {
  return tile(canvasTexture(`smudgeR|${seed}|${size}`, size, size, (g) => {
    const n = noiseField(seed, size, [{ cells: 3, amp: 1 }, { cells: 7, amp: 0.5 }, { cells: 17, amp: 0.25 }]);
    putGray(g, size, (i) => 0.8 + n[i]! * 0.2);
    prints(g, `${seed}p`, size, 9);
  }, false));
}

/** Fine scratches over a near-white base (directional or random). */
export function scratchRoughTexture(seed = "scratch", directional = false, size = 1024): THREE.CanvasTexture {
  return tile(canvasTexture(`scratchR|${seed}|${directional}|${size}`, size, size, (g) => {
    g.fillStyle = "rgb(222,222,222)"; g.fillRect(0, 0, size, size);
    scratches(g, seed, size, directional ? 260 : 140, directional);
  }, false));
}

/** Wear: smudges + fingerprints + fine random scratches in one roughness map (the default for
 * handled metal and gloss surfaces). */
export function wearRoughTexture(seed = "wear", size = 1024): THREE.CanvasTexture {
  return tile(canvasTexture(`wearR|${seed}|${size}`, size, size, (g) => {
    const n = noiseField(seed, size, [{ cells: 3, amp: 1 }, { cells: 8, amp: 0.45 }, { cells: 21, amp: 0.2 }]);
    putGray(g, size, (i) => 0.8 + n[i]! * 0.18);
    prints(g, `${seed}p`, size, 10);
    scratches(g, `${seed}s`, size, 120, false, 0.16);
  }, false));
}

/** Brushed metal streaks along U: roughness (`kind` "rough") or a normal map (`kind` "normal"). */
export function brushedTexture(kind: "rough" | "normal", seed = "brushed", size = 1024): THREE.CanvasTexture {
  return tile(canvasTexture(`brushed|${kind}|${seed}|${size}`, size, size, (g) => {
    // streaks: noise stretched far along x (few cells across, many down), plus per-row jitter
    const n = noiseField(seed, size, [{ cells: 220, amp: 1, sx: 0.02 }, { cells: 512, amp: 0.6, sx: 0.04 }, { cells: 6, amp: 0.35 }]);
    if (kind === "rough") putGray(g, size, (i) => 0.78 + n[i]! * 0.22);
    else putNormal(g, size, n, 1.6);
    if (kind === "rough") scratches(g, `${seed}s`, size, 60, true, 0.12);
  }, false));
}

/** Micro surface: fine noise as a normal map (casting texture, orange peel, moulded plastic). */
export function microNormalTexture(seed = "micro", size = 512): THREE.CanvasTexture {
  return tile(canvasTexture(`microN|${seed}|${size}`, size, size, (g) => {
    const n = noiseField(seed, size, [{ cells: 64, amp: 1 }, { cells: 128, amp: 0.6 }, { cells: 16, amp: 0.3 }]);
    putNormal(g, size, n, 3);
  }, false));
}

/** Dust and grime: white with soft darker blotches; used as an ambient-occlusion map (it only
 * darkens indirect light, so the hue the scene chose stays). */
export function grimeTexture(seed = "grime", size = 512): THREE.CanvasTexture {
  return tile(canvasTexture(`grime|${seed}|${size}`, size, size, (g) => {
    const n = noiseField(seed, size, [{ cells: 4, amp: 1 }, { cells: 9, amp: 0.6 }, { cells: 40, amp: 0.3 }]);
    putGray(g, size, (i) => {
      const v = n[i]!;
      const blot = Math.max(0, (v - 0.55) / 0.45); // only the top of the noise becomes grime
      return 1 - blot * 0.55;
    });
  }, false));
}
