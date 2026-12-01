// Loop: "आपके स्कूल के मैप में निकोबार था? कमेंट कीजिए। और याद रखिए," All of India with the islands: a school-atlas
// sheet slides over the mainland on "आपके", its torn edge stops at Kanyakumari on "स्कूल", it flutters on "मैप", the
// islands glow beyond its edge on "निकोबार", a comment bubble pops on "कमेंट", and on "याद" the sheet slides away and the
// camera heads back to the tip, Kanyakumari's pin pulsing on "रखिए," as the hook opens.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Bubble, ISLE, IndiaView, Isles, KANYA, OnMap, Pin, SchoolPaper, TN, frame, lerpF, SeaBands } from "./props";
import { HOOK_FRAME } from "./Hook";

const ALL = frame(82.5, 20.5, 2000, 160);

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const aa = m.at("aapke", 2), sc = m.at("school", 10), mp = m.at("map", 20), ni = m.at("nicobar", 28), co = m.at("comment", 44), ya = m.at("yaad", 60), ra = m.at("rakhiye", 70);
  const f = lerpF(ALL, HOOK_FRAME, m.lerp([ya, ra + 8], [0, 1]));
  const paperK = m.lerp([aa - 2, sc + 4], [0, 1]) * m.lerp([ya - 2, ya + 10], [1, 0]);
  const glow = m.lerp([ni - 2, ni + 8], [0, 1]) * m.lerp([ya, ya + 10], [1, 0]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.02 * m.pulse(co + 2, 6)}>
        <IndiaView f={f} states={{ "Tamil Nadu": { fill: TN, lift: 0.2 + 0.3 * m.pulse(ra, 12) } }}>
          <SeaBands t={m.t} />
          <Isles group="andaman" fill={ISLE} k={1} lift={0.3 + 0.5 * glow} trace={glow} min={36} />
          <Isles group="nicobar" fill={ISLE} k={1} lift={0.3 + 0.5 * glow} trace={glow} min={30} />
          <OnMap ll={KANYA}>{(x, y) => (
            <g>
              <SchoolPaper edge={y + 6 * m.pulse(mp, 10)} k={paperK} t={m.t} x0={-60} x1={x + 280} />
              <Pin x={x} y={y} k={1} t={m.t} r={22 + 8 * m.pulse(ra + 2, 12)} />
            </g>
          )}</OnMap>
          <Bubble x={560} y={330} k={m.pop(co, 10) * m.lerp([ya, ya + 8], [1, 0])} text="कमेंट करें" />
        </IndiaView>
      </View>
    </Stage>
  );
};
export default Loop;
