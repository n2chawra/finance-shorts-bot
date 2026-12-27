// Fast: "even with strikes just {fact3} milliseconds apart."
// Beside the carrier, a strike timer clipped to the cover. "strikes": two strikes in a blur, two letters snapping on;
// "just": the timer's bar runs between the two strike marks; "apart": the gap figure (params.fig.gap) sits on the
// timer's face as the next pair prints.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, glow, mat, TECH, type CamAnchor, type V3 } from "../../three/index";
import { Selectric } from "../../three/Selectric";
import { anchors, Box, camKeys, DeskStage, k01, selectricPoint, SpinBlur, typing, type Hit } from "./props";

type Params = { fig?: { gap?: string } };
const AT = 22;

const Fast: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const strikes = m.at("strikes", 19);
  const just = m.at("just", 28);
  const apart = m.at("apart", 56);
  const gap = (p.beat.params as Params).fig?.gap ?? "";
  const frames = [4, strikes - 6, strikes, just + 8, just + 14, apart - 6, apart];
  const hits: Hit[] = frames.map((t, i) => ({ f: t, ch: "tapsdeq"[i] ?? "e" }));
  const type = typing(f, hits, { at: AT, aim: 4 });
  const cx = type.carrierX;
  const ball = selectricPoint("ball", { carrierX: cx });
  const T: V3 = [ball[0] + 0.62, 1.28, 0.12];
  const A: Record<string, CamAnchor> = {
    ...anchors(cx),
    ball: { look: [ball[0] + 0.15, ball[1] - 0.05, ball[2] + 0.1], dir: [-0.35, 0.5, 1], d: 2.8 },
    timer: { look: [(ball[0] + T[0]) / 2, 1.3, -0.15], dir: [-0.25, 0.6, 1], d: 3.0 },
  };
  const bar = k01(f, just, 14);
  return (
    <DeskStage f={f} overlay={<SourceLine p={p} y={230} />}>
      <Camera3D keys={camKeys(p, A)} seed="v2722-fast" />
      <Focus at={A.timer!.look} range={1.4} />
      <Selectric f={f} see={0.55} printed={type.printed} lines={4} carrierX={cx} tilt={type.tilt} rotate={type.rotate} strike={type.strike} hit={frames} />
      <SpinBlur at={ball} k={0.7} />
      {/* the strike timer: a dark box with a glass face, two strike marks and the bar running between them */}
      <group position={T} rotation-x={-0.55}>
        <Box args={[0.62, 0.36, 0.08]} material={mat("glossy", "#15171c")} radius={0.02} />
        <mesh position={[0, 0.11, 0.045]} material={mat("white", "#0a0d12", { roughness: 0.3 })}><planeGeometry args={[0.54, 0.08]} /></mesh>
        {[-0.22, 0.22].map((x) => <mesh key={x} position={[x, 0.11, 0.05]} material={glow(TECH.cyan, 1)}><boxGeometry args={[0.012, 0.07, 0.004]} /></mesh>)}
        <mesh position={[-0.22 + 0.22 * bar, 0.11, 0.05]} scale={[Math.max(0.01, bar), 1, 1]} material={glow(TECH.amber, 1)}><boxGeometry args={[0.44, 0.03, 0.004]} /></mesh>
      </group>
      <FigLabel3D fig={gap} caption="MILLISECONDS APART" at={[T[0], T[1] + 0.05, T[2] + 0.1]} start={just + 4} count={12} px={96} />
    </DeskStage>
  );
};
export default Fast;
