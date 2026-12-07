// "And who would be the union's new neighbour? The United States, along the world's longest border." Canada back in
// place in the union's blue: on "who" it settles; on "neighbour" the United States lights up below; on "United" its
// flag fills it; on "States" the camera tilts down to the border; on "longest" a bright line runs along the whole
// border; on "border" a LONGEST BORDER sign drops on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { AMap, AMERICA, CANADA, EU_BLUE, On, US_FILL, camMix, euColors, type LL } from "./props";

const LINE: LL[] = [[-123, 49], [-110, 49], [-95.2, 49], [-89, 48], [-83, 45.5], [-79, 43.3], [-75, 45], [-71, 45], [-69, 47.4], [-67.8, 45.7], [-67, 44.8]];

const Border: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("who", 2), ne = m.at("neighbour", 22), un = m.at("united", 36), st = m.at("states", 44), lo = m.at("longest", 60), bo = m.at("border", 74);
  const cam = camMix(CANADA, AMERICA, m.lerp([st - 6, st + 14], [0, 1]));
  const run = m.lerp([lo, bo + 6], [0, 1]);
  return (
    <Stage p={p} bg="#4f8fa6" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <AMap cam={cam} colors={{ ...euColors(() => 1), Canada: { fill: EU_BLUE, k: 1, lift: 0.3 * m.pulse(wh, 14), flag: "European Union" },
          "United States of America": { fill: US_FILL, k: m.lerp([ne, ne + 10], [0, 1]), trace: m.lerp([ne, ne + 20], [0, 1]), flag: m.t > un ? "United States of America" : undefined } }}>
          <BorderRun k={run} />
          <On at={[-96, 49]} draw={(x, y) => <Sign x={x} y={y - 80} text="LONGEST BORDER" w={560} h={110} size={52} color="#f6e2a8" k={m.pop(bo)} hit={bo + 8} />} />
        </AMap>
      </View>
    </Stage>
  );
};

const BorderRun: React.FC<{ k: number }> = ({ k }) => {
  if (k <= 0) return null;
  const n = Math.max(2, Math.round(LINE.length * k));
  return (
    <>{LINE.slice(0, n - 1).map((a, i) => <On key={i} at={a} draw={(x1, y1) => <On at={LINE[i + 1]!} draw={(x2, y2) => (
      <g><line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1d1a2b" strokeWidth={22} strokeLinecap="round" /><line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ffd84a" strokeWidth={14} strokeLinecap="round" /></g>
    )} />} />)}</>
  );
};
export default Border;
