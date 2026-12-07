// Procedural surfaces for the realistic sample, painted once per key on a 2D canvas (same key → same
// pixels): packed dirt, brick, cast concrete, painted iron with chips and rust, galvanised steel, soil
// strata for the cut face, wet sand. No image files.
import { random } from "remotion";
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();
const r = (seed: string, i: number) => random(`${seed}:${i}`);

function tex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, opts: { srgb?: boolean; repeat?: [number, number] } = {}): THREE.CanvasTexture {
  const k = `${key}|${opts.repeat?.join("x") ?? ""}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (opts.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (opts.repeat) t.repeat.set(...opts.repeat);
  cache.set(k, t);
  return t;
}

/** speckle: many small soft dots of colours around a base */
function speckle(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], rMin: number, rMax: number, alpha = 0.5) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * (0.4 + r(seed, i * 5) * 0.6);
    g.fillStyle = cols[Math.floor(r(seed, i * 5 + 1) * cols.length)]!;
    const rad = rMin + r(seed, i * 5 + 2) * (rMax - rMin);
    g.beginPath();
    g.ellipse(r(seed, i * 5 + 3) * w, r(seed, i * 5 + 4) * h, rad, rad * (0.6 + r(seed, i * 9) * 0.6), r(seed, i * 7) * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

export function dirtMap(repeat: [number, number] = [8, 8]) {
  return tex("dirt", 1024, 1024, (g) => {
    g.fillStyle = "#a07a55"; g.fillRect(0, 0, 1024, 1024);
    speckle(g, "d1", 1024, 1024, 260, ["#8c6644", "#b48b62", "#7a5a3c", "#c29a6e"], 30, 120, 0.25);
    speckle(g, "d2", 1024, 1024, 5000, ["#6e5034", "#c8a47a", "#5a4430", "#d8b88c"], 1, 4, 0.55);
    speckle(g, "d3", 1024, 1024, 220, ["#8f8a80", "#a8a298", "#6f6a62"], 3, 9, 0.85); // pebbles
  }, { repeat });
}
export function dirtRough(repeat: [number, number] = [8, 8]) {
  return tex("dirtR", 512, 512, (g) => {
    g.fillStyle = "#e8e8e8"; g.fillRect(0, 0, 512, 512);
    speckle(g, "dr", 512, 512, 1500, ["#bdbdbd", "#ffffff"], 1, 4, 0.6);
  }, { srgb: false, repeat });
}

export function brickMap(repeat: [number, number] = [2, 1]) {
  return tex("brick", 1024, 512, (g) => {
    g.fillStyle = "#a3978a"; g.fillRect(0, 0, 1024, 512); // mortar
    const bw = 128, bh = 48;
    for (let row = 0; row < 512 / bh + 1; row++) {
      for (let col = -1; col < 1024 / bw + 1; col++) {
        const x = col * bw + (row % 2 ? bw / 2 : 0), y = row * bh;
        const i = row * 40 + col + 41;
        const k = r("br", i); const base = [118 + k * 42, 58 + k * 22 + r("br", i + 500) * 10, 44 + k * 14 + r("br", i + 900) * 8];
        g.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`;
        g.fillRect(x + 4, y + 4, bw - 8, bh - 8);
        speckle(g, `bs${i}`, 0, 0, 0, [], 0, 0);
        for (let k = 0; k < 30; k++) {
          g.globalAlpha = 0.25;
          g.fillStyle = r("bk", i * 31 + k) > 0.5 ? "#5e2a1a" : "#d79a7a";
          g.fillRect(x + 4 + r("bx", i * 31 + k) * (bw - 10), y + 4 + r("by", i * 31 + k) * (bh - 10), 3, 2);
        }
        g.globalAlpha = 1;
      }
    }
  }, { repeat });
}

export function concreteMap(repeat: [number, number] = [2, 2], tint = "#b9b4aa") {
  return tex(`concrete${tint}`, 1024, 1024, (g) => {
    g.fillStyle = tint; g.fillRect(0, 0, 1024, 1024);
    speckle(g, "c1", 1024, 1024, 160, ["#a59f94", "#c9c4ba", "#9a948a"], 40, 160, 0.22);
    speckle(g, "c2", 1024, 1024, 7000, ["#8d877e", "#d6d1c8", "#77726a"], 0.8, 2.6, 0.5);
    // wet stain where the water runs
    const grd = g.createRadialGradient(700, 520, 20, 700, 520, 330);
    grd.addColorStop(0, "rgba(70,62,52,0.55)"); grd.addColorStop(1, "rgba(70,62,52,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 1024, 1024);
  }, { repeat });
}

/** painted cast iron: the paint colour, chipped to dark iron and rust at seeded spots */
export function paintedIron(paint: string, seed = "pi") {
  return tex(`iron${paint}${seed}`, 1024, 1024, (g) => {
    g.fillStyle = paint; g.fillRect(0, 0, 1024, 1024);
    // soft cloudy variation in the paint, no visible dots
    speckle(g, `${seed}a`, 1024, 1024, 60, ["rgba(0,0,0,0.5)", "rgba(255,255,255,0.4)"], 120, 320, 0.06);
    speckle(g, `${seed}g`, 1024, 1024, 9000, ["rgba(0,0,0,0.6)", "rgba(255,255,255,0.5)"], 0.6, 1.4, 0.12);
    // worn edges: thin rust streaks running down, a few small chips
    for (let i = 0; i < 26; i++) {
      const x = r(seed, 3000 + i) * 1024, y = r(seed, 3100 + i) * 1024;
      const grd = g.createLinearGradient(0, y, 0, y + 160);
      grd.addColorStop(0, "rgba(110,62,30,0.35)"); grd.addColorStop(1, "rgba(110,62,30,0)");
      g.fillStyle = grd; g.fillRect(x, y, 2 + r(seed, 3300 + i) * 3, 60 + r(seed, 3200 + i) * 140);
    }
    speckle(g, `${seed}b`, 1024, 1024, 30, ["#4a3426", "#6b4128"], 1.5, 4, 0.7);
  });
}
export function ironRough(seed = "pi") {
  return tex(`ironR${seed}`, 512, 512, (g) => {
    g.fillStyle = "#8a8a8a"; g.fillRect(0, 0, 512, 512);
    speckle(g, `${seed}g`, 512, 512, 3000, ["#9a9a9a", "#7a7a7a"], 0.6, 1.4, 0.5);
  }, { srgb: false });
}

/** galvanised steel: mottled grey spangle */
export function galvanised() {
  return tex("galv", 512, 512, (g) => {
    g.fillStyle = "#a9adb0"; g.fillRect(0, 0, 512, 512);
    speckle(g, "gv", 512, 512, 400, ["#bfc3c6", "#93979a", "#cfd2d4"], 6, 22, 0.35);
  });
}

/** the cut face of the ground, top to bottom: topsoil, red laterite clay, sandy silt, grey kankar,
 * weathered rock, then saturated sand (the water layer). `depth` metres map to the texture height. */
export const STRATA: { name: string; to: number; col: string; dots: string[] }[] = [
  { name: "topsoil", to: 0.07, col: "#6b4a2e", dots: ["#4c3420", "#8a6440", "#3a2a1a"] },
  { name: "clay", to: 0.27, col: "#94553a", dots: ["#7a4027", "#ad6a4a", "#87492f"] },
  { name: "silt", to: 0.47, col: "#c4a378", dots: ["#a88a62", "#dcc298", "#9a7c56"] },
  { name: "kankar", to: 0.62, col: "#9b9284", dots: ["#c9c0b0", "#6e665a", "#e0d8c8"] },
  { name: "rock", to: 0.78, col: "#6d6660", dots: ["#857c74", "#4f4944", "#9a928a"] },
  { name: "water", to: 1, col: "#4f5f63", dots: ["#6f8387", "#3a4648", "#8aa2a8"] },
];
/** `rx` repeats it across so the grains stay round on a wide face */
export function strataMap(rx = 1) {
  return tex("strata", 512, 2048, (g) => {
    const H = 2048;
    let y0 = 0;
    STRATA.forEach((s, i) => {
      const y1 = s.to * H;
      g.fillStyle = s.col; g.fillRect(0, y0, 512, y1 - y0 + 2);
      g.save(); g.beginPath(); g.rect(0, y0, 512, y1 - y0); g.clip();
      speckle(g, `st${i}`, 512, H, 14000, s.dots, 0.6, 2.2, 0.55);
      if (i === 3 || i === 4) speckle(g, `stb${i}`, 512, H, 700, s.dots, 2, 5, 0.8);
      g.restore();
      // a wavy boundary line
      g.strokeStyle = "rgba(20,12,6,0.35)"; g.lineWidth = 3; g.beginPath();
      for (let x = 0; x <= 512; x += 16) g.lineTo(x, y1 + Math.sin(x * 0.03 + i) * 8 + (r("sb", i * 50 + x) - 0.5) * 6);
      g.stroke();
      y0 = y1;
    });
    // water glints in the saturated layer
    speckle(g, "wg", 512, H, 0, [], 0, 0);
    for (let i = 0; i < 500; i++) {
      g.globalAlpha = 0.35; g.fillStyle = "#b9e2f0";
      const y = STRATA[4]!.to * H + r("wgy", i) * (1 - STRATA[4]!.to) * H;
      g.fillRect(r("wgx", i) * 512, y, 2, 2);
    }
    g.globalAlpha = 1;
  }, { repeat: [rx, 1] });
}

/** flowing water: soft vertical streaks, scrolled per frame with `offset.y` */
export function waterStreaks() {
  return tex("wstreak", 128, 512, (g) => {
    g.fillStyle = "#cfe8f4"; g.fillRect(0, 0, 128, 512);
    for (let i = 0; i < 70; i++) {
      g.globalAlpha = 0.25 + r("ws", i) * 0.5;
      g.fillStyle = r("wc", i) > 0.5 ? "#ffffff" : "#7fb2cc";
      g.fillRect(r("wx", i) * 128, r("wy", i) * 512, 2 + r("ww", i) * 5, 30 + r("wh", i) * 120);
    }
    g.globalAlpha = 1;
  });
}

export function leafMap() {
  return tex("leaf", 512, 512, (g) => {
    g.fillStyle = "#4f6b2c"; g.fillRect(0, 0, 512, 512);
    speckle(g, "lf", 512, 512, 2500, ["#6c8a3a", "#3b5520", "#839f4a", "#2f451a"], 3, 10, 0.8);
  });
}
export function barkMap() {
  return tex("bark", 256, 512, (g) => {
    g.fillStyle = "#5b4636"; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 60; i++) {
      g.globalAlpha = 0.5; g.fillStyle = r("bk", i) > 0.5 ? "#3c2e24" : "#7a6450";
      g.fillRect(r("bx", i) * 256, 0, 2 + r("bw", i) * 6, 512);
    }
    g.globalAlpha = 1;
  });
}
