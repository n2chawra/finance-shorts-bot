// Build: "दक्षिण में आंध्र प्रदेश का कुचिपुड़ी।" The camera sweeps south down the east coast on "दक्षिण"; Andhra Pradesh paints
// in on "आंध्र" and its Kuchipudi stage rises on "कुचिपुड़ी", the dancer balancing on a brass plate; Tamil Nadu's stage
// glows below.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { AP, AS, AtState, COL, DanceStage, F, MN, MapWith, OD, TN, UP, lerpF, zoomF } from "./props";

const South: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const dk = m.at("dakshin", 2), ap = m.at("andhra", 14), ku = m.at("kuchipudi", 26);
  const f = lerpF(zoomF(F.allBig, 1.05, 2, 2), zoomF(F.ap, 1.0, 0, 0.6), m.lerp([dk, ap + 14], [0, 1]));
  const k = m.pop(ku - 4, 12);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012) + 0.02 * m.lerp([ku, m.end], [0, 1])}>
        <MapWith f={f} t={m.t} done={[TN, UP, OD, MN, AS]} cur={{
          [AP]: { fill: COL[AP]!, paint: m.lerp([ap, ap + 14], [0, 1]), lift: 0.4, trace: m.lerp([ap, ap + 22], [0, 1]) },
        }}>
          <AtState state={TN}>{(x, y) => <DanceStage x={x} y={y + 40} k={1} s={0.45} name="" kind="bharat" t={m.t} sign={false} lights={0.6} />}</AtState>
          <AtState state={AP}>{(x, y) => (
            <g>
              <DanceStage x={x - 20} y={y + 80} k={k} s={0.75} name="कुचिपुड़ी" kind="kuchipudi" t={m.t} pose={m.lerp([ku, ku + 12], [0.3, 1])} lights={0.8} flash={m.pulse(ku + 4, 10)} />
              {k > 0 ? <ellipse cx={x - 20} cy={y + 56} rx={44 * Math.min(1, k)} ry={10} fill="#e6b422" stroke={INK} strokeWidth={4} /> : null}
            </g>
          )}</AtState>
        </MapWith>
      </View>
    </Stage>
  );
};
export default South;
