// The Ariane 5 flight 501 world (units: metres). Ariane 5 as it flew in June 1996 (simplified from the real vehicle):
// a white main stage with one Vulcain engine, two long solid boosters with dark nose cones, the equipment bay ring on top
// of the main stage (the flight computer and the two inertial reference systems inside), the upper stage and the ogive
// nose fairing with the four Cluster satellites. Ariane 4 (slimmer, four small strap-ons) for the comparison beats.
// Places: the ELA-3 pad at Kourou on the jungle coast (launch table, lightning masts, water tower), the ground seen from
// the climb (a painted coast: sea, mangroves, savanna, jungle, the launch site), the equipment bay set (cut open),
// the integration hall, the mangrove swamp with the wreckage. Pure functions of the frame; figures come in as props.
import React, { useMemo } from "react";
import { canvasTexture, glow, rnd, Wire, type V3 } from "../../three/index";
import { Plume } from "../../three/daylight/rocket";

const TAU = Math.PI * 2;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const sh = { castShadow: true, receiveShadow: true } as const;

const DOUBLE = 2; // three's DoubleSide
type Tex = ReturnType<typeof canvasTexture>;
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]): Tex {
  const t = canvasTexture(`ar501-${key}`, w, h, draw);
  if (repeat && t.repeat.x !== repeat[0]) { t.wrapS = 1000; t.wrapT = 1000; t.repeat.set(repeat[0], repeat[1]); t.needsUpdate = true; } // 1000 = RepeatWrapping
  return t;
}
/** mix two #rrggbb colours */
export function mixHex(a: string, b: string, k: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((x, i) => Math.round(x + (pb[i]! - x) * clamp01(k)).toString(16).padStart(2, "0")).join("")}`;
}

// ---------------------------------------------------------------- Ariane 5
/** proportions (m): main stage 5.4 m wide, boosters 3 m, equipment bay ring, ogive fairing */
export const A5 = { coreR: 2.7, coreTop: 30.5, bayTop: 32.2, upperTop: 34.4, fairBase: 34.4, fairCyl: 42.5, top: 51,
  bR: 1.5, bX: 4.45, bBase: -1.2, bTop: 27.5, bNose: 31.5, vulcan: 1.05 };
/** the bay ring's centre on the rocket */
export const BAY_Y = (A5.coreTop + A5.bayTop) / 2;

/** the main stage skin: white with panel lines, a dark band at the top, ARIANE 5 down one side */
const coreTex = () => canvasTex("a5-core", 1024, 2048, (g) => {
  g.fillStyle = "#eef0ee"; g.fillRect(0, 0, 1024, 2048);
  for (let i = 0; i < 400; i++) {
    g.globalAlpha = 0.04 + rnd("a5c", i) * 0.05;
    g.fillStyle = rnd("a5cc", i) > 0.5 ? "#c7ccd0" : "#ffffff";
    g.fillRect(rnd("a5cx", i) * 1024, rnd("a5cy", i) * 2048, 30 + rnd("a5cw", i) * 90, 6 + rnd("a5ch", i) * 14);
  }
  g.globalAlpha = 0.55; g.strokeStyle = "#8f959a"; g.lineWidth = 3;
  for (let y = 128; y < 2048; y += 256) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  for (let x = 0; x < 1024; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 2048); g.stroke(); }
  g.globalAlpha = 1;
  // the name, vertical, on the side facing the camera (u ≈ 0.25 faces +z on a three cylinder)
  for (const cx of [0, 1024]) {
    g.save(); g.translate(cx, 1050); g.rotate(-Math.PI / 2);
    g.fillStyle = "#13233f"; g.font = "bold 190px Anton, Poppins, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("ARIANE 5", 0, 0);
    g.restore();
  }
  g.fillStyle = "#1c2530"; g.fillRect(0, 0, 1024, 46);
  const grd = g.createLinearGradient(0, 1700, 0, 2048);
  grd.addColorStop(0, "rgba(90,80,70,0)"); grd.addColorStop(1, "rgba(90,80,70,0.35)");
  g.fillStyle = grd; g.fillRect(0, 1700, 1024, 348);
});
/** the boosters: off-white segmented casings with dark joints */
const boosterTex = () => canvasTex("a5-booster", 512, 2048, (g) => {
  g.fillStyle = "#e4e3dc"; g.fillRect(0, 0, 512, 2048);
  for (let i = 0; i < 260; i++) {
    g.globalAlpha = 0.05 + rnd("a5b", i) * 0.05; g.fillStyle = rnd("a5bc", i) > 0.5 ? "#bdbcb4" : "#ffffff";
    g.fillRect(rnd("a5bx", i) * 512, rnd("a5by", i) * 2048, 20 + rnd("a5bw", i) * 60, 4 + rnd("a5bh", i) * 10);
  }
  g.globalAlpha = 0.8; g.fillStyle = "#6b6e70";
  for (let y = 300; y < 2048; y += 420) g.fillRect(0, y, 512, 14);
  g.globalAlpha = 1;
});
const fairTex = () => canvasTex("a5-fair", 1024, 1024, (g) => {
  g.fillStyle = "#f2f3f1"; g.fillRect(0, 0, 1024, 1024);
  g.globalAlpha = 0.5; g.strokeStyle = "#9aa0a5"; g.lineWidth = 3;
  for (let x = 0; x < 1024; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); }
  g.globalAlpha = 1;
  g.fillStyle = "#1f3f8f"; g.font = "bold 120px Poppins, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("esa", 256, 700);
});

export type RocketState = {
  f: number;                 // the kit frame (flame flicker)
  flame?: number;            // 0..1 booster + main engine flames
  steam?: number;            // venting on the pad
  glass?: number;            // the fairing see-through (the satellites)
  ring?: number;             // the bay ring glowing (where the brain is)
  amber?: number;            // the ring amber (the trap)
  green?: number;            // the ring green (fixed)
  sep?: number;              // 0..1 the boosters torn away
  swing?: number;            // 0..1 the nozzles at full deflection
  wiggle?: number;           // small steering moves (0..1 amount)
  parts?: Record<string, number>; // boosters / core / upper / fairing highlighted
  sats?: number;             // the satellites' tags lit
  strain?: number;           // the booster struts red
  gone?: boolean;            // nothing (after the break-up)
};

const Nozzle: React.FC<{ r: number; h: number; tilt?: number; dir?: number }> = ({ r, h, tilt = 0, dir = 0 }) => (
  <group rotation={[Math.sin(dir) * tilt, 0, Math.cos(dir) * tilt]}>
    <mesh position={[0, -h / 2, 0]} castShadow><cylinderGeometry args={[r * 0.42, r, h, 28, 1, true]} /><meshStandardMaterial color="#3a3836" roughness={0.42} metalness={0.85} side={DOUBLE} /></mesh>
    <mesh position={[0, -h * 0.02, 0]}><cylinderGeometry args={[r * 0.46, r * 0.42, h * 0.08, 20]} /><meshStandardMaterial color="#6a6c6f" roughness={0.4} metalness={0.8} /></mesh>
  </group>
);

/** Ariane 5 with its base (the main stage's bottom) at y=0. */
export const Ariane5: React.FC<RocketState> = ({ f, flame = 0, steam = 0, glass = 0, ring = 0, amber = 0, green = 0, sep = 0, swing = 0, wiggle = 0, parts = {}, sats = 0, strain = 0, gone }) => {
  const g = clamp01(glass);
  const hi = (k?: number) => (k && k > 0.01 ? k : 0);
  const core = <meshStandardMaterial map={coreTex()} roughness={0.5} metalness={0.08} emissive="#ffb000" emissiveIntensity={0.35 * hi(parts.core)} />;
  const boost = <meshStandardMaterial map={boosterTex()} roughness={0.6} metalness={0.05} emissive="#ffb000" emissiveIntensity={0.35 * hi(parts.boosters)} />;
  const fairM = (tex: boolean) => <meshStandardMaterial map={tex ? fairTex() : null} color={tex ? "#ffffff" : "#f2f3f1"} roughness={0.45} metalness={0.05} side={DOUBLE} transparent={g > 0.01} opacity={1 - 0.8 * g} depthWrite={g < 0.5} emissive="#ffb000" emissiveIntensity={0.35 * hi(parts.fairing)} />;
  const wig = wiggle > 0 ? Math.sin(f * 0.21) * 0.06 * wiggle : 0;
  const tilt = swing * 0.42 + wig;
  const ringC = amber > 0.01 ? "#ffb000" : green > 0.01 ? "#39ff9a" : "#9fd3ff";
  const ringK = Math.max(ring, amber, green);
  // the ogive nose as stacked frustums
  const ogive = useMemo(() => {
    const L = A5.top - A5.fairCyl, n = 14, out: { y: number; r0: number; r1: number; h: number }[] = [];
    const rad = (u: number) => A5.coreR * Math.sqrt(Math.max(0, 1 - u * u));
    for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n; out.push({ y: A5.fairCyl + L * (u0 + u1) / 2, r0: rad(u0), r1: Math.max(0.05, rad(u1)), h: L / n }); }
    return out;
  }, []);
  if (gone) return null;
  return (
    <group>
      {/* the main stage */}
      <mesh position={[0, A5.coreTop / 2, 0]} {...sh}><cylinderGeometry args={[A5.coreR, A5.coreR, A5.coreTop, 64]} />{core}</mesh>
      <mesh position={[0, -0.3, 0]}><cylinderGeometry args={[A5.coreR * 0.9, A5.coreR, 0.6, 48]} /><meshStandardMaterial color="#55585b" roughness={0.5} metalness={0.7} /></mesh>
      <group position={[0, -0.6, 0]}>
        <Nozzle r={A5.vulcan} h={2.6} tilt={tilt * 0.8} dir={0.5} />
        <group position={[0, -2.6, 0]} rotation={[Math.sin(0.5) * tilt * 0.8, 0, Math.cos(0.5) * tilt * 0.8]}><Plume f={f} k={flame} r={0.95} len={26} seed="vulcain" blue /></group>
      </group>
      {/* the equipment bay ring and the upper stage */}
      <mesh position={[0, BAY_Y, 0]} {...sh}><cylinderGeometry args={[A5.coreR, A5.coreR, A5.bayTop - A5.coreTop, 64]} /><meshStandardMaterial color="#c9ccd0" roughness={0.35} metalness={0.6} emissive={ringC} emissiveIntensity={1.6 * ringK} /></mesh>
      {ringK > 0.02 && <mesh position={[0, BAY_Y, 0]} material={glow(ringC, Math.round(0.35 * ringK * 10) / 10)}><cylinderGeometry args={[A5.coreR + 0.12, A5.coreR + 0.12, A5.bayTop - A5.coreTop + 0.2, 48, 1, true]} /></mesh>}
      <mesh position={[0, (A5.bayTop + A5.upperTop) / 2, 0]} {...sh}><cylinderGeometry args={[A5.coreR, A5.coreR, A5.upperTop - A5.bayTop, 48]} /><meshStandardMaterial color="#e9eae6" roughness={0.5} metalness={0.1} emissive="#ffb000" emissiveIntensity={0.35 * hi(parts.upper)} /></mesh>
      {/* the fairing */}
      <mesh position={[0, (A5.fairBase + A5.fairCyl) / 2, 0]} castShadow={g < 0.5}><cylinderGeometry args={[A5.coreR, A5.coreR, A5.fairCyl - A5.fairBase, 64, 1, g > 0.3]} />{fairM(true)}</mesh>
      {ogive.map((o, i) => <mesh key={i} position={[0, o.y, 0]} castShadow={g < 0.5}><cylinderGeometry args={[o.r1, o.r0, o.h + 0.01, 48, 1, g > 0.3]} />{fairM(false)}</mesh>)}
      {/* the four Cluster satellites, two pairs stacked */}
      {g > 0.05 && [0, 1].map((lvl) => [-1, 1].map((s) => (
        <group key={`${lvl}${s}`} position={[s * 1.25, A5.fairBase + 1.6 + lvl * 3.4, 0]}>
          <mesh><cylinderGeometry args={[1.05, 1.05, 1.0, 24]} /><meshStandardMaterial color="#c9962e" roughness={0.25} metalness={0.9} emissive="#a06a10" emissiveIntensity={0.25 + 0.6 * sats} /></mesh>
          <mesh position={[0, 0.62, 0]}><cylinderGeometry args={[0.12, 0.12, 0.25, 10]} /><meshStandardMaterial color="#8d9196" metalness={0.8} roughness={0.4} /></mesh>
        </group>
      )))}
      {/* the boosters */}
      {[1, -1].map((s) => {
        const k = clamp01(sep);
        const out = k * 9, drop = k * k * 22, rot = k * 1.1;
        return (
          <group key={s} position={[s * (A5.bX + out), A5.bBase - drop, 0]} rotation={[0, 0, -s * rot]}>
            <mesh position={[0, (A5.bTop - A5.bBase) / 2, 0]} {...sh}><cylinderGeometry args={[A5.bR, A5.bR, A5.bTop - A5.bBase, 40]} />{boost}</mesh>
            <mesh position={[0, A5.bTop - A5.bBase + (A5.bNose - A5.bTop) / 2, 0]} {...sh}><coneGeometry args={[A5.bR, A5.bNose - A5.bTop, 40]} /><meshStandardMaterial color="#2b2e33" roughness={0.5} metalness={0.3} /></mesh>
            <mesh position={[0, -0.3, 0]}><cylinderGeometry args={[A5.bR * 0.92, A5.bR, 0.6, 32]} /><meshStandardMaterial color="#55585b" roughness={0.5} metalness={0.7} /></mesh>
            <group position={[0, -0.6, 0]}>
              <Nozzle r={1.25} h={3.2} tilt={tilt} dir={s > 0 ? 0.3 : 0.7} />
              <group position={[0, -3.2, 0]} rotation={[Math.sin(s > 0 ? 0.3 : 0.7) * tilt, 0, Math.cos(s > 0 ? 0.3 : 0.7) * tilt]}><Plume f={f} k={flame * (1 - 0.6 * k)} r={1.2} len={34} seed={`eap${s}`} /></group>
            </group>
          </group>
        );
      })}
      {/* the struts between the boosters and the main stage */}
      {sep < 0.05 && [1, -1].flatMap((s) => [3, 24].map((y) => (
        <mesh key={`${s}${y}`} position={[s * (A5.coreR + 0.4), y, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.9, 10]} />
          <meshStandardMaterial color={strain > 0.05 ? "#ff3b30" : "#6b6e70"} emissive="#ff2a1a" emissiveIntensity={2 * strain} roughness={0.4} metalness={0.7} />
        </mesh>
      )))}
      {/* steam venting on the pad */}
      {steam > 0.02 && Array.from({ length: 10 }, (_, i) => {
        const u = ((f * 0.6 + i * 13) % 120) / 120;
        const y = 8 + i * 2.4 + u * 4, s = 0.6 + u * 2.4;
        return <mesh key={i} position={[(i % 2 ? 1 : -1) * (A5.coreR + 0.4 + u * 3), y, 0.6]} scale={[s, s * 0.7, s]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#f4f6f7" transparent opacity={0.35 * steam * (1 - u)} depthWrite={false} roughness={1} /></mesh>;
      })}
    </group>
  );
};

/** Ariane 4 (simplified): a slimmer, taller core with four small strap-on boosters and a white fairing. */
export const Ariane4: React.FC<{ f: number; flame?: number; label?: boolean }> = ({ f, flame = 0 }) => {
  const core = <meshStandardMaterial color="#eceee9" roughness={0.5} metalness={0.08} />;
  const R = 1.9;
  return (
    <group>
      <mesh position={[0, 14, 0]} {...sh}><cylinderGeometry args={[R, R, 28, 48]} />{core}</mesh>
      <mesh position={[0, 31, 0]} {...sh}><cylinderGeometry args={[1.3, R, 6, 40]} />{core}</mesh>
      <mesh position={[0, 37, 0]} {...sh}><cylinderGeometry args={[1.95, 1.3, 6, 40]} />{core}</mesh>
      <mesh position={[0, 43, 0]} {...sh}><coneGeometry args={[1.95, 6, 40]} />{core}</mesh>
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * TAU + Math.PI / 4;
        return (
          <group key={i} position={[Math.cos(a) * (R + 0.8), 0, Math.sin(a) * (R + 0.8)]}>
            <mesh position={[0, 7, 0]} {...sh}><cylinderGeometry args={[0.6, 0.6, 14, 20]} /><meshStandardMaterial color="#d8d6ce" roughness={0.55} /></mesh>
            <mesh position={[0, 15, 0]}><coneGeometry args={[0.6, 2, 20]} /><meshStandardMaterial color="#2b2e33" roughness={0.5} /></mesh>
            <group position={[0, -0.3, 0]}><Plume f={f} k={flame} r={0.5} len={14} seed={`a4b${i}`} /></group>
          </group>
        );
      })}
      <mesh position={[0, 25.5, 0]}><cylinderGeometry args={[R + 0.05, R + 0.05, 1, 40]} /><meshStandardMaterial color="#1c2530" roughness={0.5} /></mesh>
      <group position={[0, -0.5, 0]}><Plume f={f} k={flame} r={1.2} len={20} seed="a4c" /></group>
    </group>
  );
};

// ---------------------------------------------------------------- the pad at Kourou
const jungleTex = () => canvasTex("kr-jungle", 1024, 1024, (g) => {
  g.fillStyle = "#26402a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) {
    const x = rnd("jx", i) * 1024, y = rnd("jy", i) * 1024, r = 6 + rnd("jr", i) * 22;
    g.globalAlpha = 0.35 + rnd("ja", i) * 0.4;
    g.fillStyle = ["#1d3322", "#2f5133", "#3d6a3c", "#1a2b1c", "#4a7a45"][Math.floor(rnd("jc", i) * 5)]!;
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}, [40, 40]);
const concreteTex = () => canvasTex("kr-concrete", 512, 512, (g) => {
  g.fillStyle = "#8d8f8c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1500; i++) { g.globalAlpha = 0.08 + rnd("cc", i) * 0.1; g.fillStyle = rnd("ccc", i) > 0.5 ? "#6d6f6c" : "#a9aba7"; g.fillRect(rnd("ccx", i) * 512, rnd("ccy", i) * 512, 3 + rnd("ccw", i) * 10, 3 + rnd("cch", i) * 10); }
  g.globalAlpha = 0.5; g.strokeStyle = "#5f615e"; g.lineWidth = 2;
  for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(512, x); g.stroke(); }
  g.globalAlpha = 1;
}, [8, 8]);

/** A lightning mast: a tall lattice-like pole with a rod on top. */
const Mast: React.FC<{ at: V3; h: number }> = ({ at, h }) => (
  <group position={at}>
    <mesh position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.35, 0.7, h, 8]} /><meshStandardMaterial color="#c8c9c4" roughness={0.6} metalness={0.4} /></mesh>
    {Array.from({ length: Math.floor(h / 8) }, (_, i) => <mesh key={i} position={[0, 4 + i * 8, 0]}><torusGeometry args={[0.6, 0.08, 6, 12]} /><meshStandardMaterial color="#c0392b" roughness={0.6} /></mesh>)}
    <mesh position={[0, h + 4, 0]}><cylinderGeometry args={[0.05, 0.12, 8, 6]} /><meshStandardMaterial color="#9fa3a6" metalness={0.7} roughness={0.4} /></mesh>
    <mesh position={[0, h + 0.2, 0]} material={glow("#ff3b30", 0.9)}><sphereGeometry args={[0.25, 8, 6]} /></mesh>
  </group>
);

/** A tropical tree (low-poly): a trunk and two canopy blobs. */
const Tree: React.FC<{ at: V3; s: number; c: string }> = ({ at, s, c }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 2, 0]}><cylinderGeometry args={[0.15, 0.22, 4, 6]} /><meshStandardMaterial color="#4a3a2a" roughness={1} /></mesh>
    <mesh position={[0, 4.6, 0]} scale={[2.4, 1.6, 2.4]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={c} roughness={0.95} /></mesh>
    <mesh position={[0.8, 4.1, 0.5]} scale={[1.6, 1.1, 1.6]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color={c} roughness={0.95} /></mesh>
  </group>
);

/** The ELA-3-style pad: concrete apron, the launch table over its flame ducts, four lightning masts, a water tower,
 * roads, the jungle round it and the sea to the north-east. The rocket stands at the origin on the table (y = PAD_Y). */
export const PAD_Y = 6;
export const PadWorld: React.FC<{ f: number; ghost?: number; equator?: number; spin?: number; hold?: number }> = ({ f, ghost = 0, equator = 0, spin = 0 }) => {
  const trees = useMemo(() => Array.from({ length: 140 }, (_, i) => {
    const a = rnd("ta", i) * TAU, d = 90 + rnd("td", i) * 260;
    return { at: [Math.cos(a) * d, 0, Math.sin(a) * d] as V3, s: 1.6 + rnd("ts", i) * 1.6, c: ["#2f5133", "#3d6a3c", "#26432b", "#4a7a45"][i % 4]! };
  }), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow><planeGeometry args={[4000, 4000]} /><meshStandardMaterial map={jungleTex()} roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[700, 0.02, -1700]}><planeGeometry args={[6000, 1800]} /><meshStandardMaterial color="#2c5a73" roughness={0.25} metalness={0.2} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow><circleGeometry args={[70, 48]} /><meshStandardMaterial map={concreteTex()} roughness={0.9} /></mesh>
      {[[0, 1], [1, 0]].map(([dx, dz], i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[dx! * 300, 0.04, dz! * 300]}><planeGeometry args={[dx ? 600 : 10, dz ? 600 : 10]} /><meshStandardMaterial color="#5e605d" roughness={0.9} /></mesh>)}
      {/* the launch table over its flame ducts */}
      <mesh position={[0, PAD_Y / 2, 0]} {...sh}><boxGeometry args={[22, PAD_Y, 16]} /><meshStandardMaterial color="#5b5e60" roughness={0.75} metalness={0.3} /></mesh>
      {[-1, 0, 1].map((s) => <mesh key={s} position={[s * 4.45 * (s ? 1 : 0), PAD_Y + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[s ? 1.8 : 2.2, 24]} /><meshStandardMaterial color="#121314" roughness={1} /></mesh>)}
      <mesh position={[0, 1.6, 14]} rotation={[0.25, 0, 0]}><boxGeometry args={[14, 3, 12]} /><meshStandardMaterial color="#3b3d3e" roughness={0.9} /></mesh>
      {/* the umbilical mast beside the rocket */}
      <group position={[-12, PAD_Y, -3]}>
        <mesh position={[0, 20, 0]} castShadow><boxGeometry args={[3.2, 40, 3.2]} /><meshStandardMaterial color="#9a9c98" roughness={0.6} metalness={0.5} wireframe={false} /></mesh>
        {[10, 22, 32].map((y) => <mesh key={y} position={[4.4, y, 3]}><boxGeometry args={[6.4, 0.5, 0.5]} /><meshStandardMaterial color="#c0392b" roughness={0.6} /></mesh>)}
      </group>
      {[[-40, -40], [40, -40], [-40, 40], [40, 40]].map(([x, z], i) => <Mast key={i} at={[x!, 0, z!]} h={70} />)}
      {/* the water tower */}
      <group position={[110, 0, -60]}>
        {[[-3, -3], [3, -3], [-3, 3], [3, 3]].map(([x, z], i) => <mesh key={i} position={[x!, 18, z!]}><cylinderGeometry args={[0.35, 0.35, 36, 6]} /><meshStandardMaterial color="#b7b9b4" metalness={0.5} roughness={0.5} /></mesh>)}
        <mesh position={[0, 40, 0]} {...sh}><cylinderGeometry args={[7, 7, 9, 28]} /><meshStandardMaterial color="#d9dad5" roughness={0.6} /></mesh>
      </group>
      {trees.map((tr, i) => <Tree key={i} at={tr.at} s={tr.s} c={tr.c} />)}
      {/* a ghost of Ariane 4 beside the rocket (r-new) */}
      {ghost > 0.02 && (
        <group position={[16, PAD_Y, 6]}>
          <mesh position={[0, 24, 0]}><cylinderGeometry args={[1.9, 1.9, 48, 32, 1, true]} /><meshBasicMaterial color="#7fc8ff" transparent opacity={0.22 * ghost} depthWrite={false} side={DOUBLE} /></mesh>
          <mesh position={[0, 24, 0]}><cylinderGeometry args={[1.95, 1.95, 48, 32, 8, true]} /><meshBasicMaterial color="#7fc8ff" wireframe transparent opacity={0.5 * ghost} /></mesh>
        </group>
      )}
      {/* the equator, dashed across the sea, and the Earth's spin arrow */}
      {equator > 0.02 && Array.from({ length: 30 }, (_, i) => i / 30 < equator ? <mesh key={i} position={[-1200 + i * 90, 1, -900]} material={glow("#ffb000", 0.9)}><boxGeometry args={[50, 2, 6]} /></mesh> : null)}
      {spin > 0.02 && <mesh position={[-400 + 800 * spin, 30, -600]} rotation={[0, 0, -Math.PI / 2]} material={glow("#39ff9a", 0.9)}><coneGeometry args={[16, 40, 16]} /></mesh>}
    </group>
  );
};

// ---------------------------------------------------------------- the ground seen from the climb
/** The coast round Kourou, painted once: the sea to the north-east, a mangrove band, savanna, jungle, rivers and the
 * launch site's clearing at the centre (the pad at the origin). 1 px = 10 m; the plane is 40 km a side. */
const coastTex = () => canvasTex("kr-coast", 4096, 4096, (g) => {
  const S = 4096;
  g.fillStyle = "#2a4a2c"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) {
    const x = rnd("gx", i) * S, y = rnd("gy", i) * S, r = 6 + rnd("gr", i) * 40;
    g.globalAlpha = 0.25 + rnd("ga", i) * 0.35;
    g.fillStyle = ["#1f3a22", "#35583a", "#3f6a3d", "#5d7a4a", "#2a4a2c"][Math.floor(rnd("gc", i) * 5)]!;
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  // savanna patches
  for (let i = 0; i < 60; i++) {
    const x = rnd("sx", i) * S, y = S * 0.35 + rnd("sy", i) * S * 0.5, r = 60 + rnd("sr", i) * 160;
    g.globalAlpha = 0.45; g.fillStyle = "#8a8a52";
    g.beginPath(); g.ellipse(x, y, r * 1.6, r, rnd("so", i) * 3, 0, TAU); g.fill();
  }
  // the sea (north-east: top-right) behind a wavy coastline, with a mangrove band
  g.globalAlpha = 1;
  const coast = (x: number) => S * 0.32 - x * 0.18 + 40 * Math.sin(x * 0.01) + 20 * Math.sin(x * 0.037);
  g.fillStyle = "#3e5f3a";
  g.beginPath(); g.moveTo(0, 0);
  for (let x = 0; x <= S; x += 16) g.lineTo(x, coast(x) + 120);
  g.lineTo(S, 0); g.closePath(); g.fill();
  g.fillStyle = "#6b6a4a";
  g.beginPath(); g.moveTo(0, 0);
  for (let x = 0; x <= S; x += 16) g.lineTo(x, coast(x) + 18);
  g.lineTo(S, 0); g.closePath(); g.fill();
  const sea = g.createLinearGradient(0, 0, 0, S * 0.35);
  sea.addColorStop(0, "#1c4a66"); sea.addColorStop(1, "#4a7a7a");
  g.fillStyle = sea;
  g.beginPath(); g.moveTo(0, 0);
  for (let x = 0; x <= S; x += 16) g.lineTo(x, coast(x));
  g.lineTo(S, 0); g.closePath(); g.fill();
  // rivers
  g.strokeStyle = "#3a5f6a"; g.lineWidth = 10; g.globalAlpha = 0.9;
  for (const [x0, w] of [[S * 0.22, 1], [S * 0.7, 1.4]] as [number, number][]) {
    g.beginPath(); g.moveTo(x0, coast(x0));
    for (let y = coast(x0); y < S; y += 30) g.lineTo(x0 + 60 * Math.sin(y * 0.006) * w + (y - coast(x0)) * 0.05, y);
    g.stroke();
  }
  // the launch site: a clearing, roads, the pads
  g.globalAlpha = 1;
  g.fillStyle = "#8c8a78"; g.beginPath(); g.arc(S / 2, S / 2, 26, 0, TAU); g.fill();
  g.strokeStyle = "#a8a594"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(S / 2 - 900, S / 2 + 700); g.stroke();
  g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(S / 2 + 400, S / 2 + 900); g.stroke();
  // the town far to the west
  for (let i = 0; i < 300; i++) { g.fillStyle = rnd("tc", i) > 0.5 ? "#c9c3b4" : "#a39a8a"; g.fillRect(S * 0.12 + rnd("tx", i) * 260, coast(S * 0.12) + 140 + rnd("ty", i) * 200, 6, 6); }
});

/** The ground for the climbing shots: the coast plane and a hazy horizon; `area` 0..1 outlines the debris field in red. */
export const Ground: React.FC<{ area?: number; dark?: number }> = ({ area = 0, dark = 0 }) => {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40960, 40960]} /><meshStandardMaterial map={coastTex()} roughness={1} color={mixHex("#ffffff", "#888888", dark)} /></mesh>
      {area > 0.02 && (
        <group position={[1400, 4, 600]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh material={glow("#ff3b30", Math.round(0.25 * area * 10) / 10)}><circleGeometry args={[1900, 48, 0, TAU * area]} /></mesh>
          <mesh material={glow("#ff3b30", 0.9)}><ringGeometry args={[1880, 1960, 64, 1, 0, TAU * area]} /></mesh>
        </group>
      )}
    </group>
  );
};

/** A billowing break-up cloud: a fireball core that fades to grey smoke, swelling with `k` (frames since the blast). */
export const Fireball: React.FC<{ k: number; at: V3; scale?: number }> = ({ k, at, scale = 1 }) => {
  if (k < 0) return null;
  const n = 26;
  return (
    <group position={at} scale={scale}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd("fbA", i) * TAU, b = (rnd("fbB", i) - 0.5) * Math.PI;
        const grow = 1 - Math.exp(-k / 18);
        const d = (14 + 26 * rnd("fbD", i)) * grow;
        const s = (6 + 10 * rnd("fbS", i)) * (0.4 + grow) * (1 + k / 300);
        const hot = Math.max(0, 1 - k / (26 + 20 * rnd("fbH", i)));
        const c = mixHex("#5a5a5c", hot > 0.5 ? "#fff1c0" : "#ff8a2a", hot);
        return (
          <mesh key={i} position={[Math.cos(a) * Math.cos(b) * d, Math.sin(b) * d * 0.8 - k * 0.05, Math.sin(a) * Math.cos(b) * d]} scale={s}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshStandardMaterial color={c} emissive={hot > 0.05 ? "#ff7a1a" : "#000000"} emissiveIntensity={3 * hot} roughness={1} transparent opacity={Math.min(0.95, 0.5 + hot)} depthWrite={false} />
          </mesh>
        );
      })}
      {k < 30 && <pointLight intensity={4000 * (1 - k / 30)} distance={600} color="#ffb060" />}
    </group>
  );
};

/** Falling pieces with smoke trails from the break-up point, `k` frames since it began. */
export const FallingDebris: React.FC<{ k: number; at: V3; n?: number; gold?: number }> = ({ k, at, n = 22, gold = 0 }) => {
  if (k < 0) return null;
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd("fdA", i) * TAU, v = 2 + 3 * rnd("fdV", i);
        const tt = k / 30;
        const x = Math.cos(a) * v * tt * 18, z = Math.sin(a) * v * tt * 18, y = (4 * rnd("fdU", i)) * tt * 18 - 4.9 * tt * tt * 18;
        const isGold = gold > 0 && i < 4;
        return (
          <group key={i}>
            <mesh position={[x, y, z]} rotation={[k * 0.1 + i, k * 0.07, i]}><boxGeometry args={[2 + 3 * rnd("fdS", i), 0.4, 1.5 + 2 * rnd("fdT", i)]} /><meshStandardMaterial color={isGold ? "#c9962e" : "#d9d6cf"} metalness={isGold ? 0.9 : 0.3} roughness={0.5} emissive={isGold ? "#a06a10" : "#ff6a1a"} emissiveIntensity={isGold ? 0.6 * gold : 0.4} /></mesh>
            {Array.from({ length: 6 }, (_, j) => {
              const tj = Math.max(0, tt - j * 0.12);
              const xj = Math.cos(a) * v * tj * 18, zj = Math.sin(a) * v * tj * 18, yj = (4 * rnd("fdU", i)) * tj * 18 - 4.9 * tj * tj * 18;
              return <mesh key={j} position={[xj, yj + 2, zj]} scale={2 + j * 1.2}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#6a6866" transparent opacity={0.35 * (1 - j / 6)} depthWrite={false} roughness={1} /></mesh>;
            })}
          </group>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- the equipment bay set (1 unit = 1 m, the ring at the origin)
export type BayState = {
  f: number;
  open?: number;            // the skin peeled away
  pulse?: number;           // data pulses running (0..1 speed)
  codeK?: number;           // code scrolling inside the boxes' see-through lids
  sri?: number; obc?: number; // boxes lit
  amber?: number;           // the backup box amber (alignment still running)
  bh?: number;              // 0..1.2 the BH bar on the boxes' screens (above 1 = overflow)
  failB?: number; failA?: number; offB?: number; offA?: number; // red / dark
  garbage?: number;         // red pulses into the computer
  shake?: number;           // in flight
  blackout?: number;
  gyro?: number; accel?: number; arrows?: number;
  standby?: number;
  switchK?: number;
  green?: number;
};
/** positions on the shelf (the camera looks at them from inside the ring) */
export const BOX = { backup: [-0.9, 0.35, -2.05] as V3, active: [0.9, 0.35, -2.05] as V3, obc: [2.6, 0.35, -0.9] as V3 };
const PATH_B: V3[] = [[BOX.backup[0], -0.05, -2.0], [BOX.backup[0], -0.5, -1.6], [1.4, -0.55, -1.4], [BOX.obc[0] - 0.2, -0.05, -1.0]];
const PATH_A: V3[] = [[BOX.active[0], -0.05, -2.0], [1.4, -0.45, -1.5], [BOX.obc[0] - 0.2, -0.05, -0.95]];
const PATH_DOWN: V3[] = [[BOX.obc[0], -0.05, -0.8], [2.4, -1.2, -0.5], [1.8, -3.5, 0.2]];

const BoxUnit: React.FC<{ at: V3; f: number; red: number; off: number; amber: number; lit: number; bh: number; code: number; seed: string; green?: number; label?: string }> = ({ at, f, red, off, amber, lit, bh, code, seed, green = 0 }) => {
  const lamp = off > 0.5 ? (red > 0.1 && Math.floor(f / 6) % 2 ? "#ff3b30" : "#200806") : red > 0.1 ? "#ff3b30" : amber > 0.1 ? "#ffb000" : "#39ff9a";
  const scr = off > 0.5 ? "#050505" : red > 0.1 ? "#3a0604" : "#0a2a18";
  const bar = Math.min(1.25, Math.max(0, bh));
  const barC = bar > 1 ? "#ff3b30" : bar > 0.75 ? "#ffb000" : "#39ff9a";
  return (
    <group position={at}>
      <mesh {...sh}><boxGeometry args={[1.2, 0.7, 0.8]} /><meshStandardMaterial color="#3d4246" roughness={0.35} metalness={0.75} emissive={red > 0.1 ? "#ff2a1a" : "#000000"} emissiveIntensity={0.25 * red} /></mesh>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[-0.6 + 0.2 * i, 0.36, 0]}><boxGeometry args={[0.04, 0.02, 0.78]} /><meshStandardMaterial color="#555b60" metalness={0.8} roughness={0.4} /></mesh>)}
      {/* the front: a small screen with the BH bar and a ceiling line, the status lamps */}
      <mesh position={[0, 0.05, 0.401]}><planeGeometry args={[0.72, 0.42]} /><meshStandardMaterial color={scr} emissive={scr} emissiveIntensity={1} roughness={0.2} /></mesh>
      {off < 0.5 && bh > 0.01 && <mesh position={[-0.1, -0.15 + 0.17 * Math.min(1.25, bar), 0.405]} material={glow(barC, 0.95)}><planeGeometry args={[0.18, 0.34 * Math.min(1.25, bar)]} /></mesh>}
      {off < 0.5 && bh > 0.01 && <mesh position={[-0.1, 0.19, 0.406]} material={glow("#ffffff", 0.9)}><planeGeometry args={[0.32, 0.015]} /></mesh>}
      {off < 0.5 && code > 0.01 && Array.from({ length: 6 }, (_, i) => {
        const y = 0.2 - ((i * 0.07 + f * 0.004) % 0.42);
        return <mesh key={i} position={[0.18, y, 0.405]} material={glow(red > 0.1 ? "#ff6a5a" : "#39ff9a", 0.8 * code)}><planeGeometry args={[0.2 + 0.12 * rnd(seed, i), 0.018]} /></mesh>;
      })}
      {[-0.42, -0.32].map((x, i) => <mesh key={i} position={[x + 0.85, 0.22, 0.402]} material={glow(i === 0 ? lamp : off > 0.5 ? "#101010" : green > 0.1 ? "#39ff9a" : "#7fc8ff", 0.95)}><circleGeometry args={[0.035, 12]} /></mesh>)}
      {lit > 0.02 && <mesh material={glow(red > 0.1 ? "#ff3b30" : "#7fc8ff", Math.round(0.18 * lit * 10) / 10)}><boxGeometry args={[1.3, 0.8, 0.9]} /></mesh>}
      {(red > 0.1 && off < 0.5) && <pointLight position={[0, 0.2, 0.8]} intensity={4 * red} distance={3} color="#ff3b30" />}
    </group>
  );
};

/** The equipment bay ring, cut open: a curved shelf with the two reference boxes and the flight computer, cable
 * bundles running down toward the engines, struts, the upper stage's tank dome above. */
export const Bay: React.FC<BayState> = ({ f, open = 1, pulse = 0, codeK = 0, sri = 0, obc = 0, amber = 0, bh = 0, failB = 0, failA = 0, offB = 0, offA = 0, garbage = 0, shake = 0, blackout = 0, gyro = 0, accel = 0, arrows = 0, standby = 0, switchK = 0, green = 0 }) => {
  const sx = shake ? Math.sin(f * 2.3) * 0.012 * shake : 0, sy = shake ? Math.cos(f * 1.9) * 0.01 * shake : 0;
  const skin = 1 - smooth(open);
  // cable paths (box → computer → down to the engines)
  const pathB = PATH_B, pathA = PATH_A, down = PATH_DOWN;
  const pt = (ps: V3[], u: number): V3 => {
    const n = ps.length - 1, s = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(s), k = s - i;
    const a = ps[i]!, b = ps[i + 1]!;
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  };
  const cable = (ps: V3[], key: string, color: string) => <Wire key={key} points={ps} radius={0.035} preset="rubber" color={color} />;
  const pulses = (ps: V3[], key: string, c: string, rate: number, k: number) => k > 0.01 ? Array.from({ length: 4 }, (_, i) => {
    const u = ((f * rate) / 60 + i / 4) % 1;
    return <mesh key={`${key}p${i}`} position={pt(ps, u)} material={glow(c, 0.95)}><sphereGeometry args={[0.06, 10, 8]} /></mesh>;
  }) : null;
  const deadA = offA > 0.5, deadB = offB > 0.5;
  return (
    <group position={[sx, sy, 0]}>
      {/* the ring: a curved wall behind the shelf, the floor deck, the dome above */}
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[3.0, 3.0, 2.4, 64, 1, true, Math.PI * 0.55, Math.PI * 1.15]} /><meshStandardMaterial color="#596066" roughness={0.45} metalness={0.7} side={DOUBLE} /></mesh>
      {Array.from({ length: 16 }, (_, i) => {
        const a = Math.PI * 0.55 + (i / 15) * Math.PI * 1.15;
        return <mesh key={i} position={[Math.sin(a) * 2.95, 0.2, Math.cos(a) * 2.95]} rotation={[0, a, 0]}><boxGeometry args={[0.08, 2.4, 0.1]} /><meshStandardMaterial color="#454b50" metalness={0.8} roughness={0.4} /></mesh>;
      })}
      <mesh position={[0, -0.75, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[0.8, 3.0, 64]} /><meshStandardMaterial color="#2f3438" roughness={0.6} metalness={0.6} side={DOUBLE} /></mesh>
      <mesh position={[0, 1.4, 0]} scale={[1, 0.45, 1]}><sphereGeometry args={[2.2, 40, 16, 0, TAU, 0, Math.PI / 2]} /><meshStandardMaterial color="#b9bec4" roughness={0.3} metalness={0.8} /></mesh>
      {/* the curved shelf */}
      <mesh position={[0, -0.05, -1.7]}><boxGeometry args={[5.2, 0.08, 1.2]} /><meshStandardMaterial color="#6b7176" metalness={0.7} roughness={0.4} /></mesh>
      <mesh position={[2.5, -0.05, -0.6]} rotation={[0, -0.9, 0]}><boxGeometry args={[1.8, 0.08, 1.1]} /><meshStandardMaterial color="#6b7176" metalness={0.7} roughness={0.4} /></mesh>
      {cable(pathB, "cb", "#1d1f21")}{cable(pathA, "ca", "#1d1f21")}{cable(down, "cd", "#1d1f21")}
      <BoxUnit at={BOX.backup} f={f} seed="b" red={failB} off={offB} amber={amber} lit={sri} bh={bh} code={codeK} green={green} />
      <BoxUnit at={BOX.active} f={f} seed="a" red={failA} off={offA} amber={0} lit={sri} bh={bh * 0.98} code={codeK} green={green} />
      <group position={BOX.obc} rotation={[0, -0.9, 0]}>
        <mesh {...sh}><boxGeometry args={[1.4, 0.8, 0.9]} /><meshStandardMaterial color="#2e3337" roughness={0.35} metalness={0.75} emissive={garbage > 0.1 ? "#ff2a1a" : "#000000"} emissiveIntensity={0.3 * garbage} /></mesh>
        <mesh position={[0, 0.05, 0.451]}><planeGeometry args={[0.9, 0.46]} /><meshStandardMaterial color={garbage > 0.1 ? "#3a0604" : "#04140b"} emissive={garbage > 0.1 ? "#ff2a1a" : "#0d3a20"} emissiveIntensity={0.6} /></mesh>
        {obc > 0.02 && <mesh material={glow(garbage > 0.1 ? "#ff3b30" : "#7fc8ff", Math.round(0.18 * obc * 10) / 10)}><boxGeometry args={[1.5, 0.9, 1.0]} /></mesh>}
      </group>
      {/* pulses: good data from the live box(es) to the computer, then commands down; red garbage */}
      {pulses(pathA, "pa", "#7fc8ff", 1.2, deadA ? 0 : pulse)}
      {pulses(pathB, "pb", "#7fc8ff", 1.2, deadB ? 0 : pulse * standby)}
      {pulses(down, "pd", garbage > 0.1 ? "#ff3b30" : "#39ff9a", 1.5, Math.max(pulse, garbage))}
      {pulses(pathA, "pg", "#ff3b30", 1.8, garbage)}
      {/* inside a box: gyroscopes and accelerometers (s-gyro) */}
      {(gyro > 0.01 || accel > 0.01) && (
        <group position={[BOX.active[0], BOX.active[1] + 0.95, BOX.active[2] + 0.5]}>
          <mesh><boxGeometry args={[1.3, 0.9, 0.9]} /><meshStandardMaterial color="#2b3034" transparent opacity={0.35} depthWrite={false} metalness={0.6} /></mesh>
          {[-0.35, 0, 0.35].map((x, i) => (
            <group key={i} position={[x, 0.05, 0]} rotation={[i === 0 ? f * 0.4 * gyro : 0, i === 1 ? f * 0.45 * gyro : 0, i === 2 ? f * 0.5 * gyro : 0]}>
              <mesh><torusGeometry args={[0.13, 0.02, 8, 24]} /><meshStandardMaterial color="#d4a84a" metalness={0.9} roughness={0.3} /></mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.1, 0.015, 8, 20]} /><meshStandardMaterial color="#c7ccd6" metalness={0.9} roughness={0.3} /></mesh>
            </group>
          ))}
          {[-0.4, 0, 0.4].map((x, i) => <mesh key={`a${i}`} position={[x, -0.3 + Math.sin(f * 0.9 + i) * 0.03 * accel, 0.2]}><boxGeometry args={[0.14, 0.1, 0.14]} /><meshStandardMaterial color="#7fc8ff" emissive="#2a6bff" emissiveIntensity={0.6 * accel} /></mesh>)}
          {arrows > 0.02 && <mesh position={[0, 0.8 + 0.4 * arrows, 0]} material={glow("#39ff9a", 0.95)}><cylinderGeometry args={[0.04, 0.04, 0.8 * arrows, 8]} /></mesh>}
          {arrows > 0.02 && <mesh position={[0.4 + 0.5 * arrows, 0.3, 0]} rotation={[0, 0, Math.PI / 2]} material={glow("#ffb000", 0.95)}><cylinderGeometry args={[0.04, 0.04, 1.0 * arrows, 8]} /></mesh>}
        </group>
      )}
      {switchK > 0.02 && <mesh position={[BOX.active[0] + 0.55, BOX.active[1] + 0.45, BOX.active[2] + 0.45]} rotation={[0, 0, -1.2 * switchK]} material={glow("#ff3b30", 0.95)}><boxGeometry args={[0.05, 0.22, 0.05]} /></mesh>}
      {/* the skin that peels open (r-bay) */}
      {skin > 0.02 && <mesh position={[0, 0.2, 0]} rotation={[0, Math.PI * skin * 0.6, 0]}><cylinderGeometry args={[3.2, 3.2, 2.6, 64, 1, true, 0, TAU * (0.5 * skin)]} /><meshStandardMaterial color="#c9ccd0" roughness={0.35} metalness={0.6} side={DOUBLE} /></mesh>}
      <pointLight position={[0, 1.2, 0.8]} intensity={(1 - blackout) * 30} distance={9} color={shake ? "#ffd6a0" : "#cfe0ff"} />
      <pointLight position={[-2, 0.5, 1.6]} intensity={(1 - blackout) * 14} distance={7} color="#7fc8ff" />
      <pointLight position={[2.4, 1.6, 0.4]} intensity={(1 - blackout) * 12} distance={7} color="#ffd6a0" />
    </group>
  );
};

// ---------------------------------------------------------------- the integration hall
const stencilTex = (text: string, sub: string) => canvasTex(`st-${text}-${sub}`, 1024, 512, (g) => {
  g.fillStyle = "#6f6a55"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 200; i++) { g.globalAlpha = 0.12; g.fillStyle = rnd("stw", i) > 0.5 ? "#4f4b3b" : "#8a856d"; g.fillRect(0, rnd("sty", i) * 512, 1024, 3); }
  g.globalAlpha = 1; g.fillStyle = "#151515"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 150px 'Courier Prime', 'Courier New', monospace"; g.fillText(text, 512, 210);
  g.font = "bold 70px 'Courier Prime', 'Courier New', monospace"; g.fillText(sub, 512, 380);
});
const boardTex = () => canvasTex("hall-board", 1024, 640, (g) => {
  g.fillStyle = "#0f1a14"; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "#ffb000"; g.font = "bold 64px 'Courier Prime', monospace"; g.fillText("ARIANE 4 · FLIGHTS", 40, 90);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 14; c++) {
    g.fillStyle = "#39ff9a"; g.globalAlpha = 0.85;
    g.beginPath(); g.arc(70 + c * 68, 170 + r * 76, 20, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
});
export const Hall: React.FC<{ f: number; move?: number; settled?: boolean; pair?: boolean; stamp?: number }> = ({ f, move = 0, settled, pair, stamp = 0 }) => {
  const k = settled ? 1 : smooth(move);
  // the box: from the crate (x=-6) up and across to the ring's shelf (x=4)
  const bx = -6 + 10 * k, by = 1.6 + 3.2 * Math.sin(Math.PI * k) + (settled ? 0 : 0) + (k > 0.98 ? 0 : 0), bz = 0;
  const ring = (x: number) => (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[2.7, 2.7, 1.7, 64, 1, true, Math.PI * 0.45, Math.PI * 1.1]} /><meshStandardMaterial color="#c9ccd0" roughness={0.35} metalness={0.6} side={DOUBLE} /></mesh>
      <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[2.8, 2.8, 0.6, 48]} /><meshStandardMaterial color="#3b4045" roughness={0.6} metalness={0.5} /></mesh>
      <mesh position={[0, 0.65, -1.8]}><boxGeometry args={[3, 0.08, 1]} /><meshStandardMaterial color="#6b7176" metalness={0.7} roughness={0.4} /></mesh>
    </group>
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[80, 60]} /><meshStandardMaterial color="#7d837f" roughness={0.35} metalness={0.1} /></mesh>
      <mesh position={[0, 9, -14]}><planeGeometry args={[80, 18]} /><meshStandardMaterial color="#5f6a73" roughness={0.8} /></mesh>
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-28 + i * 8, 17.5, -6]} material={glow("#f6f8ff", 0.9)}><boxGeometry args={[5, 0.2, 0.6]} /></mesh>)}
      <mesh position={[-6, 6.5, -13.9]}><planeGeometry args={[9, 5.6]} /><meshStandardMaterial map={boardTex()} emissive="#ffffff" emissiveMap={boardTex()} emissiveIntensity={0.6} roughness={0.6} /></mesh>
      {/* the crate */}
      <group position={[-6, 0, 0]}>
        <mesh position={[0, 0.7, 0]} {...sh}><boxGeometry args={[2.6, 1.4, 1.8]} /><meshStandardMaterial color="#6f6a55" roughness={0.85} /></mesh>
        <mesh position={[0, 0.7, 0.905]}><planeGeometry args={[2.5, 1.25]} /><meshStandardMaterial map={stencilTex("ARIANE 4", "INERTIAL REF. SYSTEM")} roughness={0.8} /></mesh>
        {stamp > 0.02 && <mesh position={[0.3, 1.05, 0.91]} rotation={[0, 0, -0.15]} scale={1.6 - 0.6 * stamp}><planeGeometry args={[2.3, 0.45]} /><meshBasicMaterial color="#ff3b30" transparent opacity={0.9 * stamp} /></mesh>}
      </group>
      {/* the hoist */}
      <mesh position={[0, 8.5, 0]}><boxGeometry args={[22, 0.5, 0.5]} /><meshStandardMaterial color="#ffb000" roughness={0.5} metalness={0.4} /></mesh>
      <mesh position={[bx, 8.1, 0]}><boxGeometry args={[0.8, 0.5, 0.8]} /><meshStandardMaterial color="#3a3d40" metalness={0.6} /></mesh>
      <mesh position={[bx, (8 + by + 0.5) / 2, 0]}><cylinderGeometry args={[0.03, 0.03, Math.max(0.1, 8 - by - 0.5), 6]} /><meshStandardMaterial color="#222" /></mesh>
      <group position={[bx, by, bz]}>
        <mesh {...sh}><boxGeometry args={[1.2, 0.7, 0.8]} /><meshStandardMaterial color="#3d4246" roughness={0.35} metalness={0.75} /></mesh>
        <mesh position={[0.35, 0.2, 0.402]} material={glow(settled ? "#39ff9a" : "#7fc8ff", 0.95)}><circleGeometry args={[0.04, 12]} /></mesh>
      </group>
      {ring(4)}
      {pair && ring(-10)}
      {pair && <group position={[-10, 1.0, -1.8]}><mesh {...sh}><boxGeometry args={[1.2, 0.7, 0.8]} /><meshStandardMaterial color="#3d4246" roughness={0.35} metalness={0.75} /></mesh><mesh position={[0.35, 0.2, 0.402]} material={glow("#39ff9a", 0.95)}><circleGeometry args={[0.04, 12]} /></mesh></group>}
      {/* technicians in white clean-room suits */}
      {[[-8.6, 0, -0.8, 0.9], [-3.6, 0, 1.9, -0.4], [6.4, 0, 1.6, -0.9]].map(([x, y, z, yaw], i) => <Tech key={i} at={[x!, y!, z!]} yaw={yaw!} f={f + i * 30} />)}
    </group>
  );
};

/** A technician in a white clean-room suit (hood, mask, overshoes), about 1.75 m tall. */
export const Tech: React.FC<{ at: V3; yaw?: number; f: number; vest?: boolean; lamp?: boolean; color?: string }> = ({ at, yaw = 0, f, vest, lamp, color }) => {
  const suit = color ?? (vest ? "#e8c21c" : "#f2f4f6");
  const arm = 0.4 + 0.25 * Math.sin(f * 0.05);
  return (
    <group position={at} rotation={[0, yaw, 0]}>
      {[-0.1, 0.1].map((x) => <mesh key={x} position={[x, 0.42, 0]} castShadow><capsuleGeometry args={[0.08, 0.68, 4, 10]} /><meshStandardMaterial color={vest ? "#2b3340" : suit} roughness={0.8} /></mesh>)}
      <mesh position={[0, 1.15, 0]} castShadow><capsuleGeometry args={[0.2, 0.5, 4, 12]} /><meshStandardMaterial color={suit} roughness={0.8} emissive={vest ? "#b89a10" : "#000000"} emissiveIntensity={vest ? 0.25 : 0} /></mesh>
      <mesh position={[0, 1.62, 0]} castShadow><sphereGeometry args={[0.13, 16, 12]} /><meshStandardMaterial color={vest ? "#c9a27e" : suit} roughness={0.7} /></mesh>
      {!vest && <mesh position={[0, 1.6, 0.1]}><boxGeometry args={[0.16, 0.08, 0.06]} /><meshStandardMaterial color="#9fd3ff" roughness={0.2} /></mesh>}
      {vest && <mesh position={[0, 1.72, 0]}><cylinderGeometry args={[0.15, 0.16, 0.09, 14]} /><meshStandardMaterial color="#f4f4f0" roughness={0.5} /></mesh>}
      {lamp && <mesh position={[0, 1.72, 0.14]} material={glow("#fff3c4")}><sphereGeometry args={[0.04, 8, 6]} /></mesh>}
      {lamp && <pointLight position={[0, 1.7, 0.6]} intensity={6} distance={5} color="#fff3c4" />}
      {[-1, 1].map((s) => <group key={s} position={[s * 0.24, 1.36, 0]} rotation={[-arm * (s > 0 ? 1 : 0.4), 0, s * 0.15]}><mesh position={[0, -0.25, 0.05]}><capsuleGeometry args={[0.06, 0.4, 4, 8]} /><meshStandardMaterial color={suit} roughness={0.8} /></mesh></group>)}
    </group>
  );
};

// ---------------------------------------------------------------- the mangrove swamp
export const Swamp: React.FC<{ f: number; team?: number; found?: number; table?: boolean; chip?: number; plug?: number; read?: number }> = ({ f, team = 0, found = 0, table, chip = 0, plug = 0, read = 0 }) => {
  const trees = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ x: -60 + 120 * rnd("mx", i), z: -70 + 50 * rnd("mz", i), s: 0.8 + rnd("ms", i) * 0.8 })), []);
  const wreck = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ x: -12 + 24 * rnd("wx", i), z: -8 + 12 * rnd("wz", i), r: rnd("wr", i) * 3, w: 1 + 2.5 * rnd("ww", i) })), []);
  if (table) {
    return (
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#4a4632" roughness={1} /></mesh>
        <mesh position={[0, 0.78, 0]} {...sh}><boxGeometry args={[2.4, 0.06, 1.2]} /><meshStandardMaterial color="#6b6f72" metalness={0.5} roughness={0.5} /></mesh>
        {[[-1.1, -0.5], [1.1, -0.5], [-1.1, 0.5], [1.1, 0.5]].map(([x, z], i) => <mesh key={i} position={[x!, 0.39, z!]}><cylinderGeometry args={[0.03, 0.03, 0.78, 6]} /><meshStandardMaterial color="#555" /></mesh>)}
        <group position={[-0.4, 1.17, 0]}>
          <mesh {...sh}><boxGeometry args={[1.2, 0.7, 0.8]} /><meshStandardMaterial color="#2a2522" roughness={0.9} metalness={0.4} /></mesh>
          <mesh position={[0, 0.351, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.9, 0.5]} /><meshStandardMaterial color="#1c5a35" roughness={0.5} /></mesh>
          <mesh position={[0.15, 0.36, 0.05]} material={glow("#39ff9a", Math.round((0.3 + 0.7 * chip) * 10) / 10)}><boxGeometry args={[0.2, 0.03, 0.14]} /></mesh>
          {plug > 0.02 && <mesh position={[0.6 + 0.5 * (1 - plug), 0.1, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.9, 8]} /><meshStandardMaterial color="#1d1f21" /></mesh>}
        </group>
        <group position={[0.75, 1.35, -0.2]} rotation={[0, -0.4, 0]}>
          <mesh><boxGeometry args={[0.8, 0.55, 0.05]} /><meshStandardMaterial color="#1a1d1f" /></mesh>
          <mesh position={[0, 0, 0.03]}><planeGeometry args={[0.72, 0.46]} /><meshStandardMaterial color="#04140b" emissive="#04140b" /></mesh>
          {Array.from({ length: 8 }, (_, i) => i / 8 < read ? <mesh key={i} position={[-0.3 + 0.24 * rnd("rl", i), 0.18 - i * 0.05, 0.035]} material={glow(i === 5 ? "#ff3b30" : "#39ff9a", 0.9)}><planeGeometry args={[0.2 + 0.3 * rnd("rw", i), 0.02]} /></mesh> : null)}
        </group>
        <Tech at={[1.4, 0, 0.9]} yaw={-2.2} f={f} vest />
        <mesh position={[0, 0.05, -8]} scale={[30, 2, 1]}><sphereGeometry args={[1, 16, 8]} /><meshStandardMaterial color="#2f4a2c" roughness={1} /></mesh>
      </group>
    );
  }
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#2a3a2e" roughness={0.15} metalness={0.3} /></mesh>
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]} scale={t.s}>
          {Array.from({ length: 5 }, (_, j) => <mesh key={j} position={[Math.cos(j * 1.3) * 0.6, 0.6, Math.sin(j * 1.3) * 0.6]} rotation={[Math.sin(j * 1.3) * 0.5, 0, -Math.cos(j * 1.3) * 0.5]}><cylinderGeometry args={[0.05, 0.08, 1.6, 5]} /><meshStandardMaterial color="#4a3c2c" roughness={1} /></mesh>)}
          <mesh position={[0, 2.4, 0]}><cylinderGeometry args={[0.12, 0.16, 2.6, 6]} /><meshStandardMaterial color="#4a3c2c" roughness={1} /></mesh>
          <mesh position={[0, 4.2, 0]} scale={[2.6, 1.4, 2.6]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={i % 3 ? "#2f5530" : "#3e6a3a"} roughness={0.95} /></mesh>
        </group>
      ))}
      {wreck.map((w, i) => (
        <mesh key={i} position={[w.x, 0.15, w.z]} rotation={[0.3 * Math.sin(i), w.r, 0.4 * Math.cos(i)]} castShadow>
          <boxGeometry args={[w.w, 0.08, w.w * 0.6]} />
          <meshStandardMaterial color={i % 4 === 0 ? "#2b2a28" : "#d9d6cf"} roughness={0.6} metalness={0.3} />
        </mesh>
      ))}
      {Array.from({ length: 5 }, (_, i) => {
        const u = ((f * 0.4 + i * 30) % 150) / 150;
        return <mesh key={i} position={[-8 + i * 4, 1 + u * 10, -4 + Math.sin(i) * 3]} scale={1.5 + u * 5}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#6e6c68" transparent opacity={0.4 * (1 - u)} depthWrite={false} roughness={1} /></mesh>;
      })}
      {/* the two reference boxes in the mud */}
      {[[1.5, 3.5], [3.2, 3.0]].map(([x, z], i) => (
        <group key={i} position={[x!, 0.3 + (i === 1 ? 0.5 * found : 0), z!]} rotation={[0.2, 0.6 + i, 0.1]}>
          <mesh castShadow><boxGeometry args={[1.2, 0.7, 0.8]} /><meshStandardMaterial color="#2a2522" roughness={0.9} metalness={0.4} /></mesh>
          {found > 0.02 && <mesh material={glow("#ffb000", Math.round(0.25 * found * 10) / 10)}><boxGeometry args={[1.35, 0.85, 0.95]} /></mesh>}
        </group>
      ))}
      {team > 0.02 && [[-4, 0, 6], [-1, 0, 5.2], [2, 0, 6.2], [4.6, 0, 5.4]].map((p, i) => (
        <Tech key={i} at={[p[0]! + (1 - team) * -12, -0.35, p[2]! - 1.5 * (1 - team)]} yaw={Math.PI + 0.3 * Math.sin(i)} f={f + i * 20} vest lamp />
      ))}
    </group>
  );
};

export default Ariane5;

/** The coast far below for the thumbnails: the same painted coast, self-lit so the thumbnail light rig can't darken it. */
export const CoastBelow: React.FC<{ y?: number; size?: number }> = ({ y = -150, size = 640 }) => (
  <group position={[0, y, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[size, size]} /><meshBasicMaterial map={coastTex()} fog={false} /></mesh>
    {Array.from({ length: 170 }, (_, i) => {
      const x = -size * 0.35 + size * 0.7 * ((i * 0.618) % 1), z = -size * 0.35 + size * 0.7 * ((i * 0.377) % 1);
      const s = 1.6 + (i % 5) * 1.3;
      return <mesh key={i} position={[x, 14 + (i % 3) * 4, z]} scale={[s * 1.6, s * 0.35, s]}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color={i % 3 ? "#ffffff" : "#d8e0e8"} fog={false} /></mesh>;
    })}
  </group>
);
