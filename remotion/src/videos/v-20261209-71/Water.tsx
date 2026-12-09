// Water: "और टंकी का पानी? जम गया, तो बर्फ़ फैलकर पाइप फाड़ देगी।"
// Cut under a coach standing in the snowy yard: the tank slung below its floor, cut open, full of water ("टंकी");
// "पानी": ice starts on its walls; "बर्फ़": the ice closes in till the tank is solid; "फैलकर": the ice pushes along
// the pipe, which swells red; "फाड़": the pipe splits and water sprays out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { VandeBharat, vbCoachX, VBX } from "../../three/daylight/vandebharat";
import { TANK, TankRig } from "../../three/daylight/kashmir";
import { FaultHighlight } from "../../three/daylight/study";
import { Cam, camAt, k01, World } from "./props";

/** the standing train in the yard and the tank under its second coach */
export const YARD_HEAD = 260;
export const TX = vbCoachX(YARD_HEAD, 1) + 1;
export const TY = 0.62;
export const TZ = VBX.vbZ;
export const SPLIT_X = TX + TANK.len / 2 - 0.05 + TANK.split;

const Water: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tank = m.at("टंकी", 8);
  const water = m.at("पानी", 22);
  const ice = m.at("बर्फ़", 48);
  const spread = m.at("फैलकर", 62);
  const tear = m.at("फाड़", 80);
  const z = TZ;
  const pose = camAt(f, [
    { at: 0, pos: [TX + 3.0, 1.35, z + 2.9], look: [TX + 0.3, 0.55, z], fov: 42 },
    { at: ice, pos: [TX + 1.7, 0.95, z + 1.7], look: [TX - 0.2, 0.6, z], fov: 42 },
    { at: spread, pos: [SPLIT_X + 1.0, 0.95, z + 1.5], look: [SPLIT_X - 0.4, TY + TANK.pipeY, z], fov: 42 },
    { at: tear, pos: [SPLIT_X + 0.8, 0.85, z + 1.15], look: [SPLIT_X - 0.05, TY + TANK.pipeY + 0.05, z], fov: 42 },
  ], 16);
  const freeze = 0.25 * k01(f, water, 24) + 0.75 * k01(f, ice, 22);
  const pipeFreeze = k01(f, spread - 6, 18);
  return (
    <World f={f} look={pose.look} cam={pose.pos} flakes={600}>
      <Cam pose={pose} />
      <VandeBharat head={YARD_HEAD} n={3} t={f} see={0.35 + 0.5 * k01(f, tank, 12)} />
      <Punch f={f} hit={spread} at={[TX, TY, z]} amt={0.05}>
      <group position={[TX, TY, z]}>
        <TankRig t={f} freeze={freeze} pipeFreeze={pipeFreeze} swell={k01(f, spread + 4, 16)} split={k01(f, tear, 6)} flow={1 - k01(f, water, 20)} />
      </group>
      </Punch>
      <FaultHighlight kind="leak" at={[SPLIT_X, TY + TANK.pipeY + TANK.pipeR, z + 0.05]} dir={[0.25, 0.9, 0.7]} start={tear} floor={0.1} f={f} seed="split" />
    </World>
  );
};
export default Water;
