// Hook: "शोले में तीन बार क्लिक, गब्बर की किस्मत, या ड्रम की चाल?"
// Frame 0: our own ravine hideout at noon, the whole revolver lying on the striped durrie on the flat rock, seen from
// over its grip so its barrel runs up the frame, the hammer back. "शोले": the camera settles in. "क्लिक": closer on the
// hammer and cylinder: the trigger pulls, the drum turns one hole, the hammer snaps down, three times. "गब्बर": a cartridge belt slides in beside it. "ड्रम": the cylinder swings out of the frame
// and the camera drops behind it: three brass rounds and three empty holes.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CartridgeBelt, Revolver, rm } from "../../three/daylight/revolver";
import type { V3 } from "../../three/daylight/stage";
import { AFTER, camAt, GUN_S, gunMid, k01, lying, ON_ROCK, over, pulls, RavineWorld, YAW } from "./props";

/** a puff of dust off the rock, `k` frames since the hammer fell */
export const Dust: React.FC<{ at: V3; k: number; s?: number }> = ({ at, k, s = 1 }) => {
  if (k < 0 || k > 22) return null;
  const u = k / 22;
  return (
    <group position={at}>
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 + 0.4;
        const r = 0.05 * s * (0.4 + u * 1.4);
        return <mesh key={i} position={[Math.cos(a) * r, 0.01 + u * 0.03 * s, Math.sin(a) * r]} material={rm("dustp", "#e6d2ac", 1, 0, 0.6 * (1 - u))}><sphereGeometry args={[0.018 * s * (1 + u * 2), 8, 6]} /></mesh>;
      })}
    </group>
  );
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sholay = m.at("शोले", 3);
  const click = m.at("क्लिक", 25);
  const gabbar = m.at("गब्बर", 50);
  const drum = m.at("ड्रम", 90);
  const mid = gunMid(ON_ROCK);
  const swung = lying(ON_ROCK, 0, -0.28, 0.19);
  const pose = camAt(f, [
    { at: 0, ...over(mid, 1.45, 0.4, 0.2, 34) },
    { at: sholay + 4, ...over(mid, 1.0, 0.9, 0.22, 26) },
    { at: click - 4, ...over(lying(ON_ROCK, 0.05, -0.3), 0.66, 1.22, 0.25, 22) },
    { at: drum, ...over(swung, 0.5, 0.8, 0.3, 24) },
  ], 18);
  const starts = [click - 7, click + 6, click + 19];
  const pp = pulls(f, starts);
  // the hammer is back at the start and falls on "क्लिक"
  const cock = f < starts[0]! + 7 ? 1 : pp.cock;
  const swing = k01(f, drum, 14);
  const beltK = k01(f, gabbar, 16);
  const left: V3 = [-Math.sin(YAW), 0, -Math.cos(YAW)];
  const beltAt: V3 = [mid[0] + left[0] * (0.125 + 0.2 * (1 - beltK)), ON_ROCK[1] + 0.003, mid[2] + left[2] * (0.125 + 0.2 * (1 - beltK))];
  return (
    <RavineWorld f={f} pose={pose} focus={f >= drum ? swung : mid}>
      <group position={ON_ROCK} rotation-y={YAW}><group rotation-x={-Math.PI / 2} scale={GUN_S}>
        <Revolver t={f} rot={-1 + pp.turn} loaded={AFTER} cock={cock} pull={pp.pull} swing={swing} hit={pp.lastFall > 0 ? pp.lastFall : undefined} />
      </group></group>
      <CartridgeBelt at={beltAt} yaw={YAW} k={beltK > 0 ? 1 : 0} />
    </RavineWorld>
  );
};
export default Hook;
