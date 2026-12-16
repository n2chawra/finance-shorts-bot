// Crack: "तो प्लेट के पास, धमाके से पहले ये चटाक किसका है?"
// From behind the plate, looking up the range: "प्लेट": the camera glides past the swinging plate to stand low beside
// the lane a few metres short of it, looking back up the range, the bullet's line passing close to the lens; "धमाके": the next round is fired (on the strip the rifle's dot sets off, the blue arcs
// behind it); the bullet comes down the lane and for its last stretch slows right down, its pale cone of pressed air
// trailing from its nose; "चटाक": it snaps past the camera and a sharp ring of air bursts out at the lens; "किसका": the
// camera turns to the plate as the bullet strikes it, while on the strip the bang's arcs are still far back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirRing, Bullet } from "../../three/daylight/baraat";
import { ShockCone, SoundDome, Streak } from "../../three/daylight/range";
import type { V3 } from "../../three/daylight/stage";
import { camAt, k01, MUZZLE, PLATE, RaceMap, ratio, World } from "./props";

const PASS = PLATE - 10;

const Crack: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const settle = m.at("प्लेट", 13);
  const fire = m.at("धमाके", 36);
  const snap = m.at("चटाक", 72);
  const whose = m.at("किसका", 81);
  // fired on "धमाके": fast down the range, then in slow motion for the last stretch so it is seen passing the camera
  // on "चटाक" and striking the plate on "किसका"
  const SLOW = 44;
  const near = PASS - 30;
  const vf = (near - MUZZLE[0]) / Math.max(8, snap - SLOW - fire);
  const vs = 30 / SLOW;
  const bx = f < snap - SLOW ? MUZZLE[0] + Math.max(0, f - fire) * vf : Math.min(PLATE, near + (f - (snap - SLOW)) * vs);
  const R = (f < snap - SLOW ? Math.max(0, f - fire) : snap - SLOW - fire + (f - (snap - SLOW)) * (vs / vf)) * vf * ratio(p);
  const hitAt = snap + (PLATE - PASS) / vs;
  const pose = camAt(f, [
    { at: 0, pos: [PLATE + 6.5, 1.9, 1.0], look: [PLATE - 40, 0.5, 0.3], fov: 38 },
    { at: settle, pos: [PASS + 1.2, 0.95, 2.0], look: [PASS - 40, 0.2, -2.5], fov: 42 },
    { at: whose, pos: [PASS - 1.5, 1.3, 2.6], look: [PLATE, 1.1, 0], fov: 40 },
  ], 28);
  // the plate is still swinging from the last strike as the beat opens, then is struck again
  const hit = f >= hitAt ? f - hitAt : f + 70;
  const nose: V3 = [bx, 1.0, 0];
  const flying = f >= fire && bx < PLATE - 0.3;
  return (
    <World f={f} pose={pose} S={fire} hit={hit} focus={null}
      overlay={f < 10
        ? <RaceMap k={1 - k01(f, 0, 8)} bullet={1} sound={Math.min(1, 0.79 + f * 0.006)} />
        : <RaceMap k={k01(f, fire - 8, 10)} bullet={f >= fire ? (bx - MUZZLE[0]) / (PLATE - MUZZLE[0]) : 0} sound={R / (PLATE - MUZZLE[0])} hit={k01(f, hitAt, 10)} />}>
      {flying && (
        <group>
          <group position={nose} rotation-z={-Math.PI / 2}><Bullet s={16} spin={f * 0.6} glow={0.7} /></group>
          <Streak at={nose} len={Math.min(10, bx)} s={0.4} far />
          <ShockCone nose={[bx + 0.5, 1.0, 0]} len={2.4} t={f} o={0.9} />
        </group>
      )}
      <AirRing at={[PASS, 1.0, 0]} k={k01(f, snap - 1, 14)} r={1.8} axis="x" color="#ffffff" />
      <AirRing at={[PASS, 1.0, 0]} k={k01(f, snap + 3, 16)} r={1.2} axis="x" color="#dff2ff" />
      <SoundDome at={MUZZLE} r={R} wall={24} wallW={30} t={f} />
    </World>
  );
};
export default Crack;
