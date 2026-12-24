// Hook: "बोरवेल का ये बादल धूल नहीं, बिना बाल्टी ऊपर आया पत्थर है।"
// Frame 0 flashes forward to the water beat (first_ten): close on the casing mouth behind the rig, the grey cloud of
// rock chips bursting into a white fountain past the mast, a big ? over the hole. Then the same mouth, dust only, and on
// "बोरवेल" the camera pulls back to the whole rig in a dry village field, its pipe turning, villagers watching from the
// plot's edge; "बादल": a thick grey cloud bursts out round the pipe; "धूल": it rolls downwind over the field, grains
// thrown out glinting as they fall; "बिना": the camera tips down over the mouth: only the turning pipe goes in;
// "बाल्टी": a ghost bucket on a rope drops over the hole and a red X slams across it; "पत्थर": low at the ground, the
// grains landing are sharp rock chips bouncing by the casing, and the ? drops over the hole.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BoreWorld, CamNow, camPath, ChipRain, CutFlash, DustCloud, faceYaw, Field, Fountain, GhostBucket, HOLE, HX, K, k01, motion, QFace, RedX, Villagers } from "./props";
import { CROWD, MOUTH, Rig, RIG_WIDE } from "./shots";

const GREY = "#6f6a65";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const borewell = m.at("बोरवेल", 13);
  const badal = m.at("बादल", 37);
  const dhool = m.at("धूल", 47);
  const bina = m.at("बिना", 70);
  const balti = m.at("बाल्टी", 79);
  const patthar = m.at("पत्थर", 104);
  const FL = Math.max(8, Math.min(12, borewell - 1));
  if (f < FL) {
    // the flash: the water beat's moment, already happening
    const pose = camPath(f, [K(0, [-8.7, 0.9, 2.0], [HX, 1.9, 0], 52), K(1, MOUTH.pos, [HX, 2.2, 0], 50, FL)], 8, 0, FL);
    return (
      <BoreWorld f={f + 300} look={pose.look} shadowBox={6}>
        <CamNow pose={pose} />
        <Field />
        <Rig f={f + 300} heap={0.8} />
        <DustCloud f={f + 300} at={HOLE} k={0.9 - 0.4 * k01(f, 0, FL)} col={GREY} burst={0} grains={0.6} />
        <Fountain f={f + 40} at={HOLE} k={0.45 + 0.55 * k01(f, 0, 7)} h={7} />
        <QFace at={[HX, 3.0, 0.1]} yaw={faceYaw([HX, 3, 0], pose.pos)} k={1} s={1.1} t={f} />
      </BoreWorld>
    );
  }
  const pose = camPath(f, [
    K(FL, [-8.0, 1.0, 1.6], [HX, 1.0, 0], 50),
    K(borewell, RIG_WIDE.pos, RIG_WIDE.look, RIG_WIDE.fov, 24),
    K(badal - 2, [-12.5, 3.0, 6.6], [-5.8, 2.6, -0.2], 46, 16),
    K(dhool + 2, [-12.2, 3.3, 4.2], [-4.9, 2.8, 1.8], 46, 26),
    K(bina - 2, [-7.9, 2.9, 1.35], [HX, 0.15, 0], 44, 12),
    K(balti + 6, [-7.7, 2.75, 1.0], [HX, 0.35, 0], 44, 20),
    K(patthar - 2, [-7.0, 0.42, 1.05], [HX - 0.15, 0.18, 0.25], 44, 12),
  ], 22, 0, 133);
  const burst = k01(f, badal - 2, 6);
  const near = k01(f, bina - 4, 10);
  return (
    <BoreWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 4 ? 16 : 6} overlay={<CutFlash f={f} at={FL} />}>
      <CamNow pose={pose} />
      <Field />
      <Rig f={f} heap={0.7} />
      <Villagers f={f} at={CROWD} />
      {/* light dust while it drills; on "बादल" the cloud bursts, on "धूल" it rolls downwind and throws grains */}
      <DustCloud f={f} at={HOLE} k={(0.25 + 0.75 * burst) * (1 - 0.45 * near)} col={GREY} burst={badal} grains={k01(f, dhool - 2, 10)} wind={[0.6 + 1.0 * k01(f, dhool, 30), 0, 0.5 + 1.2 * k01(f, dhool, 30)]} size={0.95 + 0.45 * burst} n={90} rise={2.3} />
      <GhostBucket at={[HX, 1.3, 0]} k={k01(f, balti - 4, 8) * (1 - k01(f, patthar - 6, 8))} f={f} />
      <RedX at={[HX - 0.12, 1.12, 0.05]} ry={faceYaw([HX, 1.1, 0], pose.pos)} s={0.55} f={f} hit={balti + 5} out={patthar - 4} />
      {/* "धूल नहीं": what falls out of the cloud is stone: sharp chips pelting down round the rig, bouncing */}
      {f < patthar - 6 && <ChipRain f={f} at={[HX - 0.6, 0, 0.6]} hit={dhool - 2} n={70} r={1.8} s={4} />}
      <ChipRain f={f} at={[HX - 0.3, 0, 0.35]} hit={patthar - 8} n={70} r={0.75} />
      <QFace at={[HX - 0.1, 0.46 + 0.2 * (1 - k01(f, patthar, 8)), 0.05]} yaw={faceYaw([HX, 0.45, 0], pose.pos)} k={k01(f, patthar, 8)} s={0.28} t={f} />
    </BoreWorld>
  );
};
export default Hook;
