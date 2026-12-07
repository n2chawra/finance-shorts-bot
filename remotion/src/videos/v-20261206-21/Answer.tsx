// Answer (promise): "So what slams its valves shut thousands of times a minute? A second cam, right beside the first."
// Inside the cut-open head (medium). "slams": the valve snaps shut with a flash at the seat; "thousands": the camshaft
// whirls; "minute": a tachometer above swings up; "second" (close): the camera pushes onto the camshaft and the second
// (closing) cam lights amber; "cam": its label; "beside": the first cam lights cyan; "first" (medium): back to both.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DESMO, DesmoHead, direct, Label3D, Stage3D, Tacho3D } from "../../three/index";
import { BACK, CAM, CAMS, FOG, HEAD_DIR, HEAD_LOOK, k01 } from "./props";

/** the cam angle, integrated so a speed change never jumps */
const spin = (f: number, a: number, b: number) => {
  const slow = CAM, fast = CAM * 2.6;
  if (f <= a) return 0.9 + f * slow;
  const u = Math.min(f, b) - a;
  const d = Math.max(1, b - a);
  const ramp = u * slow + ((fast - slow) * u * u) / (2 * d);
  return 0.9 + a * slow + ramp + (f > b ? (f - b) * fast : 0);
};

const Answer: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const slams = m.at("slams", 4);
  const valves = m.at("valves", 10);
  const shut = m.at("shut", 16);
  const thousands = m.at("thousands", 22);
  const minute = m.at("minute", 40);
  const second = m.at("second", 56);
  const cam = m.at("cam", 62);
  const beside = m.at("beside", 70);
  const first = m.at("first", 80);
  const end = Math.max(m.end, first + 16);
  const keys = direct({}, [
    { at: 0, move: "push", look: HEAD_LOOK, dir: HEAD_DIR, from: 7.4, to: 7.0, dur: Math.max(8, second), fov: 40 },
    { at: second, move: "push", look: [CAMS[0], CAMS[1] - 0.45, 0], dir: [0.35, 0.2, 0.92], from: 7.0, to: 3.6, dur: 16 },
    { at: first, move: "pullback", look: HEAD_LOOK, dir: HEAD_DIR, from: 3.6, to: 6.8, dur: Math.max(12, end - first) },
  ]);
  // the valve is held open at frame 0 (angle 0.9 is near the bump's edge) and snaps shut on "slams"
  const angle = f < slams ? 0.35 : spin(f, thousands, minute + 10);
  const flash = f >= slams && f < slams + 24 ? 1 - k01(f, slams + 4, 18) : f >= shut && f < shut + 14 ? 0.6 : 0;
  const tach = 0.25 + 0.55 * k01(f, minute - 6, 16);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={7} fog={FOG}>
        <Camera3D keys={keys} seed="v0621-answer" />
        <DesmoHead f={f} hit={[valves, cam]} angle={angle} flash={flash} piston={0.5 + 0.5 * Math.sin(angle)} closeLit={f >= second ? 0.8 : 0} openLit={f >= beside ? 0.7 : 0}
          valveLit={f >= valves && f < valves + 12 ? 0.6 : 0} />
        <Tacho3D f={f} hit={[thousands, minute]} position={[0.45, 1.3, -0.3]} needle={tach} color={DESMO.close} lit={k01(f, minute - 4, 8)} r={0.42} />
        <Label3D at={[CAMS[0], CAMS[1] - 0.4, DESMO.zC]} offset={[-0.2, -0.55, 0.3]} text="second cam" start={cam} px={56} color={DESMO.close} align="center" />
        <Label3D at={[CAMS[0], CAMS[1] + 0.35, DESMO.zO]} offset={[0.1, 0.5, 0.2]} text="first cam" start={beside} px={52} color={DESMO.open} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Answer;
