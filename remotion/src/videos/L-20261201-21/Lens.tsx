// Lens: a magnetic lens cut open (copper windings in an iron casing, the beam through its middle), a glass lens beside it,
// a current dial; and further along, an old lab bench (the first electron microscope's glass tube, a coil, a small screen,
// a brass light microscope, a brass plaque). Actions: beam, flash, dark, wide, glasslens, stop, glassout, coil, cut,
// windings, wire, current, glow, field, one, cross, push, spiral, rays, edge, bendmore, converge, focus, magnet, dial,
// brighter, slide, still, bench, tube, plaque, oldcoil, screen, mesh, shadow, sharpen, finer, lightscope, glint, medal, shine.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, TECH, type V3 } from "../../three/index";
import { Beam, Coil, Counter, Dots, DotGrid, EBLUE, FloorGrid, q, Shot, streamPts, useBeat, WARM, Words, NIGHT, type Anchor } from "./kit";

const OLD: V3 = [14, 0, 0];
const RAYS = [-0.8, -0.53, -0.27, 0, 0.27, 0.53, 0.8];

const Lens: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const old = has("bench") || has("tube") || has("plaque");
  const cut = has("cut") ? k("cut", 20) : has("stop") && !has("coil") ? 0 : 1;
  const lit = Math.max(k("coil", 14) * 0.5, k("current", 14), k("glow", 14), k("converge", 10) * 0.8, has("rays") ? 0.7 : 0) * (1 + 0.4 * k("brighter", 14)) * (has("dark") ? 1 - 0.6 * k("dark", 14) : 1);
  const fieldK = Math.max(k("field", 16), has("converge") || has("rays") ? 0.5 : 0);
  // the glass lens: in the beam's path (it stops the electrons), then slid away beside the coil
  const inPath = has("stop") || has("glasslens") && !has("converge");
  const gOut = k("glassout", 22);
  const gIn = has("glasslens") && !has("converge") ? k("glasslens", 18) : has("stop") ? 1 : 0;
  const gPos: V3 = inPath ? [3.2 - 3.2 * gIn + 3.2 * gOut, 2.2, 0] : [3.6, 0.5, 0];
  const stopped = inPath && gIn > 0.9 && gOut < 0.1;
  const focusY = -1.7 + 1.1 * k("slide", 30);
  const conv = Math.max(k("converge", 20), has("focus") || has("dial") ? 1 : 0, k("bendmore", 20) * 0.5);
  const spread = has("wide") ? k("wide", 16) : 0;
  const dialA = -0.9 + 1.3 * k("dial", 24);
  const anchors: Record<string, Anchor> = {
    coil: { look: [0, 0.6, 0], dir: [0.45, 0.3, 1], d: 7 },
    focus: { look: [0, focusY + 0.3, 0], dir: [0.4, 0.2, 1], d: 3.2 },
    glass: { look: [1.8, 1.4, 0], dir: [0.25, 0.25, 1], d: 5.5 },
    dial: { look: [-2.6, 0.2, 0], dir: [-0.2, 0.25, 1], d: 3 },
    old: { look: [OLD[0], 1.4, 0], dir: [0.15, 0.35, 1], d: 6.5 },
    oldscreen: { look: [OLD[0] + 2.9, 1.5, 0], dir: [0.8, 0.2, 1], d: 2.6 },
  };
  const pos = (on: string): V3 => on === "coil" ? [1.6, 1.4, 0.6] : on === "focus" ? [0.6, focusY, 0.3] : on === "glass" ? [gPos[0] + 0.6, gPos[1] + 0.9, 0.3]
    : on === "dial" ? [-2.6, 1, 0.4] : on === "oldscreen" ? [OLD[0] + 2.5, 2.4, 0.4] : [OLD[0] - 1.6, 2.6, 0.4];
  // the electron paths: down from above, through the coil, bent to the focus, crossing and spreading below
  const ray = (x0: number): V3[] => {
    const xin = x0 * (1 + 0.8 * spread);
    if (stopped) return [[xin, 4.4, 0], [xin * 0.9, gPos[1] + 0.15, 0]];
    const bend = conv * (has("bendmore") && Math.abs(x0) > 0.5 ? 1 : 1);
    const xf = xin * (1 - bend);
    return [[xin, 4.4, 0], [xin, 0.6, 0], [xf * 0.2, focusY, 0], [-xin * 0.7 * bend + xin * (1 - bend), focusY - 1.6, 0]];
  };
  const rayOn = Math.max(k("beam", 10), k("rays", 12), has("converge") || has("focus") || has("stop") || has("dial") ? 1 : 0);
  const edgeK = k("edge", 12);
  // one electron spiralling in
  const one = has("one") ? f - at("one") : -1;
  const spiralPts: V3[] = one < 0 ? [] : Array.from({ length: Math.min(80, Math.floor(one * 1.2)) }, (_, i) => {
    const u = i / 80, rr = 0.85 * (1 - (has("spiral") && f >= at("spiral") ? u : u * 0.3));
    const a = u * Math.PI * 5;
    return [rr * Math.cos(a), 3.0 - u * 4.2, rr * Math.sin(a)];
  });
  return (
    <Shot p={p} b={b} anchors={anchors} seed="lens" backdrop={old ? WARM : NIGHT} floor={false} bloom={1.15} light={0.85}
      dust={{ c: [old ? OLD[0] : 0, 1.5, 0], r0: 4, r1: 12, size: 0.12, color: old ? "#ffd9a0" : "#9fc8ff" }} fog={{ color: old ? "#070403" : "#03050c", near: 12, far: 32 }}>
      <mesh position={[7, -3.41, 0]} rotation-x={-Math.PI / 2} material={mat("glossy", "#0b0f18")}><planeGeometry args={[40, 14]} /></mesh>
      <FloorGrid x0={-6} x1={20} z0={-4} z1={4} y={-3.4} step={0.6} color={old ? "#3a2a1e" : "#1c2848"} o={0.6} />
      <mesh position={[3, 1, -3]} material={mat("clay", "#121826")}><planeGeometry args={[20, 10]} /></mesh>
      <DotGrid x0={-6} x1={8} y0={-3} y1={5} z={-2.98} gap={0.4} size={0.09} color="#3a4a66" />
      {/* the magnetic lens */}
      <Coil r={1.0} h={0.9} turns={9} lit={lit} cut={cut} />
      {has("wire") && f >= at("wire") && <Beam a={[1.35, 0, 0.2]} b={[3, -1.2, 0.4]} r={0.04} color="#e08a4b" o={0.9} />}
      {has("current") && f >= at("current") && <Dots pts={Array.from({ length: 24 }, (_, i): V3 => { const a = i / 24 * Math.PI * 2 + f * 0.12; return [1.02 * Math.cos(a), -0.3 + 0.6 * ((i % 4) / 3), 1.02 * Math.sin(a)]; })} color={TECH.amber} size={0.1} />}
      {fieldK > 0.02 && [0.35, 0.6, 0.85].map((s, i) => (
        <group key={i}>
          {[-1, 1].map((side) => <mesh key={side} position={[side * 1.0, 0, 0]} scale={[s, 1.6 * s + 0.4, 1]} material={glow(TECH.violet, q(fieldK * 0.45))}><torusGeometry args={[1, 0.012, 6, 48]} /></mesh>)}
        </group>
      ))}
      {/* the beam */}
      {rayOn > 0.02 && RAYS.map((x0, i) => {
        const pts = ray(x0);
        const c = edgeK > 0.5 && Math.abs(x0) > 0.5 ? TECH.amber : EBLUE;
        return <group key={i}>{pts.slice(1).map((pt, j) => <Beam key={j} a={pts[j]!} b={pt} r={0.02} color={c} o={0.75 * rayOn} />)}</group>;
      })}
      {rayOn > 0.02 && !stopped && <Dots pts={streamPts([0, 4.4, 0], [0, focusY, 0], f, 14, 0.03, 0.8, "lb")} color={EBLUE} size={0.09} />}
      {stopped && <mesh position={[gPos[0] * 0, gPos[1] + 0.15, 0]} material={glow(TECH.white, q(0.4 + 0.3 * Math.sin(f * 0.5)))}><sphereGeometry args={[0.25, 16, 10]} /></mesh>}
      {(has("focus") || conv > 0.9) && !stopped && <mesh position={[0, focusY, 0]} material={glow(TECH.white, q(0.7 + 0.3 * Math.sin(f * 0.3)))}><sphereGeometry args={[0.11, 14, 10]} /></mesh>}
      {has("flash") && f >= at("flash") && f < at("flash") + 14 && <mesh position={[0, 2.5, 0]} material={glow(EBLUE, 0.5)}><cylinderGeometry args={[0.6, 0.6, 3.6, 20, 1, true]} /></mesh>}
      {spiralPts.length > 1 && <Dots pts={spiralPts} color={TECH.white} size={0.07} />}
      {has("push") && f >= at("push") && f < at("push") + 30 && <Beam a={[0.95, 1.2, 0.1]} b={[0.5, 1.2, 0.1]} r={0.03} color={TECH.amber} o={0.9} />}
      {/* the glass lens, and the light it bends (beside the coil) */}
      {(inPath || has("glasslens")) && (
        <group position={gPos}>
          <mesh scale={[1, 0.2, 1]} material={mat("glass", "#cfeeff", { opacity: 0.45 })}><sphereGeometry args={[0.7, 28, 16]} /></mesh>
          <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#8a929c")}><torusGeometry args={[0.71, 0.03, 8, 32]} /></mesh>
          {!inPath && [-0.5, 0, 0.5].map((x, i) => <group key={i}><Beam a={[x, 2.4, 0]} b={[x, 0, 0]} r={0.018} color="#ffd36b" o={0.8} /><Beam a={[x, 0, 0]} b={[0, -1.3, 0]} r={0.018} color="#ffd36b" o={0.8} /></group>)}
        </group>
      )}
      {/* the current dial */}
      <group position={[-2.6, 0.2, 0.3]}>
        <Block size={[0.9, 0.9, 0.25]} radius={0.06} material={mat("glossy", "#121822")} />
        <mesh position={[0, 0, 0.13]} material={glow("#1e2a38", 0.8)}><circleGeometry args={[0.36, 32]} /></mesh>
        <mesh position={[0, 0, 0.14]} rotation-z={-dialA} material={glow(TECH.amber, 1)}><boxGeometry args={[0.035, 0.32, 0.01]} /></mesh>
        <Beam a={[0.45, 0, -0.1]} b={[1.6, 0, -0.1]} r={0.02} color="#e08a4b" o={0.8} />
      </group>
      {/* the old lab bench */}
      <group position={OLD}>
        <Block size={[8, 0.25, 2.4]} radius={0.04} material={mat("clay", "#5a3a22", { roughness: 0.65 })} position={[0, 0.2, 0]} />
        <mesh position={[0, 2, -1.6]} material={mat("clay", "#3a2a1c")}><planeGeometry args={[10, 8]} /></mesh>
        {Array.from({ length: 21 }, (_, i) => <mesh key={`pl${i}`} position={[-5 + i * 0.5, 2, -1.58]} material={mat("clay", i % 2 ? "#2a1c12" : "#4a3422")}><boxGeometry args={[0.04, 8, 0.01]} /></mesh>)}
        {[-3, -1, 1, 3].map((x) => <Block key={x} size={[1.4, 0.08, 0.5]} radius={0.02} material={mat("clay", "#6a4a2a")} position={[x, 3.0, -1.35]} />)}
        {[-3.3, -2.8, -0.9, 0.8, 1.2, 2.7, 3.2].map((x, i) => <mesh key={i} position={[x, 3.3, -1.35]} material={mat("glass", i % 2 ? "#a0d8ff" : "#ffd9a0", { opacity: 0.6 })}><cylinderGeometry args={[0.13, 0.15, 0.5, 14]} /></mesh>)}
        {[-3.6, 3.6].map((x) => <Block key={x} size={[0.2, 3.4, 0.2]} radius={0.02} material={mat("clay", "#4a2f1c")} position={[x, -1.5, 0.9]} />)}
        <mesh position={[0, 1.4, 0]} rotation-z={Math.PI / 2} material={mat("glass", "#d6f0ff", { opacity: 0.4 })}><cylinderGeometry args={[0.3, 0.3, 5.4, 24, 1, true]} /></mesh>
        {[-2.7, 2.7].map((x) => <mesh key={x} position={[x, 1.4, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#c9a24a")}><cylinderGeometry args={[0.36, 0.36, 0.2, 24]} /></mesh>)}
        {[-1.8, 1.8].map((x) => <Block key={x} size={[0.18, 1.0, 0.5]} radius={0.02} material={mat("brushed", "#9a7a3a")} position={[x, 0.85, 0]} />)}
        <group position={[0.4, 1.4, 0]} rotation-z={Math.PI / 2}><Coil r={0.45} h={0.6} turns={7} cut={1} lit={k("oldcoil", 14)} /></group>
        {(has("beam") || has("tube")) && <Beam a={[-2.6, 1.4, 0]} b={[2.6, 1.4, 0]} r={0.04} color={EBLUE} o={0.5 * Math.max(k("beam", 12), k("tube", 12))} />}
        {/* the little screen at the end */}
        <mesh position={[2.85, 1.4, 0]} rotation-y={Math.PI / 2} material={glow("#9fe0a0", q(0.15 + 0.5 * Math.max(k("screen", 12), has("mesh") ? 0.6 : 0)))}><circleGeometry args={[0.34, 32]} /></mesh>
        {has("mesh") && f >= at("mesh") && <group position={[1.4, 1.4 + 1.2 * (1 - k("mesh", 18)), 0]}>{[-0.15, 0, 0.15].map((z) => <Beam key={z} a={[0, -0.3, z]} b={[0, 0.3, z]} r={0.01} color="#b8c0c8" o={1} />)}{[-0.15, 0, 0.15].map((y) => <Beam key={`h${y}`} a={[0, y, -0.3]} b={[0, y, 0.3]} r={0.01} color="#b8c0c8" o={1} />)}</group>}
        {(has("shadow") || has("finer")) && (f >= Math.min(at("shadow"), at("finer"))) && (
          <group position={[2.87, 1.4, 0]} rotation-y={Math.PI / 2}>
            {Array.from({ length: has("finer") ? 9 : 5 }, (_, i) => { const n = has("finer") ? 9 : 5, s = 0.56 / (n - 1), w = has("sharpen") && f >= at("sharpen") || has("finer") ? 0.012 : 0.03; return <group key={i}><mesh position={[-0.28 + i * s, 0, 0.01]} material={glow("#20301f", 1)}><planeGeometry args={[w, 0.56]} /></mesh><mesh position={[0, -0.28 + i * s, 0.01]} material={glow("#20301f", 1)}><planeGeometry args={[0.56, w]} /></mesh></group>; })}
          </group>
        )}
        {/* a brass light microscope beside it */}
        <group position={[-2.6, 0.32, -0.6]} scale={0.9}>
          <mesh position={[0, 0.06, 0]} material={mat("brushed", "#c9a24a")}><cylinderGeometry args={[0.45, 0.5, 0.12, 24]} /></mesh>
          <mesh position={[0, 0.9, -0.2]} rotation-x={0.2} material={mat("brushed", "#c9a24a")}><boxGeometry args={[0.15, 1.6, 0.15]} /></mesh>
          <mesh position={[0, 1.35, 0.05]} rotation-x={0.35} material={mat("brushed", "#b08a3a", { emissive: "#ffcf7a", emissiveIntensity: q(0.5 * (1 - k("lightscope", 20))) })}><cylinderGeometry args={[0.13, 0.13, 1.0, 20]} /></mesh>
        </group>
        {/* the plaque and the medal */}
        <group position={[-0.8, 0.33, 1.05]} rotation-x={-1.1}>
          <Block size={[1.6, 0.8, 0.05]} radius={0.02} material={mat("brushed", "#c9a24a", { emissive: "#ffcf7a", emissiveIntensity: q(0.4 * k("plaque", 14)) })} />
        </group>
        <Counter fig={b.fig.year} caption={has("medal") ? "Ruska" : "Knoll & Ruska, Berlin"} at={[-0.8, 0.75, 1.1]} start={at("plaque", at("bench", 0))} h={0.42} />
        {has("medal") && f >= at("medal") && <group position={[1.6, 0.55, 0.6]} rotation-x={-0.9} rotation-z={f * 0.01}><mesh material={mat("gold", undefined, { emissive: "#ffcf7a", emissiveIntensity: q(0.3 + 0.5 * k("shine", 14)) })}><cylinderGeometry args={[0.3, 0.3, 0.05, 32]} /></mesh></group>}
        <mesh position={[0, 3.6, 0.4]} material={glow("#ffd9a0", 0.9)}><sphereGeometry args={[0.16, 12, 10]} /></mesh>
        <pointLight position={[0, 3.4, 0.8]} intensity={has("bench") ? 4 + 4 * k("bench", 12) : 6} distance={8} color="#ffcf8a" />
        {has("glint") && f >= at("glint") && f < at("glint") + 14 && <mesh position={[0, 1.4, 0.3]} material={glow(TECH.white, 0.6)}><sphereGeometry args={[0.12, 10, 8]} /></mesh>}
      </group>
      <Words b={b} pos={pos} signAt={() => [-2.6, 2.4, -1]} px={46} signH={0.42} />
    </Shot>
  );
};
export default Lens;
