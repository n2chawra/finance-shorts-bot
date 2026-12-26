// Climb: "Yours pulls the whole bowl uphill in one gulp."
// The whole toilet: "yours" the water in the bend surges; "pulls" close on the bend, the column climbs to the crest
// and over, the bowl's level sinking as it goes; "uphill" a fat yellow arrow rides up the near side of the bend;
// "gulp" the camera eases back as the bowl drops in one lurch, a ring at its surface, the bend flashing.
// The ? waits left of the bend: how it climbs with no pump is still open.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, Tag, View, motion } from "../../flat/kit";
import { FlowArrow, ImpactRing } from "../../flat/kit";
import { ToiletCut } from "../../flat/house";
import { Bathroom, Chevrons, Swirl, NoPump, Query, TS, TX, TY, bigToilet, cam } from "./props";

const Climb: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const yours = m.at("yours", 10), pulls = m.at("pulls", 20), uphill = m.at("uphill", 46), gulp = m.at("gulp", 70);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 550, cy: 860 }, { f: pulls - 4, z: 1.3, cx: 520, cy: 900 }, { f: gulp - 8, z: 1.05, cx: 560, cy: 870 }], 26);
  // the column: from just over the crest down the whole far side
  const trap = 0.62 + 0.38 * m.lerp([yours, gulp], [0, 1]) + 0.01 * Math.sin(f / 3);
  // the bowl: sinking as it is pulled, then the gulp
  const bowl = 0.6 - 0.18 * m.lerp([yours, gulp - 4], [0, 1]) - 0.34 * m.lerp([gulp - 4, gulp + 8], [0, 1]);
  const surge = m.pulse(yours + 4, 8);
  const S = bigToilet.sump, K = bigToilet.crest;
  const surfY = TY - (0.52 + bowl * 0.82) * TS;
  return (
    <Stage p={p} bg="#cfe3f2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bathroom deco t={f} />
        <ToiletCut x={TX} y={TY} s={TS} t={f} tank={0.3} flap={1} bowl={bowl} trap={trap} flow={1.2 + 1.6 * surge} rim={0} glowBend={0.6 + 0.4 * m.pulse(gulp + 2, 10)} />
        <Swirl bowl={bowl} k={1} t={f} />
        <Chevrons pts={bigToilet.trap} k={trap} t={f} speed={1.1} n={6} size={44} />
        <ImpactRing x={TX + 160} y={surfY} r={110} p={m.lerp([gulp, gulp + 18], [0, 1])} color="#ffffff" flat={0.25} width={8} />
        <g transform="translate(830 600) scale(1.5) translate(-830 -600)" opacity={1 - m.lerp([yours, pulls], [0, 1])}><NoPump x={830} y={600} k={1} cross={1} /></g>
        <Tag x={150} y={250} w={300} h={96} text="TOILET" k={1} idle />
        <FlowArrow from={[S[0] - 6, S[1] + 46]} to={[K[0] + 90, K[1] - 22]} k={m.lerp([uphill - 6, uphill + 10], [0, 1])} width={56} color="#ffd84a" hit={gulp} />
        <Query x={205} y={900} k={m.pop(uphill + 6)} t={f} size={130} />
      </View>
      <Flash k={m.pulse(gulp + 2, 5) * 0.35} />
    </Stage>
  );
};
export default Climb;
