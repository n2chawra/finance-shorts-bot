// Hook: "Ordinary toilets have no pump."
// Frame 0 close on the hidden bend mid-flush: the rim jets on, the bowl sinking and blue water already racing up the
// bend and over its crest, chevrons riding it. "toilet" the camera eases back to the whole toilet and a TOILET tag
// stamps on above the tank; "no" a big pump badge drops in beside the bowl; "pump" a red bar slashes it out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Tag, View, motion } from "../../flat/kit";
import { ToiletCut } from "../../flat/house";
import { Alive } from "../../flat/kit";
import { Bathroom, Chevrons, RimJets, Swirl, NoPump, TS, TX, TY, bigToilet, cam } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const toilet = m.at("toilet", 29), no = m.at("no", 48), pump = m.at("pump", 55);
  const c = cam(m, [{ f: 0, z: 1.3, cx: 470, cy: 930 }, { f: toilet - 6, z: 1.0, cx: 550, cy: 860 }], 26);
  // the water climbs the bend from its resting level, over the crest and starts down the far side
  const trap = 0.4 + 0.3 * m.lerp([0, 70], [0, 1], (x) => 1 - (1 - x) * (1 - x)) + 0.01 * Math.sin(f / 3);
  const bowl = 0.66 - 0.28 * m.lerp([0, 78], [0, 1]);
  return (
    <Stage p={p} bg="#cfe3f2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bathroom deco t={f} />
        <ToiletCut x={TX} y={TY} s={TS} t={f} tank={0.45 - 0.15 * m.lerp([0, 78], [0, 1])} flap={1} handle={0.6} bowl={bowl} trap={trap} flow={1.2} glowBend={0.55 + 0.25 * Math.sin(f / 6)} />
        <RimJets bowl={bowl} k={0.6} t={f} />
        <Swirl bowl={bowl} k={1} t={f} />
        <Chevrons pts={bigToilet.trap} k={trap} t={f} speed={0.9} n={5} size={44} />
        <Tag x={150} y={250} w={300} h={96} text="TOILET" k={m.pop(toilet)} hit={pump} bg="#ffffff" />
        <Alive x={830} y={600} k={m.pop(no, 10, 160)} hit={pump} ring="#e0352b" ringR={90}>
          <g transform="translate(830 600) scale(1.5) translate(-830 -600)">
            <NoPump x={830} y={600} k={1} cross={m.lerp([pump, pump + 8], [0, 1])} />
          </g>
        </Alive>
      </View>
    </Stage>
  );
};
export default Hook;
