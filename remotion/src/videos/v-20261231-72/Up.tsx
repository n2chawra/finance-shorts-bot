// Up: "और उस जड़ से तेल, गैस और पानी साथ चढ़ते हैं।"
// The same section (match), close at the toe of a bent well lying along the oil layer, its perforations open to the rock.
// "जड़": the camera settles on the toe. "तेल": dark oil beads seep out of the rock's pores into the bore. "गैस": close, pale
// gas bubbles and blue water drops join them in the pipe. "चढ़ते": wide: the mix rushes up every bent well together, up
// through the layers and the seabed to the platform's well heads above the water.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BedWorld, CamNow, camPath, k01, KB, mhbWellAt, motion, ReservoirGlow, WellGlow } from "./props";
import { Bed, add, seaT } from "./shots";

const Up: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = seaT(p.beat.from, f, p.fps);
  const jad = m.at("जड़", 6);
  const tel = Math.max(m.at("तेल", 20), jad + 6);
  const gas = Math.max(m.at("गैस", 36), tel + 8);
  const chadhte = Math.max(m.at("चढ़ते", 66), gas + 14);
  const toe = mhbWellAt(0, 0.96);
  const pose = camPath(f, [
    KB(0, [20, -108, 320], [20, -122, 0], 48),
    // close on the toe and held there through "तेल" and "गैस" (one push in, one pull out)
    { at: Math.max(2, jad - 8), pos: add(toe, [1.1, 0.7, 4.6]), look: add(toe, [-0.4, 0, 0]), fov: 44, glide: 20 },
    KB(chadhte, [0, -98, 320], [0, -112, 0], 48, 28),
  ], 22, 0.0, p.beat.frames);
  // oil first, then gas and water with it, then the whole column up to the well heads
  const flow = 0.3 * k01(f, tel - 2, 14) + 0.35 * k01(f, gas - 2, 14) + 0.35 * k01(f, chadhte - 2, 26);
  return (
    <BedWorld f={f} look={pose.look}>
      <CamNow pose={pose} />
      <Bed t={t} flow={flow} drill={1} wells={[1, 1, 1]} />
      <ReservoirGlow half={115} k={0.55 * (1 - 0.5 * k01(f, tel, 20))} f={f} />
      {/* "चढ़ते": a pulse runs up every well from its toe to the platform */}
      {[0, 1, 2].map((i) => <WellGlow key={i} i={i} k={k01(f, chadhte - 4, 6)} f={f} hit={chadhte + i * 2} up alpha={0.2} color="#ffbf66" />)}
    </BedWorld>
  );
};
export default Up;
