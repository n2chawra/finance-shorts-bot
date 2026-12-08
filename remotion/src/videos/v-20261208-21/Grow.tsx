// Promise: "So as the nose lifts, its main landing legs grow taller."
// The main gear side-on as the jet rotates (medium): "nose"/"lifts": the body tilts back over the main wheels;
// "main": the gear lights; "legs" (close): in on the leg; "grow": the inner piston slides out; "taller" (medium):
// the body rides higher and the tail's gap opens.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DesertRidge, direct, JET, Label3D, MaxJet, Runway, Stage3D } from "../../three/index";
import { DUSK, FOG, k01, Over } from "./props";

const Grow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nose = m.at("nose", 4);
  const lifts = m.at("lifts", 12);
  const main = m.at("main", 24);
  const legs = m.at("legs", 34);
  const grow = m.at("grow", 42);
  const taller = m.at("taller", 52);
  const pitch = 0.11 + 0.04 * k01(f, lifts, 30);
  const extend = k01(f, grow, Math.max(14, taller - grow + 6));
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.6, 0.45, JET.track], dir: [0.15, -0.02, 1], from: 5.6, to: 5.2, dur: 20, fov: 40 },
    { at: legs, move: "push", look: [-0.05, 0.38, JET.track], dir: [0.2, 0.0, 1], from: 5.2, to: 2.2, dur: 18 },
    { at: taller, move: "pullback", look: [-0.6, 0.45, JET.track], dir: [0.15, -0.02, 1], from: 2.2, to: 5.2, dur: 18 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0821-grow" />
        <DesertRidge />
        <Runway shift={30 + f * 0.6} />
        <MaxJet pitch={pitch} extend={extend} spin={f * 0.6} legLit={k01(f, main, 6) * (1 - k01(f, legs, 8))} legColor={JET.cyan}
          pistonLit={k01(f, grow, 6)} f={f} hit={[nose, main, grow, taller]} />
        <Label3D at={[0, 0.3, JET.track]} offset={[0.5, -0.4, 0.4]} text="piston slides out" start={grow} end={taller + 6} px={54} color={JET.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Grow;
