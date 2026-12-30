// Nandighosha, Lord Jagannath's Rath Yatra chariot at Puri (first made for v-20261230-72), in metres, modelled from the
// Commons photographs of the Puri Ratha Yatra: about 45 ft (13.7 m) to the kalasha, a square timber base about 10.5 m a
// side on 16 spoked wooden wheels (about 2.1 m across, iron-shod) on four axles, two wheels side by side at each end of
// an axle (8 a side). Above the axles the timber chassis (long beams, cross beams, bearing blocks with iron straps), the
// plank deck with its painted fascia and a low railing; on the deck the painted side panels (parshva devatas), the
// seat, sixteen turned and painted pillars and their cornice; over them the tall curved spire of red and yellow cloth
// panels on a wooden rib frame, a scalloped valance, the neck, the ribbed amalaka, the gilt kalasha, the chakra and the
// flag. In front a projecting plank with four carved white wooden horses rearing, the seated charioteer holding their
// reins, and four thick coir pulling ropes tied to its front beam and lying on the road.
// The brake (as Puri's engineers made it): a heavy sal-wood log faced with rubber, hung across the front just ahead of
// the front wheels on four iron chains that run over sheaves under the deck's front edge to a winch drum with a ratchet
// and crank. No hydraulics.
// Props: `roll` metres travelled (the wheels turn by it; move the group yourself), `brake` 0..1 (the log lowers; at 1 its
// rubber face presses the road), `cut` 0..1 (the cloth fades away to show the wooden frame inside), `t` seconds (the
// flag), `rope` metres of rope lying on the road. Origin: the centre of the base on the road, front toward +z.
// Pure functions of their props; seeded random only; no figure or word is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "./stage";
import { canvasTexture } from "../textures";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";
import { Person } from "./models";

const TAU = Math.PI * 2;
const rnd = (s: string, i: number) => random(`rath${s}:${i}`);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---- the numbers (metres) ----------------------------------------------------------------------------------------

const WR = 1.05;               // wheel radius
const WW = 0.36;               // rim width
const AX_Z = [-3.9, -1.3, 1.3, 3.9];
const WX = [3.6, 4.45];        // inner and outer wheel centres (each side)
const DECK = { hx: 5.3, z0: -5.5, z1: 5.5, y0: 2.15, y1: 2.4 };
const PIL = 3.1;               // half side of the pillar square
const PIL_TOP = 5.5;
const CAN_Y0 = 5.75;           // canopy foot
const LOG = { r: 0.24, half: 4.75, z: 5.55, up: 1.45, down: 0.33 };
const SHEAVE = { y: 1.98, z: 5.43, r: 0.12 };
/** the crank handle's place for a drum turn (where the crew holds it) */
const crankAt = (turn: number): V3 => [5.05, 2.02 - 0.38 * Math.sin(turn), 4.6 + 0.38 * Math.cos(turn)];
const DRUM = { y: 2.02, z: 4.6, r: 0.08 };
const CHAIN_X = [-4.0, -1.5, 1.5, 4.0];
const PLANK = { hx: 2.3, z0: 5.5, z1: 8.4, y: 2.7 };
/** everything from the deck up stands on a second tier of chassis timbers, this much higher than its plain numbers */
const LIFT = 0.8;
const ROPE_X = [-2.0, -0.7, 0.7, 2.0];

/** the log's centre height for a brake setting 0..1 */
export const rathLogY = (brake: number) => lerp(LOG.up, LOG.down, clamp01(brake));

/** size (x, y, z) standing on y = 0, its centre, and the points a beat looks at */
export const RATH = {
  size: [10.6, 16.6, 19.6] as V3,
  centre: [0, 0, 4.3] as V3,
  wheelR: WR,
  /** the brake log's centre raised, and lowered onto the road */
  brakeLog: [0, LOG.up, LOG.z] as V3,
  brakeLogDown: [0, LOG.down, LOG.z] as V3,
  /** the front right outer wheel's hub */
  frontWheel: [WX[1]!, WR, AX_Z[3]!] as V3,
  /** where the ropes are tied */
  ropeTie: [0, 2.3 + LIFT, PLANK.z1] as V3,
  /** the charioteer's head, the kalasha */
  charioteer: [0, 3.9 + LIFT, 5.0] as V3,
  top: [0, 14.6, 0] as V3,
};

// ---- textures ---------------------------------------------------------------------------------------------------

const rep = (t: THREE.Texture, x: number, y: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };

/** weathered timber: long grain streaks, knots, checks, dust */
function woodTex(key: string, base: string, rx = 1, ry = 1) {
  return rep(canvasTexture(`rathWood${key}`, 512, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) {
      const y = rnd(key + "gy", i) * 512, w = 1 + rnd(key + "gw", i) * 3, dark = rnd(key + "gd", i) > 0.45;
      g.strokeStyle = dark ? "rgba(30,18,8,0.22)" : "rgba(255,235,200,0.10)"; g.lineWidth = w;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 3 * rnd(key + "ga", i));
      g.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const x = rnd(key + "kx", i) * 512, y = rnd(key + "ky", i) * 512;
      g.fillStyle = "rgba(35,20,10,0.55)"; g.beginPath(); g.ellipse(x, y, 10 + rnd(key + "kr", i) * 10, 5, 0, 0, TAU); g.fill();
      g.strokeStyle = "rgba(35,20,10,0.3)"; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 22, 9, 0, 0, TAU); g.stroke();
    }
    for (let i = 0; i < 14; i++) {
      const x = rnd(key + "cx", i) * 512, y = rnd(key + "cy", i) * 512, l = 40 + rnd(key + "cl", i) * 140;
      g.strokeStyle = "rgba(15,8,3,0.6)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (rnd(key + "cd", i) - 0.5) * 6); g.stroke();
    }
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = `rgba(205,185,150,${0.05 + rnd(key + "dd", i) * 0.16})`;
      g.fillRect(rnd(key + "dx", i) * 512, rnd(key + "dy", i) * 512, 2 + rnd(key + "dz", i) * 3, 2);
    }
    for (let i = 0; i < 12; i++) {
      const x = rnd(key + "wx", i) * 512, y = rnd(key + "wy", i) * 512, r = 30 + rnd(key + "wr", i) * 60;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(190,165,125,0.28)"); gr.addColorStop(1, "rgba(190,165,125,0)");
      g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 40; i++) { const x = rnd(key + "sx", i) * 512, y = rnd(key + "sy", i) * 512; g.strokeStyle = "rgba(230,205,165,0.35)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + rnd(key + "sl", i) * 40, y + (rnd(key + "sv", i) - 0.5) * 8); g.stroke(); }
  }), rx, ry);
}
/** deck planks running across, with seams and nails */
function plankTex() {
  return rep(canvasTexture("rathPlank", 512, 512, (g) => {
    g.fillStyle = "#7d5d3e"; g.fillRect(0, 0, 512, 512);
    for (let p = 0; p < 8; p++) {
      const y = p * 64;
      g.fillStyle = `rgba(${90 + rnd("pk", p) * 40},${62 + rnd("pk2", p) * 25},${36 + rnd("pk3", p) * 20},1)`; g.fillRect(0, y + 2, 512, 60);
      for (let i = 0; i < 30; i++) { g.strokeStyle = "rgba(30,18,8,0.2)"; g.lineWidth = 1; const yy = y + 4 + rnd("pg" + p, i) * 56; g.beginPath(); g.moveTo(0, yy); g.lineTo(512, yy + (rnd("ph" + p, i) - 0.5) * 4); g.stroke(); }
      g.fillStyle = "#2a1a0e"; g.fillRect(0, y, 512, 3);
      for (let k = 0; k < 4; k++) { g.fillStyle = "#222"; g.beginPath(); g.arc(30 + k * 128, y + 16, 3, 0, TAU); g.arc(30 + k * 128, y + 48, 3, 0, TAU); g.fill(); }
    }
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(215,195,160,${0.06 + rnd("pd", i) * 0.12})`; g.fillRect(rnd("px", i) * 512, rnd("py", i) * 512, 3, 2); }
  }), 3, 3);
}
/** the stripped sal trunk: long splits and adze marks */
function logTex() {
  return rep(canvasTexture("rathLog2", 256, 1024, (g) => {
    g.fillStyle = "#5e4128"; g.fillRect(0, 0, 256, 1024);
    for (let i = 0; i < 160; i++) { const x = rnd("ly", i) * 256; g.strokeStyle = rnd("lc", i) > 0.5 ? "rgba(25,14,6,0.35)" : "rgba(170,130,90,0.15)"; g.lineWidth = 1 + rnd("lw", i) * 2.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rnd("lv", i) - 0.5) * 12, 1024); g.stroke(); }
    for (let i = 0; i < 50; i++) { const x = rnd("ax", i) * 256, y = rnd("ay", i) * 1024; g.fillStyle = "rgba(150,110,65,0.3)"; g.beginPath(); g.ellipse(x, y, 7, 22, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 4; i++) { const x = rnd("kx", i) * 256, y = rnd("ky", i) * 1024; g.fillStyle = "rgba(30,16,6,0.7)"; g.beginPath(); g.ellipse(x, y, 9, 14, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 12; i++) { const x = rnd("sx", i) * 256, y = rnd("sy", i) * 700; g.strokeStyle = "rgba(10,5,2,0.85)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 120 + rnd("sl", i) * 200); g.stroke(); }
    for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(200,175,140,${rnd("ld", i) * 0.15})`; g.fillRect(rnd("lx", i) * 256, rnd("lz", i) * 1024, 2, 3); }
  }), 2, 3);
}
/** the brake's rubber: a cut chevron tread */
function treadTex() {
  return rep(canvasTexture("rathTread", 256, 128, (g) => {
    g.fillStyle = "#57534e"; g.fillRect(0, 0, 256, 128);
    g.strokeStyle = "#0e0d0c"; g.lineWidth = 15;
    for (let x = -64; x < 320; x += 42) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 22, 64); g.lineTo(x, 128); g.stroke(); }
    g.fillStyle = "#0b0a0a"; g.fillRect(0, 60, 256, 8);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(150,140,120,${rnd("td", i) * 0.2})`; g.fillRect(rnd("tx", i) * 256, rnd("ty", i) * 128, 2, 2); }
  }), 16, 1);
}
/** end grain: rings and radial checks */
function ringTex() {
  return canvasTexture("rathRings", 256, 256, (g) => {
    g.fillStyle = "#a07a52"; g.fillRect(0, 0, 256, 256);
    for (let r = 4; r < 128; r += 5) { g.strokeStyle = `rgba(80,50,25,${0.25 + rnd("rr", r) * 0.3})`; g.lineWidth = 1.5; g.beginPath(); g.arc(128, 128, r, 0, TAU); g.stroke(); }
    for (let i = 0; i < 5; i++) { const a = rnd("ra", i) * TAU; g.strokeStyle = "rgba(20,10,4,0.8)"; g.lineWidth = 2; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 120, 128 + Math.sin(a) * 120); g.stroke(); }
  });
}
/** the canopy: vertical red and yellow panels sewn together, pleat shading, appliqué bands */
function clothTex() {
  return rep(canvasTexture("rathCloth", 256, 1024, (g) => {
    const cols = ["#b11d18", "#e6ae19"];
    for (let s = 0; s < 2; s++) {
      g.fillStyle = cols[s]!; g.fillRect(s * 128, 0, 128, 1024);
      const gr = g.createLinearGradient(s * 128, 0, s * 128 + 128, 0);
      gr.addColorStop(0, "rgba(0,0,0,0.28)"); gr.addColorStop(0.18, "rgba(0,0,0,0)"); gr.addColorStop(0.5, "rgba(255,255,255,0.06)");
      gr.addColorStop(0.82, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.28)");
      g.fillStyle = gr; g.fillRect(s * 128, 0, 128, 1024);
      g.fillStyle = "rgba(40,10,0,0.5)"; g.fillRect(s * 128, 0, 2, 1024);
    }
    // appliqué bands across the panels (canvas top = the spire's top)
    const band = (y: number, h: number) => {
      g.fillStyle = "#1f5a3a"; g.fillRect(0, y, 256, h);
      g.fillStyle = "#f2ead6"; g.fillRect(0, y - 4, 256, 3); g.fillRect(0, y + h + 1, 256, 3);
      for (let x = 16; x < 256; x += 32) { g.fillStyle = "#f2ead6"; g.beginPath(); g.arc(x, y + h / 2, h * 0.28, 0, TAU); g.fill(); g.fillStyle = "#c2271c"; g.beginPath(); g.arc(x, y + h / 2, h * 0.13, 0, TAU); g.fill(); }
    };
    band(150, 18); band(400, 22); band(640, 22); band(880, 26); band(990, 20);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(60,30,10,${rnd("cd", i) * 0.06})`; g.fillRect(rnd("cx", i) * 256, 700 + rnd("cy", i) * 324, 3, 3); }
  }), 12, 1);
}
/** the valance: alternating panels with a scalloped border */
function valanceTex() {
  return rep(canvasTexture("rathValance", 256, 128, (g) => {
    g.fillStyle = "#e6ae19"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#b11d18"; g.fillRect(128, 0, 128, 128);
    g.fillStyle = "#1f5a3a"; g.fillRect(0, 0, 256, 20);
    g.fillStyle = "#f2ead6"; g.fillRect(0, 20, 256, 4);
    for (let x = 0; x < 256; x += 64) { g.fillStyle = "#f2ead6"; g.beginPath(); g.moveTo(x + 32, 40); g.lineTo(x + 52, 70); g.lineTo(x + 32, 100); g.lineTo(x + 12, 70); g.closePath(); g.fill(); g.fillStyle = "#1f5a3a"; g.beginPath(); g.arc(x + 32, 70, 8, 0, TAU); g.fill(); }
  }), 16, 1);
}
/** painted fascia boards round the deck */
function fasciaTex() {
  return rep(canvasTexture("rathFascia", 512, 64, (g) => {
    g.fillStyle = "#2e5a8c"; g.fillRect(0, 0, 512, 64);
    g.fillStyle = "#e8b625"; g.fillRect(0, 0, 512, 7); g.fillRect(0, 57, 512, 7);
    for (let x = 0; x < 512; x += 64) {
      g.fillStyle = "#c2271c"; g.beginPath(); g.arc(x + 32, 32, 17, 0, TAU); g.fill();
      for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; g.fillStyle = "#f2ead6"; g.beginPath(); g.ellipse(x + 32 + Math.cos(a) * 12, 32 + Math.sin(a) * 12, 6, 2.5, a, 0, TAU); g.fill(); }
      g.fillStyle = "#e8b625"; g.beginPath(); g.arc(x + 32, 32, 5, 0, TAU); g.fill();
      g.fillStyle = "#1f5a3a"; g.fillRect(x + 60, 12, 4, 40);
    }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(230,210,170,${rnd("fd", i) * 0.25})`; g.fillRect(rnd("fx", i) * 512, rnd("fy", i) * 64, 3, 2); }
  }), 4, 1);
}
/** a painted side panel: a cusped niche and a painted figure in it (no faces, no letters) */
function panelTex() {
  return rep(canvasTexture("rathPanel", 256, 256, (g) => {
    g.fillStyle = "#2e5a8c"; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#e8b625"; g.fillRect(0, 0, 256, 14); g.fillRect(0, 242, 256, 14); g.fillRect(0, 0, 10, 256); g.fillRect(246, 0, 10, 256);
    g.fillStyle = "#c2271c"; g.beginPath(); g.moveTo(40, 232); g.lineTo(40, 100); g.quadraticCurveTo(40, 40, 128, 30); g.quadraticCurveTo(216, 40, 216, 100); g.lineTo(216, 232); g.closePath(); g.fill();
    g.fillStyle = "#f0d9a8"; g.beginPath(); g.moveTo(58, 228); g.lineTo(58, 105); g.quadraticCurveTo(60, 60, 128, 50); g.quadraticCurveTo(196, 60, 198, 105); g.lineTo(198, 228); g.closePath(); g.fill();
    // the figure: a crowned deity's body in green and gold
    g.fillStyle = "#1f5a3a"; g.beginPath(); g.moveTo(98, 225); g.lineTo(108, 130); g.lineTo(148, 130); g.lineTo(158, 225); g.closePath(); g.fill();
    g.fillStyle = "#3b6db0"; g.beginPath(); g.arc(128, 112, 20, 0, TAU); g.fill();
    g.fillStyle = "#e8b625"; g.beginPath(); g.moveTo(108, 98); g.lineTo(128, 62); g.lineTo(148, 98); g.closePath(); g.fill();
    g.strokeStyle = "#3b6db0"; g.lineWidth = 9; g.lineCap = "round";
    g.beginPath(); g.moveTo(110, 140); g.lineTo(84, 175); g.moveTo(146, 140); g.lineTo(172, 175); g.moveTo(112, 150); g.lineTo(92, 120); g.moveTo(144, 150); g.lineTo(164, 120); g.stroke();
    g.fillStyle = "#e8b625"; g.fillRect(100, 160, 56, 8);
    for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(230,210,170,${rnd("ad", i) * 0.2})`; g.fillRect(rnd("ax", i) * 256, rnd("ay", i) * 256, 3, 2); }
  }), 1, 1);
}
/** painted pillar bands */
function pillarTex() {
  return canvasTexture("rathPillar", 64, 512, (g) => {
    const cols = ["#c2271c", "#e8b625", "#1f5a3a", "#f2ead6", "#2e5a8c"];
    let y = 0, i = 0;
    while (y < 512) { const h = 18 + Math.floor(rnd("pb", i) * 50); g.fillStyle = cols[i % cols.length]!; g.fillRect(0, y, 64, h); y += h; i++; }
    for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(230,210,170,${rnd("pd", k) * 0.2})`; g.fillRect(rnd("px", k) * 64, rnd("py", k) * 512, 2, 2); }
  });
}
/** coir rope: twisted strands */
function ropeTex() {
  return rep(canvasTexture("rathRope", 128, 64, (g) => {
    g.fillStyle = "#8f6d41"; g.fillRect(0, 0, 128, 64);
    for (let k = -4; k < 12; k++) {
      g.strokeStyle = "rgba(40,25,10,0.65)"; g.lineWidth = 3; g.beginPath(); g.moveTo(k * 16, 0); g.lineTo(k * 16 + 32, 64); g.stroke();
      g.strokeStyle = "rgba(220,190,140,0.3)"; g.lineWidth = 3; g.beginPath(); g.moveTo(k * 16 + 6, 0); g.lineTo(k * 16 + 38, 64); g.stroke();
    }
    for (let i = 0; i < 300; i++) { g.strokeStyle = `rgba(200,170,120,${rnd("rf", i) * 0.4})`; g.lineWidth = 1; const x = rnd("rx", i) * 128, y = rnd("ry", i) * 64; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 3); g.stroke(); }
  }), 60, 1);
}

// ---- materials --------------------------------------------------------------------------------------------------

const mats = new Map<string, THREE.Material>();
const cached = <T extends THREE.Material>(k: string, make: () => T): T => { const h = mats.get(k); if (h) return h as T; const m = make(); mats.set(k, m); return m; };
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
const M = {
  beam: () => cached("beam", () => finish(std({ map: woodTex("beam", "#5f4128", 2, 1), roughness: 0.85 }), "clay")),
  wheel: () => cached("wheel", () => finish(std({ map: woodTex("wheel", "#6b4a2c", 2, 2), roughness: 0.8 }), "clay")),
  deck: () => cached("deck", () => finish(std({ map: plankTex(), roughness: 0.85 }), "clay")),
  log: () => cached("log", () => finish(std({ map: logTex(), roughness: 0.9 }), "clay")),
  rings: () => cached("rings", () => finish(std({ map: ringTex(), roughness: 0.9 }), "clay")),
  frame: () => cached("frame", () => finish(std({ map: woodTex("frame", "#9a7448", 1, 4), roughness: 0.8 }), "clay")),
  rubber: () => cached("rubber", () => finish(std({ color: "#1c1b1a", roughness: 0.92 }), "rubber")),
  tread: () => cached("tread", () => finish(std({ map: treadTex(), bumpMap: treadTex(), bumpScale: 8, roughness: 0.85 }), "rubber")),
  iron: () => cached("iron", () => finish(std({ color: "#34302c", metalness: 0.75, roughness: 0.55 }), "metal")),
  rust: () => cached("rust", () => finish(std({ color: "#5a3a26", metalness: 0.45, roughness: 0.75 }), "metal")),
  chain: () => cached("chain", () => finish(std({ color: "#4a4640", metalness: 0.85, roughness: 0.4 }), "metal")),
  valance: () => cached("valance", () => finish(std({ map: valanceTex(), roughness: 0.95, side: THREE.DoubleSide }), "clay")),
  fascia: () => cached("fascia", () => finish(std({ map: fasciaTex(), roughness: 0.7 }), "paint")),
  panel: () => cached("panel", () => finish(std({ map: panelTex(), roughness: 0.7 }), "paint")),
  pillar: () => cached("pillar", () => finish(std({ map: pillarTex(), roughness: 0.65 }), "paint")),
  red: () => cached("red", () => finish(std({ color: "#a8231c", roughness: 0.7 }), "paint")),
  yellow: () => cached("yellow", () => finish(std({ color: "#dca21e", roughness: 0.7 }), "paint")),
  green: () => cached("green", () => finish(std({ color: "#1f5a3a", roughness: 0.7 }), "paint")),
  blue: () => cached("blue", () => finish(std({ color: "#2e5a8c", roughness: 0.7 }), "paint")),
  white: () => cached("white", () => finish(std({ color: "#ebe5d8", roughness: 0.55 }), "paint")),
  dark: () => cached("dark", () => std({ color: "#1d150f", roughness: 0.6 })),
  gold: () => cached("gold", () => finish(std({ color: "#d7a443", metalness: 1, roughness: 0.3 }), "metal")),
  skin: () => cached("skin", () => finish(std({ color: "#6e4430", roughness: 0.55 }), "paint")),
  rope: () => cached("rope", () => finish(std({ map: ropeTex(), roughness: 0.95 }), "clay")),
  flag: () => cached("flag", () => std({ color: "#c0221a", roughness: 0.85, side: THREE.DoubleSide })),
};

const B: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: number; ry?: number }> = ({ p, s, m, r, ry = 0 }) => (
  <mesh position={p} rotation-y={ry} material={m} castShadow receiveShadow><BevelGeometry args={s} radius={r} /></mesh>
);
const v3 = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
/** a round rod (capsule) from a to b */
const Seg: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material; cap?: boolean }> = ({ a, b, r, m, cap = true }) => {
  const A = v3(a), Bv = v3(b), d = Bv.clone().sub(A), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return (
    <mesh position={A.add(Bv).multiplyScalar(0.5)} quaternion={q} material={m} castShadow receiveShadow>
      {cap ? <capsuleGeometry args={[r, Math.max(0.001, len), 4, 12]} /> : <cylinderGeometry args={[r, r, len, 12]} />}
    </mesh>
  );
};
/** a tapered limb from a (radius ra) to b (radius rb) with round ends */
const Limb: React.FC<{ a: V3; b: V3; ra: number; rb: number; m: THREE.Material }> = ({ a, b, ra, rb, m }) => {
  const A = v3(a), Bv = v3(b), d = Bv.clone().sub(A), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return (
    <group>
      <mesh position={A.clone().add(Bv).multiplyScalar(0.5)} quaternion={q} material={m} castShadow><cylinderGeometry args={[rb, ra, len, 14]} /></mesh>
      <mesh position={a} material={m} castShadow><sphereGeometry args={[ra, 14, 10]} /></mesh>
      <mesh position={b} material={m} castShadow><sphereGeometry args={[rb, 14, 10]} /></mesh>
    </group>
  );
};

/** an instanced part whose matrices may change every frame */
const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; colors?: THREE.Color[]; shadow?: boolean }> = ({ geo, mat, mats: ms, colors, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    ms.forEach((x, i) => m.setMatrixAt(i, x));
    if (colors) colors.forEach((c, i) => m.setColorAt(i, c));
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  });
  if (!ms.length) return null;
  return <instancedMesh key={ms.length} ref={ref} args={[geo, mat, ms.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
const mat4 = (p: V3, q = new THREE.Quaternion(), s: V3 = [1, 1, 1]) => new THREE.Matrix4().compose(v3(p), q, v3(s));

// ---- the wheel ---------------------------------------------------------------------------------------------------

const ni = (g: THREE.BufferGeometry) => (g.index ? g.toNonIndexed() : g);
function annulus(ro: number, ri: number, depth: number, bevel = 0.015) {
  const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, TAU, false);
  const h = new THREE.Path(); h.absarc(0, 0, ri, 0, TAU, true); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 64 });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return g;
}
const SPOKES = 16;
let _wheel: { wood: THREE.BufferGeometry; iron: THREE.BufferGeometry } | null = null;
function wheelGeos() {
  if (_wheel) return _wheel;
  const wood: THREE.BufferGeometry[] = [];
  const iron: THREE.BufferGeometry[] = [];
  // the felloe (rim) in segments, with joints
  wood.push(ni(annulus(WR - 0.05, WR - 0.3, WW)));
  // turned spokes, thicker at the hub
  for (let k = 0; k < SPOKES; k++) {
    const a = (k / SPOKES) * TAU, r0 = 0.27, r1 = WR - 0.26;
    const g = new THREE.CylinderGeometry(0.06, 0.08, r1 - r0, 10);
    g.translate(0, (r0 + r1) / 2, 0); g.rotateZ(a);
    wood.push(ni(g));
    // the dowel ends where spoke meets felloe
    const d = new THREE.CylinderGeometry(0.095, 0.095, 0.04, 10); d.translate(0, r1 + 0.02, 0); d.rotateZ(a); wood.push(ni(d));
  }
  // the hub (nave): a turned barrel
  const hp: THREE.Vector2[] = ([[0.11, -0.34], [0.2, -0.33], [0.26, -0.22], [0.3, -0.08], [0.31, 0], [0.3, 0.08], [0.26, 0.22], [0.2, 0.33], [0.11, 0.34]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y));
  const hub = new THREE.LatheGeometry(hp, 28); hub.rotateX(Math.PI / 2); wood.push(ni(hub));
  // iron: the tyre, hub bands, axle cap, tyre nails
  iron.push(ni(annulus(WR, WR - 0.055, WW + 0.02, 0.008)));
  for (const z of [-0.24, 0.24]) { const t = new THREE.TorusGeometry(0.28, 0.022, 8, 32); t.translate(0, 0, z); iron.push(ni(t)); }
  const cap = new THREE.CylinderGeometry(0.13, 0.15, 0.08, 16); cap.rotateX(Math.PI / 2); cap.translate(0, 0, 0.36); iron.push(ni(cap));
  const pin = new THREE.CylinderGeometry(0.025, 0.025, 0.36, 8); pin.translate(0, 0, 0.36); iron.push(ni(pin));
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * TAU;
    for (const z of [-1, 1]) { const n = new THREE.SphereGeometry(0.022, 8, 6); n.scale(1, 1, 0.5); n.translate(Math.cos(a) * (WR - 0.028), Math.sin(a) * (WR - 0.028), z * (WW / 2 + 0.012)); iron.push(ni(n)); }
  }
  // iron plates on the felloe joints
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU + TAU / 32;
    for (const z of [-1, 1]) { const p = new THREE.BoxGeometry(0.06, 0.2, 0.012); p.translate(0, WR - 0.15, z * (WW / 2 + 0.006)); p.rotateZ(a); iron.push(ni(p)); }
  }
  const w = mergeGeometries(wood)!, i = mergeGeometries(iron)!;
  // turn the axis from z to x
  w.rotateY(Math.PI / 2); i.rotateY(Math.PI / 2);
  w.computeVertexNormals(); i.computeVertexNormals();
  return (_wheel = { wood: w, iron: i });
}

const Wheels: React.FC<{ roll: number }> = ({ roll }) => {
  const g = wheelGeos();
  const list = useMemo(() => {
    const out: { p: V3; ph: number; c: THREE.Color }[] = [];
    let k = 0;
    for (const z of AX_Z) for (const s of [-1, 1]) for (const x of WX) {
      const v = 0.85 + rnd("wc", k) * 0.25;
      out.push({ p: [s * x, WR, z], ph: rnd("wp", k) * TAU, c: new THREE.Color(v, v * 0.97, v * 0.93) });
      k++;
    }
    return out;
  }, []);
  const a = roll / WR;
  const ms = list.map((w) => mat4(w.p, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), a + w.ph)));
  const cs = list.map((w) => w.c);
  return (
    <group>
      <Inst geo={g.wood} mat={M.wheel()} mats={ms} colors={cs} />
      <Inst geo={g.iron} mat={M.iron()} mats={ms} />
    </group>
  );
};

// ---- the chassis and deck ---------------------------------------------------------------------------------------

const Chassis: React.FC = () => {
  const beams = [-4.02, -2.3, -0.8, 0.8, 2.3, 4.02];
  const cross = [-5.25, -2.6, 0, 2.6, 5.1];
  return (
    <group>
      {/* axles, iron-shod at the bearings, with linch caps */}
      {AX_Z.map((z) => (
        <group key={`ax${z}`}>
          <mesh position={[0, WR, z]} rotation-z={Math.PI / 2} material={M.beam()} castShadow><cylinderGeometry args={[0.15, 0.15, 9.7, 16]} /></mesh>
          {[-1, 1].flatMap((s) => [3.2, 4.02].map((x) => (
            <group key={`${s}${x}`}>
              <B p={[s * x, WR + 0.16, z]} s={[0.42, 0.62, 0.62]} m={M.beam()} r={0.05} />
              {[-0.2, 0.2].map((dz) => <B key={dz} p={[s * x, WR + 0.16, z + dz]} s={[0.45, 0.66, 0.05]} m={M.rust()} r={0.01} />)}
            </group>
          )))}
        </group>
      ))}
      {beams.map((x) => <B key={`lb${x}`} p={[x, 1.45, 0]} s={[0.4, 0.5, 10.8]} m={M.beam()} r={0.05} />)}
      {cross.map((z) => <B key={`cb${z}`} p={[0, 1.85, z]} s={[10.3, 0.3, 0.32]} m={M.beam()} r={0.04} />)}
      {/* iron bolts through the beam crossings */}
      <Inst geo={boltGeo()} mat={M.iron()} mats={beams.flatMap((x) => cross.map((z) => mat4([x, 2.005, z])))} />
      {/* the second tier: stacked long beams and cross beams with posts and iron corner straps, the deck high on the wheels */}
      {beams.map((x) => <B key={`lb2${x}`} p={[x, 2.38, -0.15]} s={[0.38, 0.36, 10.5]} m={M.beam()} r={0.05} />)}
      {[-5.25, -2.6, 0, 2.6].map((z) => <B key={`cb2${z}`} p={[0, 2.72, z]} s={[10.3, 0.32, 0.34]} m={M.beam()} r={0.04} />)}
      <B p={[0, 2.58, 5.42]} s={[10.3, 0.76, 0.36]} m={M.beam()} r={0.05} />
      {beams.flatMap((x) => [-5.25, 5.1].map((z) => <B key={`st${x}${z}`} p={[x, 2.1, z]} s={[0.42, 0.06, 0.4]} m={M.rust()} r={0.01} />))}
      <group position-y={LIFT}>
      {/* joists under the deck */}
      {[-4.9, -3.3, -2.2, -0.55, 0.55, 2.2, 3.3].map((z) => <B key={`j${z}`} p={[0, 2.08, z]} s={[10.5, 0.14, 0.18]} m={M.beam()} r={0.02} />)}
      {/* the deck and its painted fascia */}
      <B p={[0, (DECK.y0 + DECK.y1) / 2, 0]} s={[DECK.hx * 2, DECK.y1 - DECK.y0, DECK.z1 - DECK.z0]} m={M.deck()} r={0.03} />
      {[0, 1, 2, 3].map((k) => {
        const a = (k * Math.PI) / 2, len = k % 2 ? DECK.z1 - DECK.z0 : DECK.hx * 2, off = k % 2 ? DECK.hx : DECK.z1;
        return <B key={`fa${k}`} p={[Math.sin(a) * (off + 0.03), 2.26, Math.cos(a) * (off + 0.03)]} s={[len + 0.06, 0.36, 0.05]} ry={a} m={M.fascia()} r={0.01} />;
      })}
      </group>
    </group>
  );
};
let _bolt: THREE.BufferGeometry | null = null;
const boltGeo = () => (_bolt ??= new THREE.CylinderGeometry(0.05, 0.05, 0.02, 6));

/** the low railing round the deck's edge (open at the front where the horses' plank meets it) */
const Railing: React.FC = () => {
  const ms = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const e = DECK.hx - 0.12, ez = DECK.z1 - 0.12;
    for (let i = 0; i <= 14; i++) {
      const u = -e + (i / 14) * 2 * e;
      out.push(mat4([u, 2.75, -ez]), mat4([-e, 2.75, u]), mat4([e, 2.75, u]));
      if (Math.abs(u) > PLANK.hx + 0.2) out.push(mat4([u, 2.75, ez]));
    }
    return out;
  }, []);
  const post = useMemo(() => {
    const p = ([[0.05, -0.35], [0.06, -0.3], [0.045, -0.2], [0.065, -0.05], [0.045, 0.1], [0.06, 0.25], [0.07, 0.3], [0.05, 0.35]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(p, 10);
  }, []);
  const e = DECK.hx - 0.12, ez = DECK.z1 - 0.12, side = (DECK.hx - PLANK.hx - 0.2);
  return (
    <group>
      <Inst geo={post} mat={M.red()} mats={ms} />
      <B p={[0, 3.12, -ez]} s={[2 * e, 0.08, 0.1]} m={M.yellow()} r={0.02} />
      <B p={[-e, 3.12, 0]} s={[0.1, 0.08, 2 * ez]} m={M.yellow()} r={0.02} />
      <B p={[e, 3.12, 0]} s={[0.1, 0.08, 2 * ez]} m={M.yellow()} r={0.02} />
      {[-1, 1].map((s) => <B key={s} p={[s * (DECK.hx - side / 2 - 0.12), 3.12, ez]} s={[side, 0.08, 0.1]} m={M.yellow()} r={0.02} />)}
    </group>
  );
};

// ---- the sanctum: side panels, seat, pillars, cornice ------------------------------------------------------------

const Sanctum: React.FC = () => {
  const pil = useMemo(() => {
    const prof: [number, number][] = [[0.2, 0], [0.2, 0.12], [0.15, 0.16], [0.12, 0.3], [0.16, 0.42], [0.11, 0.55], [0.1, 1.1], [0.13, 1.25], [0.1, 1.4], [0.1, 2.3], [0.14, 2.5], [0.1, 2.65], [0.17, 2.85], [0.2, 2.95], [0.2, 3.1]];
    return new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 16);
  }, []);
  const pms = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < 5; i++) {
      const u = -PIL + (i / 4) * 2 * PIL;
      out.push(mat4([u, DECK.y1, -PIL]), mat4([u, DECK.y1, PIL]));
      if (i > 0 && i < 4) out.push(mat4([-PIL, DECK.y1, u]), mat4([PIL, DECK.y1, u]));
    }
    return out;
  }, []);
  const ph = 0.95, py = DECK.y1 + ph / 2;
  return (
    <group>
      <Inst geo={pil} mat={M.pillar()} mats={pms} />
      {/* the painted side panels between the pillars (sides and back; the front stays open) */}
      {[0, 1, 2, 3].flatMap((i) => {
        const u = -PIL + (i + 0.5) * (PIL / 2);
        return [
          <B key={`b${i}`} p={[u, py, -PIL]} s={[PIL / 2 - 0.3, ph, 0.08]} m={M.panel()} r={0.01} />,
          <B key={`l${i}`} p={[-PIL, py, u]} s={[PIL / 2 - 0.3, ph, 0.08]} ry={Math.PI / 2} m={M.panel()} r={0.01} />,
          <B key={`r${i}`} p={[PIL, py, u]} s={[PIL / 2 - 0.3, ph, 0.08]} ry={-Math.PI / 2} m={M.panel()} r={0.01} />,
        ];
      })}
      {/* the seat (simhasana): a stepped painted block */}
      <B p={[0, DECK.y1 + 0.25, -0.6]} s={[3.6, 0.5, 3.2]} m={M.blue()} r={0.04} />
      <B p={[0, DECK.y1 + 0.6, -0.8]} s={[3.0, 0.2, 2.6]} m={M.yellow()} r={0.03} />
      <B p={[0, DECK.y1 + 0.85, -0.9]} s={[2.6, 0.3, 2.2]} m={M.red()} r={0.04} />
      <B p={[0, DECK.y1 + 0.35, 1.25]} s={[1.6, 0.12, 0.5]} m={M.beam()} r={0.02} />
      <B p={[0, DECK.y1 + 0.12, 1.6]} s={[1.6, 0.12, 0.5]} m={M.beam()} r={0.02} />
      {/* the cornice on the pillars */}
      {[0, 1, 2, 3].map((k) => {
        const a = (k * Math.PI) / 2;
        return (
          <group key={`co${k}`} rotation-y={a}>
            <B p={[0, PIL_TOP + 0.12, PIL]} s={[2 * PIL + 0.5, 0.24, 0.42]} m={M.beam()} r={0.03} />
            <B p={[0, PIL_TOP + 0.3, PIL + 0.1]} s={[2 * PIL + 0.9, 0.14, 0.5]} m={M.green()} r={0.03} />
          </group>
        );
      })}
    </group>
  );
};

// ---- the spire: a lofted rounded-square cloth canopy on a rib frame ----------------------------------------------

/** the canopy's half-width at heights from its foot to its top: a curved spire */
const PROFILE: [number, number][] = [[CAN_Y0, 3.3], [6.5, 3.22], [7.4, 3.05], [8.3, 2.78], [9.2, 2.42], [10.1, 1.98], [10.9, 1.5], [11.6, 1.02], [12.2, 0.62], [12.6, 0.4]];
const SPIRE_TOP = 12.6;
/** the spire's tiers (bhumis): a slight step out at the foot of each */
const TIERS = 9;
const tier = (v: number) => { const f = (v * TIERS) % 1; return 1 + 0.045 * Math.pow(1 - f, 3) * (1 - v * 0.4); };
function profileCurve() {
  return new THREE.SplineCurve(PROFILE.map(([y, w]) => new THREE.Vector2(w, y)));
}
/** half-width of a rounded square of exponent n at angle a */
const sq = (a: number, n: number) => Math.pow(Math.pow(Math.abs(Math.cos(a)), n) + Math.pow(Math.abs(Math.sin(a)), n), -1 / n);
const NU = 128;
/** the rib angles: corners and the middle of each face */
const RIBS = 8;
function canopyGeo(inset = 0) {
  const curve = profileCurve();
  const NV = 144;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= NV; j++) {
    const v = j / NV, p = curve.getPoint(v), n = lerp(9, 4, v), tk = tier(v);
    for (let i = 0; i <= NU; i++) {
      const a = (i / NU) * TAU, sag = 1 - 0.035 * Math.pow(Math.sin((a * RIBS) / 2), 2) * (1 - v * 0.5);
      const r = (p.x * sq(a, n) * sag * tk) - inset;
      pos.push(Math.cos(a) * r, p.y, Math.sin(a) * r);
      uv.push(i / NU, v);
    }
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const a = j * (NU + 1) + i, b = a + NU + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
let _canopy: THREE.BufferGeometry | null = null;
const canopy = () => (_canopy ??= canopyGeo());
/** the valance: a band of cloth hanging from the cornice with a scalloped hem */
let _val: THREE.BufferGeometry | null = null;
function valanceGeo() {
  if (_val) return _val;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const w = 3.42, top = CAN_Y0 + 0.08, n = 9;
  for (let j = 0; j <= 1; j++) for (let i = 0; i <= NU; i++) {
    const a = (i / NU) * TAU, r = w * sq(a, n) * (1 + 0.01 * j);
    const y = j === 0 ? top : top - 0.62 + 0.16 * Math.abs(Math.sin(a * 32));
    pos.push(Math.cos(a) * r, y, Math.sin(a) * r); uv.push(i / NU, 1 - j);
  }
  for (let i = 0; i < NU; i++) idx.push(i, i + NU + 1, i + 1, i + NU + 1, i + NU + 2, i + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return (_val = g);
}
/** the wooden rib frame inside the cloth: ribs along the profile and rings round it */
let _frame: THREE.BufferGeometry | null = null;
function frameGeo() {
  if (_frame) return _frame;
  const curve = profileCurve();
  const parts: THREE.BufferGeometry[] = [];
  const at = (a: number, v: number, inset: number) => { const p = curve.getPoint(v), n = lerp(9, 4, v), r = p.x * sq(a, n) * 0.975 - inset; return new THREE.Vector3(Math.cos(a) * r, p.y, Math.sin(a) * r); };
  for (let k = 0; k < RIBS * 2; k++) {
    const a = (k / (RIBS * 2)) * TAU, pts: THREE.Vector3[] = [];
    for (let j = 0; j <= 24; j++) pts.push(at(a, (j / 24) * 0.97, 0.06));
    parts.push(ni(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, k % 2 ? 0.045 : 0.07, 8, false)));
  }
  for (const v of [0.02, 0.16, 0.32, 0.48, 0.63, 0.78, 0.9]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 64; i++) pts.push(at((i / 64) * TAU, v, 0.1));
    parts.push(ni(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, 0.05, 6, true)));
  }
  // the central mast
  const mast = new THREE.CylinderGeometry(0.16, 0.22, SPIRE_TOP - PIL_TOP, 12); mast.translate(0, (SPIRE_TOP + PIL_TOP) / 2, 0); parts.push(ni(mast));
  // outriggers from the cornice out to the canopy's foot ring
  for (let k = 0; k < RIBS * 2; k++) {
    const a = (k / (RIBS * 2)) * TAU, o = at(a, 0.02, 0.1), i = new THREE.Vector3(Math.cos(a) * PIL * sq(a, 6), PIL_TOP + 0.3, Math.sin(a) * PIL * sq(a, 6));
    parts.push(ni(new THREE.TubeGeometry(new THREE.LineCurve3(i, o), 2, 0.06, 6, false)));
  }
  // spokes from the mast to the ribs at two levels
  for (const v of [0.32, 0.63]) for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + Math.PI / 4, p = at(a, v, 0.12), c = new THREE.Vector3(0, p.y, 0);
    parts.push(ni(new THREE.TubeGeometry(new THREE.LineCurve3(c, p), 2, 0.05, 6, false)));
  }
  const g = mergeGeometries(parts)!; g.computeVertexNormals();
  return (_frame = g);
}

const Spire: React.FC<{ cut: number }> = ({ cut }) => {
  const cloth = useMemo(() => finish(std({ map: clothTex(), roughness: 0.95, side: THREE.DoubleSide }), "clay"), []);
  const val = useMemo(() => M.valance().clone(), []);
  const o = 1 - clamp01(cut);
  for (const m of [cloth, val]) { m.transparent = o < 1; m.opacity = o; m.depthWrite = o > 0.5; }
  const amal = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + (i / 16) * Math.PI; pts.push(new THREE.Vector2(0.15 + 0.78 * Math.cos(a), 0.22 * Math.sin(a))); }
    const g = new THREE.LatheGeometry(pts, 64);
    const p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.06 * Math.max(0, Math.cos(a * 24)); p.setX(i, x * k); p.setZ(i, z * k); }
    g.computeVertexNormals();
    return g;
  }, []);
  const kalasha = useMemo(() => {
    const pr: [number, number][] = [[0.001, 0], [0.32, 0.02], [0.36, 0.1], [0.3, 0.14], [0.42, 0.34], [0.46, 0.5], [0.38, 0.66], [0.2, 0.74], [0.16, 0.8], [0.24, 0.86], [0.18, 0.92], [0.06, 1.0], [0.001, 1.04]];
    return new THREE.LatheGeometry(pr.map(([x, y]) => new THREE.Vector2(x, y)), 32);
  }, []);
  const top = SPIRE_TOP;
  return (
    <group>
      <mesh geometry={frameGeo()} material={M.frame()} castShadow receiveShadow />
      {o > 0.01 && <mesh geometry={canopy()} material={cloth} castShadow={o > 0.5} receiveShadow />}
      {o > 0.01 && <mesh geometry={valanceGeo()} material={val} castShadow={o > 0.5} receiveShadow />}
      {/* the neck, the ribbed amalaka, the gilt kalasha, the chakra */}
      <mesh position-y={top + 0.1} material={M.red()} castShadow><cylinderGeometry args={[0.5, 0.58, 0.25, 24]} /></mesh>
      <mesh geometry={amal} position-y={top + 0.42} material={M.yellow()} castShadow />
      <mesh position-y={top + 0.62} material={M.green()} castShadow><cylinderGeometry args={[0.32, 0.4, 0.14, 24]} /></mesh>
      <mesh geometry={kalasha} position-y={top + 0.68} material={M.gold()} castShadow />
      <mesh position-y={top + 1.85} material={M.gold()}><cylinderGeometry args={[0.03, 0.03, 0.5, 8]} /></mesh>
      <group position={[0, top + 2.1, 0]}>
        <mesh material={M.gold()} castShadow><torusGeometry args={[0.36, 0.045, 10, 40]} /></mesh>
        {Array.from({ length: 8 }, (_, k) => <mesh key={k} rotation-z={(k / 8) * Math.PI} material={M.gold()}><boxGeometry args={[0.7, 0.03, 0.03]} /></mesh>)}
        <mesh material={M.gold()}><sphereGeometry args={[0.07, 12, 10]} /></mesh>
      </group>
    </group>
  );
};

/** the flag on its pole above the chakra, waving with `t` */
const Flag: React.FC<{ t: number }> = ({ t }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(1.3, 0.75, 16, 6), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position!.array as ArrayLike<number>), [geo]);
  useLayoutEffect(() => {
    const p = geo.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3]! + 0.65, y = base[i * 3 + 1]!;
      p.setXYZ(i, x * 0.97, y - x * 0.12, Math.sin(x * 4 - t * 6) * 0.12 * x + Math.sin(y * 3 + t * 4) * 0.02);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  });
  return (
    <group position={[0, SPIRE_TOP + 1.65, 0]}>
      <mesh position-y={0.8} material={M.beam()} castShadow><cylinderGeometry args={[0.035, 0.05, 1.6, 8]} /></mesh>
      <mesh geometry={geo} position={[0.02, 1.32, 0]} material={M.flag()} castShadow />
    </group>
  );
};

// ---- the horses, the charioteer, the plank, the ropes -------------------------------------------------------------

/** one carved wooden horse rearing, standing on its hind hooves at its origin, facing +z: carved locks in the mane and
 * tail, jointed legs (stifle, hock, fetlock; knee and pastern on the raised forelegs), painted eyes and nostrils, and
 * its harness: a fringed saddle cloth, girth, breast band hung with bells, a bridle with cheek straps and noseband,
 * a gilt head crest and plume */
const Horse: React.FC<{ at: V3; s?: number; yaw?: number; lift?: number }> = ({ at, s = 1, yaw = 0, lift = 0 }) => {
  const w = M.white(), hr = M.red(), gd = M.gold(), mn = M.dark(), gr = M.green();
  const fl = lift; // forelegs a little different per horse
  return (
    <group position={at} rotation-y={yaw} scale={s}>
      {[-1, 1].map((x) => {
        const f = fl + (x > 0 ? 0.25 : 0);
        const sh: V3 = [x * 0.21, 1.42, 0.4], kn: V3 = [x * 0.22, 1.2 + f * 0.1, 0.84], ft: V3 = [x * 0.22, 0.9 + f * 0.12, 0.78 + f * 0.05], hf: V3 = [x * 0.22, 0.8 + f * 0.12, 0.9 + f * 0.05];
        return (
          <group key={`h${x}`}>
            {/* hind leg: thigh, gaskin, cannon, fetlock, hoof */}
            <Limb a={[x * 0.21, 1.15, -0.58]} b={[x * 0.22, 0.78, -0.72]} ra={0.17} rb={0.1} m={w} />
            <Limb a={[x * 0.22, 0.78, -0.72]} b={[x * 0.225, 0.48, -0.92]} ra={0.09} rb={0.07} m={w} />
            <Limb a={[x * 0.225, 0.48, -0.92]} b={[x * 0.23, 0.16, -0.8]} ra={0.055} rb={0.05} m={w} />
            <mesh position={[x * 0.23, 0.14, -0.78]} material={w} castShadow><sphereGeometry args={[0.065, 12, 10]} /></mesh>
            <Limb a={[x * 0.23, 0.14, -0.78]} b={[x * 0.23, 0.07, -0.72]} ra={0.05} rb={0.06} m={w} />
            <mesh position={[x * 0.23, 0.04, -0.7]} material={mn} castShadow><cylinderGeometry args={[0.068, 0.085, 0.08, 12]} /></mesh>
            {/* raised foreleg: forearm, knee, cannon, fetlock, hoof */}
            <Limb a={sh} b={kn} ra={0.12} rb={0.075} m={w} />
            <mesh position={kn} material={w} castShadow><sphereGeometry args={[0.08, 12, 10]} /></mesh>
            <Limb a={kn} b={ft} ra={0.06} rb={0.05} m={w} />
            <mesh position={ft} material={w} castShadow><sphereGeometry args={[0.06, 12, 10]} /></mesh>
            <Limb a={ft} b={hf} ra={0.05} rb={0.06} m={w} />
            <mesh position={hf} rotation-x={1.2} material={mn} castShadow><cylinderGeometry args={[0.065, 0.075, 0.08, 12]} /></mesh>
            {/* a gilt anklet on each fetlock */}
            <mesh position={ft} rotation-x={Math.PI / 2 - 0.4} material={gd}><torusGeometry args={[0.062, 0.013, 6, 16]} /></mesh>
          </group>
        );
      })}
      {/* body: rump, barrel, belly, chest */}
      <Limb a={[0, 1.2, -0.55]} b={[0, 1.55, 0.36]} ra={0.33} rb={0.35} m={w} />
      <mesh position={[0, 1.3, -0.6]} material={w} castShadow scale={[0.92, 0.9, 0.8]}><sphereGeometry args={[0.38, 20, 16]} /></mesh>
      <mesh position={[0, 1.27, -0.05]} material={w} castShadow scale={[0.86, 0.85, 1.25]}><sphereGeometry args={[0.36, 20, 16]} /></mesh>
      <mesh position={[0, 1.55, 0.42]} material={w} castShadow scale={[0.9, 1, 0.85]}><sphereGeometry args={[0.36, 20, 16]} /></mesh>
      {/* neck with its crest, head, jaw, muzzle, ears, eyes, nostrils */}
      <Limb a={[0, 1.72, 0.48]} b={[0, 2.38, 0.8]} ra={0.27} rb={0.15} m={w} />
      <Limb a={[0, 2.44, 0.8]} b={[0, 2.22, 1.24]} ra={0.15} rb={0.1} m={w} />
      <mesh position={[0, 2.32, 0.88]} material={w} castShadow scale={[0.85, 1, 1.1]}><sphereGeometry args={[0.15, 16, 12]} /></mesh>
      <mesh position={[0, 2.19, 1.27]} material={w} castShadow scale={[0.95, 0.85, 1]}><sphereGeometry args={[0.105, 14, 10]} /></mesh>
      <mesh position={[0, 2.15, 1.3]} rotation-x={0.4} material={M.red()}><boxGeometry args={[0.12, 0.012, 0.1]} /></mesh>
      {[-1, 1].map((x) => (
        <group key={`e${x}`}>
          <mesh position={[x * 0.075, 2.62, 0.76]} rotation={[-0.35, 0, x * -0.15]} material={w} castShadow><coneGeometry args={[0.045, 0.18, 8]} /></mesh>
          <mesh position={[x * 0.075, 2.6, 0.775]} rotation={[-0.35, 0, x * -0.15]} material={hr}><coneGeometry args={[0.025, 0.12, 8]} /></mesh>
          {/* big painted eyes: a red rim, a black eye, a white glint; dark nostrils */}
          <mesh position={[x * 0.115, 2.4, 0.97]} material={hr} scale={[0.5, 1, 1.3]}><sphereGeometry args={[0.055, 12, 10]} /></mesh>
          <mesh position={[x * 0.135, 2.4, 0.975]} material={mn} scale={[0.6, 1, 1.25]}><sphereGeometry args={[0.042, 12, 10]} /></mesh>
          <mesh position={[x * 0.158, 2.41, 0.985]} material={M.white()} scale={0.4}><sphereGeometry args={[0.03, 8, 6]} /></mesh>
          <mesh position={[x * 0.055, 2.21, 1.37]} material={mn} scale={[1, 0.7, 0.6]}><sphereGeometry args={[0.035, 10, 8]} /></mesh>
          {/* the bridle's cheek strap */}
          <Seg a={[x * 0.115, 2.52, 0.86]} b={[x * 0.09, 2.2, 1.2]} r={0.014} m={hr} cap={false} />
          <mesh position={[x * 0.1, 2.2, 1.2]} material={gd}><sphereGeometry args={[0.028, 8, 6]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 2.23, 1.19]} rotation-x={0.45 + Math.PI / 2} material={hr}><torusGeometry args={[0.105, 0.016, 8, 20]} /></mesh>
      <mesh position={[0, 2.5, 0.86]} rotation-x={0.5 + Math.PI / 2} material={hr}><torusGeometry args={[0.135, 0.016, 8, 20, Math.PI]} /></mesh>
      {/* a gilt forehead disc, a painted garland round the neck, a dark muzzle */}
      <mesh position={[0, 2.47, 1.0]} rotation-x={-0.4} material={gd}><cylinderGeometry args={[0.07, 0.07, 0.02, 16]} /></mesh>
      {[0, 1, 2].map((k) => <mesh key={`gl${k}`} position={[0, 1.88 + k * 0.07, 0.56 + k * 0.03]} rotation-x={Math.PI / 2 - 0.9} material={[hr, gd, gr][k]!}><torusGeometry args={[0.24 - k * 0.02, 0.035, 8, 24]} /></mesh>)}
      <mesh position={[0, 2.17, 1.3]} material={M.skin()} scale={[0.9, 0.7, 0.9]}><sphereGeometry args={[0.1, 14, 10]} /></mesh>
      {/* the crest and plume */}
      <mesh position={[0, 2.62, 0.84]} material={gd} castShadow><sphereGeometry args={[0.05, 10, 8]} /></mesh>
      <mesh position={[0, 2.78, 0.8]} rotation-x={-0.25} material={hr} castShadow><coneGeometry args={[0.06, 0.32, 10]} /></mesh>
      {/* the mane: carved locks along the crest, falling to alternate sides */}
      {Array.from({ length: 12 }, (_, k) => { const u = k / 11; return <mesh key={`m${k}`} position={[(k % 2 ? 1 : -1) * 0.05, lerp(1.86, 2.58, u), lerp(0.3, 0.74, u)]} rotation={[-0.7, 0, (k % 2 ? -1 : 1) * 0.35]} material={mn} castShadow><coneGeometry args={[0.07, 0.3, 6]} /></mesh>; })}
      {/* the tail: a carved fall of locks */}
      <Limb a={[0, 1.4, -0.92]} b={[0, 1.18, -1.12]} ra={0.08} rb={0.07} m={mn} />
      {[-0.06, 0, 0.06].map((dx, k) => <Limb key={`t${k}`} a={[dx, 1.18, -1.12]} b={[dx * 2, 0.62 + k * 0.06, -1.22 - k * 0.04]} ra={0.06} rb={0.025} m={mn} />)}
      {/* saddle cloth with a gilt border and tassels, girth, breast band with bells */}
      <mesh position={[0, 1.38, -0.08]} rotation-x={Math.PI / 2 - 0.38} material={hr} castShadow><cylinderGeometry args={[0.39, 0.39, 0.62, 24, 1, true, Math.PI - 1.75, 3.5]} /></mesh>
      {[-1, 1].map((x) => <mesh key={`sc${x}`} position={[0, 1.38, -0.08]} rotation-x={Math.PI / 2 - 0.38} material={gd}><cylinderGeometry args={[0.4, 0.4, 0.62, 24, 1, true, Math.PI + x * 1.75 - (x > 0 ? 0.12 : 0), 0.12]} /></mesh>)}
      <mesh position={[0, 1.38, -0.08]} rotation-x={Math.PI / 2 - 0.38} material={M.blue()}><cylinderGeometry args={[0.397, 0.397, 0.16, 24, 1, true, Math.PI - 1.7, 3.4]} /></mesh>
      <mesh position={[0, 1.38, -0.08]} rotation-x={Math.PI / 2 - 0.38} material={gr}><cylinderGeometry args={[0.395, 0.395, 0.36, 24, 1, true, Math.PI - 1.0, 2.0]} /></mesh>
      {[-1, 1].flatMap((x) => [0, 1, 2, 3].map((k) => <mesh key={`ts${x}${k}`} position={[x * 0.39, 1.12 + k * 0.035, -0.32 + k * 0.15]} material={gd}><coneGeometry args={[0.025, 0.1, 6]} /></mesh>))}
      <mesh position={[0, 1.4, 0.0]} rotation-x={-0.38} material={gd}><torusGeometry args={[0.37, 0.028, 8, 28]} /></mesh>
      <mesh position={[0, 1.6, 0.42]} rotation-x={Math.PI / 2} material={gd}><torusGeometry args={[0.37, 0.035, 8, 28, Math.PI]} /></mesh>
      {Array.from({ length: 7 }, (_, k) => { const a = (k / 6) * Math.PI; return <mesh key={`b${k}`} position={[Math.cos(a) * 0.37, 1.54, 0.42 + Math.sin(a) * 0.37]} material={gd}><sphereGeometry args={[0.038, 8, 6]} /></mesh>; })}
    </group>
  );
};
/** the mouth of horse `i` in the chariot's frame (where its rein ends) */
const HORSE_X = [-1.65, -0.55, 0.55, 1.65];
const HORSE_Z = 6.7, HORSE_S = 1.15;
const mouth = (i: number): V3 => [HORSE_X[i]!, PLANK.y + 2.22 * HORSE_S, HORSE_Z + 1.24 * HORSE_S];

/** the charioteer (a carved, painted wooden figure) seated on his stool, reins in both hands */
const Charioteer: React.FC = () => {
  const z = 5.0, y = DECK.y1;
  const seat = y + 0.55;
  const hands: V3[] = [[-0.24, seat + 0.62, z + 0.62], [0.24, seat + 0.62, z + 0.62]];
  const dress = useMemo(() => new THREE.LatheGeometry(([[0.001, 0], [0.34, 0.0], [0.3, 0.25], [0.24, 0.55], [0.26, 0.8], [0.18, 0.92], [0.001, 0.95]] as [number, number][]).map(([a, b]) => new THREE.Vector2(a, b)), 24), []);
  const crown = useMemo(() => new THREE.LatheGeometry(([[0.001, 0], [0.15, 0], [0.16, 0.06], [0.12, 0.12], [0.13, 0.22], [0.07, 0.36], [0.02, 0.48], [0.001, 0.5]] as [number, number][]).map(([a, b]) => new THREE.Vector2(a, b)), 20), []);
  return (
    <group>
      <B p={[0, y + 0.27, z - 0.05]} s={[0.7, 0.54, 0.6]} m={M.green()} r={0.04} />
      <mesh geometry={dress} position={[0, seat, z - 0.05]} material={M.yellow()} castShadow />
      <mesh position={[0, seat + 0.2, z - 0.02]} material={M.red()}><torusGeometry args={[0.3, 0.035, 8, 24]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Limb a={[s * 0.14, seat + 0.1, z]} b={[s * 0.15, seat + 0.08, z + 0.42]} ra={0.1} rb={0.08} m={M.yellow()} />
          <Limb a={[s * 0.15, seat + 0.08, z + 0.42]} b={[s * 0.15, y + 0.06, z + 0.48]} ra={0.07} rb={0.055} m={M.skin()} />
          <Limb a={[s * 0.24, seat + 0.82, z]} b={[s * 0.27, seat + 0.5, z + 0.3]} ra={0.065} rb={0.055} m={M.skin()} />
          <Limb a={[s * 0.27, seat + 0.5, z + 0.3]} b={hands[s < 0 ? 0 : 1]!} ra={0.05} rb={0.045} m={M.skin()} />
          <mesh position={[s * 0.25, seat + 0.66, z + 0.18]} material={M.gold()}><torusGeometry args={[0.06, 0.012, 6, 14]} /></mesh>
        </group>
      ))}
      <Seg a={[0, seat + 0.9, z]} b={[0, seat + 1.0, z + 0.02]} r={0.06} m={M.skin()} />
      <mesh position={[0, seat + 1.15, z + 0.03]} material={M.skin()} castShadow scale={[1, 1.15, 1]}><sphereGeometry args={[0.15, 20, 16]} /></mesh>
      {[-1, 1].map((s) => <mesh key={`ey${s}`} position={[s * 0.055, seat + 1.18, z + 0.165]} material={M.white()} scale={[1.4, 0.8, 0.5]}><sphereGeometry args={[0.03, 10, 8]} /></mesh>)}
      <mesh geometry={crown} position={[0, seat + 1.24, z + 0.02]} material={M.gold()} castShadow />
      {/* necklace, waist sash, arm bands, a painted mark on the brow */}
      <mesh position={[0, seat + 0.86, z + 0.04]} rotation-x={Math.PI / 2 - 0.3} material={M.gold()}><torusGeometry args={[0.16, 0.018, 6, 24]} /></mesh>
      <mesh position={[0, seat + 0.42, z - 0.03]} rotation-x={Math.PI / 2} material={M.red()}><torusGeometry args={[0.27, 0.04, 8, 24]} /></mesh>
      <mesh position={[0.1, seat + 0.36, z + 0.24]} rotation-z={0.3} material={M.red()}><boxGeometry args={[0.08, 0.3, 0.03]} /></mesh>
      {[-1, 1].map((s2) => <mesh key={`ab${s2}`} position={[s2 * 0.255, seat + 0.68, z + 0.12]} rotation-x={0.8} material={M.gold()}><torusGeometry args={[0.065, 0.014, 6, 14]} /></mesh>)}
      <mesh position={[0, seat + 1.24, z + 0.17]} material={M.red()}><boxGeometry args={[0.025, 0.07, 0.01]} /></mesh>
      {/* the reins from his hands to the horses' mouths */}
      {HORSE_X.map((_, i) => <Seg key={`rn${i}`} a={hands[i < 2 ? 0 : 1]!} b={mouth(i)} r={0.012} m={M.red()} cap={false} />)}
    </group>
  );
};

/** the projecting plank the horses stand on, its beams and the front beam the ropes are tied to */
const Plank: React.FC = () => (
  <group>
    {[-1.9, 1.9].map((x) => <B key={x} p={[x, 2.51, (3.6 + PLANK.z1) / 2]} s={[0.32, 0.24, PLANK.z1 - 3.6]} m={M.beam()} r={0.04} />)}
    <B p={[0, PLANK.y - 0.05, (PLANK.z0 + PLANK.z1) / 2]} s={[PLANK.hx * 2, 0.1, PLANK.z1 - PLANK.z0]} m={M.deck()} r={0.02} />
    <B p={[0, 2.38, PLANK.z1 - 0.18]} s={[PLANK.hx * 2 + 0.3, 0.5, 0.36]} m={M.beam()} r={0.05} />
    <B p={[0, PLANK.y - 0.11, PLANK.z1 + 0.01]} s={[PLANK.hx * 2 + 0.32, 0.12, 0.4]} m={M.fascia()} r={0.01} />
    {/* side boards, painted */}
    {[-1, 1].map((s) => <B key={`sb${s}`} p={[s * (PLANK.hx + 0.02), PLANK.y - 0.2, (PLANK.z0 + PLANK.z1) / 2]} s={[0.05, 0.3, PLANK.z1 - PLANK.z0]} m={M.fascia()} r={0.01} />)}
  </group>
);

const Ropes: React.FC<{ rope: number }> = ({ rope }) => {
  const geos = useMemo(() => ROPE_X.flatMap((x, i) => {
    const y0 = 2.25 + LIFT, z0 = PLANK.z1 + 0.05, zg = PLANK.z1 + 4.2 + (i % 2) * 0.3, end = zg + rope + (i % 2) * 0.4, r = 0.11;
    // the centre line: a hanging curve that meets the sand tangentially, then lies on it with a lazy wander
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 24; k++) { const u = k / 24; pts.push(new THREE.Vector3(x + (i - 1.5) * 0.12 * u, r + (y0 - r) * Math.pow(1 - u, 2.2), lerp(z0, zg, u))); }
    for (let k = 1; k <= 8; k++) { const u = k / 8; pts.push(new THREE.Vector3(x + (i - 1.5) * 0.12 + Math.sin(u * 3 + i) * 0.18 * u, r, lerp(zg, end, u))); }
    const c = new THREE.CatmullRomCurve3(pts), N = 260, len = c.getLength(), pitch = 0.42;
    const frames = c.computeFrenetFrames(N, false);
    return [0, 1, 2].map((k) => {
      const sp: THREE.Vector3[] = [];
      for (let j = 0; j <= N; j++) {
        const u = j / N, a = (u * len * TAU) / pitch + (k * TAU) / 3, p = c.getPointAt(u);
        sp.push(p.addScaledVector(frames.normals[j]!, Math.cos(a) * r * 0.48).addScaledVector(frames.binormals[j]!, Math.sin(a) * r * 0.48));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), N, r * 0.56, 8, false);
    });
  }), [rope]);
  const tie = useMemo(() => new THREE.TorusGeometry(0.3, 0.09, 8, 24), []);
  return (
    <group>
      {geos.map((g, i) => <mesh key={i} geometry={g} material={M.rope()} castShadow receiveShadow />)}
      {/* the turns of each rope round the front beam */}
      {ROPE_X.map((x) => [-0.12, 0.06, 0.24].map((dx) => <mesh key={`${x}${dx}`} geometry={tie} position={[x + dx - 0.06, 2.38 + LIFT, PLANK.z1 - 0.18]} rotation={[0, Math.PI / 2, dx]} material={M.rope()} castShadow />))}
    </group>
  );
};

// ---- the brake -----------------------------------------------------------------------------------------------------

let _link: THREE.BufferGeometry | null = null;
const linkGeo = () => (_link ??= (() => { const g = new THREE.TorusGeometry(0.032, 0.011, 6, 14); g.scale(1, 1.55, 1); return g; })());
const LINK = 0.07;
/** chain links along a path of points (each link along the path, every other one turned) */
function chainLinks(path: THREE.Vector3[], seed: number): THREE.Matrix4[] {
  const out: THREE.Matrix4[] = [];
  let k = 0;
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1]!, b = path[j]!, d = b.clone().sub(a), len = d.length();
    if (len < 1e-4) continue;
    d.normalize();
    const n = Math.max(1, Math.round(len / LINK));
    const q0 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    for (let i = 0; i < n; i++) {
      const p = a.clone().addScaledVector(d, ((i + 0.5) / n) * len);
      const q = q0.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (k + seed) % 2 ? Math.PI / 2 : 0));
      out.push(new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1)));
      k++;
    }
  }
  return out;
}

const Brake: React.FC<{ brake: number }> = ({ brake }) => {
  const y = rathLogY(brake);
  const shell = useMemo(() => new THREE.CylinderGeometry(LOG.r, LOG.r, 2 * LOG.half, 28, 1, true), []);
  const links = CHAIN_X.flatMap((x, ci) => {
    const path: THREE.Vector3[] = [new THREE.Vector3(x, y + LOG.r + 0.09, LOG.z)];
    path.push(new THREE.Vector3(x, SHEAVE.y, LOG.z));
    for (let i = 1; i <= 4; i++) { const a = (i / 4) * (Math.PI / 2); path.push(new THREE.Vector3(x, SHEAVE.y + Math.sin(a) * SHEAVE.r, SHEAVE.z + Math.cos(a) * SHEAVE.r)); }
    path.push(new THREE.Vector3(x, DRUM.y + DRUM.r, DRUM.z));
    return chainLinks(path, ci);
  });
  const sheave = useMemo(() => {
    const pr: [number, number][] = [[0.11, -0.06], [0.165, -0.06], [0.17, -0.045], [0.115, -0.015], [0.115, 0.015], [0.17, 0.045], [0.165, 0.06], [0.11, 0.06]];
    const g = new THREE.LatheGeometry(pr.map(([a, b]) => new THREE.Vector2(a, b)), 24); g.rotateZ(Math.PI / 2); return g;
  }, []);
  const ratchet = useMemo(() => {
    const s = new THREE.Shape();
    const n = 18;
    for (let i = 0; i < n; i++) { const a0 = (i / n) * TAU, a1 = ((i + 0.7) / n) * TAU; const p0 = [Math.cos(a0) * 0.17, Math.sin(a0) * 0.17], p1 = [Math.cos(a1) * 0.22, Math.sin(a1) * 0.22]; if (i === 0) s.moveTo(p0[0]!, p0[1]!); else s.lineTo(p0[0]!, p0[1]!); s.lineTo(p1[0]!, p1[1]!); }
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }); g.rotateY(Math.PI / 2); return g;
  }, []);
  const drumTurn = (LOG.up - y) / DRUM.r;
  return (
    <group>
      {/* the sal log, its end grain, its rubber face, iron straps and eyes */}
      <group position={[0, y, LOG.z]} rotation-x={-0.32}>
        <mesh geometry={shell} rotation-z={Math.PI / 2} material={M.log()} castShadow receiveShadow />
        {[-1, 1].map((s) => <mesh key={s} position-x={s * LOG.half} rotation-y={(s * Math.PI) / 2} material={M.rings()}><circleGeometry args={[LOG.r, 28]} /></mesh>)}
        {/* rubber strips bolted along the underside, their faces cut with a tread; iron batten bolts between */}
        {[-0.13, 0, 0.13].map((dz, k) => (
          <mesh key={`rb${k}`} position={[0, -LOG.r - 0.03 + Math.abs(dz) * 0.35, dz]} rotation-x={-dz * 2.2} material={M.tread()} castShadow receiveShadow><BevelGeometry args={[2 * LOG.half - 0.3, 0.1, 0.115]} radius={0.02} /></mesh>
        ))}
        <Inst geo={boltGeo()} mat={M.iron()} mats={Array.from({ length: 18 }, (_, i) => [-0.065, 0.065].map((dz) => mat4([-LOG.half + 0.4 + i * ((2 * LOG.half - 0.8) / 17), -LOG.r - 0.085, dz], undefined, [0.6, 1, 0.6]))).flat()} />
        {CHAIN_X.map((x) => (
          <group key={x} position-x={x}>
            <mesh rotation-y={Math.PI / 2} material={M.rust()} castShadow><torusGeometry args={[LOG.r + 0.012, 0.022, 8, 32]} /></mesh>
            <mesh position-y={LOG.r + 0.06} rotation-y={Math.PI / 2} material={M.iron()} castShadow><torusGeometry args={[0.05, 0.015, 8, 16]} /></mesh>
            {[-1, 1].map((s) => <mesh key={s} position={[0, -LOG.r - 0.1, s * 0.13]} rotation-x={Math.PI / 2} material={M.iron()}><cylinderGeometry args={[0.025, 0.025, 0.02, 6]} /></mesh>)}
          </group>
        ))}
      </group>
      <Inst geo={linkGeo()} mat={M.chain()} mats={links} />
      {/* the sheaves in their iron brackets under the deck's front edge */}
      {CHAIN_X.map((x) => (
        <group key={`s${x}`}>
          <mesh geometry={sheave} position={[x, SHEAVE.y, SHEAVE.z]} material={M.iron()} castShadow />
          {[-1, 1].map((s) => <B key={s} p={[x + s * 0.085, SHEAVE.y + 0.12, SHEAVE.z]} s={[0.02, 0.26, 0.05]} m={M.rust()} r={0.005} />)}
          <mesh position={[x, SHEAVE.y, SHEAVE.z]} rotation-z={Math.PI / 2} material={M.rust()}><cylinderGeometry args={[0.04, 0.04, 0.05, 12]} /></mesh>
          {[0, 1, 2, 3, 4, 5].map((k) => <mesh key={`sp${k}`} position={[x, SHEAVE.y, SHEAVE.z]} rotation-x={(k / 6) * Math.PI} material={M.iron()}><boxGeometry args={[0.02, 0.22, 0.025]} /></mesh>)}
          <mesh position={[x, SHEAVE.y, SHEAVE.z]} rotation-z={Math.PI / 2} material={M.iron()}><cylinderGeometry args={[0.025, 0.025, 0.2, 8]} /></mesh>
          <B p={[x, DECK.y0 - 0.02, SHEAVE.z]} s={[0.24, 0.04, 0.36]} m={M.rust()} r={0.008} />
        </group>
      ))}
      {/* the winch drum with the chain wound on it, its hangers, ratchet, pawl and crank */}
      <group position={[0, DRUM.y, DRUM.z]} >
        <mesh rotation-z={Math.PI / 2} material={M.beam()} castShadow><cylinderGeometry args={[DRUM.r, DRUM.r, 9.6, 20]} /></mesh>
        {CHAIN_X.map((x) => <mesh key={x} position-x={x} rotation-y={Math.PI / 2} material={M.chain()}><torusGeometry args={[DRUM.r + 0.012, 0.016, 6, 20]} /></mesh>)}
        {[-4.6, -2.7, 0, 2.7, 4.6].map((x) => <B key={`hg${x}`} p={[x, 0.07, 0]} s={[0.05, 0.22, 0.2]} m={M.rust()} r={0.005} />)}
        <group position-x={4.85} rotation-x={drumTurn}>
          <mesh geometry={ratchet} material={M.iron()} castShadow />
          <B p={[0.1, 0, 0.2]} s={[0.04, 0.06, 0.4]} m={M.iron()} r={0.01} />
          <mesh position={[0.2, 0, 0.38]} rotation-z={Math.PI / 2} material={M.beam()}><cylinderGeometry args={[0.03, 0.03, 0.2, 8]} /></mesh>
        </group>
        <mesh position={[4.76, 0.22, -0.05]} rotation-x={0.5} material={M.iron()}><boxGeometry args={[0.03, 0.12, 0.03]} /></mesh>
      </group>
    </group>
  );
};

// ---- the chariot --------------------------------------------------------------------------------------------------

export const Rath: React.FC<{ roll?: number; brake?: number; cut?: number; t?: number; rope?: number; at?: V3; yaw?: number; crew?: boolean }> = ({
  roll = 0, brake = 0, cut = 0, t = 0, rope = 1, at = [0, 0, 0], yaw = 0, crew = true,
}) => {
  const h = crankAt((LOG.up - rathLogY(brake)) / DRUM.r);
  return (
    <group position={at} rotation-y={yaw}>
      <Wheels roll={roll} />
      <Chassis />
      <group position-y={LIFT}>
        <Railing />
        <Sanctum />
        <Spire cut={cut} />
        <Flag t={t} />
        <Plank />
        {HORSE_X.map((x, i) => <Horse key={x} at={[x, PLANK.y, HORSE_Z]} s={HORSE_S} yaw={(x > 0 ? -1 : 1) * 0.03} lift={rnd("hl", i)} />)}
        <Charioteer />
      </group>
      <Ropes rope={rope} />
      <Brake brake={brake} />
      {/* the brake crew at the winch crank, letting the chain out */}
      {crew && <Person feet={[5.85, 0, 4.75]} yaw={Math.PI} hands={[[h[0] + 0.06, h[1] + 0.02, h[2] + 0.06], [h[0] + 0.06, h[1], h[2] - 0.03]]} lean={0.18} shirt="#c9a34a" />}
    </group>
  );
};

export default {};
