// Skin: a heat-loads laboratory (NASA Armstrong fact sheet FS-030: a YF-12A of the Blackbird family was heat-tested in
// Dryden's High Temperature Loads Laboratory, up to 800 F, the surface temperature at sustained Mach 3; heat soak above
// 600 F; airframe built almost entirely of titanium): a ridged black skin panel bolted in a steel frame between two banks
// of glowing heat lamps, a temperature dial and a clock on the wall, a kitchen oven and an aluminium panel to compare.
// Actions: lamps, labon, plaque, warm, lampsb, lampsdim, panelin, ridges, bolts, framelit, heat, heatb, dial, dialglow,
// dialb, oven, ovenknob, ovenlow, steady, clock, clockb, soak, soakb, soakc, section, titan, titanb, alu, aluheat, sag,
// sagb, straight, grow, growb, ruler, joints, slide, notear, drip, dripb, puddle, puddleb, glowfuel, ask.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, steel, TECH, type V3 } from "../../three/index";
import { Hit, hitFrames, q, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { AMBER, Dial, Drops, GREEN, HOT, MET, Oven, QMark, RED, Rod } from "./bits";

const LAB = { top: "#1d140f", bottom: "#050303", glow: "rgba(255,150,80,0.12)" };
const C: V3 = [0, 3, 0];
const W = 5, H = 3;

/** heat 0..1 → the panel's colour and glow */
function heatMat(h: number, titan: number) {
  const base = titan > 0.5 ? "#9aa1ab" : "#17191e";
  if (h <= 0.04) return mat("brushed", base, { metalness: titan > 0.5 ? 0.85 : 0.4, roughness: 0.45 });
  const col = h < 0.5 ? "#5a1810" : "#b8401a";
  return mat("brushed", titan > 0.5 ? "#b9a59a" : col, { emissive: h < 0.5 ? "#a02a10" : HOT, emissiveIntensity: q(0.2 + 0.7 * h), metalness: 0.5, roughness: 0.5 });
}

const Skin: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const since = (n: string) => (on(n) ? f - at(n) : -1);
  const lampRow = (i: number) => (has("lamps") ? Math.min(1, Math.max(0, (f - at("lamps") - i * 5) / 8)) : 1);
  const lampK = (0.55 + 0.45 * k("lampsb", 14)) * (1 - 0.6 * k("lampsdim", 20));
  const labOn = has("labon") ? k("labon", 16) : 1;
  const panelIn = has("panelin") ? k("panelin", 20) : 1;
  const heatStart = has("heat") || has("heatb") || has("warm") ? 0 : 0.75;
  const heat = Math.min(1, Math.max(heatStart, 0.25 * k("warm", 30), 0.6 * k("heat", 24), 0.85 * k("heatb", 24), has("steady") ? 0.85 : 0));
  const titan = Math.max(k("titan", 20), k("titanb", 14), has("grow") ? 1 : 0);
  const ridges = k("ridges", 14);
  const bolts = has("bolts") ? k("bolts", 14) : 1;
  const frameLit = k("framelit", 10);
  const dialK = has("dial") ? 0.1 + 0.75 * k("dial", 30) : has("dialb") || has("steady") ? 0.85 : 0;
  const dialB = has("dialb") ? 0.1 + 0.55 * k("dialb", 30) : undefined;
  const dialGlow = Math.max(k("dialglow", 12), 0.4);
  const showDial = has("dial") || has("dialb") || has("steady");
  const oven = k("oven", 20);
  const knob = k("ovenknob", 20);
  const ovenLow = k("ovenlow", 14);
  const clockA = has("clock") && on("clock") ? Math.min(Math.PI * 2, since("clock") * 0.04 + (has("clockb") && on("clockb") ? since("clockb") * 0.12 : 0)) : 0;
  const showClock = has("clock");
  const soak = Math.max(k("soak", 20), k("soakb", 20), k("soakc", 20) * 1.2);
  const section = k("section", 26);
  const alu = k("alu", 20), aluHeat = k("aluheat", 20), sag = 0.5 * k("sag", 26) + 0.5 * k("sagb", 26);
  const straight = k("straight", 14);
  const grow = 0.06 * k("grow", 30) + 0.04 * k("growb", 30);
  const ruler = Math.max(k("ruler", 14), has("grow") ? 0.6 : 0);
  const joints = k("joints", 14), slide = k("slide", 20), noTear = k("notear", 14);
  const ask = k("ask", 14);
  const drip = since("drip"), dripB = since("dripb");
  const puddle = Math.max(k("puddle", 24) * 0.6, k("puddleb", 24));
  const glowFuel = k("glowfuel", 14);
  const plaque = k("plaque", 12);
  const anchors: Record<string, Anchor> = {
    whole: { look: [0, 3, 0], dir: [0.15, 0.25, 1], d: 14 },
    panel: { look: [0, 3, 0], dir: [0.25, 0.2, 1], d: 7.5 },
    dial: { look: [5.6, 5.0, -2.6], dir: [-0.2, 0.05, 1], d: 5.5 },
    oven: { look: [-4.2, 2.4, 0.6], dir: [0.35, 0.25, 1], d: 8 },
    section: { look: [1.6, 3, 0], dir: [0.95, 0.3, 0.55], d: 5.5 },
    alu: { look: [3.6, 2.8, 0], dir: [0.15, 0.2, 1], d: 9 },
    ruler: { look: [0.8, 1.3, 0.6], dir: [0.15, 0.45, 1], d: 4.5 },
  };
  const pos = (n: string): V3 => n === "dial" ? [5.6, 6.35, -2.55] : n === "dialb" ? [5.6, 3.75, -2.55] : n === "plaque" ? [0, 5.05, 0.16] : anchors[n]?.look ?? C;
  const signP: V3 = [-6.2, 6.4, -2.6];
  const stripes = 8;
  const sw = W / stripes;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="skin" backdrop={LAB} floor="reflect" bloom={1.0} fov={38} light={0.55 + 0.35 * labOn}
      dust={{ c: [0, 3, 0], r0: 8, r1: 22, size: 0.06, color: "#ffc28a" }}>
      <directionalLight position={[-5, 10, 10]} intensity={0.8 + 0.6 * labOn} color="#fff0e0" />
      <pointLight position={[0, 3, 3]} intensity={12 * heat * lampK} distance={10} color="#ff8a3d" />
      <pointLight position={[4, 6, 6]} intensity={10 * labOn} distance={20} color="#ffe6c8" />
      {/* the lab wall */}
      <mesh position={[0, 4, -3]} material={mat("clay", "#2a2522")}><boxGeometry args={[30, 8, 0.2]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={`w${i}`} position={[-10 + i * 4, 4, -2.88]} material={mat("clay", "#221e1b")}><boxGeometry args={[0.08, 8, 0.05]} /></mesh>)}
      {/* the steel frame */}
      <group position={C}>
        {[[-W / 2 - 0.2, 0], [W / 2 + 0.2, 0]].map(([x], i) => <mesh key={`fv${i}`} position={[x!, -0.6, 0]} material={frameLit > 0.02 ? mat("brushed", "#b7bec8", { emissive: "#ffffff", emissiveIntensity: q(0.3 * frameLit) }) : steel("#7d8590")}><boxGeometry args={[0.25, H + 3, 0.3]} /></mesh>)}
        {[H / 2 + 0.2, -H / 2 - 0.2].map((y, i) => <mesh key={`fh${i}`} position={[0, y, 0]} material={steel("#7d8590")}><boxGeometry args={[W + 0.65, 0.22, 0.3]} /></mesh>)}
        <mesh position={[0, 2.05, 0.12]} material={mat("brushed", "#1d222b", MET)}><boxGeometry args={[3.6, 0.5, 0.05]} /></mesh>
        {plaque > 0.02 && <mesh position={[0, 1.78, 0.16]} material={glow(AMBER, q(plaque))}><boxGeometry args={[3.5, 0.03, 0.02]} /></mesh>}
        {/* the skin panel: ridged strips; it slides up into the frame, turns to show its cut edge, stretches when hot */}
        <Hit f={f} hit={hitFrames(b)} amp={0.006}>
          <group position={[0, -3.5 * (1 - panelIn), 0]} rotation-y={-0.95 * section} scale={[1 + grow, 1, 1]}>
            {Array.from({ length: stripes }, (_, i) => {
              const x = -W / 2 + sw / 2 + i * sw;
              const jOff = slide * 0.05 * (i % 2 ? 1 : -1);
              return (
                <group key={i} position={[x + jOff, 0, 0]}>
                  <mesh material={heatMat(heat, titan)}><boxGeometry args={[sw * 0.98, H, 0.06]} /></mesh>
                  <mesh position={[0, 0, 0.05]} rotation-x={Math.PI / 2} material={ridges > 0.02 ? glow(HOT, q(0.4 * ridges)) : heatMat(heat, titan)}><cylinderGeometry args={[sw * 0.22, sw * 0.22, H, 12, 1, true, 0, Math.PI]} /></mesh>
                </group>
              );
            })}
            {/* the frames inside the structure, behind the skin, glowing as the heat soaks in */}
            {[-1.6, 0, 1.6].map((x, i) => <mesh key={`if${i}`} position={[x, 0, -0.35]} material={soak > 0.04 ? mat("brushed", "#6a4a3a", { emissive: HOT, emissiveIntensity: q(0.15 + 0.7 * soak) }) : steel("#5d646e")}><boxGeometry args={[0.12, H - 0.2, 0.6]} /></mesh>)}
            <mesh position={[0, 0, -0.65]} material={soak > 0.04 ? mat("brushed", "#4a3a32", { emissive: "#a03a10", emissiveIntensity: q(0.5 * soak) }) : steel("#4d545e")}><boxGeometry args={[W, H - 0.4, 0.05]} /></mesh>
            {/* the joints between the panels */}
            {joints > 0.02 && [-1, 0, 1].map((j) => <mesh key={`j${j}`} position={[j * sw * 2, 0, 0.1]} material={glow(noTear > 0.3 ? GREEN : AMBER, q(0.8 * joints))}><boxGeometry args={[0.04, H, 0.02]} /></mesh>)}
            {/* bolts round the edge */}
            {Array.from({ length: 14 }, (_, i) => {
              const top = i < 7, x = -W / 2 + 0.35 + (i % 7) * ((W - 0.7) / 6);
              const v = Math.min(1, Math.max(0, bolts * 14 - i));
              return v > 0.02 ? <mesh key={`b${i}`} position={[x, top ? H / 2 - 0.12 : -H / 2 + 0.12, 0.08]} rotation-x={Math.PI / 2} scale={q(v)} material={steel("#c6ccd4")}><cylinderGeometry args={[0.07, 0.07, 0.06, 10]} /></mesh> : null;
            })}
          </group>
        </Hit>
        {/* the heat lamps, a bank above and a bank below */}
        {[H / 2 + 0.9, -H / 2 - 0.9].map((y, bi) => [0, 1, 2].map((r) => (
          <mesh key={`l${bi}${r}`} position={[0, y + (bi ? -r * 0.22 : r * 0.22), 0.9 + r * 0.12]} rotation-z={Math.PI / 2} material={glow("#ffb070", q((0.12 + 0.88 * lampK) * lampRow(r + bi * 3)))}>
            <cylinderGeometry args={[0.06, 0.06, W, 10]} />
          </mesh>
        )))}
        {/* a ruler under the panel and the mark the edge creeps past */}
        {ruler > 0.02 && (
          <group position={[0, -H / 2 - 0.45, 0.5]}>
            <mesh material={mat("glossy", "#e8dcc0")}><boxGeometry args={[W + 1.2, 0.18, 0.04]} /></mesh>
            {Array.from({ length: 13 }, (_, i) => <mesh key={`rt${i}`} position={[-(W + 1) / 2 + i * ((W + 1) / 12), 0.04, 0.03]} material={glow("#222222", 1)}><boxGeometry args={[0.02, 0.1, 0.01]} /></mesh>)}
            <mesh position={[W / 2, 0.15, 0.04]} material={glow(RED, q(ruler))}><boxGeometry args={[0.04, 0.3, 0.02]} /></mesh>
            <mesh position={[(W / 2) * (1 + grow), 0.15, 0.05]} material={glow(AMBER, q(ruler))}><boxGeometry args={[0.04, 0.34, 0.02]} /></mesh>
          </group>
        )}
        {straight > 0.02 && <Rod a={[-W / 2, -0.2, 0.35]} b={[W / 2, -0.2, 0.35]} k={straight} r={0.04} color={GREEN} />}
      </group>
      {/* an aluminium panel to compare, sagging under the same lamps */}
      {alu > 0.02 && (
        <group position={[3.6 + 4 * (1 - alu), 2.8, 0.4]}>
          {[1.3, -1.3].map((y) => <mesh key={y} position={[0, y, 0]} material={steel("#7d8590")}><boxGeometry args={[2.8, 0.15, 0.25]} /></mesh>)}
          {Array.from({ length: 6 }, (_, i) => {
            const u = (i + 0.5) / 6;
            const bend = sag * Math.sin(Math.PI * u);
            return <mesh key={i} position={[-1.2 + i * 0.48, -0.9 * bend, 0.3 * bend]} rotation-x={0.25 * bend * Math.cos(Math.PI * u)} material={aluHeat > 0.04 ? mat("brushed", "#d6c3b8", { emissive: "#c0501a", emissiveIntensity: q(0.4 * aluHeat) }) : mat("brushed", "#d4d9e0", { metalness: 0.7, roughness: 0.3 })}><boxGeometry args={[0.47, 2.4, 0.04]} /></mesh>;
          })}
          {[0.9, -0.9].map((y, i) => <mesh key={`ab${i}`} position={[1.2, y - 0.4 * sag * (i ? 1 : 0.3), 0.06]} rotation-z={0.5 * sag} material={steel("#c6ccd4")}><cylinderGeometry args={[0.06, 0.06, 0.1, 8]} /></mesh>)}
        </group>
      )}
      {/* the kitchen oven */}
      {oven > 0.02 && <Oven glowK={knob * (1 - 0.5 * ovenLow)} knob={knob} position={[-4.2 - 4 * (1 - oven), 0, 0.6]} />}
      {/* the wall dial (two needles) and the clock */}
      {showDial && (
        <group position={[5.6, 5.0, -2.7]}>
          <Dial k={dialK} k2={dialB} r={1.0} lit={dialGlow} />
        </group>
      )}
      {showClock && (
        <group position={[-4.6, 5.6, -2.8]}>
          <mesh rotation-x={Math.PI / 2} material={mat("glossy", "#f1ede4")}><cylinderGeometry args={[0.7, 0.7, 0.08, 40]} /></mesh>
          <mesh position={[0, 0, 0.05]} material={glow("#222222", 1)}><ringGeometry args={[0.64, 0.7, 40]} /></mesh>
          <group position={[0, 0, 0.06]} rotation-z={-clockA}><mesh position={[0, 0.26, 0]} material={glow("#202020", 1)}><boxGeometry args={[0.05, 0.52, 0.01]} /></mesh></group>
          {clockA > 0.05 && <mesh position={[0, 0, 0.055]} rotation-z={Math.PI / 2 - clockA} material={glow(AMBER, 0.5)}><ringGeometry args={[0.05, 0.6, 32, 1, 0, clockA]} /></mesh>}
        </group>
      )}
      {/* fuel dripping past the frame into a glowing pool */}
      {drip >= 0 && <Drops at={[2.9, 4.4, 0.6]} t={drip} n={4} h={4.2} />}
      {dripB >= 0 && <Drops at={[-2.9, 4.4, 0.6]} t={dripB} n={6} h={4.2} />}
      {puddle > 0.02 && <mesh position={[0, 0.02, 1.4]} rotation-x={-Math.PI / 2} scale={[q(puddle) * 3, q(puddle) * 1.4, 1]} material={glow(AMBER, q(0.35 + 0.5 * glowFuel))}><circleGeometry args={[1, 40]} /></mesh>}
      <QMark k={ask} position={[2.8, 5.6, 0.6]} s={0.9} />
      <mesh position={[0, -2, 0]} material={glow(TECH.white, 0.01)}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={3.4} h={0.9} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.42} />
    </Shot>
  );
};
export default Skin;
