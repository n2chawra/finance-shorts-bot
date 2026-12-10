// Photo: "तभी कैमरा चमकता है, और गाड़ी की फ़ोटो खिंच जाती है।"
// "तभी": the white car comes under the gantry; "कैमरा": close on the number-plate camera on the beam as it tilts
// to the car; "चमकता": its infrared flash fires; "फ़ोटो": a still of the car freezes and rides up the cable into
// the gantry's cabinet.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Car, EXP, stillTexture } from "../../three/daylight/expressway";
import { Cam, camAt, k01, Road } from "./props";

const Photo: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const then = m.at("तभी", 2);
  const cam = m.at("कैमरा", 18);
  const flash = m.at("चमकता", 36);
  const photo = m.at("फ़ोटो", 58);
  // the car is just past the gantry when the flash fires (the plate camera reads its back)
  // the car rolls in under the gantry and is right below it when the flash fires
  const x = 0.5 + 0.12 * (f - flash);
  const fl = k01(f, flash, 2) * (1 - k01(f, flash + 3, 8));
  const pose = camAt(f, [
    { at: 0, pos: [-14, 3.5, 17], look: [-4, 2.2, 6], fov: 46 },
    { at: cam, pos: [-7, 3.8, 13], look: [-1, 3.3, 6], fov: 46 },
    { at: flash, pos: [-8, 3.6, 14], look: [0.5, 2.4, 6], fov: 46 },
    { at: photo, pos: [-4, 4.2, 21], look: [0.6, 3.8, 9], fov: 46 },
  ], 18);
  // the still rides from above the car, up the beam and down the leg's cable into the cabinet
  const u = k01(f, photo - 6, 36);
  const path = (s: number): [number, number, number] => {
    if (s < 0.35) { const k = s / 0.35; return [2 + k * -1.8, 2.5 + k * 4.0, EXP.hz]; }
    if (s < 0.7) { const k = (s - 0.35) / 0.35; return [0.2, 6.5, EXP.hz + k * 6.8]; }
    const k = (s - 0.7) / 0.3; return [0.5, 6.5 - k * 5.2, 12.9 + k * 0.3];
  };
  const tex = stillTexture(0, 0, 0, 0);
  const sz = 2.8 * (1 - 0.6 * u);
  return (
    <Road f={f} look={pose.look} gantry={{ x: 0, tilt: 0.35 + 0.25 * k01(f, cam, 10), flash: fl, sensor: 1 }}>
      <Cam pose={pose} />
      <Car x={x} z={EXP.hz} roll={0.8 * f} ring={1 - k01(f, photo, 12)} ringColor="#ff3030" />
      {f >= photo - 6 && u < 0.99 && (
        <Punch f={f} hit={photo} at={path(u)} amt={0.06}>
          <mesh position={path(u)} rotation-y={0}><planeGeometry args={[sz, sz * 0.5625]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        </Punch>
      )}
    </Road>
  );
};
export default Photo;
