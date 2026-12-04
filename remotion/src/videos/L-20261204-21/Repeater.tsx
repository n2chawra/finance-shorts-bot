// Repeater: a steel repeater spliced into the cable on the sea floor (the kit's Repeater at the origin, the cable along
// x), more repeaters further down the line. Its side opens on the amplifier: a coil of erbium-laced fibre (pink) and a
// small pump laser. Actions: pulse, post, dim, dimmer, far, faint, lost (a flash fading), approach, chain, silt, shine,
// seams, label (the canister), open, board, coil, erbium, pump, charge (inside), in, through, boost, out, nowire (a
// faint flash comes out bright), oldbox, convert, slow, dropold, colours (the old way), power, current, shore, copper
// (power from the beach), dimchain, again (repeater after repeater).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, Repeater as RepeaterModel, SubseaCable, TECH, type V3 } from "../../three/index";
import { Cross, q, SEA_BACK, Shot, useBeat, Words, type Anchor } from "./kit";
import { Seabed as Sand, Snow } from "./sea";

const RR = 0.57; // the repeater's radius (the kit's)
const PINK = "#ff5fae";
const ORANGE = "#ff9a3a";
const REPS = [0, -14, -28, -42];
const Y = 0.47; // where a flash rides on the cable

const Repeater: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const hot = (n: string, d = 14) => (has(n) ? k(n, d) : 0);
  const see = has("open") ? k("open", 18) : ["r_boost", "r_why", "r_power"].includes(p.beat.id) ? 1 : 0;
  const charge = Math.max(hot("charge", 20), hot("boost"), hot("pump") * 0.6, ["r_boost", "r_why", "r_power"].includes(p.beat.id) ? 0.7 : 0);
  const anchors: Record<string, Anchor> = {
    cable: { look: [-6, 0.4, 0], dir: [0.35, 0.4, 1], d: 9 },
    pulse: { look: [-3, 0.4, 0], dir: [0.3, 0.35, 1], d: 5 },
    rep: { look: [0, 0.6, 0], dir: [0.45, 0.45, 1], d: 6 },
    inside: { look: [0, 0.7, 0.1], dir: [0.15, 0.7, 1], d: 3.2 },
    laser: { look: [0.5, 0.7, 0.1], dir: [0.1, 0.6, 1], d: 3.4 },
    chain: { look: [-14, 0.5, 0], dir: [0.8, 0.5, 0.7], d: 18 },
  };
  const pos = (on: string): V3 => on === "rep" ? [0.4, 1.7, 0.4] : on === "inside" ? [-0.5, 1.3, 0.3] : on === "laser" ? [0.6, 1.4, 0.3] : [0, 1.5, 0];
  // the travelling flash: r_fade runs one flash toward the repeater, dimming; r_boost brings a faint one through the
  // coil and out bright; r_chain runs one down the line, dimming between repeaters and topped up at each
  let flash: { x: number; k: number } | null = null;
  if (p.beat.id === "r_fade") {
    const x = -16 + 0.12 * f;
    const d = Math.max(hot("dim") * 0.25, hot("dimmer") * 0.45, hot("faint") * 0.8, hot("lost") * 0.9);
    flash = { x: Math.min(-1.8, x), k: 1 - d };
  } else if (p.beat.id === "r_boost") {
    const x = -4 + 0.08 * Math.max(0, f - at("in", 0));
    flash = { x: Math.min(5, x), k: x < -1 ? 0.25 : x < 1 ? 0.25 + 0.75 * hot("boost") : 1 };
  } else if (p.beat.id === "r_chain" || has("out")) {
    const x = 1.5 - 0.16 * f;
    const sinceRep = ((-x) % 14 + 14) % 14;
    flash = { x, k: 1 - 0.7 * Math.min(1, sinceRep / 14) };
  }
  const flashPts = flash ? [flash.x, flash.x - 0.5, flash.x - 1] : [];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="repeater" backdrop={SEA_BACK} floor={false} bloom={1.25} light={0.75}
      fog={{ color: "#021626", near: 10, far: 46 }} dust={{ c: [0, 2.5, 0], r0: 2, r1: 9, size: 0.05, color: "#9fd4f0" }}>
      <ambientLight intensity={0.35} color="#4b86b0" />
      <directionalLight position={[3, 10, 5]} intensity={1} color="#9fd0ff" />
      <Sand size={110} seed="rep-bed" />
      <Snow f={f} n={120} box={[16, 7, 10]} center={[-2, 3, 0]} seed="rep-snow" />
      {/* the cable, with the copper layer showing orange when power runs */}
      {[[-60, -1.55], [1.55, 20]].map(([x0, x1], i) => (
        <SubseaCable key={i} x0={x0} x1={x1} f={f} pulse={0.35} color={has("current") && f >= at("current") ? ORANGE : TECH.cyan} speed={0.1} />
      ))}
      {/* the repeaters: this one and more down the line */}
      {REPS.map((x, i) => (
        <group key={x} position={[x, 0, 0]}>
          <RepeaterModel see={i === 0 ? (see > 0.5 ? 1 : 0) : 0} boost={i === 0 ? 0 : (flash && Math.abs(flash.x - x) < 1.2 ? 1 : 0.1)} />
          {i > 0 && flash && Math.abs(flash.x - x) < 1.4 && <pointLight position={[0, 1.4, 1]} intensity={4} color={TECH.cyan} distance={4} />}
        </group>
      ))}
      {/* the joins lighting (seams) */}
      {has("seams") && [-1.55, 1.55].map((x) => <mesh key={x} position={[x, 0.3, 0]} rotation-z={Math.PI / 2} material={glow(TECH.cyan, q(k("seams", 12), 10))}><torusGeometry args={[0.26, 0.025, 8, 30]} /></mesh>)}
      {has("shine") && f >= at("shine") && <pointLight position={[1.2, 2, 2]} intensity={5 * k("shine", 12)} color="#ffffff" distance={5} />}
      {/* inside: the erbium coil and the pump laser */}
      {see > 0.5 && (
        <group position={[0, RR + 0.1, 0]}>
          <mesh position={[-0.3, 0.12, 0]} rotation-x={Math.PI / 2} material={glow(PINK, q(0.3 + 0.7 * charge, 10))}><torusGeometry args={[0.24, 0.05, 10, 36]} /></mesh>
          <mesh position={[-0.3, 0.12, 0]} rotation-x={Math.PI / 2} material={glow(PINK, q(0.2 + 0.6 * charge, 10))}><torusGeometry args={[0.16, 0.04, 10, 30]} /></mesh>
          {has("erbium") && f >= at("erbium") && Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[-0.3 + 0.24 * Math.cos(i * 0.63), 0.18, 0.24 * Math.sin(i * 0.63)]} material={glow("#ffffff", q(Math.max(0, Math.sin(f * 0.3 + i)), 10))}><octahedronGeometry args={[0.025]} /></mesh>)}
          <mesh position={[0.45, 0.1, 0]} material={mat("brushed", "#c9ced6", { emissive: TECH.amber, emissiveIntensity: q(0.8 * Math.max(hot("pump"), hot("power")) * (0.7 + 0.3 * Math.sin(f * 0.4)), 10) })}><boxGeometry args={[0.28, 0.16, 0.22]} /></mesh>
          {has("pump") && f >= at("pump") && <mesh position={[0.08, 0.12, 0]} rotation-z={Math.PI / 2} material={glow(TECH.amber, q(0.5 + 0.5 * Math.sin(f * 0.5), 10))}><cylinderGeometry args={[0.02, 0.02, 0.5, 8]} /></mesh>}
          {charge > 0.3 && <pointLight position={[-0.3, 0.5, 0.3]} intensity={2 + 3 * charge} color={PINK} distance={2.5} />}
        </group>
      )}
      {/* the old way: an electronic box that turns light into a spark and back, one at a time */}
      {has("oldbox") && f >= at("oldbox") && (
        <group position={[0, 2.4, 0]} scale={(1 - hot("dropold", 18)) * k("oldbox", 12)}>
          <mesh material={mat("glossy", "#3a3f4a")}><boxGeometry args={[1.4, 0.7, 0.5]} /></mesh>
          {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-0.55 + i * 0.22, -0.45, 0]} material={mat("copper")}><cylinderGeometry args={[0.02, 0.02, 0.3, 6]} /></mesh>)}
          <mesh position={[0, 0, 0.27]} material={has("convert") && f >= at("convert") ? glow((Math.floor(f / (has("slow") && f >= at("slow") ? 14 : 6)) % 2) ? "#4fc3ff" : "#ff4d6d", 1) : mat("glossy", "#20242c")}><circleGeometry args={[0.18, 24]} /></mesh>
        </group>
      )}
      {has("colours") && f >= at("colours") && ["#ff4d5e", "#4dff8a", "#5aa8ff"].map((c, i) => <mesh key={c} position={[1.6 + 0.04 * ((f - at("colours")) % 60), Y + 0.05 + i * 0.06, 0.06 * (i - 1)]} material={glow(c, q(0.4 + 0.6 * k("colours", 12), 10))}><boxGeometry args={[0.36, 0.04, 0.05]} /></mesh>)}
      {/* "no electricity": a wire spark, crossed out */}
      {has("nowire") && f >= at("nowire") && (
        <group position={[1.6, 1.8, 0.2]}>
          <mesh rotation-z={0.6} material={glow("#4fc3ff", 0.9)}><boxGeometry args={[0.06, 0.5, 0.04]} /></mesh>
          <Cross s={0.5} k={k("nowire", 8)} position={[0, 0, 0.05]} />
        </group>
      )}
      {/* power from the beach: a glow far back at the cable's end */}
      {has("shore") && f >= at("shore") && <mesh position={[-58, 2, 0]} material={glow("#ffc070", q(0.8 * k("shore", 20), 10))}><sphereGeometry args={[1.6, 16, 12]} /></mesh>}
      {has("copper") && f >= at("copper") && <mesh position={[-20, Y - 0.02, 0.2]} material={glow(ORANGE, q(0.5 + 0.4 * Math.sin(f * 0.3), 10))}><boxGeometry args={[38, 0.03, 0.04]} /></mesh>}
      {/* a kilometre post passing (r_fade) */}
      {has("post") && f >= at("post") && [-12, -8, -4].map((x) => <mesh key={x} position={[x, 0.4, 0.8]} scale={[1, k("post", 12), 1]} material={mat("brushed", "#c9a44a")}><cylinderGeometry args={[0.03, 0.04, 0.8, 8]} /></mesh>)}
      {/* the flash itself */}
      {flash && flash.k > 0.03 && flashPts.map((x, i) => (
        <mesh key={i} position={[x, Y, 0]} material={glow("#ffffff", q(flash!.k * (1 - i * 0.3), 10))}><boxGeometry args={[0.4, 0.05, 0.08]} /></mesh>
      ))}
      {flash && flash.k > 0.2 && <pointLight position={[flash.x, 1, 0.6]} intensity={4 * flash.k} color={TECH.cyan} distance={3} />}
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
export default Repeater;
