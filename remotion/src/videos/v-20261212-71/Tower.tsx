// Tower: "हर मोबाइल टावर, जुड़ते हर फ़ोन को इस लिस्ट से मिलाता है।"
// A rooftop mast over the night city, the whole mast and the lit windows in one wide shot: "टावर,": the antennas
// pulse and rings spread; "जुड़ते": a glowing bead with a short trail rises from each lit window to the mast, one after
// another; "फ़ोन": each bead carries its digit line; arrived beads circle the antennas, waiting; "मिलाता": the camera
// has eased up to the antennas and the beads are checked one by one: each flashes green with its digits and drops
// back to its window (connected).
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bead, DigitLine, TOWER, WINDOWS } from "../../three/daylight/imei";
import type { V3 } from "../../three/daylight/stage";
import { arc, camAt, k01, lerp3, Roof } from "./props";

const CYAN = "#7ff3ff";
const GREEN = "#5cff8a";

const Tower: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tw = m.at("टावर,", 4);
  const join = m.at("जुड़ते", 20);
  const ph = m.at("फ़ोन", 30);
  const match = m.at("मिलाता", 56);
  const ant = TOWER.ant;
  const pose = camAt(f, [
    { at: 0, pos: [9, 5, 10], look: [-0.5, 4.5, -6], fov: 50 },
    { at: join, pos: [7.5, 6, 8], look: [-0.5, 5.2, -5], fov: 48 },
    { at: match - 10, pos: [4.5, 8.6, 4.2], look: [0, 7.9, -2.5], fov: 46 },
  ], 26);
  const travel = 24;
  return (
    <Roof f={f} pose={pose} pulse={f >= tw ? (f - tw) % 50 : -1}>
      <Punch f={f} hit={match} at={ant} amt={0.05}>{WINDOWS.map((w, i) => {
        const start = join + i * 4;
        if (f < start) return null;
        const k = k01(f, start, travel);
        // waiting: a slow orbit round the antennas
        const a = i * 0.8 + (f - start - travel) * 0.06;
        const orbit: V3 = [ant[0] + Math.sin(a) * 1.1, ant[1] - 0.3 + 0.15 * Math.sin(a * 1.7), ant[2] + Math.cos(a) * 1.1];
        const checked = match + i * 2;
        const ok = f >= checked;
        const down = k01(f, checked + 6, 18);
        const flash = ok ? Math.max(0, 1 - (f - checked) / 10) : 0;
        let at: V3;
        if (k < 1) at = arc(w, orbit, k, 1.5);
        else if (!ok || down <= 0) at = orbit;
        else at = arc(orbit, w, down, 0.6);
        const trail = k < 1 ? [0.06, 0.12, 0.18].map((d) => arc(w, orbit, Math.max(0, k - d), 1.5)) : [];
        const color = ok ? GREEN : CYAN;
        if (down >= 1) return null;
        return (
          <group key={i}>
            {trail.map((t, j) => <Bead key={j} at={t} r={0.45 - j * 0.1} color={CYAN} k={0.5 - j * 0.14} />)}
            <Bead at={at} r={0.7 + 0.6 * flash} color={color} />
            {f > ph && <DigitLine at={[at[0], at[1] + 0.6, at[2]]} w={1.6} k={ok ? 1 - down : 0.9} seed={`ph${i}`} color={color} />}
          </group>
        );
      })}</Punch>
    </Roof>
  );
};
export default Tower;
