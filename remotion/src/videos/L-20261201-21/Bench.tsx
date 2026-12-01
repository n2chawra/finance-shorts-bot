// Bench: an optics bench in a dark lab: a lamp, two tiny beads on a glass slide, a glass lens and a screen; a glowing light
// wave runs along it. Actions: lamp, wave, freeze, crest, crestb, bracket, beads, glint, lens, gap, shrink, half, shine,
// screen, blur, ghost, fade, ebeam, ewave, squeeze, counter, pulse, compare.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Bracket3D, glow, mat, TECH, type V3 } from "../../three/index";
import { Beam, Counter, Dots, DotGrid, EBLUE, FloorGrid, LRED, q, Shot, STEEL, useBeat, wavePts, Words, type Anchor } from "./kit";

const Y = 1.35, LAMP_X = -5, SLIDE_X = -1, LENS_X = 1.4, SCREEN_X = 4.6, WL = 1.6;

const Bench: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const lamp = has("lamp") ? k("lamp", 10) : 1;
  const frozen = has("freeze") && f >= at("freeze") && !(has("crest") && f >= at("crest") + 60);
  const phase = (frozen ? at("freeze") : f) * 0.12;
  const waveK = has("wave") ? k("wave", 30) : (has("shine") ? k("shine", 24) : 1);
  const gap = 0.9 - 0.62 * k("shrink", 30);
  const ebeam = k("ebeam", 16);
  const ew = Math.max(k("ewave", 16), ebeam > 0.5 ? 1 : 0);
  const wlE = 0.55 - 0.4 * k("squeeze", 30);
  const scr = Math.max(k("screen", 12), k("blur", 12));
  const blurK = k("blur", 18);
  const ghost = k("ghost", 12) * (1 - k("fade", 20));
  const anchors: Record<string, Anchor> = {
    bench: { look: [0, Y, 0], dir: [0.15, 0.35, 1], d: 9 },
    wave: { look: [-1.0, Y + 0.6, 0], dir: [0.1, 0.2, 1], d: 5.4 },
    beads: { look: [SLIDE_X + 0.6, Y, 0], dir: [0.35, 0.4, 1], d: 3.2 },
    screen: { look: [SCREEN_X, Y + 0.2, 0], dir: [-0.6, 0.2, 1], d: 3.6 },
  };
  const pos = (on: string): V3 => on === "wave" ? [-2.2, Y + 0.9, 0] : on === "screen" ? [SCREEN_X - 0.8, Y + 1.2, 0.4] : [SLIDE_X, Y + 1, 0];
  // a crest of the light wave nearest x0
  const crestX = (x0: number) => { const n = Math.round((x0 - LAMP_X - (phase / (2 * Math.PI)) * WL - WL / 4) / WL); return LAMP_X + (phase / (2 * Math.PI)) * WL + WL / 4 + n * WL; };
  const c1 = crestX(-2.4), c2 = c1 + WL;
  const lightPts = waveK > 0.02 ? wavePts([LAMP_X + 0.4, Y, 0], (SCREEN_X - LAMP_X - 0.5) * waveK * lamp, 0.35, WL, phase, 1, 260) : [];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="bench" backdrop={STEEL} floor="reflect" bloom={1.1} light={0.85}
      dust={{ c: [0, 2, 0], r0: 5, r1: 13, size: 0.12, color: "#c8d8ff" }} fog={{ color: "#05070a", near: 12, far: 32 }}>
      <FloorGrid x0={-8} x1={8} z0={-4} z1={4} y={0} step={0.6} color="#1f2833" o={0.6} />
      {/* the back wall: a pegboard */}
      <mesh position={[0, 2.5, -2.2]} material={mat("clay", "#2a323e")}><planeGeometry args={[18, 6]} /></mesh>
      <DotGrid x0={-8} x1={8} y0={0.2} y1={4.8} z={-2.19} gap={0.35} size={0.1} color="#0a0d12" />
      <Block size={[9, 0.1, 0.5]} radius={0.02} material={mat("clay", "#4a5260")} position={[1, 3.0, -1.95]} />
      {[-3, -2.5, -1.6, -0.4, 0.3, 1.8, 2.4, 3.6, 4.4].map((x, i) => <mesh key={i} position={[x, 3.32, -1.95]} material={mat("glass", ["#a0d8ff", "#ffd9a0", "#c8ffb0"][i % 3], { opacity: 0.6 })}><cylinderGeometry args={[0.13 + 0.05 * (i % 2), 0.16, 0.55 + 0.15 * (i % 3), 14]} /></mesh>)}
      {[-7, 7].map((x) => <mesh key={x} position={[x, 2.5, -2.15]} material={glow("#6aa8ff", 0.35)}><boxGeometry args={[0.1, 6, 0.02]} /></mesh>)}
      <mesh position={[0, 4.9, -2.15]} material={glow("#ffd9a0", 0.3)}><boxGeometry args={[16, 0.08, 0.02]} /></mesh>
      {/* the bench: a long rail on a table */}
      <Block size={[12, 0.25, 2.2]} radius={0.05} material={mat("clay", "#2d3440")} position={[0, 0.55, 0]} />
      <Block size={[11, 0.12, 0.3]} radius={0.03} material={mat("brushed", "#9aa3ad")} position={[0, 0.74, 0]} />
      {/* the lamp */}
      <group position={[LAMP_X, Y, 0]}>
        <Block size={[0.8, 0.8, 0.8]} radius={0.08} material={mat("brushed", "#4a525e")} />
        <mesh position={[0.42, 0, 0]} rotation-z={Math.PI / 2} material={glow("#ffd36b", q(0.2 + 0.8 * lamp))}><circleGeometry args={[0.28, 24]} /></mesh>
        <mesh position={[0, -0.5, 0]} material={mat("brushed", "#6b7380")}><cylinderGeometry args={[0.06, 0.06, 0.4, 10]} /></mesh>
        {lamp > 0.1 && <pointLight position={[0.7, 0, 0.3]} intensity={4 * lamp} distance={5} color="#ffd9a0" />}
      </group>
      {/* the slide and its two beads */}
      <group position={[SLIDE_X, Y, 0]}>
        <mesh rotation-y={Math.PI / 2} material={mat("glass")}><boxGeometry args={[1.4, 1.0, 0.04]} /></mesh>
        <mesh position={[0, -0.6, 0]} material={mat("brushed", "#6b7380")}><cylinderGeometry args={[0.05, 0.05, 0.3, 10]} /></mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0, s * gap / 2, 0]} material={has("glint") && f >= at("glint") ? glow(TECH.white, q(0.6 + 0.4 * Math.sin(f * 0.4))) : mat("glossy", "#c9d3e0")}><sphereGeometry args={[0.09, 16, 12]} /></mesh>
        ))}
      </group>
      {has("gap") && f >= at("gap") && <Bracket3D from={[SLIDE_X + 0.25, Y - gap / 2, 0]} to={[SLIDE_X + 0.25, Y + gap / 2, 0]} side={[1, 0, 0]} caption="gap" start={at("gap")} color={TECH.cyan} px={42} />}
      {has("half") && f >= at("half") && <Bracket3D from={[SLIDE_X - 0.35, Y - WL / 4, 0]} to={[SLIDE_X - 0.35, Y + WL / 4, 0]} side={[-1, 0, 0]} start={at("half")} color={LRED} px={42} />}
      {/* the lens */}
      <group position={[LENS_X, Y, 0]} scale={has("lens") ? 0.3 + 0.7 * k("lens", 14) : 1}>
        <mesh scale={[0.18, 1, 1]} material={mat("glass", "#cfeeff")}><sphereGeometry args={[0.65, 24, 16]} /></mesh>
        <mesh rotation-y={Math.PI / 2} material={mat("brushed", "#8a929c")}><torusGeometry args={[0.66, 0.04, 8, 32]} /></mesh>
      </group>
      {/* the screen, turned toward us */}
      <group position={[SCREEN_X, Y + 0.2, 0]} rotation-y={-0.9}>
        <Block size={[2.0, 1.6, 0.1]} radius={0.05} material={mat("glossy", "#0c0f15")} />
        <mesh position={[0, 0, 0.06]} material={glow("#1b2a3a", q(0.4 + 0.4 * scr))}><planeGeometry args={[1.8, 1.4]} /></mesh>
        {blurK > 0.02 && <mesh position={[0, 0, 0.07]} material={glow("#ffd6a0", q(0.75 * blurK))}><circleGeometry args={[0.45, 32]} /></mesh>}
        {ghost > 0.02 && [-1, 1].map((s) => <mesh key={s} position={[0, s * 0.18, 0.08]} material={glow(TECH.white, q(0.8 * ghost))}><circleGeometry args={[0.06, 16]} /></mesh>)}
      </group>
      {/* the light wave along the bench */}
      <Dots pts={lightPts} color={LRED} size={0.11} />
      {has("crest") && f >= at("crest") && <mesh position={[c1, Y + 0.35, 0]} material={glow(TECH.amber, 1)}><sphereGeometry args={[0.12, 12, 8]} /></mesh>}
      {has("crestb") && f >= at("crestb") && <mesh position={[c2, Y + 0.35, 0]} material={glow(TECH.amber, 1)}><sphereGeometry args={[0.12, 12, 8]} /></mesh>}
      {has("bracket") && f >= at("bracket") && <Bracket3D from={[c1, Y + 0.75, 0]} to={[c2, Y + 0.75, 0]} start={at("bracket")} color={TECH.amber} px={42} />}
      {/* an electron streaking along below, with its much shorter wave */}
      {ebeam > 0.02 && (
        <group>
          <mesh position={[LAMP_X + 0.5 + 9 * ((f - at("ebeam")) % 90) / 90, Y - 0.45, 0.3]} material={glow(TECH.white, 1)}><sphereGeometry args={[0.07, 12, 8]} /></mesh>
          <Beam a={[LAMP_X + 0.5, Y - 0.45, 0.3]} b={[SCREEN_X - 0.6, Y - 0.45, 0.3]} r={0.01} color={EBLUE} o={0.3} />
        </group>
      )}
      {ew > 0.02 && <Dots pts={wavePts([LAMP_X + 0.5, Y - 0.45, 0.3], (SCREEN_X - LAMP_X - 1) * ew, 0.12, wlE, f * 0.4, 1, 420)} color={EBLUE} size={0.07} />}
      {has("compare") && f >= at("compare") && <mesh position={[-0.3, Y - 0.1, 0.3]} material={glow("#ffffff", q(0.1 * k("compare", 10)))}><planeGeometry args={[9.5, 1.3]} /></mesh>}
      {b.fig.ratio && <Block size={[2.6, 0.9, 0.08]} radius={0.04} material={mat("glossy", "#10141c")} position={[0.2, 2.2, -1.0]} />}
      <Counter fig={b.fig.ratio} caption="times shorter" at={[0.2, 2.2, -0.95]} start={at("counter", 1e9)} h={0.45} />
      {has("pulse") && f >= at("pulse") && <mesh position={[0.2, 2.2, -0.9]} material={glow(TECH.amber, q(0.4 * Math.max(0, 1 - (f - at("pulse")) / 16)))}><planeGeometry args={[2.6, 0.9]} /></mesh>}
      <Words b={b} pos={pos} signAt={() => [-2.5, 3.6, -2.1]} px={46} signH={0.45} />
    </Shot>
  );
};
export default Bench;
