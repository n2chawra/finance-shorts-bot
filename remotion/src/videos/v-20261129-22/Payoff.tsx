// Payoff: "On iPhone X, Apple says that takes more than {fact1} dots, every time you glance down."
// From just behind the iPhone's shoulder, the face beyond it (close); "apple": the notch sprays dots again;
// "says": they start landing; "takes": a counter beside the phone starts climbing; "more" (medium): the dots
// fill the face as it climbs; "every": the face is covered; "time": they pulse; "glance" (wide): the camera
// pulls back as the face tips down to the phone; "down": the dots fade, the screen unlocks.
import React, { useMemo } from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, Stage3D } from "../../three/index";
import { BACK, DotCloud, faceDots, Head, HEAD, IPhone, k01, PH } from "./Parts";

type Params = { fig?: { dots?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const apple = m.at("apple", 8);
  const says = m.at("says", 14);
  const takes = m.at("takes", 20);
  const more = m.at("more", 28);
  const time = m.at("time", 66);
  const glance = m.at("glance", 74);
  const down = m.at("down", 82);
  const end = Math.max(m.end, down + 20);
  const all = useMemo(() => faceDots(0.045, "payoff"), []);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, HEAD[1] - 0.1, HEAD[2] - 0.6], dir: [0.3, 0.12, -0.95], from: 4.8, to: 4.4, dur: Math.max(10, more), fov: 40 },
    { at: more, move: "push", look: [0, HEAD[1] - 0.2, 2.2], dir: [0.42, 0.16, -0.89], to: 5.6, dur: Math.max(10, glance - more) },
    { at: glance, move: "pullback", look: [0, 2.3, 1.8], dir: [0.7, 0.25, -0.67], to: 7.6, dur: Math.max(12, end - glance) },
  ]);
  const fill = k01(f, says, Math.max(12, time - says));
  const tip = k01(f, glance, 14);
  const fade = k01(f, down, 10);
  const pulse = f >= time ? 0.8 + 0.2 * Math.sin((f - time) * 0.5) : 1;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={6} fog={{ color: "#04060a", near: 8, far: 24 }}>
        <Camera3D keys={keys} seed="v2922-payoff" />
        <IPhone notch={0.5 + 0.5 * k01(f, apple, 6)} lit={{ dot: 1, flood: 0.5, cam: 0.5 }} screen={0.3 + 0.7 * fade} />
        <group position={[0, HEAD[1] - 1.0, HEAD[2]]} rotation-x={0.25 * tip}>
          <group position={[0, -(HEAD[1] - 1.0), -HEAD[2]]}>
            <Head />
            <DotCloud dots={all} k={Math.min(1, 0.3 + 0.7 * k01(f, apple, 10))} show={0.08 + 0.92 * fill} size={0.045} bright={pulse * (1 - 0.7 * fade)} />
          </group>
        </group>
        {f >= takes - 2 && <FigLabel3D fig={fig.dots ?? ""} caption="dots, every glance" at={[0.9, PH[1] + 2.0, 0.6]} start={takes} count={Math.max(16, time - takes)} px={110} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
