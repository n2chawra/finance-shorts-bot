// Share: "The friend who calls it a helicopter with wings has never seen inside that wing."
// Low over the desert at sunset, the Osprey cruising as a plane. "friend": it rolls level out of a gentle bank;
// "helicopter": a helicopter's outline ghosts over it; "wings": the ghost lifts off and slides away, the fixed wing
// lights; "inside": the camera eases in on the right pod and wing as the skin turns see-through on the shaft spinning
// inside.
import { Easing } from "remotion";
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GhostHeli } from "../../three/index";
import { anchors, Dusk3D, k01, keys, shot, travelled } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const friend = m.at("friend", 2);
  const heli = m.at("helicopter", 22);
  const wings = m.at("wings", 40);
  const inside = m.at("inside", 62);
  const travel = travelled(f, () => 2.0);
  const roll = keys(f, [[friend - 2, 0.16], [friend + 22, 0]]);
  const ghostIn = k01(f, heli - 2, 10);
  const ghostOut = k01(f, wings, 22);
  const A = anchors(0);
  return (
    <Dusk3D f={f} ground={{ kind: "run", y: -26, travel }} att={{ roll }} bob={0.04}
      jet={{ tilt: 0, gear: 0, wingLit: 0.55 * k01(f, wings + 4, 10) * (1 - 0.5 * k01(f, inside, 10)), wingSee: 0.8 * k01(f, inside - 2, 10), shaft: true, shaftSpin: f * 0.5, shaftLit: 0.9 * k01(f, inside, 10) }} hit={[heli, inside]}>
      {/* the whole aircraft cruising (nose and both rotors in frame), held; on "inside" the wing turns see-through over
          the lit, spinning shaft and the camera eases in a little (no dive: the line is too short to land one) */}
      <Camera3D keys={[shot(A.whole!, 0, 1.02, { yaw: 0.2 }), shot(A.whole!, inside - 2, 0.98, { yaw: 0.2 }), shot(A.whole!, p.beat.frames - 1, 0.84, { yaw: 0.2, ease: Easing.out(Easing.cubic) })]} seed="v2822-share" />
      <Focus at={A.whole!.look} range={18} />
      <group position={[-1 - 6 * ghostOut, 0.6 + 9 * ghostOut, -14 * ghostOut]}>
        <GhostHeli k={ghostIn * (1 - ghostOut)} L={16} psi={f * 0.5} />
      </group>
    </Dusk3D>
  );
};
export default Share;
