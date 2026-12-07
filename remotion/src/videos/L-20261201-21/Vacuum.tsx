// Vacuum: a section of the column as a glass tube: air molecules (nitrogen pairs, oxygen pairs) drifting in it, a turbo pump
// on the side, an airlock with a sample rod, a speckle screen below. Actions: air, drift, block, pulse, breath, crowd, nitro,
// oxy, fire, one, hit, flash, bounce, trail, many, scatter, haze, sample, noise, pump, spin, suck, thin, fewer, clear, seal,
// rod, lock, outside, hold, beam, leak, red, straight.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, TECH, xray, type V3 } from "../../three/index";
import { Beam, Dots, DotGrid, EBLUE, FloorGrid, LAB, LRED, q, r01, Shot, streamPts, useBeat, Words, type Anchor } from "./kit";

const TOP = 4.6, BOT = -2.6, TR = 1.5, PUMP: V3 = [TR + 1.1, 1, 0], LOCK: V3 = [-TR - 0.1, 0, 0];
const N = 46;

const Vacuum: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const clearAll = has("clear") && at("clear") <= 2;
  // how many molecules are in the tube, and where
  const base = clearAll ? 0 : has("air") || has("fire") || has("many") || has("pump") ? 1 : 0;
  const breath = k("breath", 20);
  const leak = has("leak") ? Math.min(1, (f - at("leak")) / 60) : 0;
  const suckT = has("suck") ? f - at("suck") : -1;
  const left = has("clear") && !clearAll && f >= at("clear") ? 0 : has("fewer") && f >= at("fewer") ? 0.12 : has("thin") && f >= at("thin") ? 0.4 : 1;
  const mols = Array.from({ length: N }, (_, i) => {
    const extra = i >= 30;
    const on = leak > 0 ? (r01("lk", i) < leak) : extra ? breath > r01("br", i) : base > 0;
    if (!on || (left < 1 && r01("left", i) > left && suckT < 0)) return null;
    let x = (r01("mx", i) - 0.5) * 2 * (TR - 0.3), y = BOT + 0.6 + r01("my", i) * (TOP - BOT - 1.2), z = (r01("mz", i) - 0.5) * 1.6;
    x += 0.25 * Math.sin(f * 0.03 + i); y += 0.25 * Math.cos(f * 0.025 + i * 1.3); z += 0.2 * Math.sin(f * 0.02 + i * 0.7);
    if (leak > 0) { const u = Math.min(1, (f - at("leak") - i) / 50); x = LOCK[0] + (x - LOCK[0]) * Math.max(0, u); y = LOCK[1] + (y - LOCK[1]) * Math.max(0, u); }
    if (suckT >= 0) { const u = Math.max(0, Math.min(1, (suckT - (i % 20) * 2) / 26)); if (u >= 1 || (left < 1 && r01("left", i) > left && u > 0.5)) return null; x += (PUMP[0] - x) * u; y += (PUMP[1] - y) * u; z *= 1 - u; }
    return { p: [x, y, z] as V3, oxy: i % 5 === 1, a: r01("ma", i) * 6 + f * 0.02 };
  }).filter((m): m is { p: V3; oxy: boolean; a: number } => m !== null);
  const nitroK = k("nitro", 12), oxyK = k("oxy", 12), redK = has("pulse") && f >= at("pulse") ? Math.max(0, 1 - (f - at("pulse")) / 20) : 0;
  // one electron: in from the top, hits the first molecule in its path, flies off sideways
  const hitAt = at("hit", Infinity);
  const target: V3 = [0.1, 1.6, 0];
  const oneT = has("one") ? f - at("one") : -1;
  const eP: V3 | null = oneT < 0 ? null : f < hitAt ? [0.1, TOP - (TOP - target[1]) * Math.min(1, oneT / Math.max(1, hitAt - at("one"))), 0]
    : [target[0] + (f - hitAt) * 0.06, target[1] - (f - hitAt) * 0.03, 0.2];
  const straight = has("straight") && f >= at("straight") ? Math.min(1, (f - at("straight")) / 35) : 0;
  const pumpSpin = (has("pump") ? f - at("pump") : 0) * (has("spin") && f >= at("spin") ? 0.6 : 0.3);
  const anchors: Record<string, Anchor> = {
    tube: { look: [0, 1, 0], dir: [0.3, 0.2, 1], d: 8.5 },
    air: { look: [0, 1.6, 0], dir: [0.25, 0.15, 1], d: 5 },
    pump: { look: [PUMP[0] - 0.4, PUMP[1], 0], dir: [0.55, 0.25, 1], d: 4 },
    lock: { look: [LOCK[0] - 0.4, 0, 0], dir: [-0.45, 0.2, 1], d: 3.6 },
  };
  const pos = (on: string): V3 => on === "pump" ? [PUMP[0] + 0.4, PUMP[1] + 1, 0.4] : on === "lock" ? [LOCK[0] - 0.8, 0.9, 0.5] : on === "air" ? [-0.8, 2.6, 0.6] : [0.9, TOP - 0.6, 0.6];
  const hazeOn = k("haze", 20), noise = k("noise", 14);
  const scatT = has("scatter") ? f - at("scatter") : has("many") ? f - at("many") : -1;
  const beamOn = Math.max(k("beam", 10), straight > 0 ? 1 : 0, has("fire") && !has("one") ? k("fire", 10) : 0);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="vac" backdrop={LAB} floor={false} bloom={1.1} light={0.85}
      dust={{ c: [0, 1, 0], r0: 5, r1: 13, size: 0.12, color: "#8fe8ff" }} fog={{ color: "#020609", near: 12, far: 32 }}>
      <mesh position={[0, BOT - 0.41, 0]} rotation-x={-Math.PI / 2} material={mat("glossy", "#071014")}><planeGeometry args={[30, 14]} /></mesh>
      <mesh position={[0, 1.5, -3.2]} material={mat("clay", "#14202a")}><planeGeometry args={[24, 12]} /></mesh>
      <DotGrid x0={-9} x1={9} y0={BOT} y1={6} z={-3.18} gap={0.4} size={0.1} color="#2a4a5e" />
      {[-6, -4, 4, 6].map((x) => <mesh key={x} position={[x, 1.5, -3.15]} material={glow("#2a8aa8", 0.35)}><boxGeometry args={[0.08, 8, 0.02]} /></mesh>)}
      <FloorGrid x0={-7} x1={7} z0={-4} z1={4} y={BOT - 0.4} step={0.6} color="#18303a" o={0.6} />
      {/* the tube: a glass wall, steel flanges top and bottom, seals that glow */}
      <mesh position={[0, (TOP + BOT) / 2, 0]} material={xray("#8fd8ff", 0.6)}><cylinderGeometry args={[TR, TR, TOP - BOT, 40, 1, true]} /></mesh>
      {[TOP, BOT].map((y, i) => <mesh key={i} position={[0, y, 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#9aa3ad", { emissive: TECH.lime, emissiveIntensity: q(k("seal", 14) * 0.5) })}><torusGeometry args={[TR + 0.05, 0.12, 10, 40]} /></mesh>)}
      <mesh position={[0, TOP + 0.6, 0]} material={mat("white", "#dfe4ea")}><cylinderGeometry args={[TR * 0.7, TR + 0.1, 1.2, 32]} /></mesh>
      {Array.from({ length: 14 }, (_, i) => <mesh key={`r${i}`} position={[0, BOT + 0.3 + i * 0.5, 0]} rotation-x={Math.PI / 2} material={glow("#6ac8e8", 0.28)}><torusGeometry args={[TR + 0.01, 0.008, 4, 48]} /></mesh>)}
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <mesh key={`v${i}`} position={[TR * Math.cos(a), (TOP + BOT) / 2, TR * Math.sin(a)]} material={glow("#6ac8e8", 0.22)}><boxGeometry args={[0.012, TOP - BOT, 0.012]} /></mesh>; })}
      {/* the speckle screen at the bottom */}
      <mesh position={[0, BOT + 0.05, 0]} rotation-x={-Math.PI / 2} material={glow("#203040", 0.8)}><circleGeometry args={[TR - 0.1, 40]} /></mesh>
      {noise > 0.02 && <Dots pts={Array.from({ length: 140 }, (_, i): V3 => [(r01("nz", i + (Math.floor(f / 3) % 7) * 140) - 0.5) * 2.4, BOT + 0.08, (r01("nw", i + (Math.floor(f / 3) % 7) * 140) - 0.5) * 2.4]).filter((v) => Math.hypot(v[0], v[2]) < TR - 0.15)} color="#cfe8ff" size={0.08} o={noise} />}
      {has("sample") && <mesh position={[0, BOT + 1.2, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.amber, 0.25)}><circleGeometry args={[0.2, 20]} /></mesh>}
      {/* the molecules: pairs of balls */}
      {mols.map((m, i) => (
        <group key={i} position={m.p} rotation={[m.a, m.a * 0.7, 0]}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.09, 0, 0]} material={m.oxy ? (oxyK > 0.5 || redK > 0 ? glow(LRED, q(0.6 + 0.4 * redK)) : mat("glossy", "#c86a6a")) : (nitroK > 0.5 ? glow("#6fb8ff", 0.8) : redK > 0 ? glow(LRED, q(0.5 + 0.5 * redK)) : mat("glossy", "#8fa6c8"))}><sphereGeometry args={[0.1, 12, 8]} /></mesh>
          ))}
        </group>
      ))}
      {/* one electron, its hit and its bent path */}
      {eP && <mesh position={eP} material={glow(TECH.white, 1)}><sphereGeometry args={[0.07, 12, 8]} /></mesh>}
      {has("hit") && f >= hitAt && f < hitAt + 12 && <mesh position={target} material={glow(TECH.amber, q(1 - (f - hitAt) / 12))}><sphereGeometry args={[0.3, 16, 10]} /></mesh>}
      {has("trail") && f >= at("trail") && <group><Beam a={[0.1, TOP, 0]} b={target} r={0.015} color={EBLUE} o={0.6} /><Beam a={target} b={[target[0] + 1.3, target[1] - 0.65, 0.2]} r={0.015} color={EBLUE} o={0.6} /></group>}
      {/* the whole beam scattering */}
      {scatT >= 0 && <Dots pts={Array.from({ length: 40 }, (_, i): V3 => {
        const u = ((scatT * 0.025 + i / 40) % 1), hy = TOP - r01("sy", i) * 3.5, yy = TOP - u * 6;
        if (yy > hy) return [0, yy, 0];
        const d = hy - yy, ang = r01("sa", i) * Math.PI * 2;
        return [Math.min(TR - 0.1, d * 0.8) * Math.cos(ang), yy + d * 0.5, Math.min(1.2, d * 0.8) * Math.sin(ang)];
      })} color={EBLUE} size={0.1} />}
      {hazeOn > 0.02 && <mesh position={[0, 0.8, 0]} material={glow("#5ab8ff", q(0.12 * hazeOn))}><cylinderGeometry args={[TR - 0.1, TR - 0.1, 5, 24, 1, true]} /></mesh>}
      {/* the straight beam once the tube is empty */}
      {beamOn > 0.02 && !leak && <group><Beam a={[0, TOP, 0]} b={[0, TOP - (TOP - BOT) * (straight > 0 ? straight : 1), 0]} r={0.05} color={EBLUE} o={0.5 * beamOn} /><Dots pts={streamPts([0, TOP, 0], [0, BOT + 0.1, 0], f, 18, 0.03, 0.04, "vb")} color={EBLUE} size={0.09} /></group>}
      {leak > 0 && <group><Beam a={[0, TOP, 0]} b={[0, BOT + 0.1, 0]} r={0.05 + 0.4 * k("haze", 20)} color={EBLUE} o={0.4 - 0.25 * k("haze", 20)} /></group>}
      {has("red") && f >= at("red") && <mesh position={[0.6, TOP + 0.8, 0.95]} material={glow(LRED, q(0.5 + 0.5 * Math.abs(Math.sin(f * 0.2))))}><sphereGeometry args={[0.12, 12, 8]} /></mesh>}
      {/* the turbo pump */}
      <group position={PUMP}>
        <mesh position={[-0.6, 0, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#7d8794")}><cylinderGeometry args={[0.35, 0.35, 0.6, 20]} /></mesh>
        <mesh rotation-z={Math.PI / 2} material={xray("#bfe8ff", 0.5)}><cylinderGeometry args={[0.75, 0.75, 0.9, 32, 1, true]} /></mesh>
        <group rotation-x={pumpSpin}>
          {Array.from({ length: 10 }, (_, i) => <mesh key={i} rotation-x={(i * Math.PI) / 5} position={[0, 0, 0]} material={mat("brushed", "#d5dbe3")}><boxGeometry args={[0.6, 0.66, 0.05]} /></mesh>)}
        </group>
        <mesh position={[0.6, 0, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#59616d")}><cylinderGeometry args={[0.8, 0.8, 0.3, 32]} /></mesh>
      </group>
      {/* the airlock and the sample rod */}
      <group position={LOCK}>
        <Block size={[0.5, 0.9, 0.9]} radius={0.05} material={mat("brushed", "#6b7380")} />
        <mesh position={[-0.27, 0, 0]} rotation-y={-Math.PI / 2} material={glow(has("lock") && f >= at("lock") && f < at("lock") + 30 ? TECH.lime : "#22303c", 0.8)}><planeGeometry args={[0.6, 0.6]} /></mesh>
      </group>
      {has("rod") && f >= at("rod") && <mesh position={[LOCK[0] - 2.5 + 2.4 * k("rod", 40), 0, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#c0c6cf")}><cylinderGeometry args={[0.07, 0.07, 3.2, 12]} /></mesh>}
      {has("outside") && f >= at("outside") && <Dots pts={Array.from({ length: 10 }, (_, i): V3 => [LOCK[0] - 0.6 - 0.1 * Math.abs(Math.sin(f * 0.2 + i)), -0.4 + i * 0.09, -0.3 + r01("ou", i) * 0.6])} color={LRED} size={0.12} />}
      <Words b={b} pos={pos} signAt={() => [-3.2, 3.6, -0.5]} px={46} signH={0.42} />
    </Shot>
  );
};
export default Vacuum;
