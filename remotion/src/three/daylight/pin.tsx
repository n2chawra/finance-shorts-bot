// The safety pin (first made for v-20261201-71, Walter Hunt's safety pin): one steel wire that morphs from straight,
// to a coil wound in its middle, to folded in two with a point on one end and a folded cap on the other; the
// pointed arm swings about the coil (`open`), the coil's turns wind tighter as it is pressed (`press`). Its places:
// a tailor's cutting table by a sunny window (red cloth, scissors, a thread spool, a tape), Hunt's workbench in an
// old room (oil lamp, window, calendar, name plate, IOU slip, wire, pliers), a brass display stand in a studio, a
// patent clerk's desk (patent sheet, wax-seal stamp, ink pot, quill) and a pile of banknotes with a paper band.
// Units: centimetres (the pin is about 2.4 long). Pure functions of the frame; figures come in as props
// (from `params.fig`), never typed here.
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, random, staticFile } from "remotion";
import * as THREE from "three";
import { concreteMap } from "./materials";
import type { V3 } from "./stage";

const TAU = Math.PI * 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---- canvas textures (one per key) -----------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]): THREE.CanvasTexture {
  const k = `${key}|${repeat?.join("x") ?? ""}`;
  const hit = texCache.get(k);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  texCache.set(k, t);
  return t;
}

/** soft light and dark blotches, so a big surface never reads as a flat colour */
function mottle(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n = 500, a = 0.22) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * (0.4 + random(`${seed}ma${i}`) * 0.6);
    g.fillStyle = random(`${seed}mc${i}`) > 0.5 ? "#000000" : "#ffffff";
    const r = 4 + random(`${seed}mr${i}`) * 26;
    g.beginPath();
    g.ellipse(random(`${seed}mx${i}`) * w, random(`${seed}my${i}`) * h, r, r * (0.4 + random(`${seed}me${i}`)), random(`${seed}mt${i}`) * 3, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}
/** a plain surface (studio sweep, leather) with mottling */
export function mottleMap(base: string, seed: string, repeat: [number, number] = [4, 4], a = 0.2) {
  return canvasTex(`mottle-${seed}-${base}-${a}`, 512, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    mottle(g, seed, 512, 512, 700, a);
  }, repeat);
}

/** wood grain: long streaks over a base colour */
export function woodMap(base: string, dark: string, seed: string, repeat: [number, number] = [1, 1]) {
  return canvasTex(`wood-${seed}-${base}`, 1024, 1024, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 260; i++) {
      const y = random(`${seed}y${i}`) * 1024;
      g.globalAlpha = 0.03 + random(`${seed}a${i}`) * 0.1;
      g.strokeStyle = random(`${seed}c${i}`) > 0.25 ? dark : "#ffffff";
      g.lineWidth = 1 + random(`${seed}w${i}`) * 5;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x * 0.006 + i) * 10 * random(`${seed}s${i}`));
      g.stroke();
    }
    mottle(g, seed, 1024, 1024, 600, 0.12);
    g.globalAlpha = 0.35; g.fillStyle = dark;
    for (let b = 0; b < 4; b++) g.fillRect(0, b * 256, 1024, 3); // plank joints
    g.globalAlpha = 1;
  }, repeat);
}

function weaveMap(col: string, seed: string) {
  return canvasTex(`weave-${seed}`, 512, 512, (g) => {
    g.fillStyle = col; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 512; i += 4) {
      g.globalAlpha = i % 16 === 0 ? 0.3 : 0.12; g.fillStyle = "#000000"; g.fillRect(i, 0, i % 16 === 0 ? 2 : 1, 512);
      g.globalAlpha = i % 16 === 8 ? 0.22 : 0.08; g.fillStyle = "#ffffff"; g.fillRect(0, i, 512, i % 16 === 8 ? 2 : 1);
    }
    mottle(g, seed, 512, 512, 500, 0.25);
    g.globalAlpha = 1;
  }, [6, 6]);
}

/** a sheet of paper with lines of text and an optional big figure; `kind` picks its look */
export function paperTex(kind: "iou" | "calendar" | "patent" | "band" | "plate", lines: string[], big = ""): THREE.CanvasTexture {
  return canvasTex(`paper-${kind}-${lines.join("|")}-${big}`, 1024, kind === "band" || kind === "plate" ? 256 : 1024, (g) => {
    const H = kind === "band" || kind === "plate" ? 256 : 1024;
    g.fillStyle = kind === "plate" ? "#b8913f" : kind === "band" ? "#f6f1e2" : "#efe4c8";
    g.fillRect(0, 0, 1024, H);
    if (kind !== "plate" && kind !== "band") {
      for (let i = 0; i < 1400; i++) { // paper fibres and foxing
        g.globalAlpha = 0.05 + random(`pf${kind}${i}`) * 0.08;
        g.fillStyle = random(`pc${kind}${i}`) > 0.5 ? "#a88d5c" : "#ffffff";
        g.fillRect(random(`px${kind}${i}`) * 1024, random(`py${kind}${i}`) * H, 2 + random(`pw${kind}${i}`) * 6, 2);
      }
      mottle(g, `p${kind}`, 1024, H, 300, 0.08);
      g.globalAlpha = 1;
    }
    g.textAlign = "center"; g.textBaseline = "middle";
    const ink = kind === "plate" ? "#3a2a10" : "#2a2118";
    g.fillStyle = ink; g.strokeStyle = ink;
    if (kind === "iou") {
      g.font = "italic bold 150px Georgia, serif"; g.fillText(lines[0] ?? "", 512, 230);
      g.lineWidth = 4; g.beginPath(); g.moveTo(140, 330); g.lineTo(884, 330); g.stroke();
      g.font = "bold 300px Georgia, serif"; g.fillText(big, 512, 590);
      g.font = "italic 70px Georgia, serif"; g.fillText(lines[1] ?? "", 512, 850);
    } else if (kind === "calendar") {
      g.fillStyle = "#8f2a22"; g.fillRect(0, 0, 1024, 230);
      g.fillStyle = "#f4ead2"; g.font = "bold 110px Georgia, serif"; g.fillText(lines[0] ?? "", 512, 118);
      g.fillStyle = ink; g.font = "bold 330px Georgia, serif"; g.fillText(big, 512, 560);
      g.globalAlpha = 0.5; g.lineWidth = 3;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) g.strokeRect(90 + c * 122, 760 + r * 80, 110, 70);
      g.globalAlpha = 1;
    } else if (kind === "patent") {
      g.font = "bold 62px Georgia, serif"; g.fillText(lines[0] ?? "", 512, 90);
      g.lineWidth = 5; g.strokeRect(40, 40, 944, 944);
      g.font = "bold 150px Georgia, serif"; g.fillText(big, 512, 250);
      g.font = "italic 64px Georgia, serif"; g.fillText(lines[1] ?? "", 512, 370);
      // the drawing: the pin, open, with its coil and cap
      g.lineWidth = 9; g.lineCap = "round";
      g.beginPath(); g.moveTo(190, 760); g.lineTo(830, 760); g.stroke();
      g.beginPath(); g.moveTo(190, 700); g.lineTo(800, 560); g.stroke();
      for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(170 + i * 9, 730, 34, 34, 0, 0, TAU); g.stroke(); }
      g.strokeRect(790, 690, 90, 100);
      g.font = "italic 44px Georgia, serif";
      g.fillText("Fig. 1", 512, 880);
    } else {
      g.font = `bold ${kind === "band" ? 170 : 120}px Georgia, serif`;
      g.fillText(big || (lines[0] ?? ""), 512, 132);
    }
  });
}

// ---- the wire --------------------------------------------------------------------------------------

export const PIN = { arm: 2.2, r: 0.1, wire: 0.026, turns: 2.5, coilW: 0.11 };
/** the pointed arm's angle when shut (its tip under the cap) and when open */
export const SHUT = -0.045;
export const OPEN = 0.5;
const NA = 40, NC = 90;

/** the wire's points: `coil` 0 straight .. 1 wound; `fold` 0 arms opposite .. 1 folded; `open` 0 shut .. 1 open;
 * `press` 0..1 bends the pointed arm down past shut and tightens the coil (pressing it toward the cap) */
export function pinPoints(coil: number, fold: number, open: number, press = 0): THREE.Vector3[] {
  const { arm: L, r, turns, coilW } = PIN;
  const lc = turns * TAU * r;
  const total = 2 * L + lc;
  const alpha = lerp(Math.PI, lerp(SHUT, OPEN, open) - 0.14 * press, fold);
  const rr = r * (1 - 0.12 * press); // pressed, the turns wind tighter
  const pts: THREE.Vector3[] = [];
  const zs = -coilW / 2, ze = coilW / 2;
  const top = new THREE.Vector3(0, rr, zs);
  for (let i = 0; i < NA; i++) {
    const t = 1 - i / NA; // tip first
    const s = L * (1 - t);
    const shaped = top.clone().add(new THREE.Vector3(Math.cos(alpha), Math.sin(alpha), 0).multiplyScalar(L * t));
    const straight = new THREE.Vector3(s - total / 2, 0, 0);
    pts.push(straight.lerp(shaped, coil));
  }
  for (let j = 0; j <= NC; j++) {
    const u = j / NC;
    const ph = Math.PI / 2 + TAU * turns * u * (1 + 0.04 * press);
    const shaped = new THREE.Vector3(rr * Math.cos(ph), rr * Math.sin(ph), lerp(zs, ze, u));
    const straight = new THREE.Vector3(L + lc * u - total / 2, 0, 0);
    pts.push(straight.lerp(shaped, coil));
  }
  const bot = new THREE.Vector3(0, -rr, ze);
  for (let i = 1; i <= NA; i++) {
    const t = i / NA;
    const shaped = bot.clone().add(new THREE.Vector3(L * t, 0, 0));
    const straight = new THREE.Vector3(L + lc + L * t - total / 2, 0, 0);
    pts.push(straight.lerp(shaped, coil));
  }
  return pts;
}

const steel = new THREE.MeshStandardMaterial({ color: "#c9ccd2", metalness: 0.75, roughness: 0.28 });
const brassMat = new THREE.MeshStandardMaterial({ color: "#c9a24f", metalness: 1, roughness: 0.3 });

/** The safety pin, its plane the local XY (coil at the origin, arms along +x, the pointed arm on top).
 * `point` 0..1 sharpens the tip; `cap` 0..1 folds the cap shut around the lower arm's end. */
export const SafetyPin: React.FC<{ coil?: number; fold?: number; open?: number; press?: number; point?: number; cap?: number; brass?: boolean }> = ({
  coil = 1, fold = 1, open = 0, press = 0, point = 1, cap = 1, brass = false,
}) => {
  const mat = brass ? brassMat : steel;
  const key = [coil, fold, open, press].map((v) => v.toFixed(4)).join(",");
  const pts = useMemo(() => pinPoints(coil, fold, open, press), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 420, PIN.wire, 10, false), [pts]);
  const tip = pts[0]!, dir = tip.clone().sub(pts[2]!).normalize();
  const tipQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const end = pts[pts.length - 1]!;
  const cl = 0.14 * point;
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      {/* the tip: a cone when sharp, a blunt end when not */}
      <mesh position={tip.clone().add(dir.clone().multiplyScalar(cl / 2))} quaternion={tipQ} material={mat} castShadow>
        <coneGeometry args={[PIN.wire, Math.max(0.001, cl), 12]} />
      </mesh>
      <mesh position={end} material={mat}><sphereGeometry args={[PIN.wire, 12, 8]} /></mesh>
      {cap > 0.001 && (
        <group position={[end.x - 0.12, end.y, end.z]}>
          {/* the back plate and the bottom lip stand from the start; the hood folds down over the end */}
          <mesh position={[0.02, 0.1, -0.1]} material={mat} castShadow scale={[1, cap, 1]}><boxGeometry args={[0.34, 0.3, 0.025]} /></mesh>
          <mesh position={[0.02, -0.045, -0.02]} material={mat} castShadow scale={[1, 1, cap]}><boxGeometry args={[0.34, 0.025, 0.18]} /></mesh>
          <group position={[0.02, 0.25, -0.11]} rotation-x={lerp(-1.5, 0, cap)}>
            <mesh position={[0, 0, 0.11]} material={mat} castShadow><boxGeometry args={[0.34, 0.025, 0.22]} /></mesh>
            <mesh position={[0, -0.07, 0.215]} material={mat} castShadow><boxGeometry args={[0.34, 0.14, 0.022]} /></mesh>
          </group>
          {/* the end of the wire bent up into the back plate */}
          <mesh position={[0.17, 0.05, -0.05]} material={mat}><boxGeometry args={[0.03, 0.2, 0.03]} /></mesh>
        </group>
      )}
    </group>
  );
};

/** a straight dress pin: a round head, a shaft and a bare point (along +x from its head) */
export const StraightPin: React.FC = () => (
  <group>
    <mesh position={[0, 0, 0]} material={steel} castShadow><sphereGeometry args={[0.075, 18, 14]} /></mesh>
    <mesh position={[1.2, 0, 0]} rotation-z={-Math.PI / 2} material={steel} castShadow><cylinderGeometry args={[0.022, 0.022, 2.4, 10]} /></mesh>
    <mesh position={[2.47, 0, 0]} rotation-z={-Math.PI / 2} material={steel} castShadow><coneGeometry args={[0.022, 0.14, 10]} /></mesh>
  </group>
);

// ---- things in the places --------------------------------------------------------------------------

const skin = new THREE.MeshStandardMaterial({ color: "#a86f4f", roughness: 0.55 });
const nail = new THREE.MeshStandardMaterial({ color: "#e3b8a6", roughness: 0.3 });

/** a fingertip (or a thumb, `s` larger) pointing along -y from `at`, its pad facing -y; `press` squashes the pad */
export const Finger: React.FC<{ at: V3; rot?: V3; s?: number; press?: number }> = ({ at, rot = [0, 0, 0], s = 1, press = 0 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh position={[0, 5.0, 0]} material={skin} castShadow scale={[1, 1, 0.86 * (1 + press * 0.08)]}><capsuleGeometry args={[0.55, 9.8, 10, 20]} /></mesh>
    {[2.6, 5.2].map((y) => <mesh key={y} position={[0, y, 0.45]} material={nail} scale={[0.9, 0.04, 0.3]}><sphereGeometry args={[0.5, 12, 6]} /></mesh>)}
    <mesh position={[0, 0.5, 0.38]} rotation-x={-0.2} material={nail} castShadow><boxGeometry args={[0.7, 1.0, 0.1]} /></mesh>
    
  </group>
);

/** a fold of cloth crossing the pin's arms at local x (the arms seem to pass through it) */
export const ClothFold: React.FC<{ x: number; col?: string }> = ({ x, col = "#b0222c" }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: col, map: weaveMap(col, "fold"), roughness: 0.95, side: THREE.DoubleSide }), [col]);
  return (
    <group position={[x, -0.05, 0]}>
      <mesh material={mat} castShadow receiveShadow scale={[1, 1, 1.25]}>
        <cylinderGeometry args={[0.2, 0.2, 0.9, 28, 1, true, -Math.PI / 2, Math.PI]} />
      </mesh>
    </group>
  );
};

/** the red cloth on the table: a sheet with soft folds (in the XZ plane, top at y=0) */
export const ClothSheet: React.FC<{ col?: string }> = ({ col = "#b0222c" }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: col, map: weaveMap(col, "sheet"), roughness: 0.95 }), [col]);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(26, 18, 120, 80);
    const p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      p.setZ(i, 0.12 * Math.sin(x * 0.9 + y * 0.3) + 0.08 * Math.sin(x * 0.3 - y * 1.1) + (x < -9 ? (x + 9) * -0.05 : 0));
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return <mesh geometry={geo} rotation-x={-Math.PI / 2} material={mat} receiveShadow castShadow />;
};

/** a long table top of planks (top at y=0), `w` × `d` */
export const TableTop: React.FC<{ w?: number; d?: number; base?: string; dark?: string; seed?: string }> = ({ w = 120, d = 70, base = "#b07a4a", dark = "#5a3518", seed = "tt" }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: woodMap(base, dark, seed, [2, 2]), roughness: 0.7 }), [base, dark, seed]);
  return <mesh position={[0, -1.5, 0]} material={mat} receiveShadow><boxGeometry args={[w, 3, d]} /></mesh>;
};

/** tailor's scissors lying open on the table */
export const Scissors: React.FC<{ at: V3; yaw?: number }> = ({ at, yaw = 0 }) => {
  const black = new THREE.MeshStandardMaterial({ color: "#1b1b1d", roughness: 0.5 });
  return (
    <group position={at} rotation-y={yaw}>
      {[-1, 1].map((sd) => (
        <group key={sd} rotation-y={sd * 0.14}>
          <mesh position={[5, 0.25, 0]} material={steel} castShadow><boxGeometry args={[10, 0.15, 0.9]} /></mesh>
          <mesh position={[-3.2, 0.3, sd * 0.6]} rotation-x={Math.PI / 2} material={black} castShadow><torusGeometry args={[1.3, 0.35, 10, 24]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.45, 0]} material={steel}><cylinderGeometry args={[0.3, 0.3, 0.5, 12]} /></mesh>
    </group>
  );
};

/** a wooden thread spool with thread wound on it */
export const Spool: React.FC<{ at: V3; col?: string }> = ({ at, col = "#e2b12f" }) => {
  const wood = new THREE.MeshStandardMaterial({ color: "#c8a070", roughness: 0.7 });
  const thread = new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 });
  return (
    <group position={at}>
      <mesh position={[0, 0.3, 0]} material={wood} castShadow><cylinderGeometry args={[2.2, 2.2, 0.6, 28]} /></mesh>
      <mesh position={[0, 3.3, 0]} material={thread} castShadow><cylinderGeometry args={[1.7, 1.7, 5.4, 28]} /></mesh>
      <mesh position={[0, 6.3, 0]} material={wood} castShadow><cylinderGeometry args={[2.2, 2.2, 0.6, 28]} /></mesh>
    </group>
  );
};

/** a tailor's tape lying in a loose curve: tick marks only */
export const Tape: React.FC<{ at: V3; yaw?: number }> = ({ at, yaw = 0 }) => {
  const tex = canvasTex("tape", 2048, 64, (g) => {
    g.fillStyle = "#f2d33a"; g.fillRect(0, 0, 2048, 64);
    g.fillStyle = "#222";
    for (let i = 0; i < 2048; i += 16) g.fillRect(i, 0, 2, i % 80 === 0 ? 30 : 14);
  });
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, side: THREE.DoubleSide }), [tex]);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(60, 1.6, 200, 1);
    const p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, p.getY(i) + Math.sin(x * 0.12) * 4); }
    g.computeVertexNormals();
    return g;
  }, []);
  return <mesh geometry={geo} position={at} rotation={[-Math.PI / 2, 0, yaw]} material={mat} receiveShadow />;
};

/** an oil lamp: brass base, glass chimney, a flame that flickers on `f` */
export const OilLamp: React.FC<{ at: V3; f: number; lit?: number }> = ({ at, f, lit = 1 }) => {
  const glass = new THREE.MeshStandardMaterial({ color: "#f4f2ea", transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1 });
  const flick = 1 + 0.08 * Math.sin(f * 0.7) + 0.05 * Math.sin(f * 1.9 + 1);
  return (
    <group position={at}>
      <mesh position={[0, 3, 0]} material={brassMat} castShadow><cylinderGeometry args={[3, 4.2, 6, 28]} /></mesh>
      <mesh position={[0, 7, 0]} material={brassMat} castShadow><sphereGeometry args={[3.4, 24, 16]} /></mesh>
      <mesh position={[0, 15, 0]} material={glass}><cylinderGeometry args={[1.6, 2.4, 12, 24, 1, true]} /></mesh>
      <mesh position={[0, 12.6, 0]} scale={[0.6 * flick, 1.6 * flick, 0.6 * flick]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial color="#ffc860" toneMapped={false} transparent opacity={lit} />
      </mesh>
      {lit > 0.05 && <pointLight position={[0, 13, 2]} color="#ffb860" intensity={600 * lit * flick} distance={90} decay={2} />}
    </group>
  );
};

/** a pair of pliers lying on the bench */
export const Pliers: React.FC<{ at: V3; yaw?: number; open?: number }> = ({ at, yaw = 0, open = 0.1 }) => {
  const grip = new THREE.MeshStandardMaterial({ color: "#7a2a1e", roughness: 0.7 });
  const iron = new THREE.MeshStandardMaterial({ color: "#56585c", metalness: 0.8, roughness: 0.45 });
  return (
    <group position={at} rotation-y={yaw}>
      {[-1, 1].map((sd) => (
        <group key={sd} rotation-y={sd * open}>
          <mesh position={[3, 0.4, 0]} material={iron} castShadow><boxGeometry args={[6, 0.6, 0.7]} /></mesh>
          <mesh position={[-5, 0.5, sd * 0.9]} rotation-y={sd * 0.12} material={grip} castShadow><boxGeometry args={[10, 0.9, 1.1]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** a coil of wire lying flat */
export const WireCoil: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={i} position={[i * 0.12, 0.15 + i * 0.1, 0]} rotation-x={Math.PI / 2} material={brassMat} castShadow>
        <torusGeometry args={[4 - i * 0.05, 0.09, 8, 64]} />
      </mesh>
    ))}
  </group>
);

/** a flat sheet lying on a surface (XZ plane), showing a texture */
export const Sheet: React.FC<{ at: V3; w: number; d: number; tex: THREE.Texture; yaw?: number; fold?: number; standing?: boolean }> = ({ at, w, d, tex, yaw = 0, fold = 0, standing = false }) => {
  const [mat, near, far] = useMemo(() => {
    const half = (o: number) => {
      const t = tex.clone();
      t.repeat.set(1, 0.5); t.offset.set(0, o); t.needsUpdate = true;
      return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.DoubleSide });
    };
    return [new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide }), half(0), half(0.5)];
  }, [tex]);
  if (standing) return <mesh position={at} material={mat} castShadow><planeGeometry args={[w, d]} /></mesh>;
  // `fold` 0..1 lifts the far half over the near half
  return (
    <group position={at} rotation-y={yaw}>
      <mesh position={[0, 0.02, d / 4]} rotation-x={-Math.PI / 2} material={near} receiveShadow castShadow>
        <planeGeometry args={[w, d / 2]} />
      </mesh>
      <group position={[0, 0.03, 0]} rotation-x={-Math.PI * fold * 0.98}>
        <mesh position={[0, 0, -d / 4]} rotation-x={-Math.PI / 2} material={far} castShadow>
          <planeGeometry args={[w, d / 2]} />
        </mesh>
      </group>
    </group>
  );
};

/** banknotes dropping onto a pile: `k` 0..1 how many have landed */
export const NotePile: React.FC<{ at: V3; k: number; n?: number }> = ({ at, k, n = 14 }) => {
  const tex = canvasTex("note", 512, 224, (g) => {
    g.fillStyle = "#cfd8c4"; g.fillRect(0, 0, 512, 224);
    g.strokeStyle = "#3d5a40"; g.lineWidth = 10; g.strokeRect(14, 14, 484, 196);
    g.lineWidth = 3; g.strokeRect(34, 34, 444, 156);
    for (let i = 0; i < 30; i++) { g.globalAlpha = 0.25; g.beginPath(); g.ellipse(256, 112, 60 + i * 6, 30 + i * 3, 0, 0, TAU); g.stroke(); }
    g.globalAlpha = 1;
    g.fillStyle = "#3d5a40"; g.beginPath(); g.ellipse(256, 112, 52, 62, 0, 0, TAU); g.fill();
    g.font = "bold 30px Georgia, serif"; g.textAlign = "center"; g.fillText("BANK NOTE", 256, 196);
  });
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), [tex]);
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const land = Math.min(1, Math.max(0, k * n - i));
        if (land <= 0) return null;
        const y = 0.06 * i + (1 - land) * 14;
        return (
          <mesh key={i} position={[(random(`nx${i}`) - 0.5) * 0.8, y, (random(`nz${i}`) - 0.5) * 0.6]} rotation-y={(random(`ny${i}`) - 0.5) * 0.25 + (1 - land) * 1.2} material={mat} castShadow receiveShadow>
            <boxGeometry args={[15.6, 0.05, 6.6]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** a paper band around the pile with its price, wrapping on `k` */
export const PriceBand: React.FC<{ at: V3; text: string; k: number }> = ({ at, text, k }) => {
  const tex = paperTex("band", [], text);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), [tex]);
  if (k <= 0.01) return null;
  return (
    <group position={at} scale={[1, 1, Math.max(0.01, k)]}>
      <mesh position={[0, 0.5, 0]} material={mat} castShadow><boxGeometry args={[4.2, 0.08, 6.8]} /></mesh>
      <mesh position={[0, 0.52, 0]} rotation-x={-Math.PI / 2} rotation-z={Math.PI / 2} material={mat}><planeGeometry args={[6.6, 4.0]} /></mesh>
    </group>
  );
};

/** a wax-seal stamp: a wooden handle on a brass foot; `down` 0..1 presses it; the seal stays once pressed */
export const SealStamp: React.FC<{ at: V3; down: number; sealed: number }> = ({ at, down, sealed }) => {
  const wood = new THREE.MeshStandardMaterial({ color: "#4a2a17", roughness: 0.6 });
  const wax = new THREE.MeshStandardMaterial({ color: "#a3161c", roughness: 0.4 });
  const lift = (1 - down) * 8 + 0.3;
  return (
    <group position={at}>
      {sealed > 0 && <mesh position={[0, 0.15, 0]} material={wax} scale={[sealed, 1, sealed]}><cylinderGeometry args={[2.4, 2.6, 0.3, 28]} /></mesh>}
      <group position={[0, lift + 0.3, 0]}>
        <mesh position={[0, 0.4, 0]} material={brassMat} castShadow><cylinderGeometry args={[1.9, 1.9, 0.8, 28]} /></mesh>
        <mesh position={[0, 4.5, 0]} material={wood} castShadow><cylinderGeometry args={[0.9, 1.3, 7.5, 20]} /></mesh>
        <mesh position={[0, 8.6, 0]} material={wood} castShadow><sphereGeometry args={[1.5, 20, 14]} /></mesh>
      </group>
    </group>
  );
};

/** an ink pot with a quill in it */
export const InkPot: React.FC<{ at: V3 }> = ({ at }) => {
  const glass = new THREE.MeshStandardMaterial({ color: "#1d2a3a", roughness: 0.1, metalness: 0.3 });
  const quill = new THREE.MeshStandardMaterial({ color: "#f1ece0", roughness: 0.8, side: THREE.DoubleSide });
  return (
    <group position={at}>
      <mesh position={[0, 2, 0]} material={glass} castShadow><cylinderGeometry args={[2.6, 3, 4, 8]} /></mesh>
      <group position={[0, 3, 0]} rotation-z={-0.45} rotation-x={0.2}>
        <mesh position={[0, 7, 0]} material={quill} castShadow><cylinderGeometry args={[0.12, 0.08, 14, 6]} /></mesh>
        <mesh position={[0.9, 9, 0]} material={quill} castShadow scale={[1, 1, 0.08]}><sphereGeometry args={[1.4, 12, 10]} /></mesh>
      </group>
    </group>
  );
};

/** a real photo from remotion/public/real (its cut-out PNG), loaded once; the render waits for it */
const photoCache = new Map<string, THREE.Texture>();
function usePhoto(file: string): THREE.Texture | null {
  const [tex, setTex] = useState<THREE.Texture | null>(() => photoCache.get(file) ?? null);
  const [handle] = useState(() => (photoCache.has(file) ? null : delayRender(`photo ${file}`)));
  useEffect(() => {
    if (tex) return;
    new THREE.TextureLoader().load(staticFile(`real/${file}`), (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      photoCache.set(file, t);
      setTex(t);
      if (handle !== null) continueRender(handle);
    }, undefined, () => { if (handle !== null) continueRender(handle); });
  }, [file, tex, handle]);
  return tex;
}

/** a framed oval portrait hanging on a wall (facing +z): the real person's freely licensed photo, its cut-out
 * `file` (from `python -m generator.images`), `h` tall; `k` 0..1 a light that warms it as it is named */
export const Portrait: React.FC<{ at: V3; file: string; aspect: number; h: number; k?: number }> = ({ at, file, aspect, h, k = 0 }) => {
  const tex = usePhoto(file);
  const w = h * aspect;
  return (
    <group position={at}>
      <mesh rotation-x={Math.PI / 2} scale={[w / 2 + 1.2, 0.4, h / 2 + 1.2]} castShadow><cylinderGeometry args={[1, 1, 1, 48]} /><meshStandardMaterial color="#5a3a1c" roughness={0.5} metalness={0.2} /></mesh>
      <mesh position={[0, 0, 0.24]} scale={[w / 2 + 1.2, h / 2 + 1.2, 1]}><torusGeometry args={[1, 0.035, 10, 64]} /><meshStandardMaterial color="#b8913f" metalness={0.9} roughness={0.3} /></mesh>
      <mesh position={[0, 0, 0.22]} scale={[w / 2 + 0.6, h / 2 + 0.6, 1]}><circleGeometry args={[1, 48]} /><meshStandardMaterial color="#e8dcc0" roughness={0.9} /></mesh>
      {tex && (
        <mesh position={[0, 0, 0.26]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial map={tex} transparent alphaTest={0.05} roughness={0.8} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.15 + 0.25 * k} />
        </mesh>
      )}
    </group>
  );
};

// ---- the rooms -------------------------------------------------------------------------------------

/** the tailor's shop: a long cutting table, a plastered wall behind with a sunny window, shelves of cloth */
export const TailorShop: React.FC = () => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([3, 2], "#e5d6b8"), roughness: 0.95 }), []);
  const bolts = ["#2c5d8f", "#e0a52a", "#3d7a4a", "#8a2f6a", "#d9d2c4", "#c4512b"];
  return (
    <group>
      <TableTop w={160} d={90} base="#b98552" dark="#5c3a1c" seed="tailor" />
      <mesh position={[0, 40, -45]} material={wall} receiveShadow><boxGeometry args={[240, 120, 2]} /></mesh>
      {/* the window: bright panes in a wooden frame */}
      <group position={[-45, 48, -43.8]}>
        <mesh><boxGeometry args={[50, 56, 1]} /><meshStandardMaterial color="#6b4a2c" roughness={0.7} /></mesh>
        {[[-12, 13], [12, 13], [-12, -13], [12, -13]].map(([x, y], i) => (
          <mesh key={i} position={[x!, y!, 0.6]}><planeGeometry args={[21, 23]} /><meshBasicMaterial color="#f3f7fb" toneMapped={false} /></mesh>
        ))}
      </group>
      {/* shelves with bolts of cloth */}
      {[0, 1].map((row) => (
        <group key={row} position={[40, 22 + row * 20, -40]}>
          <mesh position={[0, -3.5, 0]} castShadow><boxGeometry args={[70, 1.2, 12]} /><meshStandardMaterial color="#7a5232" roughness={0.7} /></mesh>
          {bolts.map((c, i) => (
            <mesh key={i} position={[-28 + i * 11, 2, 0]} rotation-x={Math.PI / 2} castShadow>
              <cylinderGeometry args={[4.6, 4.6, 11, 20]} />
              <meshStandardMaterial color={bolts[(i + row * 2) % bolts.length]!} map={weaveMap(c, `bolt${i}`)} roughness={0.95} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/** Walter Hunt's room: a dark bench, a plaster wall with a window and a calendar (`year`), the lamp */
export const HuntRoom: React.FC<{ f: number; year: string; lamp?: number; dusk?: number; portrait?: { file: string; aspect: number; k: number } }> = ({ f, year, lamp = 1, dusk = 0, portrait }) => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([3, 2], "#cdbf9f"), roughness: 0.95 }), []);
  const cal = paperTex("calendar", ["NEW YORK"], year);
  const pane = new THREE.Color("#f2f5f8").lerp(new THREE.Color("#e9a25e"), dusk);
  return (
    <group>
      <TableTop w={150} d={70} base="#7a4f2c" dark="#2f1c0d" seed="hunt" />
      <mesh position={[0, 45, -36]} material={wall} receiveShadow><boxGeometry args={[260, 130, 2]} /></mesh>
      <mesh position={[0, -40, 0]} receiveShadow><boxGeometry args={[260, 2, 200]} /><meshStandardMaterial color="#5b4430" roughness={0.9} /></mesh>
      <group position={[-36, 52, -34.8]}>
        <mesh><boxGeometry args={[32, 50, 1]} /><meshStandardMaterial color="#4a3020" roughness={0.7} /></mesh>
        {[[-7.5, 11.5], [7.5, 11.5], [-7.5, -11.5], [7.5, -11.5]].map(([x, y], i) => (
          <mesh key={i} position={[x!, y!, 0.6]}><planeGeometry args={[13, 21]} /><meshBasicMaterial color={pane} toneMapped={false} /></mesh>
        ))}
      </group>
      <Sheet at={[15, 42, -34.9]} w={18} d={18} tex={cal} standing />
      {portrait && <Portrait at={[-7, 46, -35]} file={portrait.file} aspect={portrait.aspect} h={24} k={portrait.k} />}
      <OilLamp at={[-16, 0, -12]} f={f} lit={lamp} />
      <WireCoil at={[-34, 0, -4]} />
      <Pliers at={[24, 0, -8]} yaw={0.5} />
    </group>
  );
};

/** a brass name plate lying on the bench */
export const NamePlate: React.FC<{ at: V3; name: string }> = ({ at, name }) => {
  const tex = paperTex("plate", [name]);
  return (
    <group position={at}>
      <mesh position={[0, 0.25, 0]} material={brassMat} castShadow><boxGeometry args={[18.6, 0.5, 4.6]} /></mesh>
      <mesh position={[0, 0.52, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[18, 4.4]} /><meshStandardMaterial map={tex} metalness={0.6} roughness={0.35} /></mesh>
    </group>
  );
};

/** the studio for the close look: a warm grey sweep, a table, the brass stand that holds the pin at its coil */
export const StandSet: React.FC = () => {
  const sweep = useMemo(() => {
    const g = new THREE.CylinderGeometry(60, 60, 200, 48, 1, true, Math.PI * 0.6, Math.PI * 0.8);
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={sweep} position={[0, 0, 20]} rotation-z={Math.PI / 2} receiveShadow>
        <meshStandardMaterial color="#cfc6b8" map={mottleMap("#d8cfbf", "sweep", [3, 1.5], 0.12)} roughness={0.95} side={THREE.BackSide} />
      </mesh>
      <TableTop w={200} d={120} base="#8c8478" dark="#6a6258" seed="studio" />
      <mesh position={[0, 0.4, 0]} material={brassMat} castShadow receiveShadow><cylinderGeometry args={[2.4, 2.8, 0.8, 40]} /></mesh>
      <mesh position={[0, 2.2, 0]} material={brassMat} castShadow><cylinderGeometry args={[0.18, 0.22, 3.2, 16]} /></mesh>
    </group>
  );
};

/** the patent clerk's desk: green leather inlay in a wooden top */
export const ClerkDesk: React.FC = () => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([3, 2], "#b9c2b4"), roughness: 0.95 }), []);
  return (
    <group>
      <TableTop w={150} d={80} base="#6e3f22" dark="#2a150a" seed="clerk" />
      <mesh position={[0, 0.03, 0]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[90, 55]} /><meshStandardMaterial map={mottleMap("#35583f", "leather", [2, 1.2], 0.1)} roughness={0.75} /></mesh>
      <mesh position={[0, 45, -40]} material={wall} receiveShadow><boxGeometry args={[260, 130, 2]} /></mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[-55 + i * 5.2, 9, -30]} castShadow>
          <boxGeometry args={[4.6, 18 + (i % 3) * 2, 13]} />
          <meshStandardMaterial color={["#5a2320", "#26384f", "#4b3a1d"][i % 3]!} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

export const PIN_SUN_MORNING: V3 = [-30, 26, 22];
export const PIN_SUN_AFTERNOON: V3 = [-26, 18, 10];
export const PIN_SUN_DUSK: V3 = [-30, 8, 6];
export const PIN_SUN_STUDIO: V3 = [-14, 30, 20];
export const PIN_FOG = { near: 200, far: 900 };
