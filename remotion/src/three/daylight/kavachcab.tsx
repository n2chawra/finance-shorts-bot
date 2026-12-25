// The locomotive cab with the Kavach screen (first made for v-20261226-71, how Kavach stops two trains on one line):
// the inside of an Indian electric locomotive's driving cab, built like the WAP-7's. The driver's desk runs across
// the front under a two-pane raked windscreen (rubber-sealed frame, wipers outside, a roller sun blind); on its
// sloped instrument panel the Kavach driver-machine interface (DMI: a bezelled display with rubber soft keys, its
// picture drawn from props: wake, the braking curve, the train's dot on it, the red alarm), the speed indicator
// (ticks and an arc, no numbers), two duplex air-pressure gauges, a row of push buttons, indicator lamps and toggle
// switches, placards; on the desk top the master controller (throttle) in its notched gate; on a floor stand at the
// driver's left the automatic air-brake handle (A9) in its notched quadrant with the independent brake (SA9) beside
// it. Kavach brakes through the engine's own brake system, never by moving the driver's handle: the onboard Kavach
// unit (a cabinet by the back wall) sends its command down a cable to the brake interface valve under the desk
// (`pulse` runs a glow along that cable and lights the valve); the A9 handle moves only with the driver's hand.
// Also: the swivel seat on its pedestal with the driver seated (shirt, trousers, shoes, a watch), hands posed by
// prop; the left side wall with a sliding window, the back wall with the engine-room door (window, hinges, lever
// handle, kick plate), a red fire extinguisher on its bracket, a wall fan in its cage, the cab light, a chequer-plate
// floor with a rubber mat and the vigilance and horn foot pedals. The outside skin is the red-and-white livery.
// Units: metres, the cab floor at y = 0, its middle at x = z = 0; the train runs toward +x, the driver sits on the
// left (z < 0). Pure functions of their props; no figure is typed here (any text on the screen comes in as a prop).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { BevelGeometry, bevelExtrude } from "../Bevel";
import { chrome, copper, finish, glass, paintedMetal, plastic, rubber, steel } from "../materials";
import { paintedIron } from "./materials";
import type { V3 } from "./stage";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const q = (x: number, n: number) => Math.round(clamp01(x) * n) / n;

// ---- proportions -------------------------------------------------------------------------------------------------

/** the cab's measures (a WAP-7-like cab: about 2.4 m deep inside, 3 m wide, 2.25 m to the roof) */
export const KCAB = {
  back: -1.2, front: 1.2, half: 1.5, roof: 2.25,
  /** the windscreen's bottom and top edges (x, y): it leans back */
  wsBot: [1.2, 1.14] as [number, number], wsTop: [1.075, 2.08] as [number, number],
  /** the sloped instrument panel's lower and upper edges (x, y) */
  panelLo: [0.74, 0.86] as [number, number], panelHi: [1.02, 1.14] as [number, number],
  deskTop: 0.85, deskEdge: 0.47,
  /** the driver's seat and his place across the cab */
  driverZ: -0.66, seatX: 0.0,
  /** the A9 brake stand and the master controller */
  a9: [0.34, -1.16] as [number, number], a9Top: 0.97, a9Arm: 0.2,
  ctrl: [0.6, -0.28] as [number, number],
  /** the onboard Kavach unit's cabinet (against the back wall) and the brake interface valve (under the desk) */
  unit: [-0.97, -0.3] as [number, number], valve: [0.78, -1.28] as [number, number],
};
/** the seated driver's eye (for point-of-view shots out of the windscreen or down at the screen) */
export const KAVACH_EYE: V3 = [0.13, 1.33, KCAB.driverZ];

// the instrument panel's frame: local +x across the cab (world +z), +y up the slope, +z out of the panel
const PANEL_N = new THREE.Vector3(KCAB.panelLo[1] - KCAB.panelHi[1], KCAB.panelHi[0] - KCAB.panelLo[0], 0).normalize();
const PANEL_U = new THREE.Vector3(KCAB.panelHi[0] - KCAB.panelLo[0], KCAB.panelHi[1] - KCAB.panelLo[1], 0).normalize();
const PANEL_Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), PANEL_U, PANEL_N));
/** a point on the panel: `t` 0..1 up the slope, `z` across, `out` metres off its face */
export function panelAt(t: number, z: number, out = 0): V3 {
  const x = lerp(KCAB.panelLo[0], KCAB.panelHi[0], t) + PANEL_N.x * out;
  const y = lerp(KCAB.panelLo[1], KCAB.panelHi[1], t) + PANEL_N.y * out;
  return [x, y, z];
}
const DMI = { t: 0.6, z: -0.7, w: 0.36, h: 0.27, d: 0.07, stand: 0.04, sw: 0.28, sh: 0.175 };
/** the Kavach screen's centre (cab at the origin) and the way it faces */
export const KAVACH_SCREEN: V3 = (() => {
  const p = panelAt(DMI.t, DMI.z, DMI.stand + DMI.d + 0.002);
  return [p[0] + PANEL_U.x * 0.03, p[1] + PANEL_U.y * 0.03, p[2]];
})();
export const KAVACH_SCREEN_NORMAL: V3 = [PANEL_N.x, PANEL_N.y, 0];
/** the speed indicator's centre */
export const KAVACH_DIAL: V3 = panelAt(0.56, -0.25, 0.03);
/** the onboard Kavach unit's front (its lamps) and the brake interface valve */
export const KAVACH_UNIT: V3 = [KCAB.unit[0] + 0.2, 0.8, KCAB.unit[1]];
export const KAVACH_VALVE: V3 = [KCAB.valve[0], 0.2, KCAB.valve[1]];

// ---- textures and materials ----------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, opts: { repeat?: [number, number]; srgb?: boolean } = {}): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (opts.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (opts.repeat) t.repeat.set(...opts.repeat);
  texCache.set(key, t);
  return t;
}
const rnd = (s: string, i: number) => random(`kcab:${s}:${i}`);

/** cab wall panels (1 m tile): cream-grey paint, seams every half metre with rivet rows, scuffs and finger marks */
function wallTex() {
  return canvasTex("kc-wall", 512, 512, (g) => {
    g.fillStyle = "#cfcbbb"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40; i++) {
      g.globalAlpha = 0.05; g.fillStyle = rnd("wc", i) > 0.5 ? "#8a8676" : "#ffffff";
      g.beginPath(); g.arc(rnd("wx", i) * 512, rnd("wy", i) * 512, 40 + rnd("wr", i) * 90, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    g.strokeStyle = "rgba(60,58,50,0.55)"; g.lineWidth = 3;
    for (const p of [1, 256]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(512, p); g.stroke(); }
    g.fillStyle = "rgba(255,255,255,0.35)";
    for (const p of [5, 260]) { g.fillRect(p, 0, 1.5, 512); g.fillRect(0, p, 512, 1.5); }
    for (let k = 0; k < 512; k += 32) for (const p of [12, 244, 268, 500]) {
      g.fillStyle = "rgba(70,66,56,0.7)"; g.beginPath(); g.arc(p, k + 16, 4, 0, TAU); g.fill();
      g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.arc(p - 1, k + 15, 1.6, 0, TAU); g.fill();
      g.fillStyle = "rgba(70,66,56,0.7)"; g.beginPath(); g.arc(k + 16, p, 4, 0, TAU); g.fill();
    }
    for (let i = 0; i < 26; i++) {
      g.globalAlpha = 0.18; g.strokeStyle = "#4b473e"; g.lineWidth = 1 + rnd("sl", i) * 2;
      const x = rnd("sx", i) * 512, y = rnd("sy", i) * 512, a = rnd("sa", i) * 0.6 - 0.3, l = 10 + rnd("sn", i) * 50;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    g.globalAlpha = 1;
  }, { repeat: [1, 1] });
}

/** the desk's paint: blue-grey with fine speckle and worn, lighter scratches */
function deskTex() {
  return canvasTex("kc-desk", 512, 512, (g) => {
    g.fillStyle = "#4a5866"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4000; i++) {
      g.globalAlpha = 0.18; g.fillStyle = rnd("dc", i) > 0.5 ? "#2d3640" : "#6d7c8a";
      g.fillRect(rnd("dx", i) * 512, rnd("dy", i) * 512, 1.5, 1.5);
    }
    for (let i = 0; i < 70; i++) {
      g.globalAlpha = 0.35; g.strokeStyle = rnd("ds", i) > 0.4 ? "#8e9aa5" : "#2a2f35"; g.lineWidth = 0.8 + rnd("dw", i) * 1.4;
      const x = rnd("dsx", i) * 512, y = rnd("dsy", i) * 512, a = rnd("dsa", i) * TAU, l = 6 + rnd("dsl", i) * 34;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    g.globalAlpha = 1;
  }, { repeat: [2, 2] });
}

/** chequer (diamond) floor plate, worn bright on the raised bars where boots go */
function floorTex() {
  return canvasTex("kc-floor", 512, 512, (g) => {
    g.fillStyle = "#6f7276"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3000; i++) { g.globalAlpha = 0.25; g.fillStyle = rnd("fc", i) > 0.5 ? "#55585c" : "#8a8d91"; g.fillRect(rnd("fx", i) * 512, rnd("fy", i) * 512, 2, 2); }
    g.globalAlpha = 1;
    const s = 32;
    for (let r = 0; r < 512 / s; r++) for (let c = 0; c < 512 / s; c++) {
      const x = c * s + s / 2, y = r * s + s / 2, a = (r + c) % 2 ? Math.PI / 4 : -Math.PI / 4;
      g.save(); g.translate(x, y); g.rotate(a);
      g.fillStyle = "#3e4144"; g.fillRect(-11, -3.5, 22, 7);
      g.fillStyle = rnd("fw", r * 40 + c) > 0.6 ? "#c3c6c9" : "#9a9da1"; g.fillRect(-10, -2.5, 20, 4);
      g.restore();
    }
    for (let i = 0; i < 40; i++) { g.globalAlpha = 0.08; g.fillStyle = "#2c2418"; g.beginPath(); g.arc(rnd("gx", i) * 512, rnd("gy", i) * 512, 20 + rnd("gr", i) * 60, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  }, { repeat: [4, 4] });
}

/** yellow-and-black hazard stripes */
function hazardTex() {
  return canvasTex("kc-hazard", 256, 64, (g) => {
    g.fillStyle = "#f2c230"; g.fillRect(0, 0, 256, 64);
    g.fillStyle = "#1c1c1c";
    for (let x = -64; x < 320; x += 48) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 24, 64); g.lineTo(x + 88, 0); g.lineTo(x + 64, 0); g.fill(); }
    for (let i = 0; i < 60; i++) { g.globalAlpha = 0.3; g.fillStyle = "#6b5a3a"; g.fillRect(rnd("hx", i) * 256, rnd("hy", i) * 64, 3, 2); }
    g.globalAlpha = 1;
  });
}

/** a riveted instruction plate: lines of print (no words), a border, a coloured band at the top */
function placardTex(seed: string, band = "#b8231c") {
  return canvasTex(`kc-plac-${seed}-${band}`, 256, 160, (g) => {
    g.fillStyle = "#eae6da"; g.fillRect(0, 0, 256, 160);
    g.fillStyle = band; g.fillRect(8, 8, 240, 28);
    g.strokeStyle = "#2a2a2a"; g.lineWidth = 3; g.strokeRect(4, 4, 248, 152);
    g.fillStyle = "#3a3a3a";
    for (let i = 0; i < 6; i++) g.fillRect(20, 50 + i * 16, 120 + rnd(seed, i) * 100, 5);
    g.fillStyle = "#777"; for (const [x, y] of [[12, 12], [244, 12], [12, 148], [244, 148]] as const) { g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
    g.globalAlpha = 0.15; g.fillStyle = "#5a4a2a"; g.fillRect(0, 120, 256, 40); g.globalAlpha = 1;
  });
}

/** the onboard unit's front: card slots with handles, ventilation slots, a printed band (no words) */
function unitTex() {
  return canvasTex("kc-unit", 512, 768, (g) => {
    g.fillStyle = "#c9ccc8"; g.fillRect(0, 0, 512, 768);
    g.fillStyle = "#1e4f8a"; g.fillRect(0, 0, 512, 60);
    g.fillStyle = "#e9edf0"; g.fillRect(24, 20, 180, 20);
    // the card rack: ten cards with pull handles and screws
    g.fillStyle = "#2a2e33"; g.fillRect(14, 80, 484, 330);
    // vent slots
    g.fillStyle = "#4a4e52";
    for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) g.fillRect(40 + c * 75, 430 + r * 24, 60, 8);
    g.fillStyle = "#eae6da"; g.fillRect(150, 640, 212, 90); g.strokeStyle = "#333"; g.lineWidth = 3; g.strokeRect(150, 640, 212, 90);
    g.fillStyle = "#3a3a3a"; for (let i = 0; i < 4; i++) g.fillRect(166, 656 + i * 18, 120 + rnd("ul", i) * 60, 5);
    for (let i = 0; i < 30; i++) { g.globalAlpha = 0.12; g.fillStyle = "#3a3226"; g.fillRect(rnd("ux", i) * 512, 700 + rnd("uy", i) * 68, 20, 3); }
    g.globalAlpha = 1;
  });
}

/** the speed indicator's face: a black dial, an arc with a red sector at the top end, ticks, no numbers */
function dialTex() {
  return canvasTex("kc-dial", 512, 512, (g) => {
    g.fillStyle = "#0d0f12"; g.beginPath(); g.arc(256, 256, 254, 0, TAU); g.fill();
    g.strokeStyle = "#f0f0ea";
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI * 0.75 + (i / 40) * Math.PI * 1.5;
      const big = i % 5 === 0;
      g.lineWidth = big ? 9 : 3.5;
      const r0 = big ? 168 : 192;
      g.beginPath(); g.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0); g.lineTo(256 + Math.cos(a) * 226, 256 + Math.sin(a) * 226); g.stroke();
    }
    g.lineWidth = 12; g.strokeStyle = "#d8352a"; g.beginPath(); g.arc(256, 256, 236, Math.PI * 1.95, Math.PI * 2.25); g.stroke();
    g.strokeStyle = "#3aa364"; g.beginPath(); g.arc(256, 256, 236, Math.PI * 0.75, Math.PI * 1.2); g.stroke();
    g.fillStyle = "#c9c9c0"; g.fillRect(206, 330, 100, 14); g.fillRect(226, 352, 60, 8);
  });
}

/** a duplex pressure gauge's face: white, a scale, a red limit mark */
function gaugeTex() {
  return canvasTex("kc-gauge", 256, 256, (g) => {
    g.fillStyle = "#f3f1ea"; g.beginPath(); g.arc(128, 128, 126, 0, TAU); g.fill();
    g.strokeStyle = "#1b1b1b";
    for (let i = 0; i <= 30; i++) {
      const a = Math.PI * 0.75 + (i / 30) * Math.PI * 1.5;
      const big = i % 5 === 0; g.lineWidth = big ? 4 : 1.6;
      g.beginPath(); g.moveTo(128 + Math.cos(a) * (big ? 86 : 96), 128 + Math.sin(a) * (big ? 86 : 96)); g.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108); g.stroke();
    }
    g.strokeStyle = "#c42b20"; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 112, Math.PI * 2.0, Math.PI * 2.2); g.stroke();
    g.fillStyle = "#c42b20"; g.fillRect(100, 168, 24, 8); g.fillStyle = "#1b1b1b"; g.fillRect(132, 168, 24, 8);
  });
}

// the screen's picture, drawn from its props (quantised so neighbouring frames share a canvas; old ones dropped)
const screenCache = new Map<string, THREE.CanvasTexture>();
type ScreenState = { screen: number; curve: number; dot: number; alarm: number; speed: number; label: string; text: string; warn: string; blink: boolean };
function screenTex(p: ScreenState): THREE.CanvasTexture {
  const key = [q(p.screen, 30), q(p.curve, 90), q(p.dot, 120), q(p.alarm, 20), q(p.speed, 60), p.label, p.text, p.warn, p.blink].join("|");
  const hit = screenCache.get(key);
  if (hit) return hit;
  const W = 1024, H = 640;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const wake = clamp01(p.screen), al = clamp01(p.alarm);
  const bg = new THREE.Color("#04131f").lerp(new THREE.Color("#4a0606"), al);
  g.fillStyle = `#${bg.getHexString()}`; g.fillRect(0, 0, W, H);
  if (wake < 0.02) {
    g.fillStyle = "#020304"; g.fillRect(0, 0, W, H);
  } else if (wake < 0.55) {
    const k = wake / 0.55;
    g.fillStyle = "#020304"; g.fillRect(0, 0, W, H);
    g.globalAlpha = Math.min(1, k * 2);
    g.fillStyle = "#0c2a44"; g.fillRect(0, 250, W, 140);
    g.strokeStyle = "#7cc4ff"; g.lineWidth = 6; g.strokeRect(312, 300, 400, 40);
    g.fillStyle = "#7cc4ff"; g.fillRect(318, 306, 388 * k, 28);
    g.globalAlpha = 1;
  } else {
    const k = clamp01((wake - 0.55) / 0.45);
    g.globalAlpha = 0.25 + 0.75 * k;
    const accent = al > 0.5 ? "#ffd2c8" : "#9fd3ff";
    // top bar: the label, the signal aspect lamp, the mode boxes
    g.fillStyle = al > 0.5 ? "#7a0d0a" : "#0b2a43"; g.fillRect(0, 0, W, 78);
    g.fillStyle = accent; g.textBaseline = "middle"; g.textAlign = "left";
    let lf = 46; g.font = `bold ${lf}px Poppins, Arial, sans-serif`;
    while (lf > 24 && g.measureText(p.label).width > 560) { lf -= 2; g.font = `bold ${lf}px Poppins, Arial, sans-serif`; }
    g.fillText(p.label, 26, 41);
    const lamp = al > 0.3 ? "#ff2a1a" : p.curve > 0.02 ? "#ffcc22" : "#2bd46a";
    g.fillStyle = "#000"; g.beginPath(); g.arc(W - 52, 39, 27, 0, TAU); g.fill();
    g.fillStyle = lamp; g.beginPath(); g.arc(W - 52, 39, 21, 0, TAU); g.fill();
    for (let i = 0; i < 3; i++) { g.strokeStyle = accent; g.lineWidth = 3; g.strokeRect(W - 330 + i * 82, 16, 70, 46); }
    // the speed bar on the left
    const bx = 30, by = 110, bw = 70, bh = 400;
    g.strokeStyle = accent; g.lineWidth = 4; g.strokeRect(bx, by, bw, bh);
    const sp = clamp01(p.speed);
    g.fillStyle = al > 0.5 ? "#ff5a3a" : "#38d07a"; g.fillRect(bx + 6, by + bh - 6 - (bh - 12) * sp, bw - 12, (bh - 12) * sp);
    // the chart: permitted speed against distance to the red signal
    const cx = 150, cy = 110, cw = 820, ch = 400;
    g.strokeStyle = "rgba(159,211,255,0.18)"; g.lineWidth = 2;
    for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(cx + (cw * i) / 8, cy); g.lineTo(cx + (cw * i) / 8, cy + ch); g.stroke(); }
    for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(cx, cy + (ch * i) / 5); g.lineTo(cx + cw, cy + (ch * i) / 5); g.stroke(); }
    g.strokeStyle = accent; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy + ch); g.lineTo(cx + cw, cy + ch); g.stroke();
    const v = (u: number) => (u < 0.3 ? 1 : Math.sqrt(Math.max(0, 1 - (u - 0.3) / 0.62)));
    const px = (u: number) => cx + u * cw, py = (s: number) => cy + ch - s * (ch - 30);
    const cv = clamp01(p.curve);
    if (cv > 0) {
      const n = Math.max(2, Math.round(160 * cv));
      g.beginPath(); g.moveTo(px(0), py(0));
      for (let i = 0; i <= n; i++) { const u = (i / n) * cv; g.lineTo(px(u), py(v(u))); }
      g.lineTo(px(cv), py(0)); g.closePath();
      g.fillStyle = al > 0.5 ? "rgba(255,80,60,0.22)" : "rgba(255,204,34,0.16)"; g.fill();
      g.beginPath();
      for (let i = 0; i <= n; i++) { const u = (i / n) * cv; if (i === 0) g.moveTo(px(u), py(v(u))); else g.lineTo(px(u), py(v(u))); }
      g.strokeStyle = al > 0.5 ? "#ff6a4a" : "#ffcc22"; g.lineWidth = 9; g.lineJoin = "round"; g.stroke();
      if (cv > 0.88) {
        const sx = px(0.92);
        g.fillStyle = "#cfd6dc"; g.fillRect(sx - 4, py(0) - 120, 8, 120);
        g.fillStyle = "#111"; g.fillRect(sx - 20, py(0) - 170, 40, 60);
        g.fillStyle = "#ff2a1a"; g.beginPath(); g.arc(sx, py(0) - 150, 14, 0, TAU); g.fill();
      }
    }
    if (p.dot > 0 && cv > 0) {
      const u = Math.min(clamp01(p.dot), cv);
      const x = px(u), y = py(v(u));
      g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.arc(x, y, 30, 0, TAU); g.fill();
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x, y, 16, 0, TAU); g.fill();
      g.strokeStyle = "#0b2a43"; g.lineWidth = 4; g.stroke();
    }
    if (p.text) {
      g.fillStyle = "#ffffff"; g.textAlign = "right";
      let fs = 96; g.font = `bold ${fs}px Poppins, Arial, sans-serif`;
      while (fs > 40 && g.measureText(p.text).width > 380) { fs -= 4; g.font = `bold ${fs}px Poppins, Arial, sans-serif`; }
      g.fillText(p.text, cx + cw - 16, cy + 60);
    }
    if (al > 0.3 && p.blink && p.warn) {
      g.fillStyle = "#ff2a1a"; g.fillRect(150, 250, 820, 120);
      g.fillStyle = "#ffffff"; g.textAlign = "center";
      let fs = 72; g.font = `bold ${fs}px Poppins, Arial, sans-serif`;
      while (fs > 30 && g.measureText(p.warn).width > 780) { fs -= 4; g.font = `bold ${fs}px Poppins, Arial, sans-serif`; }
      g.fillText(p.warn, 560, 312);
    }
    for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(159,211,255,0.16)"; g.fillRect(20 + i * 125, 556, 110, 66); g.strokeStyle = accent; g.lineWidth = 2; g.strokeRect(20 + i * 125, 556, 110, 66); }
    g.globalAlpha = 1;
  }
  const grd = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 700);
  grd.addColorStop(0, "rgba(0,0,0,0)"); grd.addColorStop(1, "rgba(0,0,0,0.35)");
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  screenCache.set(key, t);
  if (screenCache.size > 48) {
    const first = screenCache.keys().next().value as string;
    screenCache.get(first)?.dispose(); screenCache.delete(first);
  }
  return t;
}

/** cotton shirting: a fine weave, soft fold shading, a darker seam every so often */
function fabricTex(base: string, seed: string) {
  return canvasTex(`kc-fab-${base}-${seed}`, 256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) { g.globalAlpha = 0.07; g.fillStyle = "#000"; g.fillRect(0, y, 256, 1); }
    for (let x = 0; x < 256; x += 2) { g.globalAlpha = 0.05; g.fillStyle = "#fff"; g.fillRect(x, 0, 1, 256); }
    for (let i = 0; i < 14; i++) {
      g.globalAlpha = 0.08; g.fillStyle = rnd(seed, i) > 0.5 ? "#000" : "#fff";
      g.save(); g.translate(rnd(seed, i + 50) * 256, rnd(seed, i + 90) * 256); g.rotate(rnd(seed, i + 130) * 3);
      g.fillRect(-90, -4, 180, 8 + rnd(seed, i + 170) * 10); g.restore();
    }
    g.globalAlpha = 1;
  }, { repeat: [3, 3] });
}

const matCache = new Map<string, THREE.Material>();
function mat<T extends THREE.Material>(key: string, make: () => T): T {
  const hit = matCache.get(key);
  if (hit) return hit as T;
  const m = make();
  matCache.set(key, m);
  return m;
}
const std = (p: THREE.MeshStandardMaterialParameters, hint?: Parameters<typeof finish>[1]) => finish(new THREE.MeshStandardMaterial(p), hint);
const M = {
  wall: () => mat("wall", () => std({ map: wallTex(), roughness: 0.62, metalness: 0.1 }, "paint")),
  skin: () => mat("skin", () => std({ map: paintedIron("#b3241c", "kcskin"), roughness: 0.45, metalness: 0.3 }, "paint")),
  white: () => mat("whiteband", () => std({ map: paintedIron("#ecebe4", "kcwhite"), roughness: 0.45, metalness: 0.2 }, "paint")),
  desk: () => mat("desk", () => std({ map: deskTex(), roughness: 0.55, metalness: 0.25 }, "paint")),
  panel: () => mat("panel", () => std({ color: "#2b3138", roughness: 0.7, metalness: 0.2 }, "paint")),
  frame: () => mat("frame", () => std({ map: paintedIron("#9aa2a6", "kcframe"), roughness: 0.5, metalness: 0.35 }, "paint")),
  floor: () => mat("floor", () => std({ map: floorTex(), bumpMap: floorTex(), bumpScale: 0.6, roughness: 0.62, metalness: 0.35, color: "#d8d4cc" }, "metal")),
  unit: () => mat("unit", () => std({ map: unitTex(), roughness: 0.55, metalness: 0.3 }, "paint")),
  unitSide: () => mat("unitside", () => std({ map: paintedIron("#c3c6c2", "kcunit"), roughness: 0.55, metalness: 0.3 }, "paint")),
  mat: () => rubber("#1f2124"),
  seal: () => rubber("#111214"),
  black: () => plastic("#17191c"),
  gloss: () => plastic("#121417", true),
  steel: () => steel("#a3a8ae"),
  chrome: () => chrome(),
  copper: () => copper("#c27a45"),
  glass: () => glass("#cfe6f2", { opacity: 0.16 }),
  hazard: () => mat("hazard", () => std({ map: hazardTex(), roughness: 0.55 }, "paint")),
  red: () => paintedMetal("#c4161c"),
  seat: () => mat("seat", () => std({ color: "#2e2a26", roughness: 0.82, metalness: 0 }, "rubber")),
  vinyl: () => mat("vinyl", () => std({ color: "#3a332c", roughness: 0.48, metalness: 0 }, "plastic")),
  cable: () => rubber("#1a1a1a"),
  brass: () => mat("brass", () => std({ color: "#b8913f", roughness: 0.35, metalness: 1 }, "metal")),
};
const basic = (key: string, color: string, toneMapped = false) => mat(`b-${key}-${color}`, () => new THREE.MeshBasicMaterial({ color, toneMapped }));
const glow = (key: string, color: string, k: number) => mat(`g-${key}-${color}-${q(k, 10)}`, () => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.15 + 2.5 * q(k, 10), roughness: 0.3 }));

// ---- geometry helpers ----------------------------------------------------------------------------------------------

const useGeo = <G extends THREE.BufferGeometry>(key: string, make: () => G): G => useMemo(make, [key]); // eslint-disable-line react-hooks/exhaustive-deps
function lathe(pts: [number, number][], segs = 32) {
  return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), segs);
}
function roundRect<P extends THREE.Path>(w: number, h: number, r: number, cx: number, cy: number, path: P): P {
  const x0 = cx - w / 2, y0 = cy - h / 2;
  path.moveTo(x0 + r, y0);
  path.lineTo(x0 + w - r, y0); path.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  path.lineTo(x0 + w, y0 + h - r); path.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  path.lineTo(x0 + r, y0 + h); path.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
  path.lineTo(x0, y0 + r); path.quadraticCurveTo(x0, y0, x0 + r, y0);
  return path;
}
/** a rounded rectangle with rounded holes (frames, seals, panels with openings) */
function frameShape(w: number, h: number, r: number, holes: { w: number; h: number; r: number; x: number; y: number }[], cx = 0, cy = 0) {
  const s = roundRect(w, h, r, cx, cy, new THREE.Shape());
  for (const o of holes) s.holes.push(roundRect(o.w, o.h, o.r, o.x, o.y, new THREE.Path()));
  return s;
}

type M4 = THREE.Matrix4;
const m4 = (p: V3, qq: THREE.Quaternion = new THREE.Quaternion(), s: V3 = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(...p), qq, new THREE.Vector3(...s));
const Inst: React.FC<{ mats: M4[]; material: THREE.Material; children: React.ReactNode; shadow?: boolean }> = ({ mats: ms, material, children, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    ms.forEach((x, i) => m.setMatrixAt(i, x));
    m.count = ms.length; m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
  });
  if (!ms.length) return null;
  return <instancedMesh ref={ref} args={[undefined, undefined, ms.length]} material={material} castShadow={shadow} receiveShadow frustumCulled={false}>{children}</instancedMesh>;
};
/** the panel's frame turned so a cylinder's axis stands out of the panel */
const PANEL_QC = PANEL_Q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)));
const onPanelM = (t: number, z: number, out: number, extra?: THREE.Quaternion) =>
  new THREE.Matrix4().compose(new THREE.Vector3(...panelAt(t, z, out)), extra ? PANEL_Q.clone().multiply(extra) : PANEL_QC, new THREE.Vector3(1, 1, 1));

/** a group sitting on the instrument panel at (t, z), its +z out of the panel */
const OnPanel: React.FC<{ t: number; z: number; out?: number; children: React.ReactNode }> = ({ t, z, out = 0, children }) => (
  <group position={panelAt(t, z, out)} quaternion={PANEL_Q}>{children}</group>
);

/** a round instrument: lathe case and bezel, face, needle at `k` 0..1 (no numbers), cover glass */
const Gauge: React.FC<{ r: number; k: number; face: THREE.Texture; needle?: string; second?: number }> = ({ r, k, face, needle = "#e23a22", second }) => {
  const bezel = useGeo(`gb${r}`, () => lathe([[r * 0.98, 0], [r * 1.12, 0], [r * 1.16, r * 0.1], [r * 1.12, r * 0.2], [r * 1.0, r * 0.22], [r * 0.95, r * 0.18]], 40));
  const body = useGeo(`gc${r}`, () => lathe([[0.001, -r * 0.5], [r * 0.95, -r * 0.5], [r * 1.02, -r * 0.42], [r * 1.02, 0.0], [0.001, 0.0]], 36));
  const a = Math.PI * 0.75 + clamp01(k) * Math.PI * 1.5;
  const a2 = second === undefined ? 0 : Math.PI * 0.75 + clamp01(second) * Math.PI * 1.5;
  const faceMat = mat(`face-${face.uuid}`, () => new THREE.MeshStandardMaterial({ map: face, roughness: 0.5 }));
  return (
    <group>
      <mesh geometry={body} rotation-x={Math.PI / 2} material={M.black()} castShadow />
      <mesh geometry={bezel} rotation-x={Math.PI / 2} material={M.chrome()} castShadow />
      <mesh position={[0, 0, r * 0.06]} material={faceMat}><circleGeometry args={[r * 0.97, 48]} /></mesh>
      {second !== undefined && (
        <mesh position={[Math.cos(a2) * r * 0.32, -Math.sin(a2) * r * 0.32, r * 0.085]} rotation-z={-a2} material={basic("n2", "#1b1b1b", true)}><boxGeometry args={[r * 0.82, r * 0.05, r * 0.01]} /></mesh>
      )}
      <mesh position={[Math.cos(a) * r * 0.34, -Math.sin(a) * r * 0.34, r * 0.1]} rotation-z={-a} material={basic(`n-${needle}`, needle, true)}><boxGeometry args={[r * 0.9, r * 0.06, r * 0.012]} /></mesh>
      <mesh position={[0, 0, r * 0.11]} rotation-x={Math.PI / 2} material={M.black()}><cylinderGeometry args={[r * 0.09, r * 0.09, r * 0.04, 16]} /></mesh>
      <mesh position={[0, 0, r * 0.19]} material={M.glass()}><circleGeometry args={[r * 1.0, 40]} /></mesh>
    </group>
  );
};

// ---- the shell -----------------------------------------------------------------------------------------------------

const SIDE_WIN = { x0: -0.25, x1: 0.85, y0: 1.08, y1: 1.86 };
const DOOR = { z0: 0.18, z1: 0.86, y1: 1.95 };

const Shell: React.FC<{ open: number; fog: number; wiper: number }> = ({ open, fog, wiper }) => {
  const L = KCAB;
  const wallShape = useMemo(() => {
    // left side wall in (x, y): up to the roof, its front edge following the windscreen's lean, with the window hole
    const s = new THREE.Shape();
    s.moveTo(L.back, 0); s.lineTo(L.front, 0); s.lineTo(L.wsBot[0], L.wsBot[1]); s.lineTo(L.wsTop[0] - 0.02, L.roof); s.lineTo(L.back, L.roof); s.closePath();
    s.holes.push(roundRect(SIDE_WIN.x1 - SIDE_WIN.x0, SIDE_WIN.y1 - SIDE_WIN.y0, 0.09, (SIDE_WIN.x0 + SIDE_WIN.x1) / 2, (SIDE_WIN.y0 + SIDE_WIN.y1) / 2, new THREE.Path()));
    return s;
  }, [L]);
  const lwIn = useMemo(() => bevelExtrude(wallShape, 0.04, 0.008), [wallShape]);
  const lwOut = useMemo(() => bevelExtrude(wallShape, 0.04, 0.012), [wallShape]);
  const bw = useGeo("kc-bw", () => {
    const s = new THREE.Shape();
    s.moveTo(-L.half, 0); s.lineTo(L.half, 0); s.lineTo(L.half, L.roof); s.lineTo(-L.half, L.roof); s.closePath();
    const h = new THREE.Path();
    h.moveTo(DOOR.z0, 0.02); h.lineTo(DOOR.z1, 0.02); h.lineTo(DOOR.z1, DOOR.y1 - 0.08); h.quadraticCurveTo(DOOR.z1, DOOR.y1, DOOR.z1 - 0.08, DOOR.y1);
    h.lineTo(DOOR.z0 + 0.08, DOOR.y1); h.quadraticCurveTo(DOOR.z0, DOOR.y1, DOOR.z0, DOOR.y1 - 0.08); h.closePath();
    s.holes.push(h);
    return bevelExtrude(s, 0.06, 0.01);
  });
  const fw = useGeo("kc-fw", () => bevelExtrude(roundRect(L.half * 2, L.wsBot[1], 0.02, 0, L.wsBot[1] / 2, new THREE.Shape()), 0.06, 0.012));
  const rivets = useMemo(() => {
    const out: M4[] = [];
    const { x0, x1, y0, y1 } = SIDE_WIN;
    const qx = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
    for (let i = 0; i <= 12; i++) {
      const x = lerp(x0 - 0.06, x1 + 0.06, i / 12);
      out.push(m4([x, y0 - 0.06, -L.half - 0.042], qx), m4([x, y1 + 0.06, -L.half - 0.042], qx));
    }
    for (let i = 1; i < 8; i++) { const y = lerp(y0 - 0.06, y1 + 0.06, i / 8); out.push(m4([x0 - 0.06, y, -L.half - 0.042], qx), m4([x1 + 0.06, y, -L.half - 0.042], qx)); }
    return out;
  }, [L.half]);
  const bolts = useMemo(() => {
    const out: M4[] = [];
    for (let i = 0; i < 9; i++) for (const z of [-1.0, 0.0, 1.0]) out.push(m4([lerp(-1.1, 1.1, i / 8), 0.004, z]));
    return out;
  }, []);
  const wsAng = Math.atan2(L.wsBot[0] - L.wsTop[0], L.wsTop[1] - L.wsBot[1]);
  return (
    <group>
      {/* floor slab, chequer plate on top, plate seams, bolts, the driver's rubber mat */}
      <mesh position={[0, -0.08, 0]} material={M.skin()} receiveShadow><BevelGeometry args={[L.front - L.back + 0.12, 0.16, L.half * 2 + 0.1]} /></mesh>
      <mesh position={[0, 0.001, 0]} rotation-x={-Math.PI / 2} material={M.floor()} receiveShadow><planeGeometry args={[L.front - L.back, L.half * 2]} /></mesh>
      {[-0.5, 0.5].map((z) => <mesh key={z} position={[0, 0.002, z]} material={basic("seam", "#2c2e31", true)}><boxGeometry args={[L.front - L.back, 0.001, 0.006]} /></mesh>)}
      <Inst mats={bolts} material={M.steel()} shadow={false}><cylinderGeometry args={[0.012, 0.014, 0.006, 6]} /></Inst>
      <mesh position={[0.15, 0.008, L.driverZ]} material={M.mat()} receiveShadow><BevelGeometry args={[0.95, 0.014, 0.8]} radius={0.006} /></mesh>
      <mesh position={[0, -0.12, -L.half - 0.035]} material={M.white()}><boxGeometry args={[L.front - L.back + 0.12, 0.06, 0.02]} /></mesh>
      {/* left side wall: inner panels, outer red skin with a white band, kick plate, window */}
      <mesh geometry={lwIn} position={[0, 0, -L.half + 0.02]} material={M.wall()} receiveShadow />
      <mesh geometry={lwOut} position={[0, 0, -L.half - 0.02]} material={M.skin()} castShadow receiveShadow />
      <mesh position={[(L.back + L.front) / 2 - 0.05, 0.62, -L.half - 0.042]} material={M.white()}><boxGeometry args={[L.front - L.back - 0.1, 0.16, 0.004]} /></mesh>
      <mesh position={[0, 0.07, -L.half + 0.045]} material={M.steel()}><BevelGeometry args={[L.front - L.back - 0.05, 0.14, 0.01]} /></mesh>
      <Inst mats={rivets} material={M.skin()} shadow={false}><sphereGeometry args={[0.009, 8, 6]} /></Inst>
      <SideWindow />
      {/* a grab handle beside the side window */}
      <mesh position={[SIDE_WIN.x0 - 0.12, 1.4, -L.half + 0.08]} material={M.chrome()}><cylinderGeometry args={[0.014, 0.014, 0.5, 12]} /></mesh>
      {[1.17, 1.63].map((y) => <mesh key={y} position={[SIDE_WIN.x0 - 0.12, y, -L.half + 0.06]} rotation-x={Math.PI / 2} material={M.chrome()}><cylinderGeometry args={[0.012, 0.012, 0.05, 10]} /></mesh>)}
      {/* back wall with the engine-room door opening */}
      <group position={[L.back - 0.03, 0, 0]} rotation-y={-Math.PI / 2}>
        <mesh geometry={bw} material={M.wall()} receiveShadow />
      </group>
      <mesh position={[L.back + 0.01, 0.07, (-L.half + DOOR.z0) / 2]} material={M.steel()}><BevelGeometry args={[0.01, 0.14, DOOR.z0 + L.half - 0.05]} /></mesh>
      <Door />
      {/* front wall under the windscreen: the red nose outside with its white band */}
      <group position={[L.front + 0.03, 0, 0]} rotation-y={-Math.PI / 2}>
        <mesh geometry={fw} material={M.skin()} castShadow receiveShadow />
      </group>
      <mesh position={[L.front + 0.062, 0.55, 0]} material={M.white()}><boxGeometry args={[0.004, 0.14, L.half * 2]} /></mesh>
      {/* the windscreen, leaning back */}
      <group position={[(L.wsBot[0] + L.wsTop[0]) / 2, (L.wsBot[1] + L.wsTop[1]) / 2, 0]} rotation-z={wsAng}>
        <Windscreen h={Math.hypot(L.wsTop[0] - L.wsBot[0], L.wsTop[1] - L.wsBot[1])} fog={clamp01(fog)} wiper={wiper} />
      </group>
      {/* header above the windscreen with the cab light strip */}
      <mesh position={[L.wsTop[0] - 0.08, L.roof - 0.08, 0]} material={M.wall()} castShadow><BevelGeometry args={[0.26, 0.16, L.half * 2]} /></mesh>
      <mesh position={[L.wsTop[0] - 0.22, L.roof - 0.17, -0.35]} material={glow("cablight", "#fff3da", 0.4)}><BevelGeometry args={[0.08, 0.03, 0.9]} /></mesh>
      <pointLight position={[0.6, 2.0, -0.3]} intensity={3.2} distance={6} decay={1.6} color="#fff1d6" />
      <pointLight position={[0.2, 1.7, 0.8]} intensity={1.6} distance={5} decay={1.6} color="#e8f0ff" />
      {open < 0.5 ? (
        <group>
          <group position={[0, 0, L.half - 0.02]}><mesh geometry={lwIn} material={M.wall()} receiveShadow /></group>
        </group>
      ) : (
        // the cut edge of the right wall: a low sill with a painted section line
        <group>
          <mesh position={[0, 0.06, L.half - 0.02]} material={M.wall()}><BevelGeometry args={[L.front - L.back, 0.12, 0.04]} /></mesh>
          <mesh position={[0, 0.125, L.half - 0.02]} material={M.skin()}><boxGeometry args={[L.front - L.back, 0.01, 0.06]} /></mesh>
        </group>
      )}
    </group>
  );
};

const SideWindow: React.FC = () => {
  const { x0, x1, y0, y1 } = SIDE_WIN;
  const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const frame = useGeo("kc-swf", () => bevelExtrude(frameShape(w + 0.08, h + 0.08, 0.11, [{ w: w - 0.02, h: h - 0.02, r: 0.08, x: 0, y: 0 }]), 0.1, 0.012));
  const seal = useGeo("kc-sws", () => bevelExtrude(frameShape(w - 0.02, h - 0.02, 0.08, [{ w: w - 0.07, h: h - 0.07, r: 0.06, x: 0, y: 0 }]), 0.03, 0.006));
  return (
    <group position={[cx, cy, -KCAB.half]}>
      <mesh geometry={frame} material={M.frame()} castShadow />
      <mesh geometry={seal} position={[0, 0, -0.02]} material={M.seal()} />
      {/* two sliding sashes: the rear one fixed, the front one in its own runner */}
      <mesh position={[-w * 0.24, 0, -0.025]} material={M.glass()}><boxGeometry args={[w * 0.5, h - 0.08, 0.008]} /></mesh>
      <mesh position={[w * 0.12, 0, 0.012]} material={M.frame()}><BevelGeometry args={[0.035, h - 0.06, 0.03]} /></mesh>
      <mesh position={[w * 0.12 + w * 0.2, 0, 0.012]} material={M.glass()}><boxGeometry args={[w * 0.4, h - 0.08, 0.008]} /></mesh>
      <mesh position={[w * 0.12, -h * 0.1, 0.04]} material={M.black()}><BevelGeometry args={[0.025, 0.12, 0.03]} /></mesh>
      <mesh position={[0, -h / 2 + 0.02, 0.05]} material={M.steel()}><BevelGeometry args={[w, 0.02, 0.05]} /></mesh>
      <mesh position={[0, -h / 2 - 0.05, 0.09]} material={M.desk()} castShadow><BevelGeometry args={[w + 0.1, 0.035, 0.12]} /></mesh>
    </group>
  );
};

const Door: React.FC = () => {
  const w = DOOR.z1 - DOOR.z0, h = DOOR.y1 - 0.04, cz = (DOOR.z0 + DOOR.z1) / 2;
  const x = KCAB.back - 0.005;
  const hinges = useMemo(() => [0.3, 1.0, 1.65].map((y) => m4([x + 0.02, y, DOOR.z0 + 0.02])), [x]);
  const panel = useGeo("kc-door", () => bevelExtrude(frameShape(w - 0.02, h, 0.06, [{ w: 0.36, h: 0.34, r: 0.05, x: 0, y: 0.45 }]), 0.05, 0.01));
  return (
    <group>
      <group position={[x, h / 2 + 0.03, cz]} rotation-y={-Math.PI / 2}>
        <mesh geometry={panel} material={M.frame()} castShadow receiveShadow />
        <mesh position={[0, 0.45, 0]} material={M.glass()}><boxGeometry args={[0.37, 0.35, 0.006]} /></mesh>
        <mesh position={[0, -h / 2 + 0.12, -0.03]} material={M.steel()}><BevelGeometry args={[w - 0.08, 0.2, 0.006]} /></mesh>
      </group>
      <Inst mats={hinges} material={M.steel()}><cylinderGeometry args={[0.018, 0.018, 0.12, 12]} /></Inst>
      {/* lever handle with its rose and a lock */}
      <group position={[x + 0.04, 1.02, DOOR.z1 - 0.09]}>
        <mesh rotation-z={Math.PI / 2} material={M.chrome()}><cylinderGeometry args={[0.028, 0.03, 0.015, 20]} /></mesh>
        <mesh position={[0.025, 0, 0]} rotation-z={Math.PI / 2} material={M.chrome()}><cylinderGeometry args={[0.008, 0.008, 0.04, 10]} /></mesh>
        <mesh position={[0.045, 0, -0.055]} material={M.chrome()}><BevelGeometry args={[0.02, 0.022, 0.12]} /></mesh>
        <mesh position={[0.005, -0.09, 0]} rotation-z={Math.PI / 2} material={M.brass()}><cylinderGeometry args={[0.012, 0.012, 0.012, 14]} /></mesh>
      </group>
    </group>
  );
};

const Windscreen: React.FC<{ h: number; fog: number; wiper: number }> = ({ h, fog, wiper }) => {
  const W = KCAB.half * 2 - 0.04;
  const pw = 1.3, ph = h - 0.12;
  const frame = useGeo("kc-wsf", () => bevelExtrude(frameShape(W, h + 0.04, 0.04, [-1, 1].map((s) => ({ w: pw, h: ph, r: 0.1, x: s * (pw / 2 + 0.07), y: 0 }))), 0.09, 0.012));
  const seal = useGeo("kc-wss", () => bevelExtrude([-1, 1].map((s) => frameShape(pw + 0.01, ph + 0.01, 0.1, [{ w: pw - 0.05, h: ph - 0.05, r: 0.08, x: s * (pw / 2 + 0.07), y: 0 }], s * (pw / 2 + 0.07), 0)), 0.035, 0.008));
  const fq = q(fog, 20);
  const frost = mat(`frost-${fq}`, () => new THREE.MeshStandardMaterial({ color: "#f2f4f5", transparent: true, opacity: 0.05 + 0.85 * fq, roughness: 0.9, depthWrite: false }));
  const outside = mat(`fogwall-${fq}`, () => new THREE.MeshBasicMaterial({ color: "#e9eef0", transparent: true, opacity: 0.97 * fq, depthWrite: false, fog: false }));
  const blind = mat("blind", () => std({ color: "#5c5442", roughness: 0.8, transparent: true, opacity: 0.85 }, "plastic"));
  return (
    <group>
      <group rotation-y={-Math.PI / 2}>
        <mesh geometry={frame} material={M.frame()} castShadow />
        <mesh geometry={seal} material={M.seal()} />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * (pw / 2 + 0.07), 0, 0]}>
            <mesh material={M.glass()}><boxGeometry args={[pw - 0.03, ph - 0.03, 0.012]} /></mesh>
            {fog > 0.01 && <mesh position={[0, 0, -0.012]} rotation-y={Math.PI} material={frost}><planeGeometry args={[pw - 0.03, ph - 0.03]} /></mesh>}
          </group>
        ))}
      </group>
      {/* the roller sun blind at the top, inside, pulled a little way down over the driver's pane */}
      <mesh position={[-0.07, h / 2 - 0.02, 0]} rotation-x={Math.PI / 2} material={M.frame()}><cylinderGeometry args={[0.035, 0.035, W - 0.1, 20]} /></mesh>
      <mesh position={[-0.055, h / 2 - 0.12, -(pw / 2 + 0.07)]} material={blind}><boxGeometry args={[0.004, 0.18, pw - 0.08]} /></mesh>
      <mesh position={[-0.05, h / 2 - 0.215, -(pw / 2 + 0.07)]} material={M.black()}><BevelGeometry args={[0.02, 0.02, pw - 0.06]} /></mesh>
      {/* wipers outside: a pivot boss, the arm and the blade with its rubber, parked low on each pane */}
      {[-1, 1].map((s) => {
        const a = -(1.35 - clamp01(wiper) * 1.2);
        const pz = s * (pw / 2 + 0.07) + 0.5;
        return (
          <group key={s} position={[0.075, -ph / 2 + 0.03, pz]} rotation-x={a}>
            <mesh rotation-z={Math.PI / 2} material={M.black()}><cylinderGeometry args={[0.03, 0.035, 0.04, 16]} /></mesh>
            <mesh position={[0.015, 0.3, 0]} material={M.black()}><BevelGeometry args={[0.018, 0.6, 0.022]} /></mesh>
            <mesh position={[0.03, 0.38, 0]} material={M.steel()}><BevelGeometry args={[0.016, 0.58, 0.016]} /></mesh>
            <mesh position={[0.018, 0.38, 0]} material={M.mat()}><boxGeometry args={[0.012, 0.56, 0.008]} /></mesh>
          </group>
        );
      })}
      {fog > 0.01 && <mesh position={[0.8, 0, 0]} rotation-y={-Math.PI / 2} material={outside}><planeGeometry args={[W + 1.6, h + 1.6]} /></mesh>}
    </group>
  );
};

// ---- the desk and its instruments ------------------------------------------------------------------------------------

type DeskProps = { speed: number; screen: number; curve: number; dot: number; alarm: number; throttle: number; label: string; text: string; warn: string; blink: boolean };

const Desk: React.FC<DeskProps> = (p) => {
  const L = KCAB;
  const W = L.half * 2 - 0.08;
  const deskGeo = useGeo("kc-deskgeo", () => {
    // the side profile in (x, y), swept across the cab: front wall, panel up to the windscreen, the desk top with a
    // rounded front lip, the knee recess under it
    const s = new THREE.Shape();
    s.moveTo(L.front - 0.02, 0.0);
    s.lineTo(L.front - 0.02, L.panelHi[1] - 0.01);
    s.lineTo(L.panelHi[0], L.panelHi[1]);
    s.lineTo(L.panelLo[0], L.panelLo[1]);
    s.lineTo(L.deskEdge + 0.05, L.deskTop + 0.005);
    s.quadraticCurveTo(L.deskEdge - 0.02, L.deskTop, L.deskEdge, L.deskTop - 0.05);
    s.quadraticCurveTo(L.deskEdge + 0.01, L.deskTop - 0.1, L.deskEdge + 0.08, L.deskTop - 0.11);
    s.lineTo(0.88, L.deskTop - 0.15);
    s.lineTo(0.9, 0.12);
    s.quadraticCurveTo(0.9, 0.0, 0.98, 0.0);
    s.closePath();
    return bevelExtrude(s, W, 0.012);
  });
  const panelFace = Math.hypot(L.panelHi[0] - L.panelLo[0], L.panelHi[1] - L.panelLo[1]);
  const buttons = useMemo(() => {
    const cols: Record<string, M4[]> = { "#2fa44f": [], "#d1281f": [], "#e8c21e": [], "#1b1b1b": [], "#e6e6e0": [] };
    const order = ["#2fa44f", "#1b1b1b", "#e8c21e", "#d1281f", "#e6e6e0", "#1b1b1b", "#2fa44f", "#e6e6e0", "#d1281f", "#1b1b1b"];
    order.forEach((c, i) => { cols[c]!.push(onPanelM(0.17, -1.32 + i * 0.12, 0.016)); });
    return cols;
  }, []);
  const rings = useMemo(() => Array.from({ length: 10 }, (_, i) => onPanelM(0.17, -1.32 + i * 0.12, 0.008)), []);
  const toggles = useMemo(() => {
    const bases: M4[] = [], levers: M4[] = [];
    for (let i = 0; i < 8; i++) {
      const z = 0.25 + i * 0.1;
      const up = rnd("tg", i) > 0.5;
      bases.push(onPanelM(0.4, z, 0.012));
      levers.push(onPanelM(0.4 + (up ? 0.04 : -0.04), z, 0.03, new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 + (up ? -0.5 : 0.5), 0, 0))));
    }
    return { bases, levers };
  }, []);
  const screws = useMemo(() => {
    const out: M4[] = [];
    for (const [z0, z1] of [[-1.4, -0.04], [0.1, 1.4]] as const) for (const t of [0.06, 0.94]) for (let i = 0; i <= 8; i++)
      out.push(onPanelM(t, lerp(z0, z1, i / 8), 0.013));
    return out;
  }, []);
  const lamps = [
    { z: -1.3, c: "#2bd46a", on: p.screen > 0.6 ? 1 : 0.1 },
    { z: -1.22, c: "#ffcc22", on: p.curve > 0.05 && p.alarm < 0.3 ? 1 : 0.1 },
    { z: -1.14, c: "#ff2a1a", on: p.alarm > 0.3 && p.blink ? 1 : 0.1 },
    { z: 0.3, c: "#2bd46a", on: 1 }, { z: 0.38, c: "#4aa8ff", on: 0.1 }, { z: 0.46, c: "#ffcc22", on: 0.1 },
  ];
  const tex = screenTex(p);
  const scrMat = mat(`scr-${tex.uuid}`, () => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  const dmiFrame = useGeo("kc-dmi", () => bevelExtrude(frameShape(DMI.w, DMI.h, 0.025, [{ w: DMI.sw + 0.012, h: DMI.sh + 0.012, r: 0.008, x: 0, y: 0.03 }]), 0.016, 0.005));
  const keys = useMemo(() => {
    const out: M4[] = [];
    for (let i = 0; i < 8; i++) out.push(m4([-DMI.sw / 2 + 0.017 + (i * (DMI.sw - 0.034)) / 7, -DMI.h / 2 + 0.03, 0.012]));
    for (let i = 0; i < 4; i++) out.push(m4([DMI.w / 2 - 0.02, 0.09 - i * 0.045, 0.012]));
    return out;
  }, []);
  const glowK = clamp01(p.screen);
  const thr = clamp01(p.throttle);
  const plac1 = mat("plac1", () => std({ map: placardTex("p1"), roughness: 0.6 }, "paint"));
  const plac2 = mat("plac2", () => std({ map: placardTex("p2", "#1f5fa8"), roughness: 0.6 }, "paint"));
  return (
    <group>
      <mesh geometry={deskGeo} material={M.desk()} castShadow receiveShadow />
      {/* the sloped panel plates (dark, matt): driver's and assistant's halves, and their screws */}
      {([[-0.72, 1.38], [0.75, 1.32]] as const).map(([z, w]) => (
        <group key={z} position={panelAt(0.5, z, 0.006)} quaternion={PANEL_Q}>
          <mesh material={M.panel()} receiveShadow><BevelGeometry args={[w, panelFace - 0.03, 0.01]} /></mesh>
        </group>
      ))}
      <Inst mats={screws} material={M.steel()} shadow={false}><cylinderGeometry args={[0.006, 0.006, 0.004, 8]} /></Inst>
      {/* rubber edging along the desk's front lip */}
      <mesh position={[L.deskEdge - 0.004, L.deskTop - 0.05, 0]} rotation-x={Math.PI / 2} material={M.mat()}><cylinderGeometry args={[0.022, 0.022, W, 16]} /></mesh>
      {/* the Kavach DMI on its stand */}
      <OnPanel t={DMI.t} z={DMI.z}>
        <mesh position={[0, 0, DMI.stand / 2]} material={M.black()}><BevelGeometry args={[0.12, 0.08, DMI.stand]} /></mesh>
        <group position={[0, 0, DMI.stand + DMI.d / 2]}>
          <mesh material={M.gloss()} castShadow><BevelGeometry args={[DMI.w, DMI.h, DMI.d]} radius={0.012} /></mesh>
          <mesh geometry={dmiFrame} position={[0, 0, DMI.d / 2 + 0.004]} material={M.black()} />
          <mesh position={[0, 0.03, DMI.d / 2 + 0.002]} material={scrMat}><planeGeometry args={[DMI.sw, DMI.sh]} /></mesh>
          <group position={[0, 0, DMI.d / 2]}>
            <Inst mats={keys} material={M.mat()} shadow={false}><BevelGeometry args={[0.026, 0.02, 0.012]} radius={0.004} /></Inst>
          </group>
          <mesh position={[-DMI.w / 2 + 0.02, DMI.h / 2 - 0.018, DMI.d / 2 + 0.006]} material={glow("dmiled", p.alarm > 0.3 ? "#ff2a1a" : "#2bd46a", glowK)}><sphereGeometry args={[0.006, 10, 8]} /></mesh>
          <mesh position={[0.05, DMI.h / 2 - 0.016, DMI.d / 2 + 0.006]} material={basic("dmistrip", "#d7dde2", true)}><boxGeometry args={[0.12, 0.008, 0.001]} /></mesh>
          <mesh position={[0.08, -DMI.h / 2 + 0.02, -DMI.d / 2 - 0.02]} rotation-x={0.4} material={M.cable()}><cylinderGeometry args={[0.009, 0.009, 0.1, 10]} /></mesh>
        </group>
        {glowK > 0.05 && <pointLight position={[0, 0, 0.3]} intensity={0.35 * glowK} distance={1.2} decay={2} color={p.alarm > 0.3 ? "#ff3a2a" : "#7cc4ff"} />}
      </OnPanel>
      {/* the speed indicator, two duplex pressure gauges, and the assistant's pair */}
      <OnPanel t={0.56} z={-0.25} out={0.012}><Gauge r={0.095} k={p.speed} face={dialTex()} needle="#ff6a2a" /></OnPanel>
      <OnPanel t={0.62} z={-1.08} out={0.012}><Gauge r={0.07} k={0.62} second={0.48 - 0.05 * p.alarm} face={gaugeTex()} /></OnPanel>
      <OnPanel t={0.62} z={-1.3} out={0.012}><Gauge r={0.07} k={0.42 + 0.35 * p.alarm} second={0.3} face={gaugeTex()} /></OnPanel>
      <OnPanel t={0.6} z={0.5} out={0.012}><Gauge r={0.08} k={p.speed} face={dialTex()} needle="#ff6a2a" /></OnPanel>
      <OnPanel t={0.6} z={0.85} out={0.012}><Gauge r={0.065} k={0.6} second={0.45} face={gaugeTex()} /></OnPanel>
      {/* buttons with chrome rings */}
      <Inst mats={rings} material={M.chrome()} shadow={false}><cylinderGeometry args={[0.02, 0.022, 0.008, 18]} /></Inst>
      {Object.entries(buttons).map(([c, ms]) => (
        <Inst key={c} mats={ms} material={plastic(c, true)} shadow={false}><cylinderGeometry args={[0.014, 0.015, 0.02, 16]} /></Inst>
      ))}
      {lamps.map((l) => (
        <OnPanel key={l.z} t={0.88} z={l.z} out={0.008}>
          <mesh position={[0, 0, 0.002]} rotation-x={Math.PI / 2} material={M.black()}><cylinderGeometry args={[0.016, 0.016, 0.008, 14]} /></mesh>
          <mesh position={[0, 0, 0.006]} rotation-x={Math.PI / 2} material={glow(`lamp${l.z}`, l.c, l.on)}><sphereGeometry args={[0.011, 12, 8, 0, TAU, 0, Math.PI / 2]} /></mesh>
        </OnPanel>
      ))}
      <Inst mats={toggles.bases} material={M.chrome()} shadow={false}><cylinderGeometry args={[0.012, 0.012, 0.012, 12]} /></Inst>
      <Inst mats={toggles.levers} material={M.chrome()} shadow={false}><cylinderGeometry args={[0.0035, 0.005, 0.045, 8]} /></Inst>
      <OnPanel t={0.3} z={-0.42} out={0.013}><mesh material={plac1}><planeGeometry args={[0.14, 0.085]} /></mesh></OnPanel>
      <OnPanel t={0.32} z={1.15} out={0.013}><mesh material={plac2}><planeGeometry args={[0.16, 0.1]} /></mesh></OnPanel>
      {/* the master controller (throttle) on the desk top: gate plate with notches, the handle moving along it */}
      <group position={[L.ctrl[0], L.deskTop + 0.005, L.ctrl[1]]}>
        <mesh material={M.steel()} castShadow><BevelGeometry args={[0.22, 0.02, 0.09]} radius={0.006} /></mesh>
        <mesh position={[0, 0.011, 0]} material={M.black()}><boxGeometry args={[0.18, 0.002, 0.016]} /></mesh>
        {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[-0.09 + i * 0.03, 0.012, 0.025]} material={basic("notch", "#e6e6e0", true)}><boxGeometry args={[0.003, 0.002, 0.012]} /></mesh>)}
        <group position={[0.08 - 0.16 * thr, 0.012, 0]} rotation-z={0.5 - thr}>
          <mesh position={[0, 0.06, 0]} material={M.steel()}><cylinderGeometry args={[0.008, 0.01, 0.12, 12]} /></mesh>
          <mesh position={[0, 0.13, 0]} rotation-x={Math.PI / 2} material={M.black()}><capsuleGeometry args={[0.022, 0.06, 6, 14]} /></mesh>
        </group>
      </group>
      {/* the assistant's log clipboard and a torch */}
      <mesh position={[0.6, L.deskTop + 0.01, 0.75]} rotation-y={0.2} material={mat("clip", () => std({ color: "#7a5a32", roughness: 0.8 }, "plastic"))}><BevelGeometry args={[0.24, 0.008, 0.32]} /></mesh>
      <mesh position={[0.6, L.deskTop + 0.016, 0.75]} rotation-y={0.2} material={basic("paper", "#efece2", false)}><boxGeometry args={[0.2, 0.002, 0.28]} /></mesh>
      <mesh position={[0.62, L.deskTop + 0.03, 1.1]} rotation-z={Math.PI / 2} rotation-y={0.5} material={M.black()}><cylinderGeometry args={[0.02, 0.025, 0.2, 14]} /></mesh>
      {/* vigilance and horn foot pedals under the desk */}
      {[-0.82, -0.5].map((z, i) => (
        <group key={z} position={[0.72, 0.06, z]} rotation-z={0.45}>
          <mesh material={M.steel()} castShadow><BevelGeometry args={[0.16, 0.025, 0.12]} /></mesh>
          <mesh position={[0, 0.014, 0]} material={i ? M.mat() : M.hazard()}><boxGeometry args={[0.15, 0.004, 0.11]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** the automatic brake (A9) and independent brake (SA9) on their floor stand at the driver's left; the A9 handle sits
 * where the driver's hand put it (`handle` 0 running, 1 full brake): Kavach never moves it */
const BrakeStand: React.FC<{ handle: number }> = ({ handle }) => {
  const [x, z] = KCAB.a9;
  const top = KCAB.a9Top;
  const column = useGeo("kc-a9c", () => lathe([[0.001, 0], [0.13, 0], [0.13, 0.03], [0.07, 0.05], [0.06, top - 0.2], [0.09, top - 0.15], [0.1, top - 0.08], [0.001, top - 0.08]], 32));
  const valve = useGeo("kc-a9v", () => lathe([[0.001, 0], [0.085, 0], [0.095, 0.02], [0.095, 0.06], [0.07, 0.08], [0.02, 0.085], [0.001, 0.085]], 32));
  const quadrant = useGeo("kc-a9q", () => {
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.absarc(0, 0, 0.17, -1.55, 0.35, false); s.lineTo(0, 0);
    return bevelExtrude(s, 0.012, 0.003);
  });
  const notches = useMemo(() => Array.from({ length: 6 }, (_, i) => {
    const a = a9Angle(i / 5);
    return m4([Math.cos(a) * 0.162, 0.098, -Math.sin(a) * 0.162], new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)));
  }), []);
  const bolts = useMemo(() => Array.from({ length: 6 }, (_, i) => m4([Math.cos((i / 6) * TAU) * 0.11, 0.035, Math.sin((i / 6) * TAU) * 0.11])), []);
  const a = a9Angle(handle);
  return (
    <group position={[x, 0, z]}>
      <mesh geometry={column} material={M.frame()} castShadow receiveShadow />
      <Inst mats={bolts} material={M.steel()}><cylinderGeometry args={[0.012, 0.012, 0.015, 6]} /></Inst>
      <mesh position={[0, 0.45, 0]} material={M.hazard()}><cylinderGeometry args={[0.0605, 0.0605, 0.06, 28, 1, true]} /></mesh>
      {/* the air pipes from the valve down into the floor */}
      {[-1, 1].map((s) => <mesh key={s} position={[-0.08, (top - 0.1) / 2, s * 0.04]} material={M.copper()}><cylinderGeometry args={[0.011, 0.011, top - 0.1, 10]} /></mesh>)}
      <group position={[0, top - 0.08, 0]}>
        <mesh geometry={valve} material={M.black()} castShadow />
        <mesh rotation-x={Math.PI / 2} position={[0, 0.09, 0]} geometry={quadrant} material={M.steel()} />
        <Inst mats={notches} material={M.black()} shadow={false}><boxGeometry args={[0.02, 0.006, 0.006]} /></Inst>
        <group position={[0, 0.1, 0]} rotation-y={a}>
          <mesh material={M.chrome()}><cylinderGeometry args={[0.03, 0.035, 0.04, 20]} /></mesh>
          <mesh position={[KCAB.a9Arm / 2, 0.03, 0]} rotation-z={0.18} material={M.chrome()}><BevelGeometry args={[KCAB.a9Arm, 0.018, 0.026]} /></mesh>
          <mesh position={[KCAB.a9Arm, 0.06, 0]} material={M.gloss()} castShadow><sphereGeometry args={[0.034, 20, 14]} /></mesh>
        </group>
        {/* the independent brake (SA9): a smaller valve and handle beside it */}
        <group position={[-0.13, 0.0, -0.1]}>
          <mesh scale={0.7} geometry={valve} material={M.black()} castShadow />
          <group position={[0, 0.07, 0]} rotation-y={0.4}>
            <mesh position={[0.07, 0.01, 0]} material={M.chrome()}><BevelGeometry args={[0.14, 0.014, 0.02]} /></mesh>
            <mesh position={[0.14, 0.03, 0]} material={M.red()}><sphereGeometry args={[0.024, 16, 12]} /></mesh>
          </group>
        </group>
      </group>
    </group>
  );
};
/** handle 0: pointing forward-in (running); 1: swung back toward the driver (full brake) */
const a9Angle = (handle: number) => -0.35 + clamp01(handle) * 1.5;
/** where the A9 handle's knob is at `handle` (the driver's left hand holds it there) */
export function a9Knob(handle: number): V3 {
  const a = a9Angle(handle);
  return [KCAB.a9[0] + Math.cos(a) * KCAB.a9Arm, KCAB.a9Top + 0.08, KCAB.a9[1] - Math.sin(a) * KCAB.a9Arm];
}
/** where the throttle knob is at `throttle` */
export function ctrlKnob(throttle: number): V3 {
  const thr = clamp01(throttle);
  const a = 0.5 - thr;
  return [KCAB.ctrl[0] + 0.08 - 0.16 * thr - Math.sin(a) * 0.13, KCAB.deskTop + 0.017 + Math.cos(a) * 0.13, KCAB.ctrl[1]];
}

/** the onboard Kavach unit: a grey equipment cabinet by the back wall (card rack, vents, status lamps, cable glands),
 * and the cable it commands the brakes through, run along the floor to the brake interface valve under the desk.
 * `pulse` 0..1 runs a red glow down the cable; near its end the valve's lamp lights and its exhaust puffs. */
/** the onboard unit's maker plate: its name comes in as a prop */
function unitLabelTex(label: string) {
  return canvasTex(`kc-ulab-${label}`, 512, 96, (g) => {
    g.fillStyle = "#1e4f8a"; g.fillRect(0, 0, 512, 96);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
    let fs = 56; g.font = `bold ${fs}px Poppins, Arial, sans-serif`;
    while (fs > 20 && g.measureText(label).width > 470) { fs -= 2; g.font = `bold ${fs}px Poppins, Arial, sans-serif`; }
    g.fillText(label, 256, 50);
    g.fillStyle = "#f2c230"; g.fillRect(0, 86, 512, 10);
  });
}

const OnboardUnit: React.FC<{ pulse: number; on: number; alarm: number; blink: boolean; label: string }> = ({ pulse, on, alarm, blink, label }) => {
  const [ux, uz] = KCAB.unit;
  const [vx, vz] = KCAB.valve;
  const UW = 0.3, UH = 1.15, UD = 0.42;
  const path = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(ux + UD / 2 - 0.05, 0.12, uz - 0.12),
    new THREE.Vector3(ux + UD / 2 + 0.05, 0.03, uz - 0.18),
    new THREE.Vector3(-0.6, 0.03, -1.4),
    new THREE.Vector3(0.1, 0.03, -1.43),
    new THREE.Vector3(0.6, 0.03, -1.42),
    new THREE.Vector3(vx - 0.15, 0.08, vz - 0.05),
    new THREE.Vector3(vx - 0.09, 0.2, vz),
  ]), [ux, uz, vx, vz]);
  const cable = useGeo("kc-ucab", () => new THREE.TubeGeometry(path, 160, 0.014, 10, false));
  const hot = useGeo("kc-ucabhot", () => new THREE.TubeGeometry(path, 160, 0.017, 10, false));
  const pk = clamp01(pulse);
  const idx = hot.index ? hot.index.count : 0;
  hot.setDrawRange(0, Math.floor((idx * q(pk, 80)) / 6) * 6);
  const bead = path.getPointAt(Math.min(0.999, pk));
  const clips = useMemo(() => [0.2, 0.35, 0.5, 0.65, 0.8].map((t) => {
    const p = path.getPointAt(t);
    return m4([p.x, 0.012, p.z]);
  }), [path]);
  const lampOn = (i: number) => (i === 0 ? on : i === 1 ? (alarm > 0.3 && blink ? 1 : 0.1) : pk > 0.02 && pk < 0.999 ? 1 : 0.1);
  const valveLit = pk > 0.9 ? 1 : 0.1;
  const fins = useMemo(() => Array.from({ length: 6 }, (_, i) => m4([0, 0.06 + i * 0.022, 0])), []);
  // the card cage on the front: ten plug-in modules, each with two pull handles, a pair of LEDs and a round connector
  const FX = UD / 2;
  const cardZ = (i: number) => UW / 2 - 0.035 - i * ((UW - 0.07) / 9);
  const cage = useMemo(() => {
    const cards: M4[] = [], handles: M4[] = [], conns: M4[] = [], nuts: M4[] = [];
    const qc = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2));
    for (let i = 0; i < 10; i++) {
      const z = cardZ(i);
      cards.push(m4([FX + 0.008, 0.85, z]));
      handles.push(m4([FX + 0.022, 1.04, z]), m4([FX + 0.022, 0.66, z]));
      if (i % 2 === 0) { conns.push(m4([FX + 0.03, 0.74, z], qc)); nuts.push(m4([FX + 0.018, 0.74, z], qc)); }
    }
    return { cards, handles, conns, nuts };
  }, [FX, UW]); // eslint-disable-line react-hooks/exhaustive-deps
  const leds = useMemo(() => {
    const g: M4[] = [], y: M4[] = [];
    for (let i = 0; i < 10; i++) { g.push(m4([FX + 0.017, 1.0, cardZ(i)])); (rnd("led", i) > 0.4 ? y : g).push(m4([FX + 0.017, 0.975, cardZ(i)])); }
    return { g, y };
  }, [FX]); // eslint-disable-line react-hooks/exhaustive-deps
  // cables from the module connectors down to the glands, and the data cable to the desk (the DMI)
  const looms = useMemo(() => [0, 2, 4, 6, 8].map((i) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(FX + 0.05, 0.74, cardZ(i)),
    new THREE.Vector3(FX + 0.09, 0.6, cardZ(i) * 0.8),
    new THREE.Vector3(FX + 0.07, 0.3, cardZ(i) * 0.4 - 0.06),
    new THREE.Vector3(FX + 0.03, 0.14, -0.06 + (i % 4) * 0.03),
  ]), 24, 0.006, 6, false)), [FX]); // eslint-disable-line react-hooks/exhaustive-deps
  const dmiCable = useGeo("kc-dmicab", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(ux + FX - 0.02, 0.12, uz + 0.08),
    new THREE.Vector3(ux + FX + 0.1, 0.025, uz + 0.1),
    new THREE.Vector3(-0.3, 0.025, -0.1),
    new THREE.Vector3(0.5, 0.025, -0.25),
    new THREE.Vector3(0.88, 0.04, -0.6),
    new THREE.Vector3(0.9, 0.5, -0.66),
  ]), 120, 0.011, 8, false));
  const ledG = glow("uledg", "#2bd46a", on), ledY = glow("uledy", "#ffcc22", on * 0.8);
  const labMat = mat(`ulab-${label}`, () => std({ map: unitLabelTex(label), roughness: 0.5 }, "paint"));
  return (
    <group>
      {/* the cabinet on its plinth, the front with the card rack, a handle, the lamps and the cable glands */}
      <group position={[ux, 0, uz]}>
        <mesh position={[0, 0.03, 0]} material={M.black()}><BevelGeometry args={[UD + 0.02, 0.06, UW + 0.02]} /></mesh>
        <mesh position={[0, 0.06 + UH / 2, 0]} material={M.unitSide()} castShadow receiveShadow><BevelGeometry args={[UD, UH, UW]} radius={0.015} /></mesh>
        <mesh position={[UD / 2 + 0.001, 0.06 + UH / 2, 0]} rotation-y={Math.PI / 2} material={M.unit()}><planeGeometry args={[UW - 0.03, UH - 0.03]} /></mesh>
        {/* the module cage: frame rails, cards, handles, LEDs, connectors; the maker plate on top */}
        {[0.635, 1.065].map((y) => <mesh key={y} position={[FX + 0.012, y, 0]} material={M.steel()}><BevelGeometry args={[0.02, 0.018, UW - 0.02]} /></mesh>)}
        <Inst mats={cage.cards} material={mat("ucard", () => std({ color: "#3d434b", roughness: 0.5, metalness: 0.4 }, "metal"))}><BevelGeometry args={[0.012, 0.42, 0.024]} radius={0.002} /></Inst>
        <Inst mats={cage.handles} material={M.black()} shadow={false}><BevelGeometry args={[0.02, 0.022, 0.014]} radius={0.004} /></Inst>
        <Inst mats={leds.g} material={ledG} shadow={false}><sphereGeometry args={[0.0045, 8, 6]} /></Inst>
        <Inst mats={leds.y} material={ledY} shadow={false}><sphereGeometry args={[0.0045, 8, 6]} /></Inst>
        <Inst mats={cage.conns} material={M.steel()}><cylinderGeometry args={[0.011, 0.012, 0.03, 14]} /></Inst>
        <Inst mats={cage.nuts} material={M.brass()} shadow={false}><cylinderGeometry args={[0.015, 0.015, 0.008, 6]} /></Inst>
        {looms.map((g, i) => <mesh key={i} geometry={g} material={M.cable()} />)}
        <mesh position={[FX + 0.006, 1.12, 0]} rotation-y={Math.PI / 2} material={labMat}><planeGeometry args={[UW - 0.04, 0.05]} /></mesh>
        <mesh position={[FX + 0.018, 0.06 + UH * 0.3, UW / 2 - 0.035]} material={M.chrome()}><BevelGeometry args={[0.02, 0.16, 0.02]} /></mesh>
        {/* earthing strap and the door's two quarter-turn locks */}
        {[0.2, 0.5].map((y) => <mesh key={y} position={[FX + 0.006, y, -UW / 2 + 0.03]} rotation-z={Math.PI / 2} material={M.chrome()}><cylinderGeometry args={[0.012, 0.012, 0.012, 12]} /></mesh>)}
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[UD / 2 + 0.006, 0.06 + UH - 0.05, -UW / 2 + 0.05 + i * 0.04]} material={glow(`ulamp${i}`, ["#2bd46a", "#ff2a1a", "#ffcc22"][i]!, lampOn(i))}><sphereGeometry args={[0.009, 10, 8]} /></mesh>
        ))}
        {[-0.06, 0.06].map((zz) => <mesh key={zz} position={[UD / 2 - 0.05, 0.13, zz - 0.12 + 0.12]} rotation-z={Math.PI / 2} material={M.brass()}><cylinderGeometry args={[0.022, 0.022, 0.04, 14]} /></mesh>)}
        {/* the radio cable up to the roof antenna and the DMI cable along the wall */}
        <mesh position={[-0.08, 0.06 + UH + (KCAB.roof - UH - 0.06) / 2, 0.05]} material={M.cable()}><cylinderGeometry args={[0.012, 0.012, KCAB.roof - UH - 0.06, 10]} /></mesh>
        <mesh position={[0.02, 0.06 + UH + 0.02, 0.05]} material={M.black()}><cylinderGeometry args={[0.025, 0.025, 0.04, 14]} /></mesh>
      </group>
      <mesh geometry={dmiCable} material={M.cable()} castShadow />
      {/* the command cable, its floor clips, and the glow running down it */}
      <mesh geometry={cable} material={M.cable()} castShadow />
      <Inst mats={clips} material={M.steel()} shadow={false}><BevelGeometry args={[0.05, 0.012, 0.045]} /></Inst>
      {pk > 0.005 && (
        <>
          <mesh geometry={hot} material={glow("ucabhot", "#ff3a1a", 0.6)} />
          <mesh position={bead} material={glow("ubead", "#ffd2a0", 1)}><sphereGeometry args={[0.03, 14, 10]} /></mesh>
          <pointLight position={[bead.x, bead.y + 0.08, bead.z]} intensity={0.8} distance={0.9} decay={2} color="#ff5a2a" />
        </>
      )}
      {/* the brake interface valve: a black block on a bracket, its solenoid, air pipes into the floor, a lamp */}
      <group position={[vx, 0, vz]}>
        <mesh position={[0, 0.03, 0]} material={M.steel()}><BevelGeometry args={[0.24, 0.06, 0.2]} /></mesh>
        <mesh position={[0, 0.18, 0]} material={M.black()} castShadow><BevelGeometry args={[0.18, 0.2, 0.16]} radius={0.015} /></mesh>
        <group position={[-0.05, 0.3, 0]}>
          <mesh material={M.frame()}><cylinderGeometry args={[0.04, 0.04, 0.06, 18]} /></mesh>
          <Inst mats={fins} material={M.steel()} shadow={false}><cylinderGeometry args={[0.045, 0.045, 0.006, 18]} /></Inst>
        </group>
        <mesh position={[-0.09, 0.2, 0]} rotation-z={Math.PI / 2} material={M.brass()}><cylinderGeometry args={[0.02, 0.02, 0.03, 12]} /></mesh>
        {[-0.05, 0.05].map((zz) => <mesh key={zz} position={[0.07, 0.07, zz]} material={M.copper()}><cylinderGeometry args={[0.012, 0.012, 0.14, 10]} /></mesh>)}
        <mesh position={[0.07, 0.15, 0]} rotation-x={Math.PI / 2} material={M.copper()}><cylinderGeometry args={[0.012, 0.012, 0.1, 10]} /></mesh>
        <mesh position={[0.02, 0.29, 0.082]} material={glow("vlamp", "#ff2a1a", valveLit)}><sphereGeometry args={[0.012, 10, 8]} /></mesh>
        <mesh position={[0.091, 0.2, 0]} rotation-y={Math.PI / 2} material={M.hazard()}><planeGeometry args={[0.14, 0.04]} /></mesh>
      </group>
    </group>
  );
};

/** the driver's swivel seat: pedestal, base plate, cushion, curved backrest, headrest, arm rests */
const Seat: React.FC<{ x: number; z: number; fold?: boolean }> = ({ x, z, fold = false }) => {
  const ped = useGeo("kc-ped", () => lathe([[0.001, 0], [0.22, 0], [0.22, 0.02], [0.06, 0.04], [0.045, 0.1], [0.04, 0.36], [0.06, 0.38], [0.08, 0.41], [0.001, 0.41]], 32));
  const back = useGeo("kc-back", () => {
    const s = new THREE.Shape();
    s.moveTo(-0.23, 0); s.lineTo(0.23, 0); s.quadraticCurveTo(0.26, 0.3, 0.2, 0.58); s.quadraticCurveTo(0, 0.64, -0.2, 0.58); s.quadraticCurveTo(-0.26, 0.3, -0.23, 0);
    return bevelExtrude(s, 0.1, 0.03);
  });
  const bolts = useMemo(() => Array.from({ length: 4 }, (_, i) => m4([Math.cos((i / 4) * TAU + 0.78) * 0.17, 0.025, Math.sin((i / 4) * TAU + 0.78) * 0.17])), []);
  if (fold) {
    return (
      <group position={[x, 0, z]}>
        <mesh geometry={ped} material={M.frame()} castShadow />
        <mesh position={[0, 0.45, 0]} material={M.seat()} castShadow><BevelGeometry args={[0.42, 0.08, 0.42]} radius={0.03} /></mesh>
        <group position={[-0.22, 0.48, 0]} rotation-z={0.1} rotation-y={Math.PI / 2}><mesh geometry={back} scale={[0.9, 0.8, 0.8]} material={M.seat()} castShadow /></group>
      </group>
    );
  }
  return (
    <group position={[x, 0, z]}>
      <mesh geometry={ped} material={M.frame()} castShadow receiveShadow />
      <Inst mats={bolts} material={M.steel()}><cylinderGeometry args={[0.012, 0.012, 0.012, 6]} /></Inst>
      <mesh position={[0, 0.43, 0]} material={M.black()}><BevelGeometry args={[0.36, 0.04, 0.36]} /></mesh>
      <mesh position={[0.02, 0.5, 0]} material={M.seat()} castShadow receiveShadow><BevelGeometry args={[0.48, 0.1, 0.5]} radius={0.04} /></mesh>
      <group position={[-0.24, 0.56, 0]} rotation-z={0.13} rotation-y={Math.PI / 2}>
        <mesh geometry={back} material={M.seat()} castShadow />
      </group>
      <mesh position={[-0.33, 1.25, 0]} rotation-z={0.13} material={M.seat()} castShadow><BevelGeometry args={[0.09, 0.16, 0.3]} radius={0.035} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[-0.05, 0.74, s * 0.27]} material={M.vinyl()} castShadow><BevelGeometry args={[0.34, 0.05, 0.06]} radius={0.02} /></mesh>
          <mesh position={[-0.18, 0.64, s * 0.27]} material={M.frame()}><BevelGeometry args={[0.03, 0.18, 0.03]} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---- the seated driver ------------------------------------------------------------------------------------------------

const v3 = (p: V3) => new THREE.Vector3(...p);
function ik(s: THREE.Vector3, t: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3): [THREE.Vector3, THREE.Vector3] {
  const dv = t.clone().sub(s);
  const d = Math.max(0.05, Math.min(dv.length(), l1 + l2 - 0.002));
  const dir = dv.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const bend = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  return [s.clone().add(dir.clone().multiplyScalar(a)).add(bend.multiplyScalar(h)), s.clone().add(dir.multiplyScalar(d))];
}
const UP = new THREE.Vector3(0, 1, 0);
/** a limb segment: a tapered cylinder from a to b (unit geometry scaled), a round joint at b */
const Limb: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r0: number; r1?: number; m: THREE.Material }> = ({ a, b, r0, r1 = r0, m }) => {
  const d = b.clone().sub(a);
  const len = Math.max(0.001, d.length());
  const qq = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  return (
    <group position={a.clone().add(b).multiplyScalar(0.5)} quaternion={qq}>
      <mesh scale={[1, len, 1]} material={m} castShadow receiveShadow><cylinderGeometry args={[r1, r0, 1, 16]} /></mesh>
      <mesh position={[0, len / 2, 0]} material={m} castShadow><sphereGeometry args={[r1, 14, 10]} /></mesh>
    </group>
  );
};
/** a hand: palm, curled fingers (or a pointing finger), thumb; laid along the forearm */
const Hand: React.FC<{ at: THREE.Vector3; from: THREE.Vector3; m: THREE.Material; side: number; pose?: "flat" | "grip" | "point" }> = ({ at, from, m, side, pose = "flat" }) => {
  const dir = at.clone().sub(from).normalize();
  const qq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
  const fingers = [-0.027, -0.009, 0.009, 0.027];
  return (
    <group position={at} quaternion={qq}>
      {/* palm with knuckles */}
      <mesh position={[0.03, 0, 0]} material={m} castShadow><BevelGeometry args={[0.075, 0.03, 0.078]} radius={0.013} /></mesh>
      {fingers.map((fz, k) => {
        const len = k === 0 || k === 3 ? 0.03 : 0.036;
        if (pose === "point" && k === 1) {
          return <mesh key={k} position={[0.1, 0.004, fz]} rotation-z={-Math.PI / 2} material={m}><capsuleGeometry args={[0.0085, 0.055, 4, 8]} /></mesh>;
        }
        const curl = pose === "flat" ? 0.25 : pose === "point" ? 1.9 : 1.5;
        // two phalanges per finger, bending down (around the knob in a grip)
        return (
          <group key={k} position={[0.066, 0.004, fz]}>
            <group rotation-z={-curl * 0.5}>
              <mesh position={[len / 2, 0, 0]} rotation-z={-Math.PI / 2} material={m}><capsuleGeometry args={[0.0085, len, 4, 8]} /></mesh>
              <group position={[len, 0, 0]} rotation-z={-curl * 0.55}>
                <mesh position={[len * 0.4, 0, 0]} rotation-z={-Math.PI / 2} material={m}><capsuleGeometry args={[0.008, len * 0.8, 4, 8]} /></mesh>
              </group>
            </group>
          </group>
        );
      })}
      {/* thumb wrapping round to meet the fingers */}
      <group position={[0.02, -0.006, side * 0.04]} rotation-y={side * (pose === "grip" ? 1.0 : 0.6)}>
        <mesh position={[0.025, 0, 0]} rotation-z={-Math.PI / 2} material={m}><capsuleGeometry args={[0.011, 0.04, 4, 8]} /></mesh>
      </group>
    </group>
  );
};

/** the hands' poses: "desk" both resting on the desk's edge, "drive" left on the A9 brake handle and right on the
 * throttle, "brake" both on the A9 handle (the driver braking himself), "screen" the right hand pointing at the
 * Kavach screen, "brace" both pushed against the desk top (startled) */
export type CabHands = "desk" | "drive" | "brake" | "screen" | "brace";

const Driver: React.FC<{ hands: CabHands; handle: number; throttle: number; glance: number; lean: number }> = ({ hands, handle, throttle, glance, lean }) => {
  const sk = mat("dskin", () => std({ color: "#8a5a3c", roughness: 0.62 }, "clay"));
  const shirt = mat("dshirt", () => std({ map: fabricTex("#bcd3e6", "sh"), roughness: 0.85 }, "rubber"));
  const pants = mat("dpants", () => std({ map: fabricTex("#25304a", "pa"), roughness: 0.88 }, "rubber"));
  const shirtDk = mat("dshirtdk", () => std({ color: "#9fb9d0", roughness: 0.85 }, "rubber"));
  const sock = mat("dsock", () => std({ color: "#1a1a1e", roughness: 0.9 }, "rubber"));
  const shoe = mat("dshoe", () => std({ color: "#121212", roughness: 0.35 }, "gloss"));
  const hair = mat("dhair", () => std({ color: "#141110", roughness: 0.7 }, "plastic"));
  const belt = mat("belt", () => std({ color: "#2a1d14", roughness: 0.45 }, "gloss"));
  const epau = mat("epau", () => std({ color: "#1f2a44", roughness: 0.7 }, "rubber"));
  const btn = mat("sbtn", () => std({ color: "#f2f2ee", roughness: 0.4 }, "plastic"));
  const eyew = mat("eyew", () => std({ color: "#f1ede4", roughness: 0.3 }, "gloss"));
  const lip = mat("lip", () => std({ color: "#6a3a2a", roughness: 0.5 }, "clay"));
  const strap = mat("strap", () => std({ color: "#2a2018", roughness: 0.6 }, "rubber"));
  const dark = basic("deye", "#101010", true);
  const z0 = KCAB.driverZ;
  const extraLean = hands === "screen" ? 0.2 : hands === "brace" ? -0.08 : 0;
  const ln = 0.12 + lean + extraLean;
  const hip = new THREE.Vector3(KCAB.seatX - 0.06, 0.62, z0);
  const up = new THREE.Vector3(Math.sin(ln), Math.cos(ln), 0);
  const chest = hip.clone().add(up.clone().multiplyScalar(0.48));
  const neck = chest.clone().add(up.clone().multiplyScalar(0.07));
  const pitch = -0.1 - glance * 0.45;
  const head = neck.clone().add(new THREE.Vector3(Math.sin(ln * 0.4) + 0.02, 1, 0).normalize().multiplyScalar(0.15));
  const sh = [-1, 1].map((s) => chest.clone().add(new THREE.Vector3(-0.02, -0.03, s * 0.2)));
  const deskL: V3 = [KCAB.deskEdge + 0.06, KCAB.deskTop + 0.04, z0 - 0.24];
  const deskR: V3 = [KCAB.deskEdge + 0.06, KCAB.deskTop + 0.04, z0 + 0.22];
  const knob = a9Knob(handle), thr = ctrlKnob(throttle);
  const scr = KAVACH_SCREEN;
  const targets: Record<CabHands, [V3, V3]> = {
    desk: [deskL, deskR],
    drive: [[knob[0], knob[1] + 0.02, knob[2]], [thr[0], thr[1] + 0.02, thr[2]]],
    brake: [[knob[0], knob[1] + 0.02, knob[2]], [knob[0] - 0.02, knob[1] + 0.05, knob[2] + 0.08]],
    screen: [deskL, [scr[0] - 0.08, scr[1] - 0.02, scr[2] + 0.06]],
    brace: [[KCAB.deskEdge + 0.12, KCAB.deskTop + 0.03, z0 - 0.3], [KCAB.deskEdge + 0.12, KCAB.deskTop + 0.03, z0 + 0.28]],
  };
  const [tl, tr] = targets[hands];
  const arms = sh.map((s, i) => ik(s, v3(i ? tr : tl), 0.3, 0.27, new THREE.Vector3(-0.5, -1, (i ? 1 : -1) * 0.6)));
  const legs = [-1, 1].map((s) => ({
    h: hip.clone().add(new THREE.Vector3(0.02, -0.02, s * 0.1)),
    knee: new THREE.Vector3(0.43, 0.58, z0 + s * 0.13),
    foot: new THREE.Vector3(0.5 + (s > 0 ? 0.04 : -0.02), 0.1, z0 + s * 0.15),
  }));
  const buttons = useMemo(() => Array.from({ length: 4 }, (_, i) => m4([0.17, 0.18 - i * 0.11, 0])), []);
  return (
    <group>
      {legs.map((l, i) => (
        <group key={i}>
          <Limb a={l.h} b={l.knee} r0={0.085} r1={0.068} m={pants} />
          <Limb a={l.knee} b={l.foot} r0={0.064} r1={0.05} m={pants} />
          <mesh position={[l.foot.x + 0.06, 0.05, l.foot.z]} material={shoe} castShadow><BevelGeometry args={[0.27, 0.08, 0.1]} radius={0.035} /></mesh>
          <mesh position={[l.foot.x + 0.12, 0.093, l.foot.z]} material={M.seal()}><boxGeometry args={[0.07, 0.004, 0.06]} /></mesh>
          <mesh position={[l.foot.x - 0.005, 0.12, l.foot.z]} material={sock}><cylinderGeometry args={[0.046, 0.048, 0.05, 14]} /></mesh>
          {/* trouser hem */}
          <group position={l.knee.clone().lerp(l.foot, 0.82)} quaternion={new THREE.Quaternion().setFromUnitVectors(UP, l.foot.clone().sub(l.knee).normalize())}>
            <mesh material={pants}><torusGeometry args={[0.052, 0.008, 6, 18]} /></mesh>
          </group>
          <mesh position={[l.foot.x + 0.06, 0.012, l.foot.z]} material={M.seal()}><BevelGeometry args={[0.28, 0.014, 0.105]} radius={0.005} /></mesh>
        </group>
      ))}
      <mesh position={hip} material={pants} castShadow scale={[1, 0.8, 1.15]}><sphereGeometry args={[0.16, 20, 14]} /></mesh>
      <group position={hip.clone().add(up.clone().multiplyScalar(0.24))} rotation-z={-ln}>
        <mesh material={shirt} castShadow receiveShadow scale={[0.8, 1, 1]}><cylinderGeometry args={[0.215, 0.18, 0.5, 28]} /></mesh>
        <mesh position={[0, 0.25, 0]} scale={[0.8, 0.4, 1]} material={shirt} castShadow><sphereGeometry args={[0.215, 24, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>
        <mesh position={[0, -0.23, 0]} material={belt} scale={[0.8, 1, 1]}><cylinderGeometry args={[0.185, 0.185, 0.04, 28]} /></mesh>
        <mesh position={[0.15, -0.23, 0]} material={M.chrome()}><BevelGeometry args={[0.012, 0.03, 0.04]} /></mesh>
        <Inst mats={buttons} material={btn} shadow={false}><sphereGeometry args={[0.008, 8, 6]} /></Inst>
        {/* the button placket, two chest pockets with flaps and buttons, a name badge, the collar's points */}
        <mesh position={[0.168, -0.01, 0]} material={shirtDk}><boxGeometry args={[0.006, 0.46, 0.035]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[0.158, 0.1, s * 0.095]} rotation-y={s * -0.45}>
            <mesh material={shirt}><BevelGeometry args={[0.014, 0.1, 0.085]} radius={0.004} /></mesh>
            <mesh position={[0.006, 0.045, 0]} material={shirtDk}><BevelGeometry args={[0.012, 0.03, 0.09]} radius={0.004} /></mesh>
            <mesh position={[0.014, 0.042, 0]} material={btn}><sphereGeometry args={[0.006, 8, 6]} /></mesh>
          </group>
        ))}
        <mesh position={[0.172, 0.0, -0.095]} rotation-y={0.45} material={mat("badge", () => std({ color: "#e9e4d4", roughness: 0.4 }, "plastic"))}><BevelGeometry args={[0.004, 0.018, 0.06]} /></mesh>
        {[-1, 1].map((s) => (
          <mesh key={`c${s}`} position={[0.09, 0.29, s * 0.05]} rotation-x={s * 0.9} rotation-z={-0.5} material={shirt}><BevelGeometry args={[0.07, 0.006, 0.05]} /></mesh>
        ))}
        {[-1, 1].map((s) => <mesh key={s} position={[0, 0.27, s * 0.15]} rotation-x={s * 0.25} material={epau}><BevelGeometry args={[0.07, 0.012, 0.11]} /></mesh>)}
      </group>
      <mesh position={neck.clone().add(new THREE.Vector3(0, -0.02, 0))} material={shirt} castShadow><cylinderGeometry args={[0.07, 0.085, 0.05, 18]} /></mesh>
      <Limb a={chest} b={neck.clone().add(new THREE.Vector3(0, 0.04, 0))} r0={0.05} m={sk} />
      {arms.map(([elbow, hand], i) => {
        const s = sh[i]!;
        const mid = s.clone().lerp(elbow, 0.62);
        const wrist = elbow.clone().lerp(hand, 0.82);
        return (
          <group key={i}>
            <mesh position={s} material={shirt} castShadow><sphereGeometry args={[0.075, 16, 12]} /></mesh>
            <Limb a={s} b={mid} r0={0.07} r1={0.064} m={shirt} />
            <Limb a={mid} b={elbow} r0={0.05} r1={0.045} m={sk} />
            <Limb a={elbow} b={hand} r0={0.044} r1={0.034} m={sk} />
            {i === 0 && (
              <group position={wrist} quaternion={new THREE.Quaternion().setFromUnitVectors(UP, hand.clone().sub(elbow).normalize())}>
                <mesh material={strap}><cylinderGeometry args={[0.04, 0.04, 0.02, 16]} /></mesh>
                <mesh position={[0, 0, 0.04]} rotation-x={Math.PI / 2} material={M.chrome()}><cylinderGeometry args={[0.016, 0.016, 0.008, 16]} /></mesh>
              </group>
            )}
            <Hand at={hand} from={elbow} m={sk} side={i ? 1 : -1} pose={hands === "screen" && i === 1 ? "point" : hands === "drive" || hands === "brake" ? "grip" : "flat"} />
            {/* the sleeve's hem */}
            <group position={mid} quaternion={new THREE.Quaternion().setFromUnitVectors(UP, elbow.clone().sub(s).normalize())}>
              <mesh material={shirtDk}><torusGeometry args={[0.064, 0.008, 6, 20]} /></mesh>
            </group>
          </group>
        );
      })}
      <group position={head} rotation-z={pitch}>
        <mesh material={sk} scale={[1, 1.15, 0.92]} castShadow><sphereGeometry args={[0.11, 28, 20]} /></mesh>
        <mesh position={[-0.012, 0.035, 0]} material={hair} scale={[1.05, 1.0, 0.98]} castShadow><sphereGeometry args={[0.112, 28, 16, 0, TAU, 0, Math.PI * 0.42]} /></mesh>
        <mesh position={[-0.035, 0.0, 0]} rotation-z={0.9} material={hair} scale={[1, 1, 0.97]}><sphereGeometry args={[0.112, 24, 12, Math.PI * 0.5, Math.PI, 0, Math.PI * 0.5]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[0.094, 0.02, s * 0.038]} material={eyew} scale={[0.6, 0.8, 1]}><sphereGeometry args={[0.016, 12, 8]} /></mesh>
            <mesh position={[0.103, 0.02, s * 0.038]} material={dark}><sphereGeometry args={[0.0085, 10, 8]} /></mesh>
            <mesh position={[0.1, 0.046, s * 0.04]} rotation-x={s * 0.15} material={hair}><BevelGeometry args={[0.012, 0.009, 0.038]} radius={0.003} /></mesh>
            <mesh position={[-0.008, 0.0, s * 0.102]} material={sk} scale={[0.7, 1, 0.5]}><sphereGeometry args={[0.03, 12, 8]} /></mesh>
          </group>
        ))}
        <mesh position={[0.115, -0.008, 0]} rotation-z={-0.3} material={sk}><coneGeometry args={[0.02, 0.05, 10]} /></mesh>
        <mesh position={[0.103, -0.045, 0]} rotation-x={Math.PI / 2} material={hair}><capsuleGeometry args={[0.009, 0.055, 4, 8]} /></mesh>
        <mesh position={[0.098, -0.07, 0]} rotation-x={Math.PI / 2} material={lip}><capsuleGeometry args={[0.005, 0.03, 4, 8]} /></mesh>
      </group>
    </group>
  );
};

// ---- the back wall's fittings ---------------------------------------------------------------------------------------

/** wall equipment: cable trunking along the tops of the walls, the cab's switch box with its conduit, a grab rail by
 * the door, a coat hook with the driver's bag, and a strip of ceiling over the back with a dome light and roof ribs
 * (drawn even when the cab is cut away, so a ceiling is always there) */
const WallKit: React.FC<{ open: number }> = ({ open }) => {
  const L = KCAB;
  const duct = mat("duct", () => std({ map: paintedIron("#b9b6a8", "kcduct"), roughness: 0.55, metalness: 0.2 }, "paint"));
  const joints = useMemo(() => {
    const out: M4[] = [];
    for (let i = 0; i < 6; i++) out.push(m4([lerp(L.back + 0.2, 0.9, i / 5), L.roof - 0.11, -L.half + 0.08]));
    return out;
  }, [L]);
  const joints2 = useMemo(() => Array.from({ length: 5 }, (_, i) => m4([L.back + 0.08, L.roof - 0.11, lerp(-1.3, 1.3, i / 4)])), [L]);
  const dome = useGeo("kc-dome", () => lathe([[0.001, 0], [0.12, 0], [0.12, -0.015], [0.1, -0.05], [0.06, -0.07], [0.001, -0.075]], 32));
  const ribs = useMemo(() => [0.0, 0.25, 0.5].map((dx) => m4([L.back + 0.1 + dx, L.roof - 0.035, 0])), [L]);
  const roofTo = open >= 0.5 ? L.back + 0.62 : L.front;
  const strap = useGeo("kc-bagstrap", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.12), new THREE.Vector3(0.03, 0.18, -0.06), new THREE.Vector3(0.035, 0.25, 0), new THREE.Vector3(0.03, 0.18, 0.06), new THREE.Vector3(0, 0, 0.12),
  ]), 24, 0.008, 6, false));
  return (
    <group>
      {/* trunking along the left and back walls, with cover joints */}
      <mesh position={[(L.back + 0.95) / 2, L.roof - 0.11, -L.half + 0.08]} material={duct} castShadow><BevelGeometry args={[0.95 - L.back, 0.1, 0.08]} /></mesh>
      <Inst mats={joints} material={M.frame()} shadow={false}><boxGeometry args={[0.012, 0.106, 0.086]} /></Inst>
      <mesh position={[L.back + 0.08, L.roof - 0.11, 0]} material={duct} castShadow><BevelGeometry args={[0.08, 0.1, L.half * 2 - 0.1]} /></mesh>
      <Inst mats={joints2} material={M.frame()} shadow={false}><boxGeometry args={[0.086, 0.106, 0.012]} /></Inst>
      {/* the cab switch box on the left wall behind the seat: door, hinges, latch, warning plate, conduit up to the duct */}
      <group position={[-0.72, 1.45, -L.half + 0.09]}>
        <mesh material={M.frame()} castShadow><BevelGeometry args={[0.42, 0.36, 0.1]} radius={0.012} /></mesh>
        <mesh position={[0, 0, 0.052]} material={M.unitSide()}><BevelGeometry args={[0.39, 0.33, 0.006]} /></mesh>
        {[-0.1, 0.1].map((y) => <mesh key={y} position={[-0.2, y, 0.055]} material={M.steel()}><cylinderGeometry args={[0.009, 0.009, 0.05, 10]} /></mesh>)}
        <mesh position={[0.16, 0, 0.065]} rotation-x={Math.PI / 2} material={M.black()}><cylinderGeometry args={[0.016, 0.016, 0.02, 12]} /></mesh>
        <mesh position={[0.165, 0, 0.078]} material={M.black()}><BevelGeometry args={[0.012, 0.05, 0.01]} /></mesh>
        <mesh position={[-0.03, 0.08, 0.057]} material={mat("warnplate", () => std({ map: placardTex("mcb", "#d9a400"), roughness: 0.6 }, "paint"))}><planeGeometry args={[0.18, 0.11]} /></mesh>
        <mesh position={[0.1, 0.18 + (L.roof - 0.16 - 1.45 - 0.18) / 2, 0]} material={M.steel()}><cylinderGeometry args={[0.016, 0.016, L.roof - 0.16 - 1.45 - 0.18, 12]} /></mesh>
      </group>
      {/* grab rail by the door: a chrome bar on two standoffs */}
      <group position={[L.back + 0.07, 1.2, DOOR.z1 + 0.12]}>
        <mesh material={M.chrome()} castShadow><cylinderGeometry args={[0.016, 0.016, 0.7, 14]} /></mesh>
        {[-0.3, 0.3].map((y) => (
          <group key={y} position={[-0.035, y, 0]}>
            <mesh rotation-z={Math.PI / 2} material={M.chrome()}><cylinderGeometry args={[0.012, 0.012, 0.07, 10]} /></mesh>
            <mesh position={[-0.035, 0, 0]} rotation-z={Math.PI / 2} material={M.chrome()}><cylinderGeometry args={[0.026, 0.026, 0.008, 16]} /></mesh>
          </group>
        ))}
      </group>
      {/* a coat hook on the back wall and the driver's canvas bag hanging from it */}
      <group position={[L.back + 0.04, 1.62, -0.85]}>
        <mesh rotation-z={Math.PI / 2} material={M.brass()}><cylinderGeometry args={[0.008, 0.008, 0.08, 8]} /></mesh>
        <mesh position={[0.04, 0.02, 0]} material={M.brass()}><sphereGeometry args={[0.012, 10, 8]} /></mesh>
        <group position={[0.07, -0.3, 0]}>
          <mesh material={mat("bag", () => std({ map: fabricTex("#5a5a3e", "bag"), roughness: 0.9 }, "rubber"))} castShadow><BevelGeometry args={[0.12, 0.28, 0.34]} radius={0.04} /></mesh>
          <mesh position={[0.062, 0.06, 0]} material={mat("bagflap", () => std({ color: "#4a4a32", roughness: 0.9 }, "rubber"))}><BevelGeometry args={[0.01, 0.13, 0.32]} radius={0.004} /></mesh>
          {[-0.08, 0.08].map((z) => <mesh key={z} position={[0.068, 0.0, z]} material={M.brass()}><BevelGeometry args={[0.006, 0.02, 0.025]} /></mesh>)}
          <mesh geometry={strap} position={[0, 0.14, 0]} material={mat("bagstrap", () => std({ color: "#2e2a1e", roughness: 0.8 }, "rubber"))} />
        </group>
      </group>
      {/* ceiling: panels with ribs over the back of the cab (all of it when the cab is closed), the dome light */}
      <mesh position={[(L.back + roofTo) / 2, L.roof + 0.02, 0]} material={M.wall()} receiveShadow castShadow><BevelGeometry args={[roofTo - L.back, 0.04, L.half * 2]} /></mesh>
      {open >= 0.5 && <mesh position={[roofTo, L.roof + 0.02, 0]} material={M.skin()}><boxGeometry args={[0.01, 0.05, L.half * 2]} /></mesh>}
      <Inst mats={ribs} material={M.frame()} shadow={false}><BevelGeometry args={[0.04, 0.03, L.half * 2 - 0.02]} /></Inst>
      <group position={[L.back + 0.4, L.roof, -0.45]}>
        <mesh geometry={dome} material={M.frame()} />
        <mesh position={[0, -0.04, 0]} scale={[1, 0.45, 1]} material={glow("domelight", "#fff4dc", 0.5)}><sphereGeometry args={[0.095, 24, 12, 0, TAU, Math.PI / 2, Math.PI / 2]} /></mesh>
      </group>
    </group>
  );
};

const Extinguisher: React.FC = () => {
  const body = useGeo("kc-ext", () => lathe([[0.001, 0], [0.07, 0], [0.078, 0.02], [0.078, 0.42], [0.06, 0.48], [0.025, 0.5], [0.022, 0.53], [0.001, 0.53]], 32));
  const label = mat("extlab", () => std({ map: placardTex("ext", "#1b1b1b"), roughness: 0.6 }, "paint"));
  return (
    <group position={[KCAB.back + 0.11, 0.62, -1.2]}>
      <mesh geometry={body} material={M.red()} castShadow />
      <mesh position={[0, 0.22, 0]} rotation-y={-Math.PI / 2} material={label}><cylinderGeometry args={[0.0795, 0.0795, 0.14, 32, 1, true, -0.9, 1.8]} /></mesh>
      <mesh position={[0, 0.56, 0]} material={M.chrome()}><cylinderGeometry args={[0.022, 0.026, 0.05, 16]} /></mesh>
      <mesh position={[0.03, 0.6, 0]} rotation-z={-0.25} material={M.chrome()}><BevelGeometry args={[0.1, 0.012, 0.025]} /></mesh>
      <mesh position={[-0.01, 0.57, 0.03]} material={M.hazard()}><torusGeometry args={[0.012, 0.003, 6, 14]} /></mesh>
      <mesh position={[0.06, 0.35, 0.05]} rotation-x={0.15} material={M.cable()}><cylinderGeometry args={[0.009, 0.009, 0.42, 10]} /></mesh>
      <mesh position={[0.06, 0.12, 0.08]} material={M.black()}><cylinderGeometry args={[0.014, 0.01, 0.06, 12]} /></mesh>
      <mesh position={[-0.088, 0.25, 0]} material={M.steel()}><BevelGeometry args={[0.02, 0.32, 0.1]} /></mesh>
      <mesh position={[0, 0.3, 0]} rotation-x={Math.PI / 2} material={M.steel()}><torusGeometry args={[0.081, 0.006, 6, 32]} /></mesh>
    </group>
  );
};

/** a wall fan in a wire cage on its swivel bracket, blades turning on `t` (seconds) */
const WallFan: React.FC<{ t: number }> = ({ t }) => {
  const motor = useGeo("kc-fanm", () => lathe([[0.001, -0.08], [0.05, -0.075], [0.065, -0.03], [0.065, 0.02], [0.045, 0.05], [0.001, 0.055]], 24));
  const spokes = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * TAU;
    return m4([0.005, Math.cos(a) * 0.08, Math.sin(a) * 0.08], new THREE.Quaternion().setFromEuler(new THREE.Euler(a, 0, 0)));
  }), []);
  const blade = mat("fanblade", () => std({ color: "#c9c4b4", roughness: 0.4 }, "plastic"));
  return (
    <group position={[KCAB.back + 0.2, 1.95, -1.25]} rotation-y={0.6} rotation-z={-0.3}>
      <mesh position={[-0.15, 0, 0]} material={M.frame()}><BevelGeometry args={[0.06, 0.12, 0.08]} /></mesh>
      <mesh position={[-0.09, 0, 0]} rotation-z={Math.PI / 2} material={M.frame()}><cylinderGeometry args={[0.012, 0.012, 0.08, 10]} /></mesh>
      <mesh geometry={motor} rotation-z={-Math.PI / 2} material={M.frame()} castShadow />
      <group position={[0.1, 0, 0]}>
        <group rotation-x={t * 18}>
          {[0, 1, 2].map((i) => (
            <group key={i} rotation-x={(i / 3) * TAU}>
              <mesh position={[0, 0.07, 0]} rotation-y={0.45} material={blade}><BevelGeometry args={[0.006, 0.11, 0.07]} /></mesh>
            </group>
          ))}
          <mesh rotation-z={Math.PI / 2} material={M.frame()}><cylinderGeometry args={[0.025, 0.025, 0.03, 16]} /></mesh>
        </group>
        {[0.06, 0.1, 0.14].map((r) => [-0.04, 0.05].map((x) => (
          <mesh key={`${r}${x}`} position={[x, 0, 0]} rotation-y={Math.PI / 2} material={M.chrome()}><torusGeometry args={[r, 0.0025, 6, 40]} /></mesh>
        )))}
        <Inst mats={spokes} material={M.chrome()} shadow={false}><boxGeometry args={[0.09, 0.003, 0.003]} /></Inst>
      </group>
    </group>
  );
};

// ---- the whole cab -------------------------------------------------------------------------------------------------

export type KavachCabProps = {
  /** speed 0..1: the dial's needle, the screen's speed bar */
  speed?: number;
  /** the A9 brake handle 0..1, from running to full brake: only ever the driver's hand moves it (pair with hands
   * "drive" or "brake"); Kavach brakes through `pulse`, never through this handle */
  handle?: number;
  /** Kavach's own brake command 0..1: a glow running from the onboard unit down its cable to the brake valve, which
   * lights at the end */
  pulse?: number;
  /** the Kavach screen waking 0..1 (dark, booting, the picture) */
  screen?: number;
  /** the braking curve drawn on the screen 0..1 (the red signal appears at its end) */
  curve?: number;
  /** the train's dot along the curve 0..1 */
  dot?: number;
  /** the screen and the lamps going red 0..1 */
  alarm?: number;
  /** windscreen whiteness 0..1 (fog outside) */
  fog?: number;
  /** the driver's hands; null hides the driver */
  hands?: CabHands | null;
  /** the driver's head from looking ahead (0) to looking down at the screen (1) */
  glance?: number;
  lean?: number;
  /** throttle 0..1 (default: the speed) */
  throttle?: number;
  /** the wipers' sweep 0..1 */
  wiper?: number;
  /** 1 = cut away (no roof, no right-hand wall) for outside views */
  open?: number;
  /** the frame (the fan, the alarm's blink) */
  f?: number;
  /** text on the screen: the top label, a big figure, the alarm banner */
  label?: string;
  text?: string;
  warn?: string;
  /** the name on the onboard unit's maker plate */
  unitLabel?: string;
};

export const KavachCab: React.FC<KavachCabProps> = ({
  speed = 0.5, handle = 0, pulse = 0, screen = 1, curve = 0, dot = 0, alarm = 0, fog = 0, hands = "drive", glance = 0, lean = 0,
  throttle, wiper = 0, open = 0, f = 0, label = "", text = "", warn = "", unitLabel = "",
}) => {
  const thr = throttle ?? speed;
  const blink = Math.floor(f / 8) % 2 === 0;
  const bwPlac = mat("bwplac", () => std({ map: placardTex("bw"), roughness: 0.6 }, "paint"));
  return (
    <group>
      <Shell open={open} fog={fog} wiper={wiper} />
      <Desk speed={speed} screen={screen} curve={curve} dot={dot} alarm={alarm} throttle={thr} label={label} text={text} warn={warn} blink={blink} />
      <BrakeStand handle={handle} />
      <OnboardUnit pulse={pulse} on={clamp01(screen)} alarm={alarm} blink={blink} label={unitLabel} />
      <Seat x={KCAB.seatX - 0.04} z={KCAB.driverZ} />
      <Seat x={-0.05} z={0.75} fold />
      {hands && <Driver hands={hands} handle={handle} throttle={thr} glance={glance} lean={lean} />}
      <Extinguisher />
      <WallFan t={f / 30} />
      <WallKit open={open} />
      <mesh position={[KCAB.back + 0.012, 1.55, -0.3]} rotation-y={Math.PI / 2} material={bwPlac}><planeGeometry args={[0.36, 0.22]} /></mesh>
    </group>
  );
};

export default {};
