// rocket: SpaceX's Super Heavy booster and Starship on their launch mount beside the tower with its two catch arms,
// in booster units (1 unit = 10 m; the booster 7.2 tall and 0.9 wide, as SpaceX lists it). Laid out as published:
// liquid oxygen in the lower tank, methane above it behind one shared dome, the methane pipe (downcomer) running
// down the middle of the oxygen tank, four grid fins near the top, the vented hot-staging ring, and 33 Raptors in
// three rings under the aft skirt (a few in the centre, a ring around them, the big outer ring). Procedural only.
import React, { useMemo } from "react";
import { canvasTexture, glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { Beam, Outline, q } from "./kit";

export const B = { h: 7.2, r: 0.45, skirt: 0.55, lox: [0.55, 4.55] as [number, number], ch4: [4.62, 6.35] as [number, number], ship: 5.0 };
export const LOX = "#4fb4ff";
export const CH4 = "#ffae3d";
export const HOT = "#ff7a2e";
export const RED = "#ff3b3b";

/** the engines' feet under the booster: [x, z] and which ring (0 centre, 1 middle, 2 outer) */
export const ENGINES: { x: number; z: number; ring: 0 | 1 | 2; a: number }[] = (() => {
  const out: { x: number; z: number; ring: 0 | 1 | 2; a: number }[] = [];
  const put = (n: number, r: number, ring: 0 | 1 | 2, a0: number) => {
    for (let i = 0; i < n; i++) { const a = a0 + (i / n) * Math.PI * 2; out.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, ring, a }); }
  };
  put(3, 0.085, 0, Math.PI / 2);
  put(10, 0.235, 1, 0.12);
  put(20, 0.383, 2, 0.05);
  return out;
})();
export const NOZ = { r: 0.058, len: 0.3 };

/** brushed stainless steel with faint weld bands (one texture, cached), frosting white with `frost` */
export function useSteel(frost = 0) {
  const fr = Math.round(frost * 10) / 10;
  return useMemo(() => {
    const tex = canvasTexture("L1121-steel", 256, 1024, (g) => {
      g.fillStyle = "#b9bec6"; g.fillRect(0, 0, 256, 1024);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd("st", i) > 0.5 ? "255,255,255" : "40,44,52"},${0.04 + rnd("sa", i) * 0.06})`; g.fillRect(0, rnd("sy", i) * 1024, 256, 1 + rnd("sh", i) * 2); }
      for (let y = 0; y < 1024; y += 28) { g.fillStyle = "rgba(60,64,72,0.35)"; g.fillRect(0, y, 256, 2); }
      for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(90,80,70,0.08)"; g.beginPath(); g.ellipse(rnd("bx", i) * 256, rnd("by", i) * 1024, 20 + rnd("bw", i) * 60, 8 + rnd("bh", i) * 30, 0, 0, Math.PI * 2); g.fill(); }
    });
    const c = Math.round(211 + 33 * fr).toString(16).padStart(2, "0");
    return mat("brushed", `#${c}${c}${Math.min(255, Math.round(222 + 33 * fr)).toString(16).padStart(2, "0")}`, { map: tex, metalness: 1 - 0.6 * fr, roughness: 0.32 + 0.5 * fr, side: 2 });
  }, [fr]);
}

/** one Raptor's nozzle bell, hanging from y=0 down `len`, mouth radius `r` */
export const Nozzle: React.FC<{ r?: number; len?: number; hot?: number; lit?: number }> = ({ r = NOZ.r, len = NOZ.len, hot = 0, lit = 0 }) => {
  const m = mat("brushed", hot > 0.05 ? "#8a6a58" : "#6b7078", { side: 2, emissive: HOT, emissiveIntensity: q(hot, 10) * 1.5 });
  // the bell in three flaring bands, narrow at the top (throat) and wide at the mouth
  const rs = [0.38, 0.66, 0.86, 1].map((x) => x * r);
  return (
    <group>
      {[0, 1, 2].map((i) => <mesh key={i} position={[0, -len * (i + 0.5) / 3, 0]} material={m}><cylinderGeometry args={[rs[i]!, rs[i + 1]!, len / 3, 24, 1, true]} /></mesh>)}
      <mesh position={[0, 0.03, 0]} material={mat("brushed", "#3b4048")}><cylinderGeometry args={[r * 0.45, r * 0.5, 0.07, 14]} /></mesh>
      {lit > 0.02 && <mesh position={[0, -len + 0.004, 0]} rotation-x={Math.PI / 2} material={glow("#ffd9a0", q(lit))}><circleGeometry args={[r * 0.95, 20]} /></mesh>}
    </group>
  );
};

/** a methane-oxygen flame: a white-blue core inside an orange sheath, flickering, pointing down from y=0 */
export const Flame: React.FC<{ f: number; k: number; r?: number; len?: number; seed: number }> = ({ f, k, r = NOZ.r, len = 1.4, seed }) => {
  if (k <= 0.02) return null;
  const fl = 1 + 0.07 * Math.sin(f * 1.9 + seed * 2.3) + 0.04 * Math.sin(f * 3.7 + seed);
  const L = len * k * fl;
  return (
    <group>
      <mesh position={[0, -L * 0.2, 0]} rotation-x={Math.PI} material={glow("#e9f1ff", q(0.95 * k))}><coneGeometry args={[r * 0.7, L * 0.4, 12, 1, true]} /></mesh>
      <mesh position={[0, -L * 0.45, 0]} rotation-x={Math.PI} material={glow("#ffb24a", q(0.6 * k))}><coneGeometry args={[r * 1.05, L * 0.9, 12, 1, true]} /></mesh>
      <mesh position={[0, -L * 0.6, 0]} rotation-x={Math.PI} material={glow("#ff6a1a", q(0.3 * k))}><coneGeometry args={[r * 1.5, L * 1.2, 12, 1, true]} /></mesh>
    </group>
  );
};

export type BoosterProps = {
  f: number;
  /** 0..1 per ring: centre, middle, outer engines burning */
  rings?: [number, number, number];
  /** flame length in units */
  flame?: number;
  /** 0..1: the front half of the skin swings away and shows the tanks */
  cut?: number;
  lox?: number; ch4?: number; frost?: number;
  /** 0..1 lights: the downcomer pipe, the shared dome, methane beads running down the pipe, oxygen beads to the engines */
  pipe?: number; dome?: number; flow?: number;
  /** the inner 13's tilt in radians (they swivel together) */
  gimbal?: number;
  /** an engine index that has gone dark (a failure) */
  dead?: number;
  /** extra brightness on the remaining engines when one is dead */
  carry?: number;
  /** grid fins out (0..1) and their tilt */
  fins?: number; finTilt?: number;
  /** outlines: 0..1 the outer ring outlined amber, the inner 13 outlined cyan */
  outerMark?: number; innerMark?: number;
  /** a lit band where the ship sits (the hot-staging ring venting) */
  vent?: number;
  /** 0..1 how much of each engine is shown (the recap pops them in) */
  show?: (i: number) => number;
};

/** Super Heavy, base of the aft skirt at y=0 (the engines hang below it) */
export const Booster: React.FC<BoosterProps> = ({ f, rings = [0, 0, 0], flame = 1.4, cut = 0, lox = 1, ch4 = 1, frost = 0, pipe = 0, dome = 0, flow = 0, gimbal = 0,
  dead = -1, carry = 0, fins = 1, finTilt = 0, outerMark = 0, innerMark = 0, vent = 0, show }) => {
  const steel = useSteel(frost);
  const half = Math.PI;
  const [l0, l1] = B.lox, [c0, c1] = B.ch4;
  const open = q(cut, 20);
  const beads = useMemo(() => Array.from({ length: 14 }, (_, i) => i / 14), []);
  return (
    <group>
      {/* the back half of the skin (always) and the front half (swings open on `cut`) */}
      <mesh position={[0, (B.h + B.skirt) / 2, 0]} material={steel}><cylinderGeometry args={[B.r, B.r, B.h - B.skirt, 48, 1, true, half / 2, half]} /></mesh>
      <group position={[B.r, 0, 0]} rotation-y={-open * 1.9}>
        <mesh position={[-B.r, (B.h + B.skirt) / 2, 0]} material={steel} visible={open < 0.98}><cylinderGeometry args={[B.r, B.r, B.h - B.skirt, 48, 1, true, half * 1.5, half]} /></mesh>
      </group>
      {/* the aft skirt round the engines */}
      <mesh position={[0, B.skirt / 2, 0]} material={mat("brushed", "#8d929b")}><cylinderGeometry args={[B.r * 1.02, B.r * 1.04, B.skirt, 48, 1, true]} /></mesh>
      <mesh position={[0, 0.02, 0]} rotation-x={Math.PI / 2} material={mat("clay", "#2a2d33", { side: 2 })}><ringGeometry args={[0.0, B.r * 1.03, 48]} /></mesh>
      {/* the hot-staging ring at the top: a dark band with vents */}
      <mesh position={[0, B.h + 0.15, 0]} material={mat("clay", "#2b2e35", { metalness: 0.5, roughness: 0.5 })}><cylinderGeometry args={[B.r, B.r, 0.3, 48, 1, true]} /></mesh>
      {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return (
        <mesh key={i} position={[Math.cos(a) * B.r * 1.005, B.h + 0.15, Math.sin(a) * B.r * 1.005]} rotation-y={-a} material={glow(vent > 0.05 ? HOT : "#101216", vent > 0.05 ? q(vent) : 1)}><boxGeometry args={[0.01, 0.2, 0.1]} /></mesh>); })}
      {/* four grid fins near the top */}
      {[0, 1, 2, 3].map((i) => { const a = Math.PI / 4 + (i * Math.PI) / 2; return (
        <group key={i} position={[Math.cos(a) * (B.r + 0.02), B.h - 0.45, Math.sin(a) * (B.r + 0.02)]} rotation-y={-a}>
          <group rotation-z={0} position={[0.14 * fins, 0, 0]} rotation-x={finTilt}>
            <mesh material={mat("brushed", "#5d636c")}><boxGeometry args={[0.28 * Math.max(0.3, fins), 0.04, 0.42]} /></mesh>
            {Array.from({ length: 5 }, (_, j) => <mesh key={j} position={[0, 0.025, -0.16 + j * 0.08]} material={mat("clay", "#22252b")}><boxGeometry args={[0.26 * Math.max(0.3, fins), 0.01, 0.012]} /></mesh>)}
          </group>
        </group>); })}
      {/* the tanks inside, seen when the skin opens */}
      {open > 0.02 && (
        <group>
          {/* liquid oxygen (lower) and methane (upper) */}
          <mesh position={[0, l0 + ((l1 - l0) * lox) / 2, 0]} material={mat("glass", LOX, { opacity: 0.55, emissive: LOX, emissiveIntensity: 0.35 })}><cylinderGeometry args={[B.r * 0.96, B.r * 0.96, Math.max(0.01, (l1 - l0) * lox), 40]} /></mesh>
          <mesh position={[0, c0 + ((c1 - c0) * ch4) / 2, 0]} material={mat("glass", CH4, { opacity: 0.55, emissive: CH4, emissiveIntensity: 0.35 })}><cylinderGeometry args={[B.r * 0.96, B.r * 0.96, Math.max(0.01, (c1 - c0) * ch4), 40]} /></mesh>
          {/* the shared dome between them, the bottom dome and the top dome */}
          <mesh position={[0, l1 + 0.02, 0]} scale={[1, 0.35, 1]} material={mat("brushed", "#aab0ba", { side: 2, emissive: TECH.white, emissiveIntensity: q(dome, 10) * 0.8 })}><sphereGeometry args={[B.r * 0.97, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          <mesh position={[0, l0, 0]} scale={[1, -0.3, 1]} material={mat("brushed", "#8c929b", { side: 2 })}><sphereGeometry args={[B.r * 0.97, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          <mesh position={[0, c1, 0]} scale={[1, 0.3, 1]} material={mat("brushed", "#8c929b", { side: 2 })}><sphereGeometry args={[B.r * 0.97, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          {/* the downcomer: methane's pipe down through the oxygen tank */}
          <mesh position={[0, (l0 + c0) / 2 - 0.2, 0]} material={mat("brushed", "#c9ced6", { emissive: CH4, emissiveIntensity: q(pipe, 10) * 1.2 })}><cylinderGeometry args={[0.05, 0.05, c0 - l0 + 0.4, 16]} /></mesh>
          {flow > 0.02 && beads.map((u0, i) => {
            const u = (u0 + f * 0.012) % 1;
            return <mesh key={i} position={[0, c0 - u * (c0 - l0 + 0.4), 0.055]} material={glow(CH4, q(flow))} renderOrder={5}><sphereGeometry args={[0.055, 10, 8]} /></mesh>;
          })}
          {flow > 0.02 && beads.map((u0, i) => {
            const u = (u0 + f * 0.015) % 1, a = (i / 14) * Math.PI * 2;
            return <mesh key={`o${i}`} position={[Math.cos(a) * 0.25, l0 - u * 0.45, Math.sin(a) * 0.25]} material={glow(LOX, q(flow))}><sphereGeometry args={[0.045, 8, 6]} /></mesh>;
          })}
        </group>
      )}
      {/* the 33 Raptors */}
      {ENGINES.map((e, i) => {
        const on = i === dead ? 0 : rings[e.ring];
        const tilt = e.ring < 2 ? gimbal : 0;
        const boost = dead >= 0 && i !== dead ? carry : 0;
        const sc = show ? show(i) : 1;
        if (sc <= 0.01) return null;
        return (
          <group key={i} position={[e.x, 0, e.z]} rotation-z={tilt} scale={sc}>
            <Nozzle hot={on * 0.6} lit={on} />
            <group position={[0, -NOZ.len, 0]}><Flame f={f} k={q(on * (1 + 0.25 * boost), 20)} len={flame} seed={i} /></group>
            {i === dead && <mesh position={[0, -NOZ.len - 0.02, 0]} rotation-x={Math.PI / 2} material={glow(RED, 0.9)}><torusGeometry args={[NOZ.r * 1.2, 0.012, 6, 24]} /></mesh>}
            {e.ring === 2 && outerMark > 0.02 && <mesh position={[0, -NOZ.len - 0.01, 0]} rotation-x={Math.PI / 2} material={glow(TECH.amber, q(outerMark))}><torusGeometry args={[NOZ.r * 1.12, 0.008, 6, 24]} /></mesh>}
            {e.ring < 2 && innerMark > 0.02 && <mesh position={[0, -NOZ.len - 0.01, 0]} rotation-x={Math.PI / 2} material={glow(TECH.cyan, q(innerMark))}><torusGeometry args={[NOZ.r * 1.12, 0.008, 6, 24]} /></mesh>}
          </group>
        );
      })}
    </group>
  );
};

/** Starship, its base at y=0: steel body, the nose, four flaps, the black heat-shield side */
export const Ship: React.FC<{ frost?: number }> = ({ frost = 0 }) => {
  const steel = useSteel(frost);
  return (
    <group>
      <mesh position={[0, (B.ship - 1.6) / 2, 0]} material={steel}><cylinderGeometry args={[B.r, B.r, B.ship - 1.6, 48, 1, true]} /></mesh>
      <mesh position={[0, B.ship - 1.6, 0]} scale={[1, 1.6 / B.r, 1]} material={steel}><sphereGeometry args={[B.r, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {/* the heat shield: black tiles over the windward half */}
      <mesh position={[0, (B.ship - 1.6) / 2, 0]} material={mat("clay", "#16181c", { roughness: 0.8 })}><cylinderGeometry args={[B.r * 1.006, B.r * 1.006, B.ship - 1.6, 48, 1, true, Math.PI * 0.5, Math.PI]} /></mesh>
      {[[1, 0.5], [-1, 0.5], [1, B.ship - 1.4], [-1, B.ship - 1.4]].map(([s, y], i) => (
        <mesh key={i} position={[0, y! + 0.35, s! * (B.r + 0.12)]} rotation-x={0} material={mat("brushed", "#9aa0a8")}><boxGeometry args={[0.06, i < 2 ? 0.9 : 0.55, 0.26]} /></mesh>
      ))}
    </group>
  );
};

/** the launch mount the booster stands on: a ring table on six legs, `h` tall */
export const Mount: React.FC<{ h?: number }> = ({ h = 1.9 }) => (
  <group>
    <mesh position={[0, h, 0]} material={mat("clay", "#5d6168", { roughness: 0.6, metalness: 0.4 })}><cylinderGeometry args={[0.95, 0.95, 0.22, 6, 1]} /></mesh>
    <mesh position={[0, h + 0.12, 0]} rotation-x={Math.PI / 2} material={mat("clay", "#2a2d33")}><ringGeometry args={[0.52, 0.95, 6]} /></mesh>
    {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; return (
      <mesh key={i} position={[Math.cos(a) * 0.78, h / 2, Math.sin(a) * 0.78]} material={mat("clay", "#6a6f77", { metalness: 0.4, roughness: 0.55 })}><boxGeometry args={[0.22, h, 0.22]} /></mesh>); })}
    {/* the flame deflector plate under it */}
    <mesh position={[0, 0.05, 0]} material={mat("brushed", "#3c4047")}><cylinderGeometry args={[1.0, 1.1, 0.1, 32]} /></mesh>
  </group>
);

/** the tower: a square truss `h` tall at (x, z), with the two catch arms on a carriage at height `armY`, `open` 0 shut
 * round the booster .. 1 swung wide, pointing toward +x (where the rocket stands) */
export const TOWER = { x: -1.55, h: 14.6, w: 1.0 };
export const Tower: React.FC<{ armY?: number; open?: number; shake?: number; lit?: number }> = ({ armY = 9.6, open = 1, shake = 0, lit = 0 }) => {
  const legs: V3[] = [[-0.5, 0, -0.5], [0.5, 0, -0.5], [-0.5, 0, 0.5], [0.5, 0, 0.5]];
  const n = 24, dh = TOWER.h / n;
  const m = mat("clay", "#3a3f47", { metalness: 0.5, roughness: 0.55 });
  return (
    <group position={[TOWER.x + shake, 0, 0]}>
      {legs.map((l, i) => <mesh key={i} position={[l[0], TOWER.h / 2, l[2]]} material={m}><boxGeometry args={[0.09, TOWER.h, 0.09]} /></mesh>)}
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[0, (i + 0.5) * dh, 0]}>
          <mesh position={[0, dh / 2, 0.5]} material={m}><boxGeometry args={[1, 0.04, 0.04]} /></mesh>
          <mesh position={[0, dh / 2, -0.5]} material={m}><boxGeometry args={[1, 0.04, 0.04]} /></mesh>
          <mesh position={[0.5, dh / 2, 0]} material={m}><boxGeometry args={[0.04, 0.04, 1]} /></mesh>
          <mesh position={[0, 0, 0.5]} rotation-z={(i % 2 ? 1 : -1) * Math.atan2(dh, 1)} material={m}><boxGeometry args={[Math.hypot(1, dh), 0.03, 0.03]} /></mesh>
          <mesh position={[0.5, 0, 0]} rotation-x={(i % 2 ? 1 : -1) * Math.atan2(dh, 1)} material={m}><boxGeometry args={[0.03, 0.03, Math.hypot(1, dh)]} /></mesh>
          {i % 3 === 0 && <mesh position={[0.52, 0, 0.52]} material={glow(i % 2 ? RED : "#ffd9a0", 0.9)}><sphereGeometry args={[0.035, 6, 5]} /></mesh>}
        </group>
      ))}
      {/* the carriage and the two arms, hinged at the tower's front corners */}
      <group position={[0.5, armY, 0]}>
        <mesh material={mat("brushed", "#4b5058")}><boxGeometry args={[0.3, 0.6, 1.2]} /></mesh>
        {[1, -1].map((s) => (
          <group key={s} position={[0.1, 0, s * 0.45]} rotation-y={s * (0.12 + open * 0.75)}>
            <mesh position={[1.25, 0, 0]} material={mat("clay", "#4a4f57", { metalness: 0.5, roughness: 0.45, emissive: TECH.cyan, emissiveIntensity: q(lit, 10) * 0.6 })}><boxGeometry args={[2.5, 0.32, 0.16]} /></mesh>
            <mesh position={[1.25, 0.18, 0]} material={mat("clay", "#2a2e35")}><boxGeometry args={[2.4, 0.04, 0.17]} /></mesh>
          </group>
        ))}
      </group>
      {/* the top crane */}
      <mesh position={[0.4, TOWER.h + 0.2, 0]} material={m}><boxGeometry args={[1.6, 0.18, 0.18]} /></mesh>
    </group>
  );
};

/** the dusk coast round the pad: sand flats, the sea to the east, a far shoreline glow */
export const Coast: React.FC = () => (
  <group>
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 0]} material={mat("glossy", "#121012", { roughness: 0.6 })}><circleGeometry args={[60, 48]} /></mesh>
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.0, 0]} material={mat("glossy", "#1c1a1a", { roughness: 0.55 })}><circleGeometry args={[4.5, 48]} /></mesh>
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.005, -34]} material={mat("glossy", "#0f2233", { roughness: 0.15 })}><planeGeometry args={[160, 40]} /></mesh>
    {Array.from({ length: 30 }, (_, i) => <mesh key={i} position={[(rnd("cl", i) - 0.5) * 80, 0.1, -55 + rnd("cz", i) * 4]} material={glow("#ffcf8a", 0.8)}><sphereGeometry args={[0.08, 6, 4]} /></mesh>)}
  </group>
);

/** a single giant engine bell in outline over the ring: the "one big one" the hook asks about */
export const GhostBell: React.FC<{ k: number; y?: number }> = ({ k, y = 0 }) => {
  if (k <= 0.02) return null;
  const pts: V3[] = [];
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2; pts.push([Math.cos(a) * 0.42, y - 0.62, Math.sin(a) * 0.42]); }
  return (
    <group>
      {pts.slice(0, -1).map((p, i) => <Beam key={i} a={p} b={pts[i + 1]!} r={0.01} color={TECH.amber} o={k} />)}
      {[0, 6, 12, 18].map((i) => <Beam key={`s${i}`} a={[pts[i]![0] * 0.4, y, pts[i]![2] * 0.4]} b={pts[i]!} r={0.01} color={TECH.amber} o={k} />)}
      <Outline c={[0, y + 0.05, 0]} s={[0.36, 0.1, 0.36]} k={k} color={TECH.amber} r={0.008} />
    </group>
  );
};

export default Booster;
