// "Pick Canada up and lay it over Europe at its true size." On the equal-area map: on "Pick" Canada's shape lifts off
// with a shadow; on "Canada" it glows; on "lay" it slides across the Atlantic, turned to the map's north; on "Europe" it
// lands over Europe; on "true" a TRUE SIZE stamp slams onto it; on "size" its ghost outline stays dashed at home.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Stamp, View, motion } from "../../flat/kit";
import { AMap, ATLANTIC, OVER, SEA, TrueLift, camMix, euColors } from "./props";

const LiftBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pi = m.at("pick", 2), ca = m.at("canada", 10), la = m.at("lay", 22), eu = m.at("europe", 40), tr = m.at("true", 52), si = m.at("size", 62);
  const cam = camMix(ATLANTIC, OVER, m.lerp([la, eu + 10], [0, 1]));
  const k = m.lerp([la, eu], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <AMap cam={cam} colors={{ ...euColors(() => 1), Canada: { fill: "#d7c79a", k: 1, outline: m.t > si ? "#ffffff" : undefined } }}>
          {m.t > pi - 2 ? <g opacity={0.92}><TrueLift to={[12, 54]} k={k} flag={m.t > ca ? "European Union" : undefined} label="CANADA" /></g> : null}
        </AMap>
      </View>
      <Stamp x={540} y={420} text="TRUE SIZE" size={70} k={m.pop(tr)} hit={si} />
    </Stage>
  );
};
export default LiftBeat;
