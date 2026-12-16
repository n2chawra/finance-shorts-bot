// "And by sea, Mexico's ships must sail all the way around: across the Caribbean, past Venezuela, down to Brazil's
// coast."
// The long way round: three ships leave Mexico's Gulf coast ("ships"), the route bends east and the camera follows the
// lead ship ("around"), a CARIBBEAN label writes onto the water as they cross it ("Caribbean"), Venezuela's coast traces
// on as they pass ("Venezuela"), and off Brazil's northern coast the camera pulls back to the whole glowing route
// ("coast").
import React from "react";
import { interpolate } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Txt, View, motion } from "../../flat/kit";
import { Fleet } from "../../flat/military";
import { Alive } from "../../flat/life";
import { LatMap, LL, useXY } from "./props";

const SEA_ROUTE: LL[] = [[-96.1, 19.2], [-90, 22.5], [-85.5, 21.6], [-78, 16.5], [-70, 14], [-62, 12], [-56, 8], [-50, 3.5], [-48.5, 0.5]];

const Label: React.FC<{ k: number; hit: number }> = ({ k, hit }) => {
  const [x, y] = useXY([-75, 14.6]);
  return k > 0 ? <Alive x={x} y={y} k={1} hit={hit} idle={0.3} seed="carib"><g opacity={Math.min(1, k)}><Txt x={x} y={y} size={52} fill="#ffffff" stroke="#1d5a7a" weight={900}>{"CARIBBEAN".slice(0, Math.ceil(9 * Math.min(1, k)))}</Txt></g></Alive> : null;
};

const Ships: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sh = m.at("ships", 6), ar = m.at("around", 40), ca = m.at("caribbean", 70), ve = m.at("venezuela", 100), co = m.at("coast", 130);
  const k = m.lerp([sh, co + 6], [0.02, 1]);
  // the camera rides with the lead ship, then pulls back on "coast"
  const path = (out: number[]) => interpolate(m.t, [sh, ar, ca, ve, co], out, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cx = path([300, 420, 560, 760, 900]) - m.lerp([co, co + 16], [0, 360]);
  const cy = path([860, 820, 960, 1010, 1080]) - m.lerp([co, co + 16], [0, 120]);
  const zoom = 1.25 - m.lerp([co, co + 16], [0, 0.25]);
  return (
    <Stage p={p} bg="#7fc3df">
      <View zoom={(zoom) + m.wave(97, 0.025)} cx={(cx) + m.wave(64, 22)} cy={(cy) + m.wave(81, 18, 1)}>
        <LatMap center={[-72, 10]} scale={900} colors={{
          Mexico: { fill: "#3f9a5a", flag: "Mexico" },
          Venezuela: { fill: "#f2c94c", trace: m.lerp([ve - 2, ve + 16], [0, 1]), k: m.lerp([ve, ve + 10], [0, 1]) },
          Brazil: { fill: "#2f9a48", flag: "Brazil", trace: m.lerp([co, co + 16], [0, 1]) },
        }}>
          <Fleet via={SEA_ROUTE} k={k} ships={3} gap={0.035} s={1.2} hull="#8a95a3" color="#ffffff" />
          <Label k={m.lerp([ca, ca + 14], [0, 1]) - m.lerp([ve + 6, ve + 16], [0, 1])} hit={ve} />
        </LatMap>
      </View>
    </Stage>
  );
};
export default Ships;
