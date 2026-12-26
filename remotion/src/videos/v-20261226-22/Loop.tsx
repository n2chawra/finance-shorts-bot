// Loop: "That friend who quotes Top Gun has watched it happen without knowing who did it:"
// A dark living room at night. "friend": the TV lights up the room, a friend on the sofa seen from behind, nodding
// along; "watched" (close on the TV): the Tomcat on the screen sweeps its wings back; "happen": the camera dives into
// the screen and comes out over the sea, close beside the jet's right glove (the hook's frame); "knowing": the wing
// starts sliding back into the glove, exactly as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor, type WordCam } from "../../three/index";
import { Tomcat } from "../../three/Tomcat";
import { A, camKeys, HOOK0, IllTag, Jet, k01, lerp, Room, SeaStage, travel, TV } from "./props";
import { HookDial } from "./Hook";

const AN: Record<string, CamAnchor> = {
  ...A,
  tv: { look: [TV[0], TV[1] - 0.35, TV[2]], dir: [0.12, 0.16, 1], d: 7.2 },
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const friend = m.at("friend", 15);
  const watched = m.at("watched", 61);
  const happen = m.at("happen", 73);
  const knowing = m.at("knowing", 93);
  const end = m.end;
  const out = happen + 10;
  if (f < out) {
    const glowK = 0.35 + 0.65 * k01(f, friend, 8);
    const tvSweep = lerp(20, 68, k01(f, watched, 20)) + 1.5 * Math.sin(f / 9);
    return (
      <Room f={f} glowK={glowK} nod={Math.sin(f / 6) * k01(f, friend, 10)} overlay={<IllTag />}
        screen={
          <group position={[TV[0], TV[1], TV[2] + 0.06]} rotation-x={Math.PI / 2} scale={0.045}>
            <Tomcat f={f} sweep={tvSweep} gear={0} burn={0.5} hit={[watched]} />
          </group>
        }>
        <pointLight position={[TV[0], TV[1], TV[2] + 0.7]} intensity={1.5} distance={2} color="#ffffff" />
        <Camera3D keys={camKeys(p, AN)} seed="v2622-loop" />
        <Focus at={TV} range={2} />
      </Room>
    );
  }
  // over the sea: the hook's frame 0, the wing sliding back into the glove from "knowing"
  const sweep = lerp(21, HOOK0.sweep, k01(f, knowing, Math.max(6, end - 1 - knowing), (t) => t * t * (1.5 - 0.5 * t)));
  const sea: WordCam[] = [{ sec: 0, size: "medium", on: "hook0" }];
  return (
    <SeaStage f={f} s={travel(f - end, 0.9)} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A, sea)} seed="v2622-hook" />
      <Focus at={A.hook0!.look} range={22} />
      <Jet f={f} sweep={sweep} burn={0.2} gear={0} hit={[knowing]} pitch={0.01 * Math.sin((f - end + 1) / 23)} panelLit={0.18} />
      <HookDial sweep={sweep} lit={0.55} />
    </SeaStage>
  );
};
export default Loop;
