// Share: "जो दोस्त हर एक्शन सीन पर ताली बजाता है, उसने ये छेद नहीं देखा।"  The loop. A plain cut back to the real street at
// noon: wide over two young friends standing well away across the road, the leaking car beyond them. "दोस्त": the camera
// drifts in toward them, one turning to the other. "ताली": he claps, grinning, while behind him the petrol keeps jetting
// from the car's sill. "छेद": a plain cut to the car's rear quarter, creeping in to the hole, the jet
// arcing out over the dust: the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { addV, camPath, CK, HOLE, HOOK0, HOOK0_JET_W, JET_LAND, k01, ParkedCar, Person, PetrolJet, Puddle, restHands, SKIN_JET, StreetSet, TankWorld, type V3 } from "./tankset";

const A: V3 = [-3.4, 0, 4.3];
const B: V3 = [-2.75, 0, 4.7];
const YAW = 0.96; // facing the car

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t, end = m.end;
  const dost = m.at("दोस्त", 8);
  const tali = Math.max(m.at("ताली", 40), dost + 12);
  const ched = Math.max(m.at("छेद", 92), tali + 16);
  // A claps from "ताली": hands meeting in front of his chest
  const clapping = f >= tali && f < ched + 10;
  const c = clapping ? Math.abs(Math.sin((f - tali) * 0.55)) : 0;
  const front: V3 = addV(A, [0.32 * Math.cos(YAW), 1.25, -0.32 * Math.sin(YAW)]);
  const side: V3 = [Math.sin(YAW), 0, Math.cos(YAW)];
  const ah: [V3, V3] = clapping
    ? [addV(front, [side[0] * -0.12 * c, 0, side[2] * -0.12 * c]), addV(front, [side[0] * 0.12 * c, 0, side[2] * 0.12 * c])]
    : restHands(A, YAW);
  const turn = k01(f, dost, 10);
  const cam = camPath(f, [
    // a plain cut to the two friends from in front (the leaking car just behind the camera), drifting in to the clap
    CK(0, [-0.85, 1.5, 1.25], [-3.05, 1.1, 4.5], 42),
    CK(1, [-1.25, 1.35, 1.8], [-3.08, 1.1, 4.5], 40, Math.max(30, tali + 6)),
    // "छेद": a plain cut to the car (2026-12-28: the whip passed over bare road), creeping in to the hook's first frame (HOOK0) for the loop
    CK(ched, [HOOK0.pos[0] - 0.35, HOOK0.pos[1] + 0.12, HOOK0.pos[2] + 0.18], HOOK0.look, HOOK0.fov, 1),
    CK(ched + 1, HOOK0.pos, HOOK0.look, HOOK0.fov, Math.max(12, end - ched - 4)),
  ], 16, 0, end);
  return (
    <TankWorld f={f} pose={cam} exposure={1.28 * (1 + 0.4 * (f >= ched && f < ched + 4 ? 1 - (f - ched) / 4 : 0))} focus={f >= ched + 6 ? HOLE.skin : null} shadowBox={f >= ched + 6 ? 3.2 : 6}>
      <StreetSet t={f} />
      <ParkedCar f={f} hole={0.55} />
      <PetrolJet from={SKIN_JET.from} dir={SKIN_JET.dir} v={SKIN_JET.v} k={1} t={f} hit={ched + 4} w={0.018 + (HOOK0_JET_W - 0.018) * k01(f, ched, Math.max(12, end - ched - 4))} />
      <Puddle at={JET_LAND} r={0.26} t={f} seed="hk0" stretch={[1.3, 1]} />
      <Person feet={A} yaw={YAW} hands={ah} lean={0.05 - 0.04 * c} shirt="#e0533a" />
      <Person feet={B} yaw={YAW + 0.5 * turn} hands={restHands(B, YAW + 0.5 * turn, 0.1 * turn)} lean={0.06 + 0.02 * Math.sin(f * 0.07)} shirt="#2f6fb0" />
    </TankWorld>
  );
};
export default Share;
