// Loop: "Ray tracing or frame generation next? Either way, look at that smooth game again."
// The dark desk again (wide): "Ray": a beam of light bounces off the screen's car; "generation": a cyan frame flies up
// from the card; "next": the camera glides to the monitor; "look" (medium): the smooth half glows; "again": framed as
// the first frame, the car racing on.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, Dust, k01 } from "./props";
import { DeskShot, HOOK_DIR, HOOK_LOOK } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ray = m.at("ray", 2);
  const gen = m.at("generation", 18);
  const next = m.at("next", 30);
  const end = Math.max(m.end, next + 30);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.7, 0.3], dir: [0.3, 0.2, 0.93], from: 7.2, to: 6.6, dur: Math.max(10, next), fov: 40 },
    { at: next, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, to: 6.2, dur: Math.max(12, end - next) },
  ]);
  const beam = k01(f, ray, 8) * (1 - k01(f, gen + 6, 8));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1.1} dof={0} blur={1} shadowBox={6} fog={{ color: "#05070f", near: 9, far: 26 }}>
        <Camera3D keys={keys} seed="v120123-loop" />
        <Dust f={f} seed="hook" />
        <DeskShot f={f} fly={k01(f, gen, 6) * (1 - k01(f, next + 10, 10))} />
        {beam > 0.02 && (
          <mesh position={[1.4, 2.8, 0.6]} rotation-z={-0.9} material={glow("#fff3c4", Number(beam.toFixed(1)))}><boxGeometry args={[0.03, 2.2, 0.03]} /></mesh>
        )}
        <Label3D at={[1.4, 3.4, 0.6]} offset={[0.1, 0.3, 0.2]} text="ray tracing" start={ray + 2} end={gen + 8} px={54} color={TECH.white} align="center" />
        <Label3D at={[0.2, 1.2, 1.0]} offset={[-0.4, 0.3, 0.2]} text="frame generation" start={gen + 2} end={next + 10} px={54} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
