// Phone: a phone propped on a dark desk at night, a chatbot open on it, a glass of water and a desk lamp beside it,
// the energy meter floating by the phone, a power cable to the wall; far behind (camera `far`), a data-centre hall.
// Actions (params.moments `do`): type, send, beam (the question flies off to the hall), stream, clear, dim, trail,
// hall, rows, grow (the hall's second row), heat, vapour (a plume off the hall), plug (power beads along the cable),
// lamp, drop, drops, fill, ripple, glassmist, figglass, meter, tick, spin, zero, figm. Figures from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { Beam, Dots, lerpV, NIGHT, q, Ripples, Shot, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { chatTexture, HALL, HallRacks, RACK_H } from "./chip";
import { Meter } from "./meter";

const SCREEN: V3 = [0, 1.75, 0.3];
const GLASS: V3 = [-1.9, 0, 0.5];
const METER: V3 = [2.05, 1.9, 0.25];
const HALL_AT: V3 = [0, -2.5, -34];
const QUESTION = "How much power does this question use?";

const Phone: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const cleared = on("clear");
  const typing = has("type") && (!has("clear") || cleared);
  const chars = typing ? Math.max(0, Math.min(QUESTION.length, Math.floor((f - at("type")) / 1.1))) : cleared ? 0 : QUESTION.length;
  const lines = cleared ? 0 : has("stream") ? (at("stream") <= 2 ? 8 : on("stream") ? Math.min(8, 1 + Math.floor((f - at("stream")) / 5)) : 0) : 0;
  const tex = chatTexture(QUESTION, chars, lines, Math.floor(f / 9) % 2 === 0);
  const dimScreen = has("dim") ? Math.max(0, k("dim", 8) - (on("meter") ? k("meter", 10) : 0)) * 0.6 : 0;
  const sendPulse = has("send") && on("send") ? Math.max(0, 1 - (f - at("send")) / 14) : 0;
  // the question dot: from the screen up and away to the far hall
  const hallTop: V3 = [HALL_AT[0], HALL_AT[1] + RACK_H + 2, HALL_AT[2] + 6];
  const dot = on("beam") ? lerpV([SCREEN[0] + 0.4, SCREEN[1] + 0.9, SCREEN[2] + 0.2], hallTop, Math.min(1, (f - at("beam")) / 34)) : null;
  // the far hall: lit as a whole, row by row, its second row (grow)
  const hallOn = Math.max(k("hall", 16), k("rows", 10) * 0.6, k("heat", 10) * 0.5);
  const rowsU = has("rows") && on("rows") ? (f - at("rows")) / 3 : -99;
  const grow = k("grow", 20);
  const lit = (row: number, i: number) => Math.max(0.05, row === 0 ? hallOn * 0.55 : grow * 0.6, row === 0 && rowsU > -50 ? q(Math.min(1, Math.max(0, rowsU - i)), 4) * 0.8 : 0);
  const heat = k("heat", 20), vapour = k("vapour", 24);
  // the glass: drops, its level, rings and mist
  const level = 0.55 + 0.35 * k("fill", 50);
  const dropT = (name: string, i = 0) => (has(name) && on(name) ? ((f - at(name)) - i * 12) / 14 : -1);
  const dropsN = has("drops") && on("drops") ? Math.min(8, Math.floor((f - at("drops")) / 9) + 1) : 0;
  const drops: V3[] = [];
  const d0 = dropT("drop");
  if (d0 >= 0 && d0 < 1) drops.push([GLASS[0], 3.2 - 2.4 * d0 * d0, GLASS[2]]);
  for (let i = 0; i < dropsN; i++) { const u = ((f - at("drops")) - i * 9) / 12; if (u >= 0 && u < 1) drops.push([GLASS[0] + (rnd("dr", i) - 0.5) * 0.2, 3.2 - 2.4 * u * u, GLASS[2]]); }
  const ringAt = Math.min(has("drop") ? at("drop") + 14 : Infinity, has("ripple") ? at("ripple") : Infinity, has("drops") ? at("drops") + 12 : Infinity);
  const plug = k("plug", 10);
  const cable: V3[] = [[0.3, 0.12, -0.2], [0.8, 0.05, -1.2], [-2.5, 0.05, -2.2], [-5.5, 0.05, -2.4]];
  const plugBeads = plug > 0.02 ? Array.from({ length: 14 }, (_, i): V3 => {
    const u = ((f * 0.025 + i / 14) % 1), s = (1 - u) * 3, j = Math.min(2, Math.floor(s)), t = s - j;
    return lerpV(cable[3 - j]!, cable[2 - j]!, t);
  }) : [];
  const anchors: Record<string, Anchor> = {
    desk: { look: [0, 1.4, 0], dir: [0.15, 0.4, 1], d: 9.5 },
    phone: { look: [0.2, 1.6, 0], dir: [0.25, 0.2, 1], d: 7.0 },
    screen: { look: [0.1, 2.3, 0.1], dir: [0.18, 0.08, 1], d: 5.2 },
    meter: { look: [METER[0] - 0.6, METER[1], METER[2]], dir: [-0.05, 0.05, 1], d: 5.2 },
    glass: { look: [GLASS[0] + 0.5, 1.2, GLASS[2]], dir: [0.15, 0.25, 1], d: 5.0 },
    far: { look: [HALL_AT[0], HALL_AT[1] + 2, HALL_AT[2]], dir: [0.25, 0.45, 1], d: 24 },
  };
  const pos = (on2: string): V3 => on2 === "glass" ? [GLASS[0], 2.0, GLASS[2] + 0.4] : on2 === "meter" ? [METER[0], METER[1] - 1.25, METER[2] + 0.2] : [0, 3.6, 0.3];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="phone" backdrop={NIGHT} floor="reflect" bloom={1.15} light={0.85}
      dust={{ c: [0, 2, -10], r0: 4, r1: 26, size: 0.07, color: "#8fc2ff" }} fog={{ color: "#03050c", near: 18, far: 70 }}>
      {/* the desk, the lamp, the phone on its stand */}
      <mesh material={mat("clay", "#2a1e16", { roughness: 0.7 })} position={[0, -0.1, -0.5]}><boxGeometry args={[10, 0.2, 5.5]} /></mesh>
      <group position={[3.4, 0, -1.6]}>
        <mesh position={[0, 0.05, 0]} material={mat("brushed", "#30343c")}><cylinderGeometry args={[0.45, 0.5, 0.1, 24]} /></mesh>
        <Beam a={[0, 0.1, 0]} b={[-0.3, 2.3, 0.2]} r={0.04} color="#3a3f48" o={1} />
        <mesh position={[-0.3, 2.45, 0.3]} material={glow("#ffd9a0", q(0.55 + 0.4 * k("lamp", 12)))}><sphereGeometry args={[0.24, 16, 12]} /></mesh>
        <pointLight position={[-0.3, 2.4, 0.6]} intensity={1.3 + 1.6 * k("lamp", 12)} distance={8} color="#ffcf90" />
      </group>
      <Block size={[0.9, 0.12, 0.7]} radius={0.04} material={mat("brushed", "#30343c")} position={[0, 0.06, 0.1]} />
      <Hit f={f} hit={hitFrames(b)}>
        <group position={[0, 1.72, 0]} rotation-x={-0.12}>
          <mesh material={mat("glossy", "#15171c")}><boxGeometry args={[1.55, 3.15, 0.12]} /></mesh>
          <mesh position={[0, 0, 0.065]}><planeGeometry args={[1.4, 2.95]} /><meshBasicMaterial map={tex} toneMapped={false} color={dimScreen > 0.05 ? "#8a8f99" : "#ffffff"} /></mesh>
          {sendPulse > 0.02 && <mesh position={[0.15, 0.9, 0.08]} material={glow(TECH.cyan, q(sendPulse * 0.8))}><planeGeometry args={[1.0, 0.5]} /></mesh>}
        </group>
      </Hit>
      {/* the power cable to the wall */}
      {cable.slice(0, 3).map((a, i) => <Beam key={i} a={a} b={cable[i + 1]!} r={0.03} color={plug > 0.02 ? TECH.amber : "#2a2e36"} o={0.35 + 0.5 * plug} />)}
      <Dots pts={plugBeads} color={TECH.amber} size={0.14} o={q(plug)} />
      {/* the glass of water */}
      <group position={GLASS}>
        <mesh position={[0, 0.75, 0]} material={mat("glass", "#cfe6ff", { transparent: true, opacity: 0.25 })}><cylinderGeometry args={[0.42, 0.36, 1.5, 32, 1, true]} /></mesh>
        <mesh position={[0, (level * 1.5) / 2, 0]} material={glow("#3a8fe0", 0.55)}><cylinderGeometry args={[0.39, 0.35, level * 1.5, 32]} /></mesh>
        <mesh position={[0, level * 1.5 + 0.005, 0]} rotation-x={-Math.PI / 2} material={glow("#8fd0ff", 0.6)}><circleGeometry args={[0.39, 32]} /></mesh>
        <Ripples f={f} start={ringAt} n={3} reach={0.36} period={22} color="#bfe6ff" position={[0, level * 1.5 + 0.02, 0]} />
        {has("figglass") && on("figglass") && <mesh position={[0, 0.02, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, q(0.8 * Math.max(0, 1 - (f - at("figglass")) / 20)))}><ringGeometry args={[0.5, 0.6, 40]} /></mesh>}
        {has("glassmist") && on("glassmist") && Array.from({ length: 8 }, (_, i) => {
          const u = (((f - at("glassmist")) * 0.012 + i / 8) % 1);
          return <mesh key={i} position={[(rnd("gm", i) - 0.5) * 0.4, level * 1.5 + u * 2, (rnd("gm", i + 9) - 0.5) * 0.4]} material={glow("#dfefff", q(0.3 * (1 - u) * k("glassmist", 10)))}><sphereGeometry args={[0.1 + 0.15 * u, 10, 8]} /></mesh>;
        })}
      </group>
      <Dots pts={drops} color="#9fdcff" size={0.22} o={1} />
      {/* the meter */}
      <Meter b={b} position={METER} r={0.75} />
      {/* the question flying off */}
      {dot && <mesh position={dot} material={glow(TECH.cyan, 1)}><sphereGeometry args={[0.16, 14, 10]} /></mesh>}
      {on("trail") && <Beam a={[SCREEN[0], SCREEN[1] + 0.9, SCREEN[2]]} b={hallTop} r={0.03} color={TECH.cyan} o={q(0.6 * k("trail", 20))} />}
      {/* the far hall, its heat and its vapour */}
      <group position={HALL_AT}>
        <HallRacks f={f} lit={lit} />
        {heat > 0.02 && Array.from({ length: 9 }, (_, i) => {
          const u = ((f * 0.02 + i / 9) % 1);
          return <mesh key={i} position={[(i - 4) * 2.2, RACK_H + 0.8 + u * 3, 0]} material={glow("#ff6a4a", q(0.35 * heat * (1 - u)))}><sphereGeometry args={[0.5 + 0.4 * u, 10, 8]} /></mesh>;
        })}
        {vapour > 0.02 && Array.from({ length: 14 }, (_, i) => {
          const u = ((f * 0.008 + i / 14) % 1);
          return <mesh key={i} position={[4 + (rnd("vp", i) - 0.5) * 2 + u * 3, RACK_H + 3 + u * 9, -2]} material={glow("#e8f2ff", q(0.28 * vapour * (1 - u)))}><sphereGeometry args={[0.8 + 1.6 * u, 12, 10]} /></mesh>;
        })}
        <mesh position={[0, -0.02, 0]} rotation-x={-Math.PI / 2} material={mat("clay", "#0a0d14")}><planeGeometry args={[HALL.n * HALL.gap + 10, HALL.row * 2 + 10]} /></mesh>
      </group>
      <Words b={b} pos={pos} px={44} />
    </Shot>
  );
};
export default Phone;
