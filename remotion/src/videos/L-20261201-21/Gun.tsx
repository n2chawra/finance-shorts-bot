// Gun: inside the electron gun at the top of the column: a tungsten needle on a hairpin wire, its tip glowing; below it a
// stack of metal rings at high voltage and a voltage dial. Actions: dark, glint, ask, tipglow, open, top, inside, needle,
// metal, sharpen, spark, heat, field, fieldon, boil, cloud, more, drift, flat, narrow, spot, flatdim, flash, plates, charge,
// volt, pull, through, stream, exit, streak, faster, ewave, tighten, tightenb.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, TECH, type V3 } from "../../three/index";
import { Ask, Beam, Dots, DotGrid, EBLUE, q, r01, Shot, STEEL, streamPts, useBeat, wavePts, Words, type Anchor } from "./kit";

const TIP_Y = 2.6, RINGS = [2.05, 1.65, 1.25, 0.85, 0.45];

const Gun: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const open = has("open") ? 0.35 + 0.65 * k("open", 22) : 1;
  const heat = Math.max(k("heat", 20), has("boil") || has("stream") || has("needle") || has("dark") ? 0.6 : 0, k("tipglow", 14) * 0.5);
  const sharp = has("sharpen") ? 0.5 + 0.5 * k("sharpen", 20) : 1;
  const field = k("field", 16) * (0.5 + 0.5 * k("fieldon", 12));
  const boilT = has("boil") ? f - at("boil") : -1;
  const nBoil = boilT < 0 ? 0 : Math.min(26, 4 + Math.floor(boilT / 3) + (has("more") && f >= at("more") ? 10 : 0));
  const pull = k("pull", 24);
  const charge = Math.max(k("charge", 14), k("volt", 14), has("stream") ? 1 : 0);
  const streamOn = Math.max(k("stream", 12), k("through", 12) * 0.6);
  const wl = 0.5 - 0.18 * k("tighten", 24) - 0.14 * k("tightenb", 24);
  const dialA = -1.1 + 1.6 * Math.max(k("volt", 24), 0) + 0.5 * k("tightenb", 20);
  const flat = k("flat", 16) * (1 - 0.7 * k("flatdim", 16));
  const anchors: Record<string, Anchor> = {
    gun: { look: [0, 1.6, 0], dir: [0.35, 0.2, 1], d: 5.2 },
    tip: { look: [0, TIP_Y - 0.3, 0], dir: [0.4, 0.15, 1], d: 2.4 },
    plates: { look: [0, 1.1, 0], dir: [0.45, 0.25, 1], d: 3.6 },
  };
  const pos = (on: string): V3 => on === "tip" ? [0.35, TIP_Y + 0.2, 0.2] : on === "plates" ? [1.2, 1.4, 0.4] : [0.6, 3.4, 0.4];
  const tip: V3 = [0, TIP_Y - 0.25, 0];
  // electrons boiling off the tip, then drifting up like steam
  const boilPts: V3[] = Array.from({ length: nBoil }, (_, i) => {
    const born = i * 3, age = boilT - born;
    if (age < 0) return null;
    const ang = r01("ba", i) * Math.PI * 2, rr = Math.min(0.35, age * 0.012);
    const up = has("drift") && f >= at("drift") ? (f - at("drift")) * 0.006 : 0;
    const pulled = pull * Math.min(1, (pull * 30 + i) / 30);
    return [Math.cos(ang) * rr * (1 - pulled), tip[1] - 0.05 + Math.sin(ang) * rr * 0.6 + up - pulled * (1.6 + (i % 5) * 0.3), Math.sin(ang * 1.7) * rr * 0.5 * (1 - pulled)] as V3;
  }).filter((x): x is V3 => x !== null);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="gun" backdrop={STEEL} floor={false} bloom={1.15} light={1.1}
      dust={{ c: [0, 1.5, 0], r0: 3, r1: 9, size: 0.1, color: "#bcd4ff" }} fog={{ color: "#05070a", near: 8, far: 26 }}>
      {/* the gun chamber: back wall with rivets, the casing's back half, its front half sliding off */}
      <mesh position={[0, 1.4, -1.9]} material={mat("brushed", "#3d4654")}><planeGeometry args={[12, 8]} /></mesh>
      <DotGrid x0={-5} x1={5} y0={-2} y1={5} z={-1.88} gap={0.35} size={0.1} color="#7a8aa8" />
      {[-4.2, -3.2, 3.2, 4.2].map((x) => <mesh key={x} position={[x, 1.4, -1.85]} material={glow("#6a8cff", 0.4)}><boxGeometry args={[0.1, 7, 0.02]} /></mesh>)}
      {[-0.8, 3.6].map((y) => <mesh key={y} position={[0, y, -1.85]} material={glow("#6a8cff", 0.25)}><boxGeometry args={[11, 0.06, 0.02]} /></mesh>)}
      <pointLight position={[0, 3, 2.5]} intensity={5} distance={9} color="#c8d8ff" />
      <mesh position={[0, 1.4, 0]} rotation-y={Math.PI} material={mat("brushed", "#59616d", { side: 2 })}><cylinderGeometry args={[1.6, 1.6, 4.6, 40, 1, true, 0, Math.PI]} /></mesh>
      {Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i + 0.5) / 9 * Math.PI; return <mesh key={`s${i}`} position={[1.57 * Math.sin(a), 1.4, 1.57 * Math.cos(a)]} material={glow("#8aa0d0", 0.3)}><boxGeometry args={[0.02, 4.6, 0.02]} /></mesh>; })}
      {[-0.6, 1.4, 3.3].map((y) => <mesh key={`b${y}`} position={[0, y, 0]} rotation-x={Math.PI / 2} material={glow("#8aa0d0", 0.3)}><torusGeometry args={[1.57, 0.012, 4, 48, Math.PI]} /></mesh>)}
      {open < 0.98 && <mesh position={[0, 1.4, 3 * open]} material={mat("brushed", "#8a94a4", { side: 2, transparent: open > 0.02, opacity: q(1 - open) })}><cylinderGeometry args={[1.6, 1.6, 4.6, 40, 1, true, 0, Math.PI]} /></mesh>}
      <mesh position={[0, 3.75, 0]} material={mat("white", "#dfe4ea")}><cylinderGeometry args={[1.65, 1.65, 0.2, 40]} /></mesh>
      {/* the hairpin wire and the needle */}
      <Beam a={[-0.35, 3.6, 0]} b={[0, TIP_Y + 0.35, 0]} r={0.025} color={heat > 0.3 ? "#ff8a3a" : "#7a5a3a"} o={0.4 + 0.6 * heat} />
      <Beam a={[0.35, 3.6, 0]} b={[0, TIP_Y + 0.35, 0]} r={0.025} color={heat > 0.3 ? "#ff8a3a" : "#7a5a3a"} o={0.4 + 0.6 * heat} />
      <mesh position={[0, TIP_Y + 0.05, 0]} rotation-x={Math.PI} scale={[sharp > 0.9 ? 1 : 1.6 - 0.6 * sharp, 1, sharp > 0.9 ? 1 : 1.6 - 0.6 * sharp]}
        material={mat("brushed", "#c6ccd6", { emissive: "#ff7a2a", emissiveIntensity: q(heat * 0.9) })}><coneGeometry args={[0.09, 0.62, 20]} /></mesh>
      {(heat > 0.05 || has("spark")) && <mesh position={tip} material={glow(has("spark") && f >= at("spark") && f < at("spark") + 10 ? TECH.white : "#ffb070", q(0.4 + 0.5 * heat))}><sphereGeometry args={[0.05, 12, 8]} /></mesh>}
      {/* the pulling field */}
      {field > 0.02 && [0.3, 0.55, 0.8].map((r, i) => <mesh key={i} position={[0, TIP_Y - 0.5, 0]} rotation-x={Math.PI / 2} material={glow(TECH.violet, q(field * 0.6))}><torusGeometry args={[r, 0.012, 6, 40, Math.PI]} /></mesh>)}
      <Dots pts={boilPts} color={EBLUE} size={0.1} />
      {/* a flat plate beside it, for comparison: a wide fuzzy spray */}
      {flat > 0.02 && (
        <group position={[-2.3, TIP_Y, 0.6]}>
          <Block size={[0.9, 0.08, 0.6]} radius={0.02} material={mat("brushed", "#c6ccd6")} />
          <Dots pts={streamPts([0, -0.05, 0], [0, -1.6, 0], f, 30, 0.02, 1.4, "fp")} color={EBLUE} size={0.09} o={flat} />
        </group>
      )}
      {has("narrow") && f >= at("narrow") && <Beam a={tip} b={[0, -0.4, 0]} r={0.025} color={EBLUE} o={0.9 * k("narrow", 12)} />}
      {has("spot") && f >= at("spot") && <mesh position={tip} material={glow(TECH.amber, 0.9)}><torusGeometry args={[0.12, 0.012, 6, 32]} /></mesh>}
      {/* the accelerating rings */}
      {RINGS.map((y, i) => (
        <group key={i} position={[0, y, 0]}>
          <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#aeb6c1", { emissive: TECH.violet, emissiveIntensity: q(charge * (0.25 + 0.15 * Math.sin(f * 0.2 + i))) })}><torusGeometry args={[0.6, 0.07, 10, 40]} /></mesh>
        </group>
      ))}
      {/* the stream out of the gun */}
      {streamOn > 0.02 && (
        <group>
          <Beam a={tip} b={[0, -1.6, 0]} r={0.05} color={EBLUE} o={0.35 * streamOn + (has("flash") && f >= at("flash") && f < at("flash") + 12 ? 0.5 : 0)} />
          <Dots pts={streamPts(tip, [0, -1.6, 0], f, 22, has("faster") && f >= at("faster") ? 0.06 : 0.035, 0.08, "gs")} color={EBLUE} size={0.09} />
          {has("streak") && f >= at("streak") && [0, 1, 2].map((i) => <Beam key={i} a={[0.05 * (i - 1), 1.6 - ((f * 0.12 + i * 0.7) % 3), 0.1]} b={[0.05 * (i - 1), 1.0 - ((f * 0.12 + i * 0.7) % 3), 0.1]} r={0.02} color={TECH.white} o={0.7} />)}
        </group>
      )}
      {has("ewave") && f >= at("ewave") && <Dots pts={wavePts([0.0, TIP_Y - 0.5, 0.25], 3.6 * k("ewave", 16), 0.12, wl, f * 0.4, 1, 260, "y", "x")} color={TECH.cyan} size={0.06} />}
      {/* the voltage dial */}
      <group position={[2.4, 1.2, 0.6]}>
        <Block size={[1.0, 1.0, 0.25]} radius={0.06} material={mat("glossy", "#121822")} />
        <mesh position={[0, 0, 0.13]} material={glow("#1e2a38", 0.8)}><circleGeometry args={[0.4, 32]} /></mesh>
        <mesh position={[0, 0, 0.14]} rotation-z={-dialA} material={glow(TECH.amber, 1)}><boxGeometry args={[0.035, 0.36, 0.01]} /></mesh>
        <Beam a={[-0.5, 0, -0.1]} b={[-2.0, 1.25, -0.1]} r={0.02} color="#7d5a3a" o={0.8} />
      </group>
      <Ask b={b} at={[0, 4.4, 0.5]} px={130} />
      <Words b={b} pos={pos} signAt={() => [-2.6, 0.2, 0.4]} px={46} signH={0.4} />
    </Shot>
  );
};
export default Gun;
