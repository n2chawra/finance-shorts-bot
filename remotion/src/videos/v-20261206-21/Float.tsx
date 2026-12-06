// Float: "But at very high revs, a spring can be too slow to follow the cam, and the valve hangs open."
// The same ordinary head at full revs, a red-lit tachometer behind it (medium). "But": the cam spins up; "high"/"revs":
// the needle sweeps into the red and the dial flashes; "slow" (close): the camera pushes onto the lagging spring;
// "follow": a gap opens between the cam and the bucket; "cam": the cam whips round, gone; "valve": the valve turns red;
// "hangs": it hangs down, still open; "open" (medium): a red glow in the opening.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DESMO, desmoLift, direct, SpringHead, Stage3D, Tacho3D } from "../../three/index";
import { COLD, FOG, k01 } from "./props";

const Float: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const but = m.at("but", 0);
  const high = m.at("high", 10);
  const revs = m.at("revs", 18);
  const slow = m.at("slow", 34);
  const follow = m.at("follow", 46);
  const cam = m.at("cam", 54);
  const valve = m.at("valve", 66);
  const hangs = m.at("hangs", 72);
  const open = m.at("open", 80);
  const very = m.at("very", 6);
  const springW = m.at("spring", 26);
  const too = m.at("too", 32);
  const and = m.at("and", 62);
  const end = Math.max(m.end, open + 16);
  // the cam speeds up from "but"; from "follow" the valve no longer follows it: it lags at a slow, sagging lift
  const speed = (x: number) => 0.1 + 0.3 * k01(x, but, 20);
  let angle = 0;
  for (let i = 0; i < f; i++) angle += speed(i);
  const camL = desmoLift(angle);
  const lag = k01(f, follow - 4, 10);
  const hang = DESMO.lmax * (0.55 + 0.1 * Math.sin(f / 9));
  const lift = camL * (1 - lag) + Math.max(camL, hang) * lag;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.1, -0.2, 0], dir: [0.3, 0.16, 0.94], from: 7.2, to: 6.6, dur: Math.max(8, slow), fov: 40 },
    { at: slow, move: "push", look: [0, 0.55, 0], dir: [0.35, 0.12, 0.93], from: 6.6, to: 4.0, dur: 14 },
    { at: valve, move: "pullback", look: [0, -0.55, 0], dir: [0.3, 0.12, 0.95], from: 4.0, to: 6.0, dur: Math.max(12, end - valve) },
  ]);
  const red = k01(f, valve, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#1c1014", bottom: "#050306", glow: "rgba(255,60,50,0.14)" }} floor={false} bloom={1} dof={0} blur={1} shadowBox={7} fog={FOG}>
        <Camera3D keys={keys} seed="v0621-float" />
        <SpringHead f={f} hit={[too, cam, and, hangs]} angle={angle} lift={lift} blur={k01(f, high, 16)} hot={red} springLit={f >= springW && f < valve ? 0.55 : 0} camLit={f >= cam && f < valve ? 0.6 : 0}
          gap={f >= hangs ? 1 : 0} tone="#2a2630" piston={0.2} />
        <Tacho3D f={f} hit={[very, revs]} position={[1.25, 1.55, -0.6]} needle={0.3 + 0.65 * k01(f, high - 4, 18)} mark={0.95} color={DESMO.hot} lit={k01(f, revs, 8)} r={0.55} />
      </Stage3D>
    </Freeze>
  );
};
export default Float;
