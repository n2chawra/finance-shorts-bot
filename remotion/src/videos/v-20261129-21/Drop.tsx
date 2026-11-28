// Drop: "Each drop is just {fact3} microns wide, and it flies at {fact4} metres a second."
// Slow motion at the chamber's centre (close): one drop drifts in, its surface rippling; "just": a dimension
// bracket draws across it with the width; "wide" (extreme): the push in; "flies" (medium): time speeds up, the
// drops streak past in a line; "metres": a speed plate counts up; "second": the next drop streaks in.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Bracket3D, Camera3D, direct, FigLabel3D, Stage3D } from "../../three/index";
import { BACK, C, Catcher, Chamber, Collector, Drop, k01, Nozzle, Stream } from "./Parts";

type Params = { fig?: { width?: string; speed?: string } };

const DropBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const just = m.at("drop", 10) + 4;
  const wide = m.at("wide", 30);
  const flies = m.at("flies", 40);
  const metres = m.at("metres", 52);
  const end = Math.max(m.end, metres + 30);
  const keys = direct({}, [
    { at: 0, move: "push", look: C, dir: [0.15, 0.2, 0.97], from: 1.6, to: 1.3, dur: Math.max(10, wide), fov: 38 },
    { at: wide, move: "push", look: C, dir: [0.25, 0.15, 0.96], to: 1.1, dur: Math.max(8, flies - wide) },
    { at: flies, move: "pullback", look: [0, C[1] + 0.3, 0], dir: [0.1, 0.2, 0.97], to: 4.2, dur: 12 },
    { at: flies + 12, move: "push", look: [0, C[1] + 0.3, 0], dir: [0.14, 0.2, 0.97], to: 3.9, dur: Math.max(12, end - flies - 12) },
  ]);
  // slow drift into the centre until "flies", then the stream at speed
  const x = f < flies ? -0.5 + 0.5 * k01(f, 0, Math.max(10, just)) + 0.002 * f : 0;
  const ripple = 1 + 0.04 * Math.sin(f * 0.4);
  const fast = f >= flies;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1.4} shadowBox={6} fog={{ color: "#05070f", near: 8, far: 26 }}
        overlay={<SourceLine p={p} />}>
        <Camera3D keys={keys} seed="v2921-drop" />
        <Chamber lit={0.3} />
        <Nozzle lit={0.5} />
        <Catcher />
        <Collector lit={0.15} />
        {!fast && <Drop position={[x, C[1], 0]} r={0.12} scale={[ripple, 2 - ripple, ripple]} />}
        {fast && <Stream phase={(f - flies) * 0.45} n={12} r={0.07} />}
        {!fast && <Bracket3D from={[x - 0.12, C[1] + 0.2, 0]} to={[x + 0.12, C[1] + 0.2, 0]} side={[0, -1, 0]} start={just} end={flies + 4} />}
        {!fast && f >= just && <FigLabel3D fig={fig.width ?? ""} caption="microns wide" at={[x - 0.28, C[1] + 0.16, 0.1]} start={just + 6} count={12} end={flies + 4} px={100} />}
        {f >= metres - 2 && <FigLabel3D fig={fig.speed ?? ""} caption="metres a second" at={[0.2, C[1] + 1.0, 0.4]} start={metres} count={Math.max(10, end - metres - 20)} px={110} />}
      </Stage3D>
    </Freeze>
  );
};
export default DropBeat;
