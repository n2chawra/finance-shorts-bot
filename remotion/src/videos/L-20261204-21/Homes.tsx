// Homes: the cable comes ashore at night in front of a town of small houses; a sign on a pole by the cable carries
// the figures, light pours out of the cable's end and lights the town street by street, while one house apart has a
// single thin wire. Actions: cable, power, sign, count, flood (capacity), bits, grow, ones, zeros (a stream of ones and
// zeros as glyphs), name, town, one, trickle, compare (against one home), cut, fibres, pairs, glint, colours, pour
// (the fibres), blink (how it carries so much).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, TECH, type V3 } from "../../three/index";
import { Beam, Bubble, NIGHT, q, Shot, Stars, useBeat, Words, type Anchor } from "./kit";

const END: V3 = [-4, 0.3, 0];
const ROWS = 8, COLS = 12;

const Homes: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const hot = (n: string, d = 14) => (has(n) ? k(n, d) : 0);
  const lightAll = ["k_pairs", "k_how", "k_tera"].includes(p.beat.id) ? 1 : 0;
  const townT = has("town") ? Math.max(0, f - at("town")) : has("flood") && p.beat.id === "k_how" ? Math.max(0, f - at("flood")) : -1;
  const anchors: Record<string, Anchor> = {
    all: { look: [3, 0.6, 0], dir: [-0.35, 0.55, 1], d: 15 },
    cable: { look: [-3.2, 0.6, 0.3], dir: [-0.2, 0.45, 1], d: 6 },
    sign: { look: [-2.6, 2, 2], dir: [-0.2, 0.25, 1], d: 6.5 },
    bits: { look: [-1, 0.8, 0], dir: [0, 0.4, 1], d: 4.5 },
    town: { look: [5, 0.5, 0], dir: [-0.2, 0.9, 1], d: 13 },
    house: { look: [-2.4, 0.6, -5.2], dir: [0.1, 0.4, 1], d: 4.5 },
  };
  const pos = (on: string): V3 => on === "sign" ? [-3.2, 1.45, 2.2] : on === "cable" ? [-3.2, 1.6, 0.6] : [0, 2, 0];
  const lit = (r: number, c: number) => {
    if (lightAll) return 1;
    if (townT < 0) return 0.05;
    const d = c + Math.abs(r - ROWS / 2) * 0.6;
    return Math.max(0.05, Math.min(1, (townT - d * 4) / 10));
  };
  const flowOn = Math.max(hot("flood"), hot("pour"), lightAll, hot("power") * 0.6);
  const glyphs = has("bits") || has("blink") ? Array.from({ length: 24 }, (_, i) => {
    const u = ((((f - at(has("bits") ? "bits" : "blink", 0)) * 0.02 * (1 + hot("grow") + 2 * hot("blink")) + i / 24) % 1) + 1) % 1;
    const x = END[0] + 0.5 + u * 8;
    const z = ((i * 7) % 5 - 2) * 0.22 * (1 + hot("grow"));
    const one = (i * 5 + 1) % 3 !== 0;
    const lightIt = one ? (has("ones") && f >= at("ones") ? 1 : 0.6) : (has("zeros") && f >= at("zeros") ? 1 : 0.6);
    return { x, z, one, o: lightIt };
  }) : [];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="homes" backdrop={NIGHT} floor="reflect" bloom={1.2} light={0.7}
      dust={{ c: [2, 2, 0], r0: 6, r1: 18, size: 0.07, color: "#ffd9a0" }} fog={{ color: "#03050c", near: 18, far: 50 }}>
      <Stars n={120} r={50} bright={0.6} seed="L0421-homes" />
      <ambientLight intensity={0.3} color="#7f9fd0" />
      {/* the ground and a strip of sea behind the cable's end */}
      <mesh rotation-x={-Math.PI / 2} position={[4, 0, 0]} material={mat("clay", "#12161d")}><planeGeometry args={[26, 22]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-14, -0.02, 0]} material={mat("glossy", "#0a1a2a", { roughness: 0.2 })}><planeGeometry args={[18, 30]} /></mesh>
      {/* the cable, its end, and its fibres fanning out */}
      <mesh position={[-11, 0.3, 0]} rotation-z={Math.PI / 2} material={mat("glossy", "#15171c")}><cylinderGeometry args={[0.3, 0.3, 14, 32]} /></mesh>
      <mesh position={[END[0] + 0.01, 0.3, 0]} rotation-y={Math.PI / 2} material={glow(TECH.cyan, q(0.3 + 0.7 * Math.max(hot("cable"), flowOn, hot("cut")), 10))}><circleGeometry args={[0.26, 30]} /></mesh>
      {(has("fibres") || has("pairs") || has("colours")) && Array.from({ length: 16 }, (_, i) => {
        const z = (i - 7.5) * 0.12 * hot("fibres", 18);
        const on = has("pairs") && f >= at("pairs") + Math.floor(i / 2) * 3 ? 1 : 0.35;
        return <Beam key={i} a={[END[0], 0.3, 0]} b={[END[0] + 1.8, 0.3 + 0.02 * (i % 2), z]} r={0.018} color={has("colours") && f >= at("colours") ? ["#ff4d5e", "#4dff8a", "#5aa8ff"][i % 3]! : TECH.cyan} o={q(on, 10)} />;
      })}
      {has("glint") && f >= at("glint") && <pointLight position={[END[0] + 1, 0.8, 0.5]} intensity={5 * (1 - hot("glint", 20))} color="#ffffff" distance={3} />}
      {/* the flood of light pouring from the cable toward the town */}
      {flowOn > 0.02 && Array.from({ length: 8 }, (_, i) => {
        const u = ((((f * 0.03 + i / 8) % 1) + 1) % 1);
        return <mesh key={i} position={[END[0] + 1 + u * 7, 0.3, (i % 3 - 1) * 0.3]} material={glow(i % 3 === 0 && has("colours") ? "#ff4d5e" : i % 3 === 1 && has("colours") ? "#4dff8a" : TECH.cyan, q(flowOn * (1 - u * 0.6), 10))}><boxGeometry args={[0.8, 0.06, 0.08]} /></mesh>;
      })}
      {/* ones and zeros as glyphs: a bar for a one, a ring for a zero */}
      {glyphs.map((g, i) => g.one
        ? <mesh key={i} position={[g.x, 0.75, g.z]} material={glow(TECH.amber, q(g.o, 10))}><boxGeometry args={[0.05, 0.3, 0.03]} /></mesh>
        : <mesh key={i} position={[g.x, 0.75, g.z]} scale={[0.75, 1, 1]} material={glow(TECH.cyan, q(g.o, 10))}><torusGeometry args={[0.12, 0.025, 6, 20]} /></mesh>)}
      {/* a photo, a call and a message riding the stream (k_tera) */}
      {has("photo") && f >= at("photo") && <group position={[-2.6 + 0.04 * (f - at("photo")), 1.3, 0.3]} scale={k("photo", 10)}><mesh material={mat("white", "#f2f4f8")}><boxGeometry args={[0.6, 0.45, 0.03]} /></mesh><mesh position={[0, 0, 0.02]} material={glow("#6fc3ff", 0.9)}><planeGeometry args={[0.5, 0.35]} /></mesh><mesh position={[0.1, -0.05, 0.025]} material={mat("clay", "#2f9e44")}><circleGeometry args={[0.14, 3]} /></mesh></group>}
      {has("call") && f >= at("call") && <mesh position={[-2.6 + 0.04 * (f - at("call")), 1.3, -0.4]} scale={k("call", 10)} material={glow("#3fdc7a", 1)}><torusGeometry args={[0.18 + 0.03 * Math.sin(f * 0.6), 0.04, 8, 24]} /></mesh>}
      {has("msg") && f >= at("msg") && <group position={[-2.6 + 0.04 * (f - at("msg")), 1.3, 0.9]} scale={0.4 * k("msg", 10)}><Bubble f={f} typing={1} /></group>}
      {/* the town */}
      {Array.from({ length: ROWS * COLS }, (_, i) => {
        const r = Math.floor(i / COLS), c = i % COLS;
        const x = 2 + c * 1.05 + (r % 2) * 0.4, z = -4.6 + r * 1.3;
        const l = lit(r, c);
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.3, 0]} material={mat("clay", r % 3 ? "#2a303c" : "#323848")}><boxGeometry args={[0.7, 0.6, 0.6]} /></mesh>
            <mesh position={[0, 0.3, 0.305]} material={glow("#ffd27a", q(l, 10))}><planeGeometry args={[0.3, 0.2]} /></mesh>
          </group>
        );
      })}
      {/* one home apart, with a single thin wire and its trickle */}
      {(has("one") || has("trickle")) && (
        <group position={[-2.4, 0, -5.2]} scale={k("one", 12)}>
          <mesh position={[0, 0.4, 0]} material={mat("clay", "#3b4352")}><boxGeometry args={[1, 0.8, 0.8]} /></mesh>
          <mesh position={[0, 1.0, 0]} rotation-y={Math.PI / 4} scale={[1, 0.55, 1]} material={mat("clay", "#6b3a2e")}><coneGeometry args={[0.82, 0.7, 4]} /></mesh>
          <mesh position={[0.2, 0.42, 0.405]} material={glow("#ffd27a", q(0.2 + 0.5 * hot("compare"), 10))}><planeGeometry args={[0.26, 0.24]} /></mesh>
        </group>
      )}
      {has("one") && <Beam a={[-3.9, 0.3, -0.2]} b={[-2.4, 0.3, -4.8]} r={0.012} color="#2a6f99" o={q(k("one", 12), 10)} />}
      {has("trickle") && f >= at("trickle") && (() => { const u = ((f - at("trickle")) * 0.01) % 1; return <mesh position={[-3.9 + 1.5 * u, 0.32, -0.2 - 4.6 * u]} material={glow(TECH.cyan, 0.8)}><sphereGeometry args={[0.05, 8, 6]} /></mesh>; })()}
      {/* the sign on a pole by the cable */}
      {(has("sign") || p.beat.id !== "k_cap") && (
        <group position={[-2.6, 0, 2]} scale={[1, has("sign") ? k("sign", 14) : 1, 1]}>
          <mesh position={[0, 1, 0]} material={mat("brushed", "#9aa3ad")}><cylinderGeometry args={[0.05, 0.06, 2, 10]} /></mesh>
          <mesh position={[0, 2.25, 0]} material={mat("glossy", "#141922")}><boxGeometry args={[2.6, 1.1, 0.1]} /></mesh>
          <mesh position={[0, 2.25, 0.055]} material={mat("glossy", "#0c1220")}><planeGeometry args={[2.5, 1.0]} /></mesh>
          <mesh position={[0, 2.82, 0.06]} material={glow(TECH.cyan, q(0.6 + 0.3 * Math.sin(f * 0.1), 10))}><boxGeometry args={[2.6, 0.05, 0.02]} /></mesh>
        </group>
      )}
      {has("power") && f >= at("power") && <pointLight position={[END[0], 1, 0.5]} intensity={5 * k("power", 12)} color={TECH.cyan} distance={5} />}
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
export default Homes;
