// Tower: "हर मोबाइल टावर, जुड़ते हर फ़ोन को इस लिस्ट से मिलाता है।"
// A rooftop mast over the night city: "टावर,": the antennas pulse, rings spread; "जुड़ते": beads rise from the windows
// to the tower; "फ़ोन": each bead carries a short digit line; "मिलाता": each arrives, is checked, and passes green.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bead, DigitLine, TOWER, WINDOWS } from "../../three/daylight/imei";
import { camAt, k01, lerp3, Roof } from "./props";

const Tower: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tw = m.at("टावर,", 4);
  const join = m.at("जुड़ते", 20);
  const ph = m.at("फ़ोन", 30);
  const match = m.at("मिलाता", 56);
  const ant = TOWER.ant;
  const pose = camAt(f, [
    { at: 0, pos: [7, 3.5, 9], look: [0, 5, -3], fov: 46 },
    { at: join, pos: [5, 5.5, 5], look: [-1, 5, -6], fov: 44 },
    { at: match, pos: [2.2, 8.6, 1.4], look: [ant[0], ant[1], ant[2]], fov: 40 },
  ], 16);
  return (
    <Roof f={f} pose={pose} pulse={f >= tw ? (f - tw) % 50 : -1}>
      <Punch f={f} hit={match} at={ant} amt={0.08}>{WINDOWS.map((w, i) => {
        const start = join + i * 5;
        const k = k01(f, start, 26);
        if (k <= 0) return null;
        const arrived = k >= 1;
        const at = lerp3(w, ant, k);
        const pass = arrived ? Math.max(0, 1 - (f - start - 26) / 18) : 0;
        const green = f >= match - 4;
        return (
          <group key={i}>
            {!arrived && <Bead at={at} r={0.5} color="#7ff3ff" />}
            {!arrived && f > ph && <DigitLine at={[at[0], at[1] + 0.45, at[2]]} w={1.4} k={0.9} seed={`ph${i}`} />}
            {arrived && pass > 0 && <Bead at={ant} r={0.9 * pass + 0.3} color={green ? "#5cff8a" : "#7ff3ff"} k={pass} />}
          </group>
        );
      })}</Punch>
      {f >= match && [0, 1, 2].map((j) => {
        const r = f - match - j * 10;
        return r > 0 && r < 30 ? <Bead key={j} at={[ant[0] + (j - 1) * 0.6, ant[1] + 0.8, ant[2] + 0.6]} r={0.35} color="#5cff8a" k={1 - r / 30} /> : null;
      })}
    </Roof>
  );
};
export default Tower;
