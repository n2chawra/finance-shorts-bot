// Sound: "और धमाके की आवाज़, हवा में सिर्फ़ {fact3} मीटर प्रति सेकंड चलती है।"
// Above and behind the firing point: "धमाके": a dome of pressed air bursts from the muzzle; "हवा": the camera rises as
// it rolls out over the range lifting dust ("आवाज़": over the firing mat; "सिर्फ़": a burst of dust at the lane);
// "चलती": the lane board beside the point lights with the sound's speed as
// the ring passes it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { MuzzleFlash } from "../../three/daylight/baraat";
import { MuzzleSmoke, SoundDome } from "../../three/daylight/range";
import { AltBoard } from "../../three/daylight/siachen";
import { SnowSpray } from "../../three/daylight/kashmir";
import { camAt, figOf, k01, MUZZLE, World } from "./props";

const BOARD_X = 7;

const Sound: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bang = m.at("धमाके", 6);
  const edge = m.at("आवाज़", 20);
  const air = m.at("हवा", 34);
  const only = m.at("सिर्फ़", 50);
  const per = m.at("प्रति", 74);
  const go = m.at("चलती", 90);
  // slow motion: the ring reaches the board on "चलती"
  const R = Math.max(0, f - bang) * (BOARD_X - MUZZLE[0]) / Math.max(10, go - bang);
  const pose = camAt(f, [
    { at: 0, pos: [-3.4, 1.7, 3.0], look: [0.8, 0.3, 0], fov: 42 },
    { at: air, pos: [-3.6, 1.7, 4.2], look: [3, -0.3, 0.5], fov: 44 },
    { at: per, pos: [2, 3, 7.5], look: [BOARD_X, 1.2, 1.5], fov: 42 },
    { at: go, pos: [3, 2.4, 6.2], look: [BOARD_X, 1.25, 2], fov: 40 },
  ], 22);
  const sound = figOf(p, "sound");
  return (
    <World f={f} pose={pose} S={bang} recoil={k01(f, bang, 5) * (1 - k01(f, bang + 6, 8))}>
      <MuzzleFlash at={MUZZLE} k={f - bang} s={0.25} />
      <MuzzleSmoke at={MUZZLE} k={f - bang} />
      <SoundDome at={MUZZLE} r={R} glow={1} shell={0} t={f} />
      {/* dust lifting where the ring's edge passes */}
      <SnowSpray from={[MUZZLE[0] - 2.4, 0.05, 0.4]} dir={[-0.3, 0.4, 0.5]} t={f} at={edge} n={40} spread={0.7} speed={0.04} size={0.04} seed="dust0" />
      <SnowSpray from={[BOARD_X * 0.55, 0.1, 1.2]} dir={[0.3, 0.6, 0.3]} t={f} at={only} n={50} spread={0.9} speed={0.05} size={0.05} seed="dust2" />
      <SnowSpray from={[MUZZLE[0] + R * 0.7, 0.05, R * 0.7]} dir={[0.4, 0.5, 0.4]} t={f} on={[air, go + 30]} n={30} spread={0.8} speed={0.03} size={0.05} seed="dust1" />
      <AltBoard at={[BOARD_X, 1.25, 2.2]} yaw={-0.35} label="SOUND IN AIR" text={sound ? `${sound} m/s` : ""} k={k01(f, go, 8)} hit={k01(f, go, 10)} snow={false} />
    </World>
  );
};
export default Sound;
