// Plate: "प्लेट बज जाती है, और आवाज़ अभी रास्ते में ही है।"
// At the plate, the race's shot arriving: "प्लेट": the glowing bullet comes down the lane; "बज": it strikes, the camera
// pushes in as the plate flashes, rings and swings on its chains, dust and paint flying (on the strip the plate
// flashes); "आवाज़": the camera swings round behind the plate and looks back up the range; "रास्ते": the bang's wall of
// pressed air is still far up the lane, dust kicking at its foot, and on the strip the blue arcs are still crawling.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bullet } from "../../three/daylight/baraat";
import { SoundDome, Streak } from "../../three/daylight/range";
import { ARRIVE, bulletX, camAt, k01, MUZZLE, PLATE, RaceMap, ratio, soundR, World } from "./props";

const Plate: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ring = m.at("बज", 17);
  const sound = m.at("आवाज़", 44);
  const road = m.at("रास्ते", 57);
  // the race's shot: it strikes on "बज"
  const v = (PLATE - MUZZLE[0]) / ARRIVE;
  const S = ring - ARRIVE;
  const bx = bulletX(f, S, v);
  const R = soundR(f, S, ratio(p), v);
  const pose = camAt(f, [
    { at: 0, pos: [PLATE - 6.5, 2.2, 5.5], look: [PLATE, 1.3, 0], fov: 40 },
    { at: ring - 2, pos: [PLATE - 3.4, 1.7, 3.0], look: [PLATE, 1.2, 0], fov: 38 },
    { at: sound, pos: [PLATE + 8, 2.0, 1.1], look: [PLATE - 40, 0.3, 0.4], fov: 40 },
    { at: road + 6, pos: [PLATE + 6.5, 1.9, 1.0], look: [PLATE - 40, 0.5, 0.3], fov: 38 },
  ], 20);
  return (
    <World f={f} pose={pose} S={S} hit={f - ring} focus={f < sound ? [PLATE, 1.2, 0] : null}
      overlay={<RaceMap k={1} bullet={f < ring ? (bx - MUZZLE[0]) / (PLATE - MUZZLE[0]) : 1} sound={R / (PLATE - MUZZLE[0])} hit={k01(f, ring, 10)} />}>
      {f < ring && (
        <group>
          <group position={[bx, 1.2, 0]} rotation-z={-Math.PI / 2}><Bullet s={10} spin={f * 0.6} glow={0.7} /></group>
          <Streak at={[bx, 1.2, 0]} len={Math.min(8, bx)} s={0.3} far />
        </group>
      )}
      <SoundDome at={MUZZLE} r={R} wall={24} wallW={40} t={f} />
    </World>
  );
};
export default Plate;
