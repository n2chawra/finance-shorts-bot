// Why: "Why wait that long? Any higher wastes fuel; any lower leaves too little margin if an engine fails. So the flip
// begins about {fact5} metres up."
// A tall cutaway of the last stretch of sky over the pad (an illustration, heights squeezed), an altitude pole on the
// left. "wait": the real ship falls flat down the column, the pole's marker running down with it. "higher": a
// see-through copy flips high up the pole and lights its engines early. "fuel": its glass tanks drain, the level
// sinking fast while its flames burn on. "lower": a second copy flips just above the concrete. "margin": a bracket
// between its tail and the pad shrinks to a sliver. "fails": one of its engines cuts out; it flips over, hits the pad
// tilted and bursts into a fireball (studied: failure-mode-demonstration, FailFlip). "flip": both copies are gone; the
// real ship flips at the point between them. "metres": the pole's marker there lights and its tag reads fig.flip.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { AltPole, Camera3D, FailFlip, Fireball, Focus, glow, GlowLine, Label3D, TECH, TestPad, type CamAnchor, type V3 } from "../../three/index";
import { camKeys, cutAt, IllTag, k01, keys, Ship, Sky3D } from "./props";
import { CloudDeck } from "../../three/daylight/rocket";

type Params = { fig?: { flip?: string } };

const COL = 300, S = 0.6;
/** where the real ship flips, the high copy and the low copy (heights in the squeezed column) */
const Y_FLIP = 118, Y_HIGH = 236, Y_LOW = 20;
/** the high copy flies well to the right of the real ship so the two never overlap */
const X_HIGH = 12, X_REAL = -10;
const POLE_X = -26;

const Why: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const wait = m.at("wait", 4);
  const higher = m.at("higher", 30);
  const fuel = m.at("fuel", 42);
  const lower = m.at("lower", 56);
  const margin = m.at("margin", 76);
  const fails = m.at("fails", 96);
  const flip = m.at("flip", 116);
  const begins = m.at("begins", 124);
  const metres = m.at("metres", 136);
  // the flip height: a glowing line sweeps across from the pole on "begins"
  const sweep = k01(f, begins - 2, 10);
  // the real ship: falls flat from the top, waits, then flips on "flip" at Y_FLIP
  const yReal = keys(f, [[wait - 4, 262], [flip, Y_FLIP]], (t) => t);
  const upReal = k01(f, flip, 26);
  const litReal = k01(f, flip - 4, 6);
  // the high copy: flips early, burns and drains
  const hi = k01(f, higher - 4, 8) * (1 - k01(f, flip - 6, 10));
  const upHi = k01(f, higher, 20);
  const fuelHi = keys(f, [[fuel - 2, 0.8], [lower + 14, 0.06]]);
  const yHi = Y_HIGH - 0.25 * Math.max(0, f - higher);
  // the low copy: flips just above the pad; on "fails" one engine cuts out and it goes over
  const lo = k01(f, lower - 4, 8) * (1 - k01(f, flip - 6, 10));
  const upLo = 0.7 * k01(f, lower, 22);
  const yLo = keys(f, [[lower - 4, Y_LOW + 30], [margin + 10, Y_LOW]]);
  const tailLo = yLo - 17 * S * Math.sin((upLo * Math.PI) / 2) - 1;
  const fire = (f - fails - 18) / 50;
  const mark = f < metres ? (yReal - 2) / COL : Y_FLIP / COL;
  const A: Record<string, CamAnchor> = {
    path: { look: [0, 240, 0], dir: [0.3, 0.12, 1], d: 54 },
    high: { look: [X_HIGH - 2, Y_HIGH - 4, -8], dir: [0.35, 0.12, 1], d: 150 },
    low: { look: [-8, Y_LOW + 8, 6], dir: [0.3, 0.2, 1], d: 90 },
    marker: { look: [-12, Y_FLIP + 8, 0], dir: [0.3, 0.1, 1], d: 98 },
  };
  const bracket: V3[] = [[-6, Math.max(0.5, tailLo), 8], [-6, 0.5, 8]];
  return (
    <Sky3D f={f} clouds={false} dof={0.02} overlay={<><IllTag /><SourceLine p={p} y={330} /></>}>
      <Camera3D keys={cutAt(camKeys(p, A), p.beat.events.lower ?? -1)} seed="v2922-why" />
      <Focus at={f < fuel ? A.path!.look : f < lower ? A.high!.look : f < flip ? A.low!.look : A.marker!.look} range={60} />
      <TestPad f={f} />
      <CloudDeck y={COL * 0.97} f={f} n={34} spread={160} />
      <group position={[POLE_X, 0, -6]}><AltPole h={COL} mark={mark} w={2.2} color={f >= metres ? TECH.cyan : TECH.amber} /></group>
      <Ship hit={[flip]} at={[X_REAL, yReal, 0]} up={upReal} scale={S} ship={{ f, lit: [litReal, litReal, 0], gimbal: [0.26 * (1 - upReal), 0.26 * (1 - upReal), 0], plume: 18 }} />
      {hi > 0.02 && (
        <Ship hit={[flip]} at={[X_HIGH, yHi, -8]} up={upHi} scale={S * hi} ship={{ f, see: 1, fuel: fuelHi, level: "base", lit: [upHi, upHi, 0], plume: 26 }} />
      )}
      {lo > 0.02 && f < fails + 30 && (
        <group position={[-14, yLo, 6]} scale={S * lo}>
          <FailFlip at={fails} dur={18} pivot={[0, 0, 0]} f={f}>
            <Ship hit={[flip]} up={upLo} ship={{ f, see: 1, fuel: 0.5, lit: [upLo > 0.1 ? 1 : 0, f < fails ? 1 : 0, 0], plume: 22, spark: [0, f >= fails && f < fails + 6 ? 1 : 0, 0] }} />
          </FailFlip>
        </group>
      )}
      <group position={[-14, 2, 6]}><Fireball k={fire} s={18} seed="whyfb" /></group>
      <GlowLine points={bracket} color={TECH.amber} width={8} k={k01(f, margin - 2, 8) * (1 - k01(f, fails + 10, 8))} />
      {sweep > 0 && (
        <mesh position={[POLE_X + sweep * Math.abs(POLE_X) / 2, Y_FLIP, -6]} material={glow(TECH.cyan, 0.8)}>
          <boxGeometry args={[Math.max(0.01, sweep * Math.abs(POLE_X)), 0.35, 0.35]} />
        </mesh>
      )}
      <Label3D at={[-6, Math.max(1, tailLo / 2), 8]} offset={[4, 2, 2]} text="MARGIN" start={margin} end={fails + 6} px={60} color={TECH.amber} dot={0.2} />
      {hi > 0.5 && <Label3D at={[X_HIGH, yHi + 2, -8]} offset={[6, 3, 2]} text="FUEL" start={fuel} end={lower} px={60} color={TECH.amber} dot={0.2} />}
      <Label3D at={[POLE_X, Y_FLIP, -6]} offset={[4, -12, 6]} text={fig.flip ?? ""} start={metres + 4} px={74} color={TECH.cyan} dot={0.2} />
    </Sky3D>
  );
};
export default Why;
