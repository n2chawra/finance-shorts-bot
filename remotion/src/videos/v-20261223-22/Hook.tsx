// Hook: "This SawStop blade sinks out of sight when a hot dog touches it."
// The woodshop, low and close on the SawStop's tabletop. Frame 0 (flash-forward of the fire beat's result): the blade
// already half sunk into its slot and still turning, spin arrows racing round it, the nicked hot dog beside it, a "?"
// over the slot. "SawStop": its name writes on over the blade. "blade": its teeth slide down past the tabletop line.
// "sinks": the top dips into the slot. "sight" (medium on the slot): only the dark slot is left, sawdust settling.
// "hot": rewind (a flash): the blade back up and spinning, a fresh hot dog sliding toward the teeth. "touches" (close
// on the teeth): a blue flash where it touches, the blade stops dead.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, HotDog, Label3D, TableSaw, TECH, toothTop } from "../../three/index";
import { Ask, camKeys, centre, Flash, HOTDOG_Y, keys, k01, q, RecTag, Sawdust, SHOP, ShopStage, SpinArrows, START_X, TOUCH_X } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sawstop = m.at("sawstop", 21);
  const blade = m.at("blade", 29);
  const sinks = m.at("sinks", 40);
  const sight = m.at("away", 75);
  const hot = m.at("hot", 92);
  const touches = m.at("touches", 113);
  const rewound = f >= hot;
  // before the rewind: the blade sinking from half sunk to gone; after it: raised
  const drop = rewound ? 0 : keys(f, [[0, 0.38], [sawstop, 0.45], [blade, 0.55], [sinks, 0.78], [sight, 1]]);
  const turning = rewound ? (f < touches ? 1 : 0) : 1 - k01(f, sight - 6, 14);
  const angle = rewound ? (f < touches ? f * 0.9 : touches * 0.9) : f * 0.35 * (1 - 0.6 * k01(f, sinks, 30));
  const blur = rewound ? (f < touches ? 1 : 0) : 0.22 * turning;
  const dogX = rewound ? keys(f, [[hot, START_X], [touches, TOUCH_X]], (x) => 1 - (1 - x) * (1 - x)) : TOUCH_X;
  const c = centre(drop);
  return (
    <ShopStage f={f} overlay={<><RecTag /><Flash f={f} at={hot} /><Flash f={f} at={touches} w={6} color="#9fd0ff" /></>}>
      <Camera3D keys={camKeys(p, SHOP)} seed="v2322-hook" drift={0.004} />
      <Focus at={f < sight ? [0.03, 0.9, 0] : f < touches ? [0.02, 0.87, 0] : [TOUCH_X, 0.875, 0]} range={0.3} />
      <TableSaw drop={drop} blade={angle} blur={blur} bladeGlow={rewound && f < touches + 10 ? 0.7 * (1 - k01(f, touches, 10)) : 0}
        spark={rewound ? 0.6 * (1 - k01(f, touches, 14)) * (f >= touches ? 1 : 0) : 0} brake={rewound && f >= touches ? 1 : 0} f={f} hit={[blade, sinks, touches]} />
      <SpinArrows c={c} r={0.15} f={f} k={rewound ? 0 : k01(f, sinks - 8, 12) * (1 - k01(f, sight, 10))} speed={0.09} bright={0.55} />
      {/* the blue touch flash where the hot dog meets the teeth, on from frame 0 (the flash-forward) */}
      {!rewound && <mesh position={[TOUCH_X - 0.004, HOTDOG_Y + 0.012, 0]} material={glow("#7fc4ff", q(0.9 * (1 - k01(f, blade, 16)) * (0.75 + 0.25 * Math.sin(f * 0.9))))} userData={{ noClip: true }}><sphereGeometry args={[0.018, 16, 12]} /></mesh>}
      <HotDog position={[dogX, HOTDOG_Y, 0.0]} rotation-y={Math.PI / 2} nick={rewound ? (f >= touches ? 0.4 : 0) : 1} f={f} hit={[touches]} />
      <Sawdust at={[0.0, 0.87, 0]} f={f} k={rewound ? 0 : k01(f, sight - 10, 10)} fall n={18} seed="hook-dust" />
      {/* the open question over the slot: on from frame 0 until the rewind */}
      <Ask at={[0.0, 0.95, 0]} start={0} end={hot} px={120} />
      <Label3D at={toothTop(drop)} offset={[0.13, 0.02, -0.03]} text="SAWSTOP" sub="cabinet table saw" start={sawstop} end={sight} px={64} color={TECH.amber} />
    </ShopStage>
  );
};
export default Hook;
