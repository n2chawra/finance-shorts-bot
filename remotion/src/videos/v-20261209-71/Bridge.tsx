// Bridge: "तब ये चिनाब पुल पार करती है, जो नदी तल से {fact2} मीटर ऊपर है।"
// Cut to the train running out onto the deck ("चिनाब"); "पुल": the camera swings out beside the great steel arch;
// "नदी": down the gorge to the river far below; "मीटर": a height line runs up from the riverbed to the deck;
// "ऊपर": the board on the line lights with the figure as the train crosses high above.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { Rails, VandeBharat, VBX } from "../../three/daylight/vandebharat";
import { ARCH, ArchBridge, HeightBoard, KASHMIR_FOG_COLOR, KASHMIR_SUN, Snowfall } from "../../three/daylight/kashmir";
import { Cam, camAt, k01 } from "./props";

type Params = { fig?: { height?: string } };

/** the bridge is drawn at a fifth of its size */
const S = 0.2;
const w = (x: number, y: number, z: number): V3 => [x * S, y * S, z * S];

const Bridge: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const height = (p.beat.params as Params).fig?.height ?? "";
  const bridge = m.at("पुल", 20);
  const river = m.at("नदी", 40);
  const metres = m.at("मीटर", 62);
  const above = m.at("ऊपर", 80);
  const head = -260 + 0.9 * f; // real metres along the deck
  const D = ARCH.deck;
  const lineX = 70;
  const pose = camAt(f, [
    { at: 0, pos: w(head + 34, D + 9, 30), look: w(head - 4, D + 2, VBX.vbZ), fov: 42 },
    { at: bridge, pos: w(-60, D - 30, 300), look: w(-20, D - 110, 0), fov: 42 },
    { at: river, pos: w(20, 90, 250), look: w(0, 10, 0), fov: 42 },
    { at: metres, pos: w(-40, 200, 640), look: w(lineX + 10, 190, 0), fov: 42 },
  ], 20);
  return (
    <Freeze frame={f}>
      <DayStage sun={KASHMIR_SUN} fog={{ near: 70, far: 300 }} fogColor={KASHMIR_FOG_COLOR} shadowBox={110} shadowAt={[0, 40, 0]}>
        <Cam pose={pose} />
        <group scale={S}>
          <ArchBridge t={f} line={k01(f, metres, 22)} lineX={lineX} />
          <group position={[0, D, 0]}>
            <Rails z={VBX.vbZ} x0={-650} x1={650} />
            <VandeBharat head={head} roll={head} n={8} t={f} />
          </group>
          {f >= metres - 2 && <Punch f={f} hit={above} at={[lineX + 8, D * 0.55, 30]} amt={0.08}><HeightBoard at={[lineX + 8, D * 0.55, 30]} label="CHENAB BRIDGE · ABOVE RIVERBED" text={`${height} m`} k={k01(f, above - 6, 12)} w={120} yaw={0.15} /></Punch>}
        </group>
        <Snowfall c={pose.look} t={f} n={700} box={[60, 40, 60]} size={0.07} cam={pose.pos} />
      </DayStage>
    </Freeze>
  );
};
export default Bridge;
