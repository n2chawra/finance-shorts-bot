// Fork: "Then it slides its fork in between two spinning disks, a head above and a head below."
// At the gap over the chosen disk (medium on "gap"). "slides": the gap above the disk opens a little; "fork": the two
// fingers slide in; "between" (close): they pass between the disks; "spinning": the disks whirl past; "head": the upper
// head lights; "above": it hovers over the face; "below" (medium): the lower head lights under it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Focus, Label3D, Stage3D, TECH } from "../../three/index";
import { calmKeys, Drive, HEAD_X, HOT, HY, k01, RecTag, ROOM, TRACK_REACH } from "./props";

const Fork: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const slides = m.at("slides", 2);
  const fork = m.at("fork", 12);
  const spinning = m.at("spinning", 34);
  const head = m.at("head", 46);
  const above = m.at("above", 54);
  const below = m.at("below", 70);
  const gap = k01(f, slides, 12);
  const y = HY + 0.015 * gap;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ROOM} floor={false} bloom={0.3} dof={0.35} blur={1} light={1} threshold={0.95} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={calmKeys(p, m.at, undefined, 40)} seed="v1322-fork" drift={0.01} />
        <Focus at={[0.26, HY, 0]} range={0.8} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} color="#fff1dc" castShadow />
        <pointLight position={[0.8, 0.6, 0.8]} intensity={4} color="#cfe3ff" />
        <Drive f={f} spin={f * (0.4 + 0.4 * k01(f, spinning, 10))} cabinet={false} armY={y} reach={TRACK_REACH * k01(f, fork, 26)} hot={HOT} gapOpen={gap} armLit={0.15 * k01(f, head, 6)} hit={[fork, head, below]} />
        <Label3D at={[HEAD_X, y + 0.009, 0]} offset={[0, 0.05, 0]} text="head" start={above} px={54} color={TECH.cyan} />
        <Label3D at={[HEAD_X, y - 0.009, 0]} offset={[0, -0.05, 0]} text="head" start={below} px={54} color={TECH.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Fork;
