// Turn: "So who's worse? Not a ragged one. A long one." A "?" sign drops over the map on "who's"; on "worse" the camera
// whips to South America; on "ragged" a small Norway cut-out slides in and is struck through; on "long" Chile traces down
// the whole west coast in its flag while a measuring line runs the length of it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, motion } from "../../flat/kit";
import { MapRoute } from "../../flat/map";
import { Sign } from "../../flat/life";
import { Cutout } from "../../flat/shapes";
import { MapWhip } from "../../flat/whip";
import { Map, SEA, mix } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("who", 2), wo = m.at("worse", 12), ra = m.at("ragged", 30), lo = m.at("long", 52);
  const f = mix({ center: [-62, -22], scale: 640 }, { center: [-68, -33], scale: 900 }, m.lerp([lo, m.end], [0, 1]));
  const strike = m.lerp([ra + 6, ra + 14], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <MapWhip at={wo} dur={12}>
        <Map f={f} colors={{ Chile: { fill: "#d52b1e", k: m.lerp([lo, lo + 10], [0.2, 1]), flag: "Chile", trace: m.lerp([lo, lo + 26], [0, 1]), traceColor: "#ffe46b" } }}>
          <MapRoute via={[[-69.5, -17.5], [-70.4, -30], [-72.5, -42], [-71.0, -54]]} k={m.lerp([lo + 4, lo + 30], [0, 1])} color="#ffffff" width={12} dash />
        </Map>
      </MapWhip>
      <Sign x={760} y={520} text="?" size={140} w={170} h={170} pole={110} k={m.pop(wh)} hit={wo} out={lo} seed="q" color="#ffe46b" />
      <Cutout name="Norway" x={330} y={700} size={520} k={m.pop(ra - 2)} fill="#ba0c2f" flag="Norway" hit={ra + 6} out={lo} islands={0.3} />
      {strike > 0 && m.t < lo + 10 ? <line x1={110} y1={960} x2={110 + 470 * strike} y2={960 - 520 * strike} stroke="#d8323c" strokeWidth={18} strokeLinecap="round" /> : null}
    </Stage>
  );
};
export default Turn;
