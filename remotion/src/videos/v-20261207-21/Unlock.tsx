// Build: "With the wheels free, the ramp lifts the latches that hold each side in place."
// A close cutaway over the front bogie's transom (medium): "with": the transom turns to glass; "ramp": the unlock rail
// lights cyan; "lifts": the roller rides up; "latches" (close): the pin lifts out of its notch, glowing; "hold": the
// empty inner notch shows; "side": the other side's pin lifts too; "place" (medium): back to the whole bogie.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ChangeRamp, direct, GAUGE, GaugeBogie, Label3D, Stage3D } from "../../three/index";
import { FOG, k01, Over, STEEL } from "./props";

const Unlock: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const withW = m.at("with", 0);
  const free = m.at("free", 8);
  const ramp = m.at("ramp", 20);
  const lifts = m.at("lifts", 28);
  const latches = m.at("latches", 36);
  const hold = m.at("hold", 46);
  const place = m.at("place", 64);
  const bx = -2.6 + f * 0.008;
  const up = k01(f, lifts, 14);
  const keys = direct({}, [
    { at: 0, move: "push", look: [bx, 0.6, 0.4], dir: [0.55, 0.5, 0.67], from: 5.6, to: 5.2, dur: 20, fov: 40 },
    { at: latches, move: "push", look: [bx, 0.62, 0.55], dir: [0.6, 0.55, 0.58], from: 5.2, to: 2.4, dur: 18 },
    { at: place, move: "pullback", look: [bx, 0.6, 0.3], dir: [0.55, 0.45, 0.7], from: 2.4, to: 5.4, dur: 18 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={STEEL} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0721-unlock" />
        <ChangeRamp f={f} hit={[ramp]} support={0.5} unlockRail={k01(f, ramp, 10)} shed={false} />
        <GaugeBogie f={f} hit={[lifts, latches, m.at("side", 54)]} position={[bx, 0, 0]} spin={bx * 2.6} carried={1} unlock={up} lockLit={k01(f, latches, 8)} ghost={k01(f, withW, 10) * 0.9}
          wheelLit={f >= free && f < free + 14 ? 0.5 : 0} />
        <Label3D at={[bx, 0.75, GAUGE.narrow - 0.24]} offset={[-0.5, 0.6, 0.3]} text="latch" start={latches} end={place + 6} px={56} color={GAUGE.cyan} />
        <Label3D at={[bx, GAUGE.wheelR + 0.2, GAUGE.narrow - 0.24]} offset={[0.6, -0.5, 0.5]} text="notch" start={hold} end={place + 6} px={52} color={GAUGE.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Unlock;
