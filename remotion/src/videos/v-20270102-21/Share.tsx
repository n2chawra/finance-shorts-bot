// Share: "Know someone who's watched Titanic again and again? This is the propeller the movie never explained."
// The engineer by the swinging cranks; "titanic" (one glide up): the whole engine, its four cylinders lighting on
// "again"; "this": the middle shaft's line lights gold; "propeller" (one glide aft): the bulkhead goes see-through, the
// turbine beyond lights gold on "movie" with its rotor spinning.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, TITANIC } from "../../three/index";
import { Worker3D } from "../../three/Bagger";
import { A, IllTag, k01, poseAt, Room } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const titanic = m.at("titanic", 30);
  const again = m.at("again", 44);
  const thisW = m.at("this", 60);
  const propeller = m.at("propeller", 70);
  const movie = m.at("movie", 100);
  const Z = TITANIC.engineZ;
  return (
    <Freeze frame={f}>
      <Room f={f} hit={[titanic, again, thisW, propeller, movie]} crank={f * 0.09} fire={0.5} bulkhead={k01(f, propeller, 16)} exhaust={0.5 * k01(f, propeller, 16)}
        starboard={{ puff: 0.5, lit: [0.5 * k01(f, again + 10, 5), 0.5 * k01(f, again, 5), 0.5 * k01(f, again + 5, 5), 0.5 * k01(f, again + 14, 5)].map((x) => x * (1 - k01(f, propeller, 10))) as [number, number, number, number], shaftLit: k01(f, thisW, 8) }}
        turbine={{ open: 1, spin: f * 0.16, rings: k01(f, movie, 16), blur: 0.7, lit: 0.5 * k01(f, movie, 8), hit: movie }}
        overlay={<IllTag />}>
        <Worker3D position={[1.2, 0, Z + 2.6]} rotation-y={-0.4} coat="#2b3340" hat="none" turn={0.3 * Math.sin(f / 30)} />
        <Camera3D keys={[
          { f: 0, ...poseAt(A.cranks, 1), fov: 40 },
          { f: Math.max(2, titanic - 2), ...poseAt(A.cranks, 0.95), fov: 40 },
          { f: Math.min(propeller - 4, titanic + 34), ...poseAt(A.engine, 1.3), fov: 40, ease: Easing.inOut(Easing.sin) },
          { f: Math.max(titanic + 36, propeller - 2), ...poseAt(A.engine, 1.25), fov: 40 },
          { f: Math.min(m.end - 2, propeller + 34), ...poseAt(A.lpTurb, 0.95), fov: 40, ease: Easing.inOut(Easing.sin) },
        ]} seed="v0221-share" />
        <Focus at={f < titanic ? A.cranks.look : f < propeller ? A.engine.look : A.lpTurb.look} range={20} />
      </Room>
    </Freeze>
  );
};
export default Share;
