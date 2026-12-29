// A Billion Switches, social day 2026-12-30, Story abs-4: the models. A quartz wristwatch lying face down on a
// watchmaker's mat with its back off (1 unit = 1 mm, case 38 mm): gilt main plate, button cell, copper coil, circuit
// with the chip under its black drop and the 2 x 6 mm can of the crystal, train bridge with jewels. And the can cut
// open for the close-up: the tuning-fork quartz crystal on its two leads, its prongs drawn at both ends of their swing.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import { canvasTex, mat, speckle } from "./art-20261225-abs-1";

const TAU = Math.PI * 2, RAD = Math.PI / 180;
type P2 = [number, number];
const std = (key: string, p: () => THREE.MeshPhysicalMaterialParameters) => mat(`abs30-${key}`, () => new THREE.MeshPhysicalMaterial(p()));

/** where the parts sit on the movement (x right, z toward the viewer), mm from its middle */
export const TOP = 7.2; // the main plate's upper face (before the movement's scale)
/** the movement is drawn 1.2 times these numbers (a 12 ligne calibre); `onMove` gives a part's place in the world */
export const SCALE = 1.2, DROP = -1.1;
export const onMove = (x: number, y: number, z: number): [number, number, number] => [x * SCALE, y * SCALE + DROP, z * SCALE];
export const BATTERY = { x: 4.3, z: 4.9, r: 4.75, top: 8.7 };
export const CRYSTAL = { x: 7.0, z: -5.6, turn: -52 * RAD, y: TOP + 0.5 + 1.0 };
export const COIL = { x: -6.1, z: -4.3, turn: 55 * RAD, len: 8.6, r: 1.2 };

const brushed = (key: string, base: string, a: string, b: string, n = 900) => canvasTex(`abs30-${key}`, 1024, 1024, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < n; i++) {
    g.globalAlpha = 0.05 + random(`${key}a${i}`) * 0.14; g.strokeStyle = random(`${key}c${i}`) > 0.5 ? a : b; g.lineWidth = 0.6 + random(`${key}w${i}`) * 1.6;
    g.beginPath(); g.arc(512, 512, random(`${key}r${i}`) * 720, 0, TAU); g.stroke();
  }
  g.globalAlpha = 1;
});
const M = {
  steel: () => std("steel", () => ({ color: "#b4b9be", roughness: 0.3, metalness: 0.62, envMapIntensity: 0.85 })),
  polish: () => std("polish", () => ({ color: "#e3e6e8", roughness: 0.22, metalness: 0.55, envMapIntensity: 0.9 })),
  gilt: () => std("gilt", () => ({ map: brushed("gilt", "#d9a441", "#f6d27a", "#a9762a", 1400), roughness: 0.42, metalness: 0.4, envMapIntensity: 0.7 })),
  brass: () => std("brass", () => ({ color: "#c9952f", roughness: 0.35, metalness: 0.45, envMapIntensity: 0.8 })),
  nickel: () => std("nickel", () => ({ map: canvasTex("abs30-nickel", 512, 512, (g) => {
    g.fillStyle = "#c9ccce"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8; i++) { const q = g.createLinearGradient(i * 64, 0, i * 64 + 64, 0); q.addColorStop(0, "#9da1a5"); q.addColorStop(0.5, "#eceef0"); q.addColorStop(1, "#a9adb1"); g.fillStyle = q; g.fillRect(i * 64, 0, 64, 512); }
    speckle(g, "ni", 512, 512, 2500, ["#ffffff", "#7d8186"], 0.4, 1.2, 0.2);
  }, [1 / 7, 1 / 7]), roughness: 0.36, metalness: 0.4, envMapIntensity: 0.7 })),
  cell: () => std("cell", () => ({ map: canvasTex("abs30-cell", 1024, 1024, (g) => {
    g.fillStyle = "#cfd2d4"; g.fillRect(0, 0, 1024, 1024);
    g.globalAlpha = 0.85; g.strokeStyle = "#5c6066"; g.lineWidth = 22; g.lineCap = "round";
    g.beginPath(); g.moveTo(512 - 86, 330); g.lineTo(512 + 86, 330); g.moveTo(512, 330 - 86); g.lineTo(512, 330 + 86); g.stroke();
    g.globalAlpha = 1;
  }), roughness: 0.36, metalness: 0.4, envMapIntensity: 0.7 })),
  copper: () => std("copper", () => ({ map: canvasTex("abs30-copper", 512, 64, (g) => {
    g.fillStyle = "#c8693a"; g.fillRect(0, 0, 512, 64);
    for (let x = 0; x < 512; x += 4) { g.fillStyle = (x / 4) % 2 ? "#e89561" : "#9c4a26"; g.globalAlpha = 0.55 + random(`cu${x}`) * 0.4; g.fillRect(x, 0, 2, 64); }
    g.globalAlpha = 1;
  }, [1, 1]), roughness: 0.45, metalness: 0.4, envMapIntensity: 0.8 })),
  core: () => std("core", () => ({ color: "#8f9499", roughness: 0.5, metalness: 0.4 })),
  board: () => std("board", () => ({ map: canvasTex("abs30-board", 1024, 1024, (g) => {
    g.fillStyle = "#1f7d55"; g.fillRect(0, 0, 1024, 1024);
    speckle(g, "bd", 1024, 1024, 5000, ["#2a936a", "#17603f"], 0.8, 2.2, 0.25);
  }, [1 / 12, 1 / 12]), roughness: 0.55, metalness: 0.05, clearcoat: 0.5, clearcoatRoughness: 0.4 })),
  gold: () => std("gold", () => ({ color: "#efbe45", roughness: 0.35, metalness: 0.5, envMapIntensity: 0.8 })),
  chip: () => std("chip", () => ({ color: "#15161a", roughness: 0.3, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.25 })),
  plastic: () => std("plastic", () => ({ color: "#eceae4", roughness: 0.6, side: THREE.DoubleSide })),
  dark: () => std("dark", () => ({ color: "#1c1d20", roughness: 0.8 })),
  jewel: () => std("jewel", () => ({ color: "#d4123a", roughness: 0.08, metalness: 0, clearcoat: 1, emissive: "#6a0418", emissiveIntensity: 0.5 })),
  leather: () => std("leather", () => ({ map: canvasTex("abs30-leather", 1024, 1024, (g) => {
    g.fillStyle = "#6e3f22"; g.fillRect(0, 0, 1024, 1024);
    speckle(g, "le1", 1024, 1024, 60, ["#7f4b2a", "#5c331b"], 60, 200, 0.25);
    speckle(g, "le2", 1024, 1024, 26000, ["#8d5733", "#4f2b15", "#40220f"], 1.2, 3.4, 0.5);
  }, [1, 6]), bumpMap: canvasTex("abs30-leatherb", 512, 512, (g) => { g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512); speckle(g, "lb", 512, 512, 9000, ["#fff", "#000"], 1, 3, 0.4); }, [1, 6], false), bumpScale: 0.6, roughness: 0.72 })),
  thread: () => std("thread", () => ({ color: "#ead9b8", roughness: 0.9 })),
  mat: () => std("mat", () => ({ map: canvasTex("abs30-mat", 512, 512, (g) => {
    g.fillStyle = "#3b5f6b"; g.fillRect(0, 0, 512, 512);
    speckle(g, "mt", 512, 512, 2600, ["#467080", "#30515c"], 1, 3, 0.3);
    g.strokeStyle = "#a9cfd6"; g.globalAlpha = 0.5; g.lineWidth = 2;
    for (const k of [128, 384]) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
    g.globalAlpha = 0.9; g.lineWidth = 5; g.strokeRect(0, 0, 512, 512);
    g.globalAlpha = 1;
  }, [30, 30]), roughness: 0.85 })),
  quartz: () => std("quartz", () => ({ color: "#c4e6ff", roughness: 0.06, metalness: 0, transmission: 0, transparent: true, opacity: 0.62, clearcoat: 1, envMapIntensity: 1.2, emissive: "#9fd6ff", emissiveIntensity: 0.3 })),
  ghost: () => std("ghost", () => ({ color: "#bfe9ff", roughness: 0.3, transparent: true, opacity: 0.42, depthWrite: false, emissive: "#57d4ff", emissiveIntensity: 1.1 })),
  cut: () => std("cut", () => ({ color: "#ff8a4c", roughness: 0.5, emissive: "#d2491a", emissiveIntensity: 0.55, side: THREE.DoubleSide })),
  canIn: () => std("canin", () => ({ color: "#59606a", roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide })),
  glass: () => std("glass", () => ({ color: "#3d5a52", roughness: 0.15, clearcoat: 1 })),
};

const lathe = (pts: P2[], seg = 96, from = 0, len = TAU) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, from, len);
/** a flat plate from an outline in (x, z), its upper face at y = top */
const plate = (pts: P2[], thick: number, bevel = 0.08) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: thick - bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 8 }).rotateX(-Math.PI / 2);
const sector = (r0: number, r1: number, a0: number, a1: number, n = 40): P2[] => {
  const out: P2[] = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + ((a1 - a0) * i) / n) * RAD; out.push([Math.cos(a) * r1, Math.sin(a) * r1]); }
  for (let i = n; i >= 0; i--) { const a = (a0 + ((a1 - a0) * i) / n) * RAD; out.push([Math.cos(a) * r0, Math.sin(a) * r0]); }
  return out;
};
const rounded = new Map<string, THREE.BufferGeometry>();
const rbox = (w: number, h: number, d: number, r: number) => { const k = [w, h, d, r].join(); if (!rounded.has(k)) rounded.set(k, new RoundedBoxGeometry(w, h, d, 5, r)); return rounded.get(k)!; };

const Screw: React.FC<{ at: P2; y: number; r?: number; seed: string }> = ({ at, y, r = 0.72, seed }) => (
  <group position={[at[0], y, at[1]]} rotation-y={random(seed) * Math.PI}>
    <mesh geometry={useMemo(() => lathe([[0, 0.34], [r * 0.82, 0.34], [r, 0.2], [r, 0]], 28), [r])} material={M.polish()} castShadow receiveShadow />
    <mesh position={[0, 0.3, 0]} material={M.dark()}><boxGeometry args={[r * 1.9, 0.12, r * 0.3]} /></mesh>
  </group>
);
const Jewel: React.FC<{ at: P2; y: number }> = ({ at, y }) => (
  <group position={[at[0], y, at[1]]}>
    <mesh material={M.gold()} receiveShadow><cylinderGeometry args={[0.78, 0.78, 0.06, 28]} /></mesh>
    <mesh position={[0, 0.02, 0]} scale={[1, 0.28, 1]} material={M.jewel()}><sphereGeometry args={[0.55, 24, 12]} /></mesh>
    <mesh position={[0, 0.17, 0]} material={M.polish()}><cylinderGeometry args={[0.1, 0.1, 0.06, 10]} /></mesh>
  </group>
);
const Gear: React.FC<{ at: P2; y: number; r: number; teeth: number; turn?: number }> = ({ at, y, r, teeth, turn = 0 }) => {
  const g = useMemo(() => {
    const pts: P2[] = [];
    for (let i = 0; i < teeth; i++) for (const [k, rr] of [[0.1, r - 0.3], [0.3, r], [0.7, r], [0.9, r - 0.3]] as const) { const a = ((i + k) / teeth) * TAU; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z)));
    for (let i = 0; i < 4; i++) { const h = new THREE.Path(); h.absellipse(Math.cos(i * TAU / 4) * r * 0.5, Math.sin(i * TAU / 4) * r * 0.5, r * 0.2, r * 0.2, 0, TAU, true); s.holes.push(h); }
    return new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false, curveSegments: 10 }).rotateX(-Math.PI / 2);
  }, [r, teeth]);
  return (
    <group position={[at[0], y, at[1]]} rotation-y={turn}>
      <mesh geometry={g} material={M.brass()} castShadow receiveShadow />
      <mesh position={[0, 0.3, 0]} material={M.polish()} castShadow><cylinderGeometry args={[r * 0.2, r * 0.2, 0.6, 16]} /></mesh>
    </group>
  );
};

/** the 2 x 6 mm can of the crystal as it sits on the circuit: two leads to two pads */
const Can: React.FC = () => (
  <group position={[CRYSTAL.x, CRYSTAL.y, CRYSTAL.z]} rotation-y={CRYSTAL.turn}>
    <mesh rotation-z={-Math.PI / 2} geometry={useMemo(() => lathe([[0, 3], [0.7, 2.95], [0.95, 2.75], [1, 2.5], [1, -2.6], [1.04, -2.65], [1.04, -3], [0, -3]], 40), [])} material={M.polish()} castShadow receiveShadow />
    {[-0.45, 0.45].map((z) => (
      <group key={z}>
        <mesh position={[-3.7, -0.1, z]} rotation-z={Math.PI / 2} material={M.polish()} castShadow><cylinderGeometry args={[0.13, 0.13, 1.5, 8]} /></mesh>
        <mesh position={[-4.6, -0.93, z * 1.6]} material={M.polish()} receiveShadow><boxGeometry args={[1.3, 0.16, 0.8]} /></mesh>
      </group>
    ))}
  </group>
);

/** the movement in its case, seen from the back */
export const Movement: React.FC = () => {
  const g = useMemo(() => ({
    plateG: lathe([[11.5, TOP], [11.6, TOP - 0.1], [11.6, 5]], 120),
    board: plate(sector(3.1, 11.2, -112, -6), 0.5, 0.05),
    bridge: plate(sector(2.9, 11.1, 96, 166), 0.9, 0.12),
    stator: plate(sector(2.0, 5.2, -178, -118), 0.35, 0.05),
    lever: plate([[-10.6, -1.5], [-6.2, -1.1], [-5.4, 0], [-6.2, 1.1], [-10.6, 1.5]], 0.4, 0.05),
    clip: plate([[9.6, 8.4], [10.9, 6.6], [8.9, 5.6], [7.2, 7.0], [7.8, 8.2]], 0.3, 0.05),
    cell: lathe([[BATTERY.r - 0.5, BATTERY.top], [BATTERY.r - 0.15, BATTERY.top - 0.12], [BATTERY.r, BATTERY.top - 0.45], [BATTERY.r, 6.4]], 96),
    well: lathe([[BATTERY.r + 0.55, TOP + 0.06], [BATTERY.r, TOP + 0.06]], 64),
    coil: new THREE.CylinderGeometry(COIL.r, COIL.r, COIL.len, 36, 1).rotateZ(Math.PI / 2),
    cheek: new THREE.CylinderGeometry(COIL.r + 0.18, COIL.r + 0.18, 0.3, 36).rotateZ(Math.PI / 2),
    drop: new THREE.SphereGeometry(1.75, 32, 16, 0, TAU, 0, Math.PI / 2),
  }), []);
  const tracks: [number, number, number, number][] = [[2.6, -8.2, 5.6, 100], [4.4, -8.9, 3.0, -30], [6.4, -2.7, 4.2, 8], [1.8, -4.4, 2.6, 62], [8.9, -2.3, 2.4, -75]];
  return (
    <group scale={SCALE} position={[0, DROP, 0]}>
      <mesh geometry={g.plateG} material={M.brass()} receiveShadow castShadow />
      <mesh position={[0, TOP, 0]} rotation-x={-Math.PI / 2} material={M.gilt()} receiveShadow><circleGeometry args={[11.5, 96]} /></mesh>
      {/* circuit, chip under its black drop, crystal */}
      <mesh geometry={g.board} position={[0, TOP, 0]} material={M.board()} receiveShadow castShadow />
      {tracks.map(([x, z, l, a], i) => <mesh key={i} position={[x, TOP + 0.52, z]} rotation-y={a * RAD} material={M.gold()}><boxGeometry args={[l, 0.03, 0.28]} /></mesh>)}
      {[[1.2, -9.6], [9.9, -4.1], [5.0, -1.7], [9.3, -1.4]].map(([x, z], i) => <mesh key={i} position={[x!, TOP + 0.53, z!]} material={M.gold()}><cylinderGeometry args={[0.45, 0.45, 0.05, 16]} /></mesh>)}
      <mesh geometry={g.drop} position={[2.3, TOP + 0.45, -5.5]} scale={[1, 0.5, 1]} material={M.chip()} castShadow />
      <Can />
      {/* button cell and its clip */}
      <mesh geometry={g.well} position={[BATTERY.x, 0, BATTERY.z]} material={M.dark()} />
      <mesh geometry={g.cell} position={[BATTERY.x, 0, BATTERY.z]} material={M.steel()} castShadow receiveShadow />
      <mesh position={[BATTERY.x, BATTERY.top, BATTERY.z]} rotation-x={-Math.PI / 2} rotation-z={0.5} material={M.cell()} receiveShadow><circleGeometry args={[BATTERY.r - 0.5, 64]} /></mesh>
      <mesh geometry={g.clip} position={[0, BATTERY.top, 0]} material={M.steel()} castShadow />
      <Screw at={[9.5, 7.3]} y={BATTERY.top + 0.3} r={0.6} seed="clip" />
      {/* coil on its core, stator and rotor of the stepping motor */}
      <mesh geometry={g.stator} position={[0, TOP, 0]} material={M.core()} receiveShadow castShadow />
      <group position={[COIL.x, TOP + COIL.r + 0.25, COIL.z]} rotation-y={COIL.turn}>
        <mesh geometry={g.coil} material={M.copper()} castShadow receiveShadow />
        {[-1, 1].map((s) => <mesh key={s} geometry={g.cheek} position={[s * (COIL.len / 2 + 0.15), 0, 0]} material={M.plastic()} castShadow />)}
        <mesh position={[0, -COIL.r + 0.1, 0]} geometry={rbox(COIL.len + 4.4, 0.5, 1.7, 0.2)} material={M.core()} castShadow receiveShadow />
        {[-1, 1].map((s) => <Screw key={s} at={[s * (COIL.len / 2 + 1.35), 0]} y={-COIL.r + 0.35} r={0.6} seed={`coil${s}`} />)}
      </group>
      <mesh position={[-3.5, TOP + 0.45, -2.3]} material={M.dark()} castShadow><cylinderGeometry args={[0.85, 0.85, 0.5, 24]} /></mesh>
      <mesh position={[-3.5, TOP + 0.75, -2.3]} material={M.polish()}><cylinderGeometry args={[0.2, 0.2, 0.2, 12]} /></mesh>
      {/* the wheel train under its bridge */}
      <Gear at={[0, 0]} y={TOP + 0.1} r={2.7} teeth={30} />
      <Gear at={[-1.1, 3.4]} y={TOP + 0.4} r={2.0} teeth={22} turn={0.2} />
      <Gear at={[-0.6, 9.2]} y={TOP + 0.1} r={1.5} teeth={16} />
      <mesh geometry={g.bridge} position={[0, TOP, 0]} material={M.nickel()} castShadow receiveShadow />
      {([[-3.9, 3.3], [-6.4, 5.4], [-2.6, 7.2]] as P2[]).map((p, i) => <Jewel key={i} at={p} y={TOP + 0.92} />)}
      <Screw at={[-8.9, 3.4]} y={TOP + 0.9} seed="b1" /><Screw at={[-4.9, 9.2]} y={TOP + 0.9} seed="b2" /><Screw at={[-0.2, -1.2 + 12.4]} y={TOP - 0.05} r={0.5} seed="b3" />
      {/* stem and setting lever */}
      <mesh geometry={g.lever} position={[0, TOP + 0.4, 0]} material={M.steel()} castShadow receiveShadow />
      <mesh position={[-10.6, TOP + 0.55, 0]} rotation-z={Math.PI / 2} material={M.polish()} castShadow><cylinderGeometry args={[0.42, 0.42, 7.6, 12]} /></mesh>
      <Screw at={[-7.4, 0]} y={TOP + 0.4} r={0.55} seed="lv" />
    </group>
  );
};

/** steel case (back off), crown, lugs and a leather strap */
export const Case: React.FC = () => {
  const g = useMemo(() => ({
    body: lathe([[15.4, 4.6], [15.55, 7.4], [15.7, 7.6], [15.7, 9.7], [16.1, 10], [17.3, 10], [18.5, 9.3], [19.1, 7.6], [19.1, 3], [18.4, 1.1], [16.8, 0.3], [0, 0.3]], 160),
    thread: lathe([[15.72, 7.7], [15.72, 9.6]], 160),
    holder: lathe([[14.0, 5], [14.0, 7.55], [14.3, 7.75], [15.2, 7.75], [15.5, 7.5], [15.5, 5]], 120),
    crown: lathe([[0, 3.4], [2.3, 3.4], [2.6, 3.1], [2.6, 0.4], [2.3, 0], [1.2, 0], [1.2, -1.2]], 40).rotateZ(Math.PI / 2),
  }), []);
  const threadM = std("thread-ring", () => ({ map: canvasTex("abs30-threadring", 64, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#6f7479" : "#d5d9dc"; c.fillRect(0, i * 8, 64, 8); } }), roughness: 0.4, metalness: 0.9, side: THREE.DoubleSide }));
  const knurl = std("knurl", () => ({ map: canvasTex("abs30-knurl", 256, 16, (c) => { for (let i = 0; i < 32; i++) { c.fillStyle = i % 2 ? "#7f858b" : "#e3e6e8"; c.fillRect(i * 8, 0, 8, 16); } }), roughness: 0.3, metalness: 0.95 }));
  const body = M.steel(); body.side = THREE.DoubleSide;
  return (
    <group>
      <mesh geometry={g.body} material={body} castShadow receiveShadow />
      <mesh geometry={g.thread} material={threadM} />
      <mesh geometry={g.holder} material={M.plastic()} receiveShadow castShadow />
      <mesh geometry={g.crown} position={[-19.4, 5, 0]} material={knurl} castShadow receiveShadow />
      {[-1, 1].map((sz) => (
        <group key={sz}>
          {[-1, 1].map((sx) => <mesh key={sx} geometry={rbox(3.2, 6.4, 11, 1.4)} position={[sx * 11.1, 4.4, sz * 19.6]} rotation-x={sz * 0.16} material={body} castShadow receiveShadow />)}
          <mesh position={[0, 3.6, sz * 22.6]} rotation-z={Math.PI / 2} material={M.polish()}><cylinderGeometry args={[0.7, 0.7, 19.4, 12]} /></mesh>
          <Strap sz={sz} />
        </group>
      ))}
    </group>
  );
};
const Strap: React.FC<{ sz: number }> = ({ sz }) => {
  const stitches = useMemo(() => Array.from({ length: 38 }, (_, i) => 23.5 + i * 3.1), []);
  return (
    <group>
      <mesh geometry={rbox(18.6, 3.4, 7, 1.6)} position={[0, 3.4, sz * 23.6]} material={M.leather()} castShadow receiveShadow />
      <mesh geometry={rbox(18.6, 2.6, 130, 1.2)} position={[0, 1.6, sz * (26 + 65)]} material={M.leather()} castShadow receiveShadow />
      {stitches.map((z) => [-1, 1].map((sx) => <mesh key={`${z}${sx}`} position={[sx * 7.7, 2.93, sz * (z + 4)]} material={M.thread()}><boxGeometry args={[0.55, 0.25, 2.0]} /></mesh>))}
    </group>
  );
};

/** the bench: a cutting mat ruled every 5 and 10 mm, the screw-down case back, a pair of tweezers, two loose screws */
export const Bench: React.FC = () => {
  const back = useMemo(() => lathe([[0, 1.5], [13.5, 1.5], [15.6, 1.1], [17.2, 0.9], [17.5, 0.5], [17.5, 0]], 120), []);
  const blade = useMemo(() => plate([[0, -0.25], [38, -2.6], [118, -4.6], [122, -3.4], [122, 3.4], [118, 4.6], [38, 2.6], [0, 0.25]], 0.9, 0.2), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={M.mat()} receiveShadow><planeGeometry args={[600, 600]} /></mesh>
      <group position={[-19, 0, 62]}>
        <mesh geometry={back} material={M.steel()} castShadow receiveShadow />
        {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[Math.cos(i * TAU / 6 + 0.3) * 15.4, 1.12, Math.sin(i * TAU / 6 + 0.3) * 15.4]} rotation-y={-(i * TAU / 6 + 0.3)} material={M.dark()}><boxGeometry args={[1.6, 0.25, 2.2]} /></mesh>)}
      </group>
      {/* tweezers resting on the case, tips at the crystal */}
      <group position={[11.6, 10.6, -10.4]} rotation-y={47 * RAD}>
        <group rotation-z={0.052}><mesh geometry={blade} material={M.steel()} castShadow receiveShadow /></group>
        <group rotation-z={-0.03} rotation-y={-0.035} position={[0, -0.6, 0]}><mesh geometry={blade} material={M.steel()} castShadow receiveShadow /></group>
      </group>
      <Screw at={[24.5, 30]} y={0} r={0.9} seed="loose1" /><Screw at={[-25.5, -27]} y={0} r={0.9} seed="loose2" />
    </group>
  );
};

// ---- the close-up: the can cut open, lying on its circuit (can axis along x, middle at y = 1) ---------------------

export const FORK = { base: -2.0, crotch: -0.75, tip: 2.25, half: 0.56, gap: 0.2, tilt: 50 * RAD };
/** the fork's outline; `swing` bends both prongs apart (+) or together (-), as the real crystal flexes */
const forkShape = (swing: number, prongsOnly = false) => {
  const { base, crotch, tip, half, gap } = FORK, L = tip - crotch, N = 14;
  const d = (x: number) => swing * Math.pow(Math.max(0, x - crotch) / L, 1.8);
  const pts: THREE.Vector2[] = [];
  const x0 = base;
  const prong = (s: number) => {
    const o: THREE.Vector2[] = [];
    for (let i = 0; i <= N; i++) { const x = crotch + (L * i) / N; o.push(new THREE.Vector2(x, s * (half + d(x)))); }
    for (let i = N; i >= 0; i--) { const x = crotch + (L * i) / N; o.push(new THREE.Vector2(x, s * (gap + d(x)))); }
    return o;
  };
  if (prongsOnly) return [new THREE.Shape(prong(1)), new THREE.Shape(prong(-1).reverse())];
  pts.push(new THREE.Vector2(x0, half), ...prong(1), ...prong(-1).reverse(), new THREE.Vector2(x0, -half));
  return [new THREE.Shape(pts)];
};
const forkGeo = (swing: number, prongsOnly: boolean, thick: number) => new THREE.ExtrudeGeometry(forkShape(swing, prongsOnly), { depth: thick, bevelEnabled: false }).translate(0, 0, -thick / 2).rotateX(-Math.PI / 2);

/** the swing drawn in the picture (mm at the tips; the real one is far smaller than the eye could see) */
export const SWING = 0.24;
export const CutCrystal: React.FC = () => {
  const g = useMemo(() => {
    const wall: P2[] = [[1, -2.6], [1, 2.5], [0.95, 2.75], [0.7, 2.95], [0, 3]];
    const keep = [20 * RAD, 232 * RAD] as const;
    const section = new THREE.Shape([[0.84, -2.6], [1, -2.6], [1, 2.5], [0.95, 2.75], [0.7, 2.95], [0, 3], [0, 2.84], [0.62, 2.8], [0.82, 2.62], [0.84, 2.4]].map(([r, y]) => new THREE.Vector2(r, y)));
    const face = (phi: number) => new THREE.ShapeGeometry(section).rotateY(phi - Math.PI / 2);
    return {
      outer: lathe(wall, 64, keep[0], keep[1]).rotateZ(-Math.PI / 2),
      inner: lathe(wall.map(([r, y]) => [Math.max(0, r - 0.16), y > 2.6 ? y - 0.16 : y] as P2), 64, keep[0], keep[1]).rotateZ(-Math.PI / 2),
      faces: [face(keep[0]), face(keep[0] + keep[1])].map((f) => f.rotateZ(-Math.PI / 2)),
      plug: lathe([[0, -2.2], [0.82, -2.2], [0.82, -2.6], [1.04, -2.62], [1.04, -3], [0, -3]], 48).rotateZ(-Math.PI / 2),
      fork: forkGeo(0, false, 0.13),
      ghosts: [SWING, -SWING * 0.55].map((s) => forkGeo(s, true, 0.1)),
      plating: forkGeo(0, true, 0.15).scale(0.93, 1, 0.8),
    };
  }, []);
  const out = M.polish(); out.side = THREE.DoubleSide;
  return (
    <group position={[0, 1, 0]}>
      <mesh geometry={g.outer} material={out} castShadow receiveShadow />
      <mesh geometry={g.inner} material={M.canIn()} receiveShadow />
      {g.faces.map((f, i) => <mesh key={i} geometry={f} material={M.cut()} />)}
      <mesh geometry={g.plug} material={M.glass()} castShadow />
      <mesh position={[-2.82, 0, 0]} rotation-z={Math.PI / 2} material={M.polish()}><cylinderGeometry args={[1.045, 1.045, 0.38, 48, 1, true]} /></mesh>
      {/* the fork on its two leads */}
      <group rotation-x={FORK.tilt}>
        <mesh geometry={g.fork} material={M.quartz()} castShadow />
        <mesh geometry={g.plating} material={M.gold()} />
        {g.ghosts.map((f, i) => <mesh key={i} geometry={f} material={M.ghost()} />)}
        <mesh position={[FORK.base + 0.38, 0.09, 0.3]} scale={[1, 0.4, 1]} material={M.core()}><sphereGeometry args={[0.24, 16, 10]} /></mesh>
        <mesh position={[FORK.base + 0.38, 0.09, -0.3]} scale={[1, 0.4, 1]} material={M.core()}><sphereGeometry args={[0.24, 16, 10]} /></mesh>
        {[-0.3, 0.3].map((z) => <mesh key={z} position={[-2.3, 0.1, z]} rotation-z={Math.PI / 2} material={M.polish()}><cylinderGeometry args={[0.085, 0.085, 1.5, 10]} /></mesh>)}
      </group>
      {/* leads out of the glass seal, bent down to the solder pads */}
      {[-0.42, 0.42].map((z) => (
        <group key={z}>
          <mesh position={[-3.65, 0, z]} rotation-z={Math.PI / 2} material={M.polish()} castShadow><cylinderGeometry args={[0.11, 0.11, 1.4, 10]} /></mesh>
          <mesh position={[-4.5, -0.47, z]} rotation-z={0.62} material={M.polish()} castShadow><cylinderGeometry args={[0.11, 0.11, 1.2, 10]} /></mesh>
          <mesh position={[-5.0, -0.93, z * 1.5]} material={M.gold()} receiveShadow><boxGeometry args={[1.5, 0.1, 0.62]} /></mesh>
          <mesh position={[-4.95, -0.9, z * 1.5]} scale={[1, 0.35, 0.8]} material={M.polish()}><sphereGeometry args={[0.38, 16, 10]} /></mesh>
        </group>
      ))}
    </group>
  );
};
/** the circuit under it: green board, gold tracks, the edge of the chip's black drop */
export const Board: React.FC = () => (
  <group>
    <mesh rotation-x={-Math.PI / 2} material={M.board()} receiveShadow><planeGeometry args={[80, 80]} /></mesh>
    {([[-7.4, 0.63, 4, 0], [-7.4, -0.63, 4, 0], [2.5, -2.6, 9, 14], [-3, 2.9, 12, -6], [5.6, 2.2, 5, 40]] as const).map(([x, z, l, a], i) => <mesh key={i} position={[x, 0.03, z]} rotation-y={a * RAD} material={M.gold()} receiveShadow><boxGeometry args={[l, 0.05, 0.3]} /></mesh>)}
    <mesh position={[5.4, 0, -4.6]} scale={[1, 0.45, 1]} material={M.chip()} castShadow><sphereGeometry args={[3, 40, 20, 0, TAU, 0, Math.PI / 2]} /></mesh>
  </group>
);
