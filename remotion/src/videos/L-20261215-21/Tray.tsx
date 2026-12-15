// Tray: one compute tray pulled out on a dark bench, lid off, seen from above: two boards, each with a processor (CPU)
// and its memory sticks and two AI chips under cold plates, coolant tubes to the couplings at the front, a power cable
// and fans at the back. Actions: coolant, plates, boards, cpu, cpulift, mem, gpus, idlechips (the AI chips go dark),
// work (beads from the CPU into the chips), lift/lower (a chip's cold plate lifts and comes back), reveal, pulse,
// flip/flipall (sparks: switches flipping), out/outnext (answer beads leave the chip), power/powerin (power beads in
// along the cable), fans, heat/heatall/glowhot (heat rising off the chips), warm/warmout (the outgoing coolant turns
// red and leaves), cooled/cooler (the heat fades), dark/grid/wake/few (the chip's blocks: only a few wake), newchip,
// oldchip (a dim ghost of an old chip), figc (a plate flashes as its figure lands). Figures from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { mat, glow, rnd, TECH, type V3 } from "../../three/index";
import { Beam, Dots, FloorGrid, lerpV, NIGHT, q, Shot, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { COOL, GREEN, Package, Tray as TrayModel, trayCPU, trayGPU } from "./chip";

const HOT = "#ff6a4a";
const WAKE = [7, 8, 14, 22];
const Tray: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const lift = Math.max(k("lift", 30), (has("reveal") || has("pulse") || has("grid") || has("flip")) && !has("lift") ? 1 : 0) * (1 - k("lower", 24));
  const G = trayGPU(0, 0);
  const pulse = has("pulse") ? Math.abs(Math.sin((f - at("pulse", 0)) * 0.18)) * k("pulse", 8) : 0;
  const dark = k("dark", 10);
  const chipLit = Math.max(0.15, (0.35 + 0.45 * Math.max(k("reveal", 12), pulse) + 0.3 * k("glowhot", 12)) * (1 - 0.8 * dark));
  const gpus = k("gpus", 12) * (1 - k("idlechips", 12));
  const heatA = Math.max(k("heat", 16), k("heatall", 16), k("glowhot", 16) * 0.6) * (1 - Math.max(k("cooled", 20), k("cooler", 20)));
  const heatAll = Math.max(k("heatall", 16), has("heat") && has("heatall") ? 0 : k("heat", 16) * 0.7) * (1 - Math.max(k("cooled", 20), k("cooler", 20)));
  const warm = Math.max(k("warm", 14), k("warmout", 14) * 0.8);
  const power = Math.max(k("power", 10), k("powerin", 10));
  const fans = k("fans", 12);
  const chips = [trayGPU(0, 0), trayGPU(0, 1), trayGPU(1, 0), trayGPU(1, 1)];
  // heat ripples off the chips
  const heatPts: { p: V3; o: number; r: number }[] = [];
  if (heatA > 0.02) chips.forEach((c, ci) => {
    const amt = ci === 0 ? heatA : heatAll;
    if (amt <= 0.02) return;
    for (let j = 0; j < 4; j++) { const u = ((f * 0.025 + j / 4 + ci * 0.17) % 1); heatPts.push({ p: [c[0] + (rnd("ht", ci * 9 + j) - 0.5) * 0.3, 0.45 + u * 1.6, c[2]], o: q(0.4 * amt * (1 - u)), r: 0.18 + 0.2 * u }); }
  });
  // power beads in along the cable at the back
  const cable: [V3, V3] = [[0, 0.25, -3.6], [0, 0.25, -1.6]];
  const powerPts = power > 0.02 ? Array.from({ length: has("newchip") ? 3 : 10 }, (_, i): V3 => lerpV(cable[0], cable[1], ((f * 0.03) + i / (has("newchip") ? 3 : 10)) % 1)) : [];
  // warm coolant leaving at the front
  const warmPts = has("warmout") && on("warmout") ? Array.from({ length: 12 }, (_, i): V3 => {
    const u = ((f * 0.03) + i / 12) % 1;
    return [(i % 2 ? 1 : -1) * 1.0, 0.3, 1.8 + u * 2.2];
  }) : [];
  // sparks: switches flipping on the uncovered chip, or on all four
  const sparkPts = (n: string, all: boolean) => (has(n) && on(n) ? (all ? chips : [G]).flatMap((c, ci) => Array.from({ length: 10 }, (_, j): V3 => {
    const t = Math.floor((f - at(n)) / 3);
    return [c[0] + (rnd("sp", t * 31 + j + ci * 7) - 0.5) * 0.8, 0.42, c[2] + (rnd("sp", t * 17 + j + ci * 5 + 3) - 0.5) * 0.8];
  })) : []);
  const sparks = [...sparkPts("flip", false), ...sparkPts("flipall", true)];
  // answer beads leaving the chip
  const outB = (n: string) => (has(n) && on(n) && f - at(n) < 30 ? [lerpV([G[0], 0.5, G[2]], [G[0] + 0.6, 1.8, G[2] + 2.6], (f - at(n)) / 30)] : []);
  // the chip's blocks: only a few wake
  const gridK = Math.max(k("grid", 12), has("wake") ? 0.6 : 0);
  const wake = k("wake", 10), few = has("few") && on("few") ? Math.abs(Math.sin((f - at("few")) * 0.2)) : 0;
  // work beads into the woken blocks
  const work = k("work", 12);
  const newchip = k("newchip", 26), old = k("oldchip", 14);
  const memK = k("mem", 12);
  const cpuLift = has("cpulift") && on("cpulift") ? Math.sin(Math.min(1, (f - at("cpulift")) / 30) * Math.PI) : 0;
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 0.2, -0.1], dir: [0.05, 1.35, 0.95], d: 7.2 },
    cpu: { look: trayCPU(0), dir: [0.25, 1.2, 0.9], d: 3.6 },
    gpu: { look: [G[0], 0.2, G[2]], dir: [0.3, 1.25, 0.85], d: 2.5 },
    mem: { look: [trayCPU(0)[0] + 0.6, 0.2, trayCPU(0)[2]], dir: [0.3, 1.1, 0.9], d: 2.8 },
    plate: { look: [trayGPU(0, 1)[0], 0.25, trayGPU(0, 1)[2]], dir: [0.35, 1.0, 1], d: 2.7 },
  };
  const pos = (on2: string): V3 => on2 === "cpu" ? [trayCPU(0)[0], 0.6, trayCPU(0)[2]] : [G[0] + 0.15, 0.75, G[2] + 0.85];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="tray" backdrop={NIGHT} floor={false} bloom={1.15} light={1.0}
      dust={{ c: [0, 1, 0], r0: 4, r1: 14, size: 0.06, color: "#9fd0ff" }} fog={{ color: "#03050c", near: 10, far: 30 }}>
      <mesh material={mat("clay", "#14181f", { roughness: 0.6 })} position={[0, -0.15, -0.5]}><boxGeometry args={[9, 0.3, 8]} /></mesh>
      <FloorGrid x0={-4.4} x1={4.4} z0={-4.3} z1={3.3} y={0.002} step={0.4} color="#1e2a40" o={0.5} />
      <Hit f={f} hit={hitFrames(b)}><TrayModel f={f} cool={Math.max(k("coolant", 12), k("plates", 12), 0.35)} edge={k("boards", 12)} cpu={Math.max(k("cpu", 12), k("cpulift", 12))} gpus={gpus} work={work} lift={lift}
        pkg={{ lit: chipLit, one: 0, seam: 0, part: 0, f }} /></Hit>
      {/* memory sticks beside each processor */}
      {[0, 1].map((bd) => [0, 1, 2, 3].map((i) => {
        const c = trayCPU(bd);
        return <mesh key={`${bd}-${i}`} position={[c[0] + 0.55 + i * 0.09, 0.22, c[2]]} material={mat("clay", "#1f2c3a", { emissive: TECH.cyan, emissiveIntensity: q(memK, 10) * 0.9 + 0.05 })}><boxGeometry args={[0.04, 0.26, 0.7]} /></mesh>;
      }))}
      {cpuLift > 0.02 && <mesh position={[trayCPU(0)[0], 0.3 + cpuLift * 0.5, trayCPU(0)[2]]} material={glow(TECH.cyan, q(0.7 * cpuLift))}><boxGeometry args={[0.5, 0.04, 0.5]} /></mesh>}
      {/* the power cable and fans at the back */}
      <Beam a={cable[0]} b={cable[1]} r={0.05} color={power > 0.02 ? TECH.amber : "#2a2e36"} o={0.4 + 0.5 * power} />
      <Dots pts={powerPts} color={TECH.amber} size={0.14} o={q(power)} />
      {[-1.6, -0.8, 0.8, 1.6].map((x, i) => (
        <group key={i} position={[x, 0.2, -1.75]} rotation-z={f * (0.03 + 0.4 * fans)}>
          {[0, 1, 2].map((j) => <mesh key={j} rotation-z={(j * Math.PI * 2) / 3} material={mat("brushed", "#4a505a")}><boxGeometry args={[0.3, 0.07, 0.02]} /></mesh>)}
          <mesh material={glow(TECH.cyan, q(0.1 + 0.5 * fans))}><torusGeometry args={[0.18, 0.01, 6, 24]} /></mesh>
        </group>
      ))}
      {/* heat, sparks, answer beads */}
      {heatPts.map((h, i) => <mesh key={i} position={h.p} material={glow(HOT, h.o)}><sphereGeometry args={[h.r, 10, 8]} /></mesh>)}
      {k("glowhot", 12) > 0.02 && chips.map((c, i) => <mesh key={i} position={[c[0], 0.33, c[2]]} material={glow("#ff9a4a", q(0.5 * k("glowhot", 12) * (1 - Math.max(k("cooled", 20), k("cooler", 20)))))}><boxGeometry args={[0.95, 0.01, 0.95]} /></mesh>)}
      {warm > 0.02 && [0, 1].map((bd) => <Beam key={bd} a={[(bd ? 1 : -1) * 1.0, 0.3, 0.2]} b={[(bd ? 1 : -1) * 1.0, 0.3, 1.8]} r={0.04} color={HOT} o={q(0.8 * warm)} />)}
      <Dots pts={warmPts} color={HOT} size={0.16} o={q(warm)} />
      <Dots pts={sparks} color="#e8f4ff" size={0.09} o={0.95} />
      <Dots pts={[...outB("out"), ...outB("outnext")]} color={TECH.white} size={0.24} o={1} />
      {/* the chip's model blocks: dark, then only a few wake */}
      {gridK > 0.02 && lift > 0.5 && Array.from({ length: 30 }, (_, i) => {
        const x = G[0] - 0.36 + (i % 6) * 0.145, z = G[2] - 0.3 + Math.floor(i / 6) * 0.145;
        const woke = WAKE.includes(i) ? wake * (0.6 + 0.4 * few) : 0;
        return <mesh key={i} position={[x, 0.27, z]} material={glow(woke > 0.05 ? GREEN : "#1c2a44", q(0.35 * gridK + 0.65 * woke))}><boxGeometry args={[0.11, 0.02, 0.11]} /></mesh>;
      })}
      {work > 0.02 && gridK > 0.02 && <Dots pts={WAKE.map((w, i): V3 => {
        const tgt: V3 = [G[0] - 0.36 + (w % 6) * 0.145, 0.32, G[2] - 0.3 + Math.floor(w / 6) * 0.145];
        return lerpV(trayCPU(0), tgt, ((f * 0.03) + i / 4) % 1);
      })} color={TECH.amber} size={0.1} o={q(work)} />}
      {/* a new chip sliding into place; a dim ghost of an old one beside it */}
      {has("newchip") && <Package lit={0.5 + 0.4 * pulse} scale={0.2} position={[G[0] + (1 - newchip) * 3.2, 0.12 + 0.05 + (1 - newchip) * 0.6, G[2]]} />}
      {old > 0.02 && <group position={[G[0] - 0.2, 1.3, G[2] + 1.6]} scale={0.2}><Package lit={0.05} /><mesh position={[0, 0.2, 0]} material={glow("#7f8aa0", q(0.3 * old))}><boxGeometry args={[5.2, 0.02, 4.4]} /></mesh></group>}
      {has("figc") && on("figc") && <mesh position={[G[0] + 0.15, 0.5, G[2] + 0.85]} material={glow(GREEN, q(0.8 * Math.max(0, 1 - (f - at("figc")) / 20)))}><boxGeometry args={[1.6, 0.02, 0.02]} /></mesh>}
      {/* the coolant beads lighting into the plates */}
      {k("plates", 12) > 0.02 && <Dots pts={chips.map((c, i): V3 => lerpV([c[0], 0.3, 1.8], [c[0], 0.3, c[2]], ((f * 0.03) + i / 4) % 1))} color={COOL} size={0.12} o={q(k("plates", 12))} />}
      <Words b={b} pos={pos} px={44} />
    </Shot>
  );
};
export default Tray;
