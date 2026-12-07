// Block: "Until the speeds are within about {fact4} turns a minute, the ring's own teeth hold the sleeve back."
// Face to face with the ring's teeth, the sleeve pressing on them, a gap dial behind (medium). "Until": the sleeve
// shoves and stops dead; "speeds": the gap dial with its figure; "minute": its needle ticks down toward the green line;
// "ring's": the ring's teeth light, half a tooth out of line; "teeth" (close): chamfered tips leaning on each other;
// "hold": a red stop bar; "back" (medium): the sleeve rocks back a hair.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, GEARBOX, GearboxCut, glow, ringX, Stage3D, Tacho3D, TECH } from "../../three/index";
import { BACK, FOG, k01, SHAFT } from "./props";

type Params = { fig?: { gap?: string } };

const Block: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const until = m.at("until", 4);
  const speeds = m.at("speeds", 18);
  const within = m.at("within", 28);
  const turns = m.at("turns", 50);
  const minute = m.at("minute", 62);
  const ringW = m.at("ring's", 76);
  const teeth = m.at("teeth", 90);
  const hold = m.at("hold", 100);
  const back = m.at("back", 118);
  const end = Math.max(m.end, back + 20);
  const shove = k01(f, until, 6);
  const slide = 0.38 + 0.12 * shove - 0.015 * k01(f, back, 8) + (f >= hold && f < back ? 0.008 * Math.sin(f * 2.1) : 0);
  const gapNeedle = 0.75 - 0.55 * k01(f, minute, Math.max(16, end - minute - 10));
  const rx = ringX(0.5);
  const keys = direct({}, [
    { at: 0, move: "push", look: [rx - 0.1, 0.9, 0.2], dir: [-0.35, 0.3, 0.89], from: 6.4, to: 5.8, dur: Math.max(8, teeth), fov: 40 },
    { at: teeth, move: "push", look: [rx - 0.12, GEARBOX.teethR, 0.15], dir: [-0.25, 0.4, 0.88], from: 5.8, to: 2.8, dur: 14 },
    { at: back, move: "pullback", look: [rx - 0.1, 0.9, 0.2], dir: [-0.35, 0.3, 0.89], from: 2.8, to: 5.4, dur: Math.max(10, end - back) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG} overlay={<SourceLine p={p} />}>
        <Camera3D keys={keys} seed="v0521-block" />
        <GearboxCut f={f} hit={[until, ringW, hold]} hitPart="ring" slide={slide} shaft={f * SHAFT} gear={f * SHAFT * 1.04} ringLead={Math.PI / GEARBOX.teeth} lay={false} caseShell={false}
          coneHot={0.3} sleeveLit={f >= until ? 0.45 : 0} ringLit={f >= ringW ? 0.8 : 0} litColor={f >= ringW ? TECH.amber : TECH.cyan} />
        <Tacho3D f={f} hit={[speeds, within, turns, minute]} position={[0.1, 1.9, -0.6]} needle={gapNeedle} mark={f >= within ? 0.2 : undefined} color={TECH.amber} lit={k01(f, speeds, 8)} r={0.55} />
        {f >= speeds && <FigLabel3D fig={fig.gap ?? ""} caption="turns a minute apart" at={[1.5, 1.5, -0.4]} start={speeds + 2} count={16} px={100} />}
        {f >= hold && (
          <mesh position={[rx - 0.2, GEARBOX.teethR + 0.25, 0.25]} material={glow("#ff4d3d", Math.round((1 - k01(f, back + 6, 14)) * 10) / 10)}>
            <boxGeometry args={[0.05, 0.4, 0.05]} />
          </mesh>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Block;
