// "Geologists even have a name for it, Pangaea Proxima, so how does New York get there?" Pushed in on the Atlantic
// between the pins; a name plate drops; the ghost of one joined continent fades in over the map; PROXIMA stamps; the
// New York pin pulses; a dashed path draws to Africa with a question mark.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Tag, View, motion } from "../../flat/kit";
import { Drift, MapLabel, MapPin } from "../../flat/map";
import { ATL_CLOSE, At, Counter, GOLD, NA, NA_M, NY, PlateMap, RED, SA, SA_M, SEA, Sign, between } from "./props";

const Name: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ge = m.at("geologists", 2), na = m.at("name", 12), pg = m.at("pangaea", 26), px = m.at("proxima", 38), ny = m.at("york", 60), th = m.at("there", 72);
  const ghost = m.lerp([pg, pg + 16], [0, 0.55]);
  const path = m.lerp([th - 4, th + 12], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.01)} cy={960}>
        <PlateMap cam={between({ center: [-38, 32], scale: 700 }, { center: [-36, 28], scale: 800 }, m.lerp([ge, px + 10], [0, 1]))} s={{ na: 0.18, sa: 0.12 }}>
          {ghost > 0 ? (
            <g opacity={ghost}>
              <Drift names={NA} from={NA_M.from} to={NA_M.future} k={1} fill="#ffffff" />
              <Drift names={SA} from={SA_M.from} to={SA_M.future} k={1} fill="#ffffff" />
            </g>
          ) : null}
          <MapPin at={NY} k={1 + 0.3 * m.pulse(ny + 4, 8)} color={RED} />
          <MapLabel at={[-74, 46]} text="NEW YORK" size={48} k={1} />
          <At ll={NY}>{(x1, y1) => <At ll={[-15, 20]}>{(x2, y2) => path > 0 ? (
            <g>
              <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * path} y2={y1 + (y2 - y1) * path} stroke={GOLD} strokeWidth={12} strokeDasharray="30 18" strokeLinecap="round" />
              <Tag x={(x1 + x2) / 2 - 50} y={(y1 + y2) / 2 - 150} w={100} h={110} text="?" size={90} bg={GOLD} k={m.pop(th + 6)} />
            </g>
          ) : null}</At>}</At>
          <At ll={[-40, 18]}>{(x, y) => <Sign x={x} y={y} text={m.t >= px ? "PANGAEA PROXIMA" : "PANGAEA"} k={m.pop(na)} w={620} size={58} bg={m.t >= px ? "#ffd84a" : undefined} />}</At>
        </PlateMap>
      </View>
      <Counter value="TODAY" label="MILLION YEARS" />
    </Stage>
  );
};
export default Name;
