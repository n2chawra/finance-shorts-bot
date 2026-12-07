// Switch: a single key switch standing on a dark workbench, its keycap beside it, opening up part by part. Actions
// (params.moments `do`): cap, lift (the keycap lifts off), switch (it turns on its stand), box, stem, stemglow,
// stemlit, badge, plaque, plaqueb, glint (a brass plate with the years), row (a row of switches behind), explode (the
// shell lifts and the parts float apart: an exploded view), close, springlit, leaflit, gap, gappulse, press, slide,
// squeeze, springglow, release, leg, flip, touch, spark, lamp, loop (the leaves close a circuit and a lamp lights),
// ruler, full, bottom, mark, pctfill, rest, finger, soft (the travel on a ruler), sleeve, sleevelit, snap, ring (the
// click), wires, wiretouch, repeat, fadeout, noswitch, stack, ask. Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, ExplodedView, glow, mat, type V3 } from "../../three/index";
import { Ask, Beam, Cross, FloorGrid, PulseRing, q, Ripples, Shot, STEEL, useBeat, Words, type Anchor } from "./kit";
import { AMBER, CYAN, Keyboard, Keycap, KeySwitch, Lamp, LEAF_TOUCH, firstHit, Hit, Wall } from "./kb";

const TOP = 1.37; // the stem's top at rest
const TRAVEL = 0.6;
const RX = -1.0; // the ruler
const LAMP: V3 = [2.1, 0, 0.5];
const PLAQUE: V3 = [-2.6, 1.15, -0.6];

const Switch: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 0.8, 0], dir: [0.35, 0.4, 1], d: 4.0 },
    stem: { look: [0, 1.0, 0], dir: [0.4, 0.5, 1], d: 3.0 },
    leaves: { look: [0.5, 0.5, 0], dir: [0.85, 0.35, 0.9], d: 3.0 },
    ruler: { look: [-0.9, 1.05, 0.3], dir: [0.1, 0.25, 1], d: 3.6 },
    plaque: { look: [-1.8, 1.0, -0.4], dir: [0.15, 0.25, 1], d: 3.4 },
  };
  const pos = (on: string): V3 => ({
    all: [0.6, 1.6, 0.4], stem: [0.2, TOP + 0.15, 0.2], spring: [-0.2, 0.7, 0.6], leaves: [0.6, 0.8, 0.3],
    ruler: [RX - 0.75, TOP + 0.05, 0.45], mark: [RX - 0.75, TOP - 0.55 * TRAVEL - 0.25, 0.45],
    plaque: [PLAQUE[0], PLAQUE[1] + 0.3, PLAQUE[2] + 0.06], plaqueb: [PLAQUE[0], PLAQUE[1] - 0.32, PLAQUE[2] + 0.06],
  } as Record<string, V3>)[on] ?? [0.5, 1.5, 0.3];
  const signAt = (): V3 => [0, 2.6, -1.6];
  // the stem's travel: down on press (to the contact line when the beat stops there), up on release; or repeated
  let press = k("press", 10);
  if (has("soft")) press = 0.55 * press + 0.45 * k("soft", 16);
  if (has("bottom")) press = Math.max(press * 0.55, k("bottom", 12));
  if (has("repeat") && f >= at("repeat")) press = 0.5 - 0.5 * Math.cos((f - at("repeat")) * 0.35);
  if (has("stem") && !has("press")) press = 0.35 * Math.sin(Math.PI * k("stem", 14));
  press *= 1 - k("release", 10);
  const touch = Math.max(k("flip", 6), k("touch", 6), press > 0.55 ? 1 : 0) * (has("release") ? 1 - k("release", 6) : 1);
  const explode = has("explode") ? 0 : 0;
  const open = has("close") ? 1 - 0.0 * k("close", 20) : 0;
  const ek = k("explode", 45, 0) * (1 - k("close", 30));
  const lampOn = Math.max(k("lamp", 8) * (touch > 0.5 ? 1 : 0.3), has("loop") ? touch : 0);
  const capOn = has("cap");
  const lift = k("lift", 18);
  const fade = k("fadeout", 20);
  const turn = (has("switch") ? 0.5 * k("switch", 40) : 0) - 0.25 + 0.0015 * f;
  const sw = { press, touch, open: has("close") || has("press") || has("flip") ? 0.6 : 0, stemLit: Math.max(k("stemlit", 10), k("stemglow", 10)), springLit: Math.max(k("springlit", 10), k("springglow", 10)), leafLit: Math.max(k("leaflit", 10), touch * 0.6),
    sleeve: has("sleeve") ? Math.max(0.3, k("sleevelit", 10)) : 0, sleeveDrop: k("snap", 4), fade };
  void explode; void open;
  const lampWires = has("lamp") || has("loop") || has("wires");
  const sparkK = has("spark") && f >= at("spark") ? Math.max(0, 1 - (f - at("spark")) / 10) : 0;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="switch" backdrop={STEEL} floor="reflect" bloom={1.2} light={0.85}
      dust={{ c: [0, 1, 0], r0: 2.5, r1: 9, size: 0.05, color: "#bcd4ff" }}>
      <Wall z={-4} tint="#3a7a6a" />
      {/* the workbench mat */}
      <Block size={[9, 0.06, 5]} radius={0.02} material={mat("clay", "#1c2a24", { roughness: 0.8 })} position={[0, -0.03, 0]} />
      <FloorGrid x0={-4.4} x1={4.4} z0={-2.4} z1={2.4} y={0.005} step={0.4} color="#2f4a3e" o={0.6} />
      {/* the switch on its stand, or its exploded view */}
      <Hit f={f} hit={firstHit(b)} amp={0.05}>
      <group rotation-y={turn}>
        {has("explode") || has("close") && !has("press") ? (
          <ExplodedView start={at("explode", 0)} dur={45} back={has("close") ? at("close") : undefined} parts={[
            { key: "base", core: true, at: [0, 0, 0], node: <KeySwitch part="base" {...sw} /> },
            { key: "shell", at: [0, 0.1, 0], dir: [0, 1, 0], dist: 1.7, node: <KeySwitch part="shell" {...sw} /> },
            { key: "stem", at: [0, 0.05, 0], dir: [0, 1, 0], dist: 1.05, node: <KeySwitch part="stem" {...sw} /> },
            { key: "spring", at: [0, 0.02, 0], dir: [-1, 0.35, 0], dist: 1.1, node: <KeySwitch part="spring" {...sw} /> },
            { key: "leaves", at: [0.1, 0, 0], dir: [1, 0.2, 0], dist: 0.9, node: <KeySwitch part="leaves" {...sw} /> },
          ]} />
        ) : (
          <KeySwitch {...sw} />
        )}
        {ek > 0.5 && has("gap") && f >= at("gap") && <mesh position={[0.48 + 0.9, 0.62, 0.01]} material={glow(CYAN, q(0.5 + 0.5 * (has("gappulse") && f >= at("gappulse") ? Math.abs(Math.sin((f - at("gappulse")) * 0.25)) : 1), 10))}><boxGeometry args={[0.02, 0.45, 0.04]} /></mesh>}
        {sparkK > 0.02 && (
          <group position={LEAF_TOUCH}>
            <mesh material={glow("#fff4c0", 1)} scale={0.6 + sparkK}><sphereGeometry args={[0.06, 10, 8]} /></mesh>
            <pointLight intensity={5 * sparkK} distance={2} color="#ffe6a0" />
          </group>
        )}
        {/* the keycap, on the switch or lifted off beside it */}
        <Keycap position={capOn ? [-2.4 * lift, TOP - 0.15 + 0.9 * Math.sin(Math.PI * lift) - (TOP - 0.15) * lift, 0.8 * lift] : [-2.4, 0, 0.8]} o={1 - fade} />
        {/* a fingertip riding the stem */}
        {has("finger") && f >= at("finger") && <mesh position={[0, TOP + 0.3 - TRAVEL * press, 0.05]} rotation-x={0.25} material={mat("clay", "#c98f6c", { roughness: 0.65 })} scale={k("finger", 10)}><capsuleGeometry args={[0.16, 0.6, 8, 16]} /></mesh>}
      </group>
      </Hit>
      {/* the ruler beside the stem: full travel, the contact line, the fill */}
      {has("ruler") && (
        <group position={[RX, 0, 0.4]} scale={[1, k("ruler", 14), 1]}>
          <mesh position={[0, TOP - TRAVEL / 2, 0]} material={mat("brushed", "#9aa3b0")}><boxGeometry args={[0.06, TRAVEL + 0.1, 0.1]} /></mesh>
          {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.07, TOP - (i * TRAVEL) / 8, 0]} material={mat("white", "#e8edf5")}><boxGeometry args={[0.1, 0.012, 0.02]} /></mesh>)}
          {has("full") && <mesh position={[0.08, TOP - (TRAVEL * k("full", 16)) / 2, 0]} material={glow(CYAN, 1)}><boxGeometry args={[0.03, TRAVEL * k("full", 16) + 0.01, 0.03]} /></mesh>}
          {has("mark") && <mesh position={[0, TOP - 0.55 * TRAVEL, 0]} material={glow(AMBER, 1)} scale={[k("mark", 10), 1, 1]}><boxGeometry args={[0.5, 0.025, 0.05]} /></mesh>}
          {has("pctfill") && <mesh position={[0.12, TOP - (0.55 * TRAVEL * k("pctfill", 16)) / 2, 0]} material={glow(AMBER, 0.8)}><boxGeometry args={[0.06, 0.55 * TRAVEL * k("pctfill", 16) + 0.01, 0.06]} /></mesh>}
          {has("rest") && <mesh position={[0.12, TOP - 0.55 * TRAVEL - 0.45 * TRAVEL / 2, 0]} material={glow("#cfe6ff", q(0.4 * k("rest", 14), 10))}><boxGeometry args={[0.06, 0.45 * TRAVEL, 0.06]} /></mesh>}
          {has("bottom") && f >= at("bottom") && <PulseRing f={f} start={at("bottom")} at={[0.3, TOP - TRAVEL, 0]} r={0.3} color={CYAN} flat={false} />}
        </group>
      )}
      {/* the lamp wired to the two leaf pins: it lights when the leaves touch, current running round the loop */}
      {lampWires && (
        <group>
          <Lamp position={LAMP} on={lampOn} />
          <Beam a={[-0.35, 0.03, 0.3]} b={[LAMP[0], 0.03, 0.3]} r={0.015} color={touch > 0.5 && lampOn > 0.1 ? AMBER : "#5a5f6a"} o={1} />
          <Beam a={[0.45, 0.03, 0.55]} b={[LAMP[0], 0.03, 0.55]} r={0.015} color={touch > 0.5 && lampOn > 0.1 ? AMBER : "#5a5f6a"} o={1} />
          {has("loop") && touch > 0.5 && <mesh position={[-0.35 + ((f * 0.06) % 2.4), 0.06, 0.3]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.05, 10, 8]} /></mesh>}
        </group>
      )}
      {/* the click: a ring of sound */}
      {has("ring") && f >= at("ring") && <Ripples f={f} start={at("ring")} position={[0, TOP + 0.1, 0]} n={2} reach={1.4} period={18} color={CYAN} upright />}
      {/* the brass plate with the years */}
      {(has("badge") || has("plaque")) && (
        <group position={PLAQUE} scale={[1, k("badge", 14, 1), 1]}>
          <Block size={[1.6, 1.4, 0.08]} radius={0.04} material={mat("gold", "#b8893a", { roughness: 0.35, emissive: "#ffcf6a", emissiveIntensity: q(0.4 * Math.sin(Math.PI * k("glint", 14)), 10) })} />
          <mesh position={[0, 0.1, 0.05]} material={glow("#ffe3a0", q(0.3 * k("plaque", 10), 10))}><boxGeometry args={[1.3, 0.02, 0.01]} /></mesh>
          {has("plaqueb") && <mesh position={[0, -0.4, 0.05]} material={glow("#ffe3a0", q(0.3 * k("plaqueb", 10), 10))}><boxGeometry args={[1.3, 0.02, 0.01]} /></mesh>}
        </group>
      )}
      {/* a row of switches sliding in behind */}
      {has("row") && f >= at("row") && Array.from({ length: 5 }, (_, i) => (
        <KeySwitch key={i} position={[-3 + i * 1.6 + 2 * (1 - k("row", 20)), 0, -2.4]} scale={0.7} />
      ))}
      {/* two bare wires pressed together: an uneven, flickering contact */}
      {(has("wires") || has("wiretouch")) && (
        <group position={[-2.2, 0.06, 1.4]}>
          <Beam a={[-0.8, 0, 0]} b={[0, 0, 0]} r={0.025} color="#c98a5a" o={1} />
          <Beam a={[0.9, 0, 0]} b={[0.05 - 0.04 * Math.abs(Math.sin(f * 0.6)), 0, 0]} r={0.025} color="#c98a5a" o={1} />
          {has("wiretouch") && f >= at("wiretouch") && <pointLight position={[0, 0.2, 0]} intensity={q(Math.abs(Math.sin(f * 1.3)), 5) * 3} distance={1.2} color="#ffe6a0" />}
        </group>
      )}
      {/* most keyboards: a stack of plain office keyboards, and a cross over the switch */}
      {has("stack") && f >= at("stack") && [0, 1, 2].map((i) => (
        <Keyboard key={i} position={[0.5, 0.05 + i * 0.28 + 1.5 * (1 - k("stack", 20)), -2.6]} scale={0.55} rotation-y={0.05 * i} />
      ))}
      {has("noswitch") && <Cross position={[0, 1.2, 0.9]} s={0.9} k={k("noswitch", 8)} />}
      <Ask b={b} at={[0.5, 2.4, -1]} px={150} />
      <Words b={b} pos={pos} signAt={signAt} px={46} />
    </Shot>
  );
};
export default Switch;
