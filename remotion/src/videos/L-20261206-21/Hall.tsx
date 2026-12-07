// Hall: a Hall-effect switch cut in half on a dark stage: a magnet in its stem, a sensor on the board below, a depth gauge
// beside it. Actions (params.moments `do`): switch, glow, stemlit, nocontact (a ghost of two metal leaves fades out),
// board, sensor, magnet, line (a dashed line joins them), field (field lines loop round the magnet), press, closer,
// meter (a bar on the sensor rises), strong, full, gauge (a depth gauge lights), needle (its marker follows the stem),
// wiggle, slider (a trigger line slides along it), fire (it flashes as it is reached), range, top, blueghost (a blue
// switch beside it), bluemark, smooth (a smooth trace), clean, shine. Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, type V3 } from "../../three/index";
import { Beam, FloorGrid, PulseRing, q, Shot, useBeat, Words, type Anchor } from "./kit";
import { AMBER, CYAN, KeySwitch, STEM_BLUE, firstHit, Hit, Wall } from "./kb";

const TOP = 1.37, TRAVEL = 0.6;
const GX = -1.7; // the depth gauge
const BX = 2.4; // the blue switch beside it
const HBACK = { top: "#0f1a33", bottom: "#03050b", glow: "rgba(120,160,255,0.12)" };

const Hall: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const anchors: Record<string, Anchor> = {
    all: { look: [0.2, 0.8, 0], dir: [0.3, 0.35, 1], d: 3.6 },
    magnet: { look: [0, 0.6, 0], dir: [0.4, 0.3, 1], d: 2.3 },
    sensor: { look: [0, 0.2, 0], dir: [0.35, 0.45, 1], d: 2.2 },
    gauge: { look: [GX - 0.1, 1.05, 0.3], dir: [0.15, 0.2, 1], d: 2.6 },
    both: { look: [0.35, 1.0, 0.3], dir: [0.05, 0.2, 1], d: 5.6 },
  };
  const pos = (on: string): V3 => ({
    magnet: [0.5, 0.9, 0.5], sensor: [0.6, 0.15, 0.7], gtop: [GX - 0.6, TOP + 0.05, 0.4], gbottom: [GX - 0.6, TOP - TRAVEL - 0.1, 0.4], bluemark: [BX + 0.1, TOP - 0.55 * TRAVEL - 0.28, 0.4],
  } as Record<string, V3>)[on] ?? [0.5, 1.6, 0.3];
  const signAt = (): V3 => [0, 2.7, -1.4];
  // the stem's depth: down and up, following the line's moments
  let press = Math.max(k("press", 16), k("closer", 16), has("full") ? k("full", 16) : 0);
  if (has("wiggle") && f >= at("wiggle")) press = 0.5 + 0.35 * Math.sin((f - at("wiggle")) * 0.25);
  else if (has("needle") && f >= at("needle")) press = 0.5 - 0.5 * Math.cos((f - at("needle")) * 0.12);
  if (has("smooth") && f >= at("smooth")) press = 0.5 - 0.5 * Math.cos((f - at("smooth")) * 0.2);
  // where the trigger line sits on the gauge (share of the travel)
  const trig = has("slider") ? (has("top") || has("fire") && has("blueghost") ? 0.95 - 0.92 * k("slider", 20) : 0.3 + 0.4 * Math.sin(Math.PI * k("slider", 40))) : 0.55;
  const fired = has("fire") && f >= at("fire") ? Math.max(0, 1 - (f - at("fire")) / 14) : 0;
  const field = Math.max(k("field", 16), has("strong") ? 1 : 0.0) * (0.5 + 0.5 * press);
  const meter = Math.max(has("meter") ? press * k("meter", 12) : 0, 0);
  const gaugeOn = has("gauge") || has("slider") || has("needle") || has("range") ? Math.max(k("gauge", 12), has("gauge") ? 0 : 1) : 0;
  const ghostLeaves = has("nocontact") ? (has("press") && has("nocontact") ? 0.5 + 0.5 * Math.sin((f - at("nocontact")) * 0.15) : 1 - k("nocontact", 20)) : 0;
  const turn = has("switch") ? -0.3 + 0.3 * k("switch", 40) + 0.001 * f : 0.0015 * f - 0.1;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="hall" backdrop={HBACK} floor="reflect" bloom={1.25} light={0.8}
      dust={{ c: [0, 1.2, 0], r0: 2.5, r1: 9, size: 0.05, color: "#b0c4ff" }}>
      <Wall tint="#3a5aa0" />
      <Block size={[8, 0.06, 4.6]} radius={0.02} material={mat("clay", "#151a26", { roughness: 0.8 })} position={[0, -0.33, 0]} />
      <FloorGrid x0={-3.9} x1={3.9} z0={-2.2} z1={2.2} y={-0.29} step={0.4} color="#2a3550" o={0.5} />
      <Hit f={f} hit={firstHit(b)} amp={0.05}>
      <group rotation-y={turn}>
        {/* the circuit board and the Hall sensor under the stem */}
        <Block size={[3.2, 0.14, 2.2]} radius={0.03} material={mat("pcb", "#1f6b4a", { emissive: "#2aff9a", emissiveIntensity: q(0.15 * k("board", 14), 10) })} position={[0, -0.2, 0]} />
        <group position={[0, -0.1, 0]}>
          <mesh material={mat("ceramic", "#111318", { emissive: CYAN, emissiveIntensity: q(Math.max(k("sensor", 10) * 0.6, meter, k("shine", 8) * 0.8), 10) })}><boxGeometry args={[0.34, 0.08, 0.26]} /></mesh>
          {(has("meter") || has("strong") || has("full")) && <mesh position={[0.32, 0.05 + 0.4 * meter, 0]} material={glow(CYAN, 1)}><boxGeometry args={[0.06, 0.02 + 0.8 * meter, 0.06]} /></mesh>}
        </group>
        <KeySwitch press={press} leaves={false} see={0.75} magnet={Math.max(k("magnet", 10), has("field") || has("press") || has("closer") ? 1 : 0.3)} stemLit={Math.max(k("stemlit", 10), k("glow", 14) * 0.6)} />
        {/* the metal leaves it no longer has */}
        {ghostLeaves > 0.02 && [-0.1, 0.12].map((z) => <mesh key={z} position={[0.48, 0.42, z]} material={mat("copper", "#e08a4b", { transparent: true, opacity: q(0.6 * ghostLeaves, 10) })}><boxGeometry args={[0.04, 0.5, 0.26]} /></mesh>)}
        {/* field lines round the magnet, brighter as it nears the sensor */}
        {field > 0.02 && [0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, 0.95 - 0.6 * press - 0.12, 0]} rotation-y={(i * Math.PI) / 4 + f * 0.01} scale={[1, 1.4, 1]} material={glow(STEM_BLUE, q(0.25 + 0.6 * field, 10))}><torusGeometry args={[0.35 + 0.1 * (i % 2), 0.01, 6, 48]} /></mesh>
        ))}
        {has("line") && f >= at("line") && Array.from({ length: 5 }, (_, i) => (
          <Beam key={i} a={[0, 0.65 - 0.6 * press - i * 0.14, 0.35]} b={[0, 0.65 - 0.6 * press - i * 0.14 - 0.07, 0.35]} r={0.015} color={AMBER} o={k("line", 10)} />
        ))}
      </group>
      </Hit>
      {/* the depth gauge: the stem's depth, the trigger line, the range */}
      {gaugeOn > 0.02 && (
        <group position={[GX, 0, 0.3]} scale={[1, gaugeOn, 1]}>
          <mesh position={[0, TOP - TRAVEL / 2, 0]} material={mat("glossy", "#1b2233")}><boxGeometry args={[0.24, TRAVEL + 0.12, 0.1]} /></mesh>
          {has("range") && <mesh position={[0, TOP - TRAVEL / 2, 0.06]} material={glow(CYAN, q(0.5 * k("range", 16), 10))}><boxGeometry args={[0.14, TRAVEL * k("range", 16), 0.01]} /></mesh>}
          <mesh position={[0.2, TOP - TRAVEL * press, 0.04]} material={glow("#ffffff", 1)}><coneGeometry args={[0.07, 0.14, 3]} /></mesh>
          <mesh position={[0, TOP - TRAVEL * trig, 0.07]} material={glow(fired > 0 ? "#ffffff" : AMBER, 1)} scale={[1 + fired, 1, 1]}><boxGeometry args={[0.44, 0.03, 0.02]} /></mesh>
          {fired > 0.02 && <PulseRing f={f} start={at("fire")} at={[0, TOP - TRAVEL * trig, 0.1]} r={0.4} color={AMBER} flat={false} />}
        </group>
      )}
      {/* a blue clicky switch beside it, its contact point far lower */}
      {has("blueghost") && f >= at("blueghost") && (
        <group position={[BX, 0, 0.1]} scale={0.6 * k("blueghost", 14)}>
          <KeySwitch press={0} />
        </group>
      )}
      {has("bluemark") && <mesh position={[BX + 0.1, TOP - 0.55 * TRAVEL, 0.3]} material={glow(STEM_BLUE, 1)} scale={[k("bluemark", 10), 1, 1]}><boxGeometry args={[0.8, 0.03, 0.02]} /></mesh>}
      {/* a smooth trace: no bounce */}
      {has("smooth") && f >= at("smooth") && (
        <group position={[2.3, 1.6, -0.6]}>
          <Block size={[1.6, 0.8, 0.06]} radius={0.04} material={mat("glossy", "#0d1712")} />
          <Beam a={[-0.7, -0.25, 0.05]} b={[-0.7 + 0.7 * k("smooth", 20), -0.25, 0.05]} r={0.015} color="#6dff9e" o={1} />
          {k("smooth", 20) > 0.99 && <Beam a={[0, -0.25, 0.05]} b={[0, 0.25, 0.05]} r={0.015} color="#6dff9e" o={1} />}
          {k("smooth", 20) > 0.99 && <Beam a={[0, 0.25, 0.05]} b={[0.7 * k("clean", 20, 1), 0.25, 0.05]} r={0.015} color="#6dff9e" o={1} />}
        </group>
      )}
      <Words b={b} pos={pos} signAt={signAt} px={46} />
    </Shot>
  );
};
export default Hall;
