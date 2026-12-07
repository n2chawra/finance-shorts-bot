// Ocean Ranger (15 February 1982, the Grand Banks off Newfoundland; Royal Commission 1984): the shared world of the
// Short, in the instrument-panel look (dark, green readouts, amber accent, red only for the failure).
//   - OceanRanger: the semisubmersible rig: two long pontoons under the water, eight columns, the deck with its derrick,
//     quarters and helideck; the ballast control room's portholes glow on the aft port column (`glowK`);
//   - RigAt: the rig riding the swell, bow down by `tilt` (radians), rolled by `roll`, sunk by `sink`;
//   - Sea: the storm sea, the low ceiling and the rain;
//   - SeaStage: the 3D stage with the honesty tag and the beat's plates;
//   - Chip / Readout / Stamp: the plates over the 3D (kept above y = 1340 and left of x = 920).
// Machines and places only. Every figure comes from the beat's params.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { Crowd3D, DisasterStage, glow, oceanHeight, oceanTilt, Ocean, Rain, useDLook, type V3 } from "../../three/index";
import { DisasterLookProvider, HonestyTag } from "../../disaster/index";

export const RECIPE = "instrument-panel" as const;
export const MONO = "'Courier Prime', 'Courier New', monospace";
export const ANTON = "Anton, Poppins, sans-serif";
export const RED = "#ff3b30", GREEN = "#39ff9a", AMBER = "#ffb000", INK = "#d9ffe8", BLUE = "#4aa8ff", PANEL = "rgba(4,8,6,0.88)";
export const W = 1080, H = 1920;

export const k01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const c = k01(x); return c * c * (3 - 2 * c); };
export const typed = (s: string, t: number, at: number, cps = 1.8) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));
/** A punch 0..1 after `hit` (a quick swell that settles). */
export const punch = (t: number, hit?: number) => (hit === undefined || t < hit || t > hit + 14 ? 0 : Math.sin(((t - hit) / 14) * Math.PI));

type Mom = { at: string };
/** Every moment's word as a story frame (fallbacks spaced through the beat when an event is missing). */
export function moments(p: SceneProps, at: (name: string, fallback: number) => number, end: number): Record<string, number> {
  const ms = ((p.beat.params as { moments?: Mom[] }).moments ?? []);
  const out: Record<string, number> = {};
  ms.forEach((x, i) => { out[x.at] = at(x.at, Math.round(((i + 1) / (ms.length + 1)) * end)); });
  return out;
}

/** A figure from params.fig by name ("" when missing). */
export const figOf = (p: SceneProps, name: string): string => ((p.beat.params as { fig?: Record<string, string> }).fig ?? {})[name] ?? "";

/** The February storm's swell on the Grand Banks: long, steep seas. */
export const WAVES = { amp: 0.3, length: 8, speed: 0.06, dir: Math.PI * 0.8 };

// ---------------------------------------------------------------- the rig

/** Rig dimensions: pontoons along x (bow -x, the ballast control room aft), columns up to the deck. */
export const RIG = { PL: 7.6, PW: 0.9, PH: 0.7, PY: -1.6, GAP: 2.3, CR: 0.34, DECK: 2.2, DW: 5.4, DD: 5.0 } as const;
/** The four column stations along each pontoon. */
export const COLX = [-2.7, -0.9, 0.9, 2.7];
/** The aft port column (the ballast control room's), nearest the camera side (-z). */
export const ROOM_COL: V3 = [2.7, 0, -RIG.GAP];

/** A lattice derrick: four tapered legs and cross-braces. */
const Derrick: React.FC<{ h: number }> = ({ h }) => {
  const { paint } = useDLook();
  const mat = paint("metal", "#c9b26a");
  const b0 = 0.7, b1 = 0.18;
  const legs: V3[] = [[1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1]];
  const n = 7;
  return (
    <group>
      {legs.map(([sx, , sz], i) => {
        const a: V3 = [sx * b0 / 2, 0, sz * b0 / 2], b: V3 = [sx * b1 / 2, h, sz * b1 / 2];
        const mid: V3 = [(a[0] + b[0]) / 2, h / 2, (a[2] + b[2]) / 2];
        return <mesh key={i} position={mid} rotation-x={-sz * Math.atan2((b0 - b1) / 2, h)} rotation-z={sx * Math.atan2((b0 - b1) / 2, h)} material={mat} castShadow><boxGeometry args={[0.05, h, 0.05]} /></mesh>;
      })}
      {Array.from({ length: n }, (_, k) => {
        const y = (k + 0.5) * h / n, w = b0 + (b1 - b0) * (y / h);
        return [0, 1].map((r) => <mesh key={`${k}${r}`} position={[0, y, 0]} rotation-y={r * Math.PI / 2} material={mat}><boxGeometry args={[w, 0.03, w]} /></mesh>);
      })}
      <mesh position={[0, h + 0.05, 0]} material={glow("#ff4a3a", 0.9)}><sphereGeometry args={[0.05, 8, 6]} /></mesh>
    </group>
  );
};

/** The Ocean Ranger: origin at the waterline amid the rig, bow -x. */
export const OceanRanger: React.FC<{ glowK?: number; t?: number; broken?: number }> = ({ glowK = 0.6, t = 0, broken = 0 }) => {
  const { paint } = useDLook();
  const hullMat = paint("body", "#d6a21e"), colMat = paint("body", "#d9a520"), deckMat = paint("trim", "#6d747a"), white = paint("body", "#eceff1"), dark = paint("dark", "#1b1e22");
  const lit = glow("#ffd59a", 0.9);
  const { PL, PW, PH, PY, GAP, CR, DECK, DW, DD } = RIG;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, PY, s * GAP]}>
          <mesh material={hullMat} castShadow receiveShadow><boxGeometry args={[PL, PH, PW]} /></mesh>
          {[-1, 1].map((e) => <mesh key={e} position={[e * PL / 2, 0, 0]} rotation-x={Math.PI / 2} material={hullMat}><cylinderGeometry args={[PH / 2, PH / 2, PW, 20]} /></mesh>)}
        </group>
      ))}
      {[-1, 1].map((s) => COLX.map((x) => (
        <mesh key={`${s}${x}`} position={[x, (PY + DECK) / 2, s * GAP]} material={colMat} castShadow receiveShadow>
          <cylinderGeometry args={[CR, CR * 1.05, DECK - PY, 24]} />
        </mesh>
      )))}
      {/* cross-bracing between the pontoons, under the deck */}
      {[-1.8, 0, 1.8].map((x) => <mesh key={x} position={[x, 0.7, 0]} rotation-x={Math.PI / 2} material={deckMat}><cylinderGeometry args={[0.09, 0.09, GAP * 2, 12]} /></mesh>)}
      {/* the deck box */}
      <mesh position={[0, DECK + 0.25, 0]} material={deckMat} castShadow receiveShadow><boxGeometry args={[DW, 0.5, DD]} /></mesh>
      {Array.from({ length: 12 }, (_, k) => <mesh key={`dw${k}`} position={[-DW / 2 + 0.25 + k * (DW - 0.5) / 11, DECK + 0.28, -DD / 2 - 0.006]} material={k % 3 === 1 ? dark : lit}><boxGeometry args={[0.16, 0.08, 0.01]} /></mesh>)}
      {/* quarters block forward with lit windows, the helideck above it */}
      <mesh position={[-1.9, DECK + 0.85, 0.6]} material={white} castShadow receiveShadow><boxGeometry args={[1.4, 0.7, 2.6]} /></mesh>
      {Array.from({ length: 2 }, (_, r) => Array.from({ length: 6 }, (_, k) => <mesh key={`q${r}${k}`} position={[-1.9 - 0.55 + k * 0.22, DECK + 0.68 + r * 0.25, 0.6 - 1.306]} material={random(`or-q${r}${k}`) > 0.3 ? lit : dark}><boxGeometry args={[0.12, 0.1, 0.01]} /></mesh>))}
      <mesh position={[-2.2, DECK + 1.3, 1.4]} material={deckMat}><cylinderGeometry args={[0.95, 0.95, 0.06, 8]} /></mesh>
      <mesh position={[-2.2, DECK + 1.34, 1.4]} rotation-x={-Math.PI / 2} material={glow("#ffd84a", 0.5)}><ringGeometry args={[0.45, 0.52, 24]} /></mesh>
      {/* the derrick on its drill floor */}
      <mesh position={[0.6, DECK + 0.7, 0]} material={deckMat}><boxGeometry args={[1.2, 0.4, 1.2]} /></mesh>
      <group position={[0.6, DECK + 0.9, 0]}><Derrick h={3.4} /></group>
      {/* cranes */}
      {[[2.2, -1.9, 0.6], [2.2, 1.9, -0.6]].map(([x, z, r], i) => (
        <group key={i} position={[x!, DECK + 0.5, z!]} rotation-y={r! + 0.1 * Math.sin(t / 60 + i)}>
          <mesh position={[0, 0.3, 0]} material={paint("accent", "#d64a2a")}><cylinderGeometry args={[0.12, 0.15, 0.6, 12]} /></mesh>
          <mesh position={[0.8, 0.9, 0]} rotation-z={0.6} material={paint("accent", "#d64a2a")}><boxGeometry args={[1.9, 0.08, 0.08]} /></mesh>
        </group>
      ))}
      {/* the ballast control room's portholes on the forward port column, facing the sea (-z side) */}
      {[0, 1, 2].map((k) => (
        <group key={k} position={[ROOM_COL[0] - 0.18 + k * 0.18, 1.15, ROOM_COL[2] - CR - 0.005]}>
          <mesh material={paint("metal", "#c9ced4")}><torusGeometry args={[0.07, 0.018, 8, 24]} /></mesh>
          <mesh rotation-y={Math.PI} position={[0, 0, -0.004]} material={k === 1 && broken > 0 ? glow(RED, 0.9) : glow("#ffe9b0", 0.4 + glowK)}><circleGeometry args={[0.062, 24]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** The rig riding the swell, tilted forward by `tilt`, rolled onto its side by `roll`, sunk by `sink`. */
export const RigAt: React.FC<{ t: number; tilt?: number; roll?: number; sink?: number; glowK?: number; broken?: number; crew?: boolean }> = ({ t, tilt = 0, roll = 0, sink = 0, glowK = 0.6, broken = 0, crew = false }) => {
  const y = oceanHeight(0, 0, t, WAVES) * 0.15 - sink;
  const [r, p] = oceanTilt(0, 0, t, WAVES, 4);
  return (
    <group position={[0, y, 0]}>
      <group rotation-x={r * 0.08 - roll} rotation-z={p * 0.08 + tilt}>
        <OceanRanger t={t} glowK={glowK} broken={broken} />
        {crew ? <Crowd3D position={[1.6, RIG.DECK + 0.5, -2.0]} count={7} area={[1.8, 0.5]} height={0.3} seed="or-crew" /> : null}
      </group>
    </group>
  );
};

/** Spray bursting up a column (`k` 0..1): flat foam patches flung upward and falling. */
export const Spray: React.FC<{ k: number; at: V3; t: number }> = ({ k, at, t }) => {
  if (k <= 0 || k >= 1) return null;
  return (
    <group position={at}>
      {Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2, sp = 0.6 + 0.6 * random(`or-sp${i}`);
        const h = 2.6 * sp * Math.sin(Math.PI * k);
        return (
          <mesh key={i} position={[Math.cos(a) * 0.5 * k * sp, h, Math.sin(a) * 0.5 * k * sp - 0.3]} scale={[1.6, 0.45, 1]}>
            <sphereGeometry args={[0.07 + 0.04 * (i % 3), 10, 6]} />
            <meshStandardMaterial color="#eef4f6" transparent opacity={0.85 * (1 - k)} roughness={0.6} />
          </mesh>
        );
      })}
    </group>
  );
};

/** The storm sea: water, a low ceiling and rain. */
export const Sea: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Ocean frame={t} size={150} segments={180} color="#1b2d38" waves={WAVES} />
    <mesh position={[0, 16, 0]} rotation-x={Math.PI / 2}>
      <planeGeometry args={[220, 220]} />
      <meshStandardMaterial color="#141a20" side={2} />
    </mesh>
    <Rain frame={t} center={[2, 4, -3]} size={[26, 12, 22]} count={1500} speed={0.75} wind={[-0.35, 0.05]} opacity={0.38} seed="or-rain" />
  </group>
);

// ---------------------------------------------------------------- plates and the stage

/** A mono caption typing on (dark plate). */
export const Chip: React.FC<{ t: number; at: number; text: string; top: number; left?: number; size?: number; color?: string; border?: string; hit?: number }> = ({ t, at, text, top, left = 60, size = 46, color = INK, border = BLUE, hit }) => {
  const s = typed(text, t, at, 1.8);
  if (!s) return null;
  return (
    <div style={{ position: "absolute", left, top, fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: size * 0.05, color,
      background: PANEL, border: `3px solid ${border}`, padding: "6px 18px", borderRadius: 6, whiteSpace: "nowrap", transform: `scale(${1 + 0.12 * punch(t, hit)})`, transformOrigin: "left center" }}>
      {s}<span style={{ opacity: Math.floor(t / 8) % 2 ? 1 : 0 }}>▌</span>
    </div>
  );
};

/** A readout plate: a mono label and a big value. */
export const Readout: React.FC<{ x: number; y: number; label: string; value: string; k: number; color?: string; size?: number; t?: number; hit?: number }> = ({ x, y, label, value, k, color = RED, size = 100, t = 0, hit }) => {
  if (k <= 0) return null;
  const o = Math.min(1, k * 2);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 20}px) scale(${1 + 0.1 * punch(t, hit)})`, transformOrigin: "left center", background: PANEL,
      border: `4px solid ${color}`, borderRadius: 8, padding: "8px 26px", whiteSpace: "nowrap" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, letterSpacing: 3, color: INK }}>{label}</div>
      <div style={{ fontFamily: ANTON, fontSize: size, color, lineHeight: 1.1 }}>{value}</div>
    </div>
  );
};

/** A rubber stamp landing with a squash at `at`. */
export const Stamp: React.FC<{ t: number; at: number; text: string; x: number; y: number; size?: number; color?: string; rot?: number }> = ({ t, at, text, x, y, size = 80, color = RED, rot = -7 }) => {
  if (t < at) return null;
  const k = sm((t - at) / 6);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg) scale(${1.8 - 0.8 * k})`, opacity: k, border: `7px solid ${color}`, color,
      fontFamily: ANTON, fontSize: size, padding: "0 22px", letterSpacing: 4, background: "rgba(12,12,14,0.9)", whiteSpace: "nowrap" }}>{text}</div>
  );
};

/** The 3D stage on the storm sea: the honesty tag top-left and the beat's plates. */
export const SeaStage: React.FC<{ t: number; overlay?: React.ReactNode; children: React.ReactNode; flash?: number }> = ({ t, overlay, children, flash = 0 }) => (
  <DisasterStage look="nightGrid" floor={false} dof={1} shadowBox={16} light={0.7} fog={{ color: "#1c232b", near: 18, far: 80 }}
    overlay={
      <DisasterLookProvider value={RECIPE}>
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <AbsoluteFill style={{ background: `rgba(220,230,255,${0.25 * flash})` }} />
          <HonestyTag t={t} tag="reconstruction" at={0} />
          {overlay}
        </AbsoluteFill>
      </DisasterLookProvider>
    }>
    <ambientLight intensity={0.34} color="#8fa0b4" />
    <directionalLight position={[-12, 16, -12]} intensity={1.1} color="#e6ecf4" castShadow />
    <hemisphereLight args={["#3a4a60", "#0c1014", 0.4]} />
    {children}
  </DisasterStage>
);

/** A slow orbit round each key's look point so the camera never holds still. */
export function orbit<K extends { f: number; pos: V3; look: V3 }>(keys: K[], rate = 0.003, dir = 1): K[] {
  return keys.map((k) => {
    const a = dir * rate * k.f;
    const dx = k.pos[0] - k.look[0], dz = k.pos[2] - k.look[2];
    const c = Math.cos(a), s = Math.sin(a);
    return { ...k, pos: [k.look[0] + dx * c - dz * s, k.pos[1] + 0.002 * k.f, k.look[2] + dx * s + dz * c] as V3 };
  });
}

export default OceanRanger;
