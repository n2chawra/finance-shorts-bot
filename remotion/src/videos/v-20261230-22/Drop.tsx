// Drop: "Under the plate, a spinning hook catches the loop of top thread the needle drops,"
// Opens on the hook's last framing (the needle over the case, under the plate). "Under": the silver hook beside the case
// is already turning, its point sweeping round the rim toward the needle line. "spinning": its name tag writes on.
// "hook": close on the point racing up to the needle. "catches": the point slips into the small red loop bulging
// beside the needle and catches it (a spark of light at the point). "loop": TOP THREAD writes on the caught loop.
// "needle": the needle starts back up, the red thread running from its eye down to the loop. "drops": the camera settles
// on the hook holding the loop. The finger stays dark in its shadow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, TECH, type CamAnchor } from "../../three/index";
import { sewPoint, stitchPose } from "../../three/Sewing";
import { A_UNDER, camKeys, HC, keys, linear, Machine, pulse, TableStage, W } from "./props";

// the point's close looks a little lower than the shared anchor so the lit underside of the plate is a thin band, not a third of the frame
const A: Record<string, CamAnchor> = {
  needle: A_UNDER.needle!,
  point: { look: [HC[0] - 0.05, HC[1] + 0.07, HC[2] + 0.01], dir: [-0.72, 0.16, 0.62], d: 1.7 },
  hook: A_UNDER.hook!,
};

const Drop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const spinning = m.at("spinning", 40);
  const catches = m.at("catches", 55);
  const loop = m.at("loop", 70);
  const needle = m.at("needle", 109);
  // the needle finishes its stroke as the point comes round; caught at loop 0.15 on "catches", carried slowly after
  const s = keys(f, [[0, 0.3], [catches, 0.58], [p.beat.frames, 0.71]], linear);
  const pose = stitchPose(s);
  const pt = W(sewPoint("hookPoint", { hook: pose.hook }));
  const spark = pulse(f, catches, 7);
  return (
    <TableStage f={f} under={0.7}>
      <Camera3D keys={camKeys(p, A, 30, 42)} seed="v3022-drop" drift={0.004} />
      <Focus at={f < needle ? pt : HC} range={0.3} />
      <Machine pose={pose} hook={{ finger: 0, bobbinGlow: 0.3 }} f={f} hit={[catches, needle]} />
      {spark > 0.05 && <mesh position={pt} material={glow("#fff1d0", Math.round(spark * 10) / 10)} userData={{ noClip: true }}><sphereGeometry args={[0.006 + 0.01 * spark, 14, 10]} /></mesh>}
      <Label3D at={[HC[0] - 0.05, HC[1] + 0.1, HC[2] + 0.06]} offset={[-0.07, 0.17, 0.05]} text="SPINNING HOOK" start={spinning} end={loop} px={50} color={TECH.white} dot={0.006} />
      <Label3D at={[pt[0], pt[1] + 0.01, pt[2]]} offset={[-0.06, 0.12, 0.05]} text="TOP THREAD" start={loop} px={50} color="#ff6b5b" dot={0.006} />
    </TableStage>
  );
};
export default Drop;
