// Flatten: "Why twice? First, a weak laser pulse hits the drop and squashes it flat, like a pancake."
// The laser window in the floor under the collector mirror, a thin red beam pointing up at the drop (medium).
// "why": the drop drifts toward the beam; "first": the window glows; "weak": the beam's 'pre-pulse' label;
// "pulse": a red pulse travels up; "hits" (close): it strikes the drop with a flash; "squashes": the drop spreads;
// "flat": a thin disc; "pancake": its label, still flying.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, Beam, C, Chamber, Collector, Drop, k01, LaserPort, Pulse, q, RED, Stream } from "./Parts";

const Flatten: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const first = m.at("first", 12);
  const weak = m.at("weak", 20);
  const pulse = m.at("pulse", 30);
  const hits = m.at("squashes", 44) - 4;
  const squashes = m.at("squashes", 48);
  const flat = m.at("flat", 58);
  const pancake = m.at("pancake", 70);
  const end = Math.max(m.end, pancake + 24);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, C[1] - 0.6, 0], dir: [0.3, 0.12, 0.95], from: 4.4, to: 3.9, dur: Math.max(10, hits), fov: 40 },
    { at: hits, move: "push", look: C, dir: [0.35, 0.18, 0.92], to: 1.9, dur: Math.max(10, pancake - hits) },
    { at: pancake, move: "orbit", center: C, radius: 1.9, height: C[1] + 0.35, from: 0.36, to: 0.62, dur: Math.max(12, end - pancake) },
  ]);
  const travel = (f - pulse) / Math.max(4, hits - pulse);
  const squash = k01(f, squashes, Math.max(6, flat - squashes)) * 0.55 + k01(f, flat, 10) * 0.45;
  const drift = f < hits ? -0.35 + 0.35 * k01(f, 0, Math.max(10, hits)) : 0.004 * (f - hits);
  const flash = f >= hits && f < hits + 8 ? 1 - (f - hits) / 8 : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={{ color: "#05070f", near: 8, far: 28 }}>
        <Camera3D keys={keys} seed="v2921-flatten" />
        <Chamber lit={0.25} />
        <Collector lit={0.15} />
        <LaserPort lit={k01(f, first, 8)} />
        <Stream phase={f * 0.02} n={5} r={0.06} hideCentre />
        <Beam o={0.3 * k01(f, weak, 8)} w={0.025} />
        <Pulse k={travel} w={0.06} />
        <Drop position={[drift, C[1], 0]} r={0.11} flat={squash} />
        {flash > 0 && (
          <mesh position={C} material={glow(RED, q(flash))}>
            <sphereGeometry args={[0.25, 20, 14]} />
          </mesh>
        )}
        <Label3D at={[0, C[1] - 0.9, 0]} offset={[0.8, 0.1, 0.3]} text="pre-pulse" sub="a weak laser" start={weak} end={hits + 4} px={56} color={RED} align="center" />
        <Label3D at={[drift, C[1] + 0.05, 0]} offset={[0.4, 0.55, 0.2]} text="pancake" start={pancake} px={60} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Flatten;
