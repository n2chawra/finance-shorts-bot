// Build: "The latches drop shut, and the wheels take the coach's weight again, on the wider track."
// The latch close-up over the slid-out half-frame (close): "latches": the roller runs off the unlock rail; "drop":
// the pin drops into the outer notch with a flash; "shut": it glows green; "wheels" (medium): back to the bogie;
// "weight": the support rail ends and the wheels settle on the wide rails; "track" (wide): the coach rolls on.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ChangeRamp, direct, GAUGE, GaugeBogie, Label3D, PanoramaCoach, Stage3D } from "../../three/index";
import { FOG, k01, Over, STEEL } from "./props";

const Relock: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const latches = m.at("latches", 0);
  const drop = m.at("drop", 10);
  const shut = m.at("shut", 18);
  const wheels = m.at("wheels", 30);
  const weight = m.at("weight", 44);
  const wider = m.at("wider", 56);
  const track = m.at("track", 66);
  const bxAt = (t: number) => 1.9 + t * 0.006 + 0.015 * Math.max(0, t - weight);
  const bx = bxAt(f);
  const cx = bx - GAUGE.bogieX;
  const cx0 = (t: number) => bxAt(t) - GAUGE.bogieX + 2;
  const unlock = 1 - k01(f, drop, 6);
  const flash = Math.max(0, 1 - Math.abs(f - drop - 4) / 6);
  const keys = direct({}, [
    { at: 0, move: "push", look: [2.0, 0.62, GAUGE.wide - 0.24], dir: [0.6, 0.55, 0.58], from: 3.8, to: 3.6, dur: 20, fov: 40 },
    { at: wheels, move: "pullback", look: [bxAt(wheels) + 0.6, 0.7, 0.3], dir: [0.5, 0.35, 0.8], from: 3.6, to: 6.4, dur: 18 },
    { at: track, move: "push", look: [cx0(track), 1.6, 0], dir: [0.55, 0.3, 0.78], from: 19, to: 18, dur: 20 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={STEEL} floor={false} bloom={1} dof={0} blur={1} shadowBox={10} fog={FOG} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0721-relock" />
        <ChangeRamp f={f} hit={[weight]} support={0.4 * (1 - k01(f, weight, 10))} shed={false} />
        {f < track ? (
          <GaugeBogie f={f} hit={[drop, shut, wheels, wider]} position={[bx, 0, 0]} spin={bx * 2.6} widen={1} unlock={unlock} carried={1 - k01(f, weight, 10)}
            lockLit={Math.max(flash, k01(f, shut, 6))} lockColor={f >= shut ? GAUGE.green : GAUGE.cyan} />
        ) : (
          <PanoramaCoach f={f} hit={[track]} position={[cx, 0, 0]} spin={cx * 2.6} widenFront={1} widenRear={0} lit={0.8} />
        )}
        <Label3D at={[bx, 0.7, GAUGE.wide - 0.24]} offset={[-0.4, 0.55, 0.3]} text="locked wide" start={shut} end={wheels + 8} px={56} color={GAUGE.green} />
        <Label3D at={[bx + 2, 0.05, GAUGE.wide]} offset={[0.6, 0.8, 0.8]} text="standard gauge" start={wider} px={54} color={GAUGE.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Relock;
