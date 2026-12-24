// Water: "फिर बिट पानी वाली परत छूता है, और वही हवा अब पानी उछालती है।"
// At the hole bottom in section, the hammer striking. "बिट": the bit strikes through the last of the hard rock, a crack
// running and a burst of chips; "परत": the camera rises to the dark fractured layer just above: it shines wet and water
// seeps out of its cracks into the hole; "हवा": the same air racing up the gap now carries the water drops up with the
// chips, the camera rising with them; "उछालती": a white flash and up top, in the field, a white fountain shoots out of
// the casing mouth past the mast, the grey cloud thinning round it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BoreWorld, CamNow, camPath, Cracks, CutFlash, DeepWorld, DTH, DTH_SCALE, DustCloud, FaceSeep, Field, Fountain, HOLE, K, k01, motion, RockFace, Shaft, ChipBurst, Villagers } from "./props";
import { Bottom, CROWD, pistonAt, Rig, sinceStrike } from "./shots";

const Water: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bit = m.at("बिट", 15);
  const parat = m.at("परत", 36);
  const hava = m.at("हवा", 75);
  const uchh = m.at("उछालती", 102);
  if (f >= uchh) {
    const pose = camPath(f, [K(uchh, [-17.5, 3.6, 9.2], [-5.0, 4.4, -0.6], 46), K(uchh + 1, [-19.5, 4.6, 10.4], [-4.4, 5.2, -0.6], 46, 30)], 22, 0, 30);
    return (
      <BoreWorld f={f + 900} look={pose.look} shadowBox={16} overlay={<CutFlash f={f} at={uchh - 2} len={6} />}>
        <CamNow pose={pose} />
        <Field />
        <Rig f={f + 900} heap={0.9} />
        <Villagers f={f} at={CROWD} />
        <DustCloud f={f + 900} at={HOLE} k={0.6 - 0.35 * k01(f, uchh, 20)} col="#8f8b86" grains={0.3} size={1.6} />
        <Fountain f={f} at={HOLE} k={0.35 + 0.65 * k01(f, uchh, 8)} h={8} />
      </BoreWorld>
    );
  }
  const P = 13, s0 = bit - P * 2;
  const since = sinceStrike(f, s0, P);
  const spin = 0.11 * (f + 376);
  const wet = k01(f, parat - 2, 14);
  const up = k01(f, hava - 3, 10);
  const pose = camPath(f, [
    // one size all the way: close at the bit, a crane up to the wet layer, then up the gap with the water
    K(0, [2.6, 2.1, 6.2], [0, 1.1, 0], 42),
    K(bit - 3, [2.2, 1.7, 5.8], [0, 0.9, 0], 42, 12),
    K(parat - 2, [2.6, 7.6, 6.6], [0, 7.7, 0], 42, 18),
    K(hava - 3, [2.8, 10.6, 7.0], [0, 10.6, 0], 42, Math.max(20, uchh - hava + 3)),
  ], 22, 0, 102);
  return (
    <DeepWorld f={f} look={pose.look}>
      <CamNow pose={pose} />
      <group scale={DTH_SCALE}>
        <RockFace wet={wet} />
        <Shaft spin={spin} y1={40} air={up} chips={0.5 * up} t={f / 30} speed={9} />
        {/* the water out of the layer, carried up the gap by the air: blue streaks big enough to read */}
        <Shaft bare spin={spin} y1={5} y0={DTH.wetY[0]} wet={up} air={0.6 * up} t={f / 30} speed={1.3} size={3.2} dense={8} wetCol="#9fe6ff" />
        <FaceSeep k={wet} t={f / 30} />
        {/* the bit breaks into it: water wells up out of the fresh cracks at the bit */}
        <FaceSeep k={0.8 * k01(f, bit, 10)} t={f / 30} y={[0.015, 0.2]} R={0.55} />
        <Cracks k={1} />
        <Cracks k={k01(f, bit - 1, 14)} seed="ck3" wet />
      </group>
      <Bottom piston={pistonAt(f, s0, P)} spin={spin} air={1} out={0.35 + 0.65 * up} chips={0.3 + 0.5 * up} wet={wet} t={f / 30} lift={since < 6 ? 0.0025 * Math.sin((since / 6) * Math.PI) : 0} />
      {[bit, bit + P].map((h) => <group key={h}>{[-1, 1].map((sd) => <ChipBurst key={sd} f={f} at={[sd * 0.78, 0.1, 0.25]} hit={h} s={0.85} n={16} len={20} />)}</group>)}
    </DeepWorld>
  );
};
export default Water;
