// Hook: "अमेरिका में भारतीय सबसे ज़्यादा, पर पासपोर्ट में नहीं।" Frame 0 is already the USA lit blue with its crowd of little
// Indian figures dropping in and more walking in on an arc from India's side; the crowd swells on "अमेरिका"; the gold
// 'नंबर वन' crown lands on it on "ज़्यादा,"; a big Indian passport flips open over it on "पासपोर्ट"; on "नहीं।" a red cross
// strikes the passport, the crown cracks and tips off, and the camera pulls back with a '?' rising.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, CITY, Crown, PassportStack, fromPpd, FlightArc, PassCrowd, Passport, Quest, Strike, Travellers, W, WorldBeat, noPans, paramsOf } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const am = m.at("america", 12), zy = m.at("zyada", 53), pa = m.at("passport", 78), na = m.at("nahin", 96);
  // frame 0 flashes forward (under half a second) to the saudi beat: Saudi Arabia lit with its tall stack of Indian passports
  if (m.t < 12) {
    return (
      <WorldBeat p={noPans(p)} keys={[[0, fromPpd([47.0, 24.2], 64)]]} colors={() => ({ "Saudi Arabia": { fill: "#2fb57a", lift: 0.3 } })}>
        {() => <At at={CITY.Riyadh!}>{(x, y) => <PassportStack x={x} y={y + 300} h={700} k={1} w={170} t={m.t + 40} hit={2} />}</At>}
      </WorldBeat>
    );
  }
  return (
    <WorldBeat p={noPans(p)} keys={[[0, { c: [-96, 37.5], s: 1400 }], [am + 6, W.usaClose, 30], ["zyada", W.usaClose, 30], ["nahin", W.usaWide, 26]]}
      colors={() => ({ "United States of America": { fill: "#3d8bd9", trace: m.lerp([0, am + 18], [0.35, 1]), lift: 0.2 + 0.35 * m.pulse(am + 6, 14) } })}>
      {() => (
        <At at={CITY.USA!}>{(x, y) => (
          <g>
            <FlightArc a={[1180, y - 520]} b={[x + 230, y + 20]} k={m.lerp([0, am + 10], [0.5, 1])} bend={-160} color="#ffb35c" w={12} />
            <Travellers a={[1180, y - 520]} b={[x + 230, y + 20]} from={-60} t={m.t} n={6} speed={54} bend={-160} s={1.4} />
            <PassCrowd x={x} y={y + 70} t={m.t} n={14} kept={14} from={-50} s={1.9 + 0.35 * m.lerp([zy - 3, zy + 27], [0, 1], (u) => 0.5 - 0.5 * Math.cos(Math.PI * u)) - 0.35 * m.lerp([na - 3, na + 23], [0, 1], (u) => 0.5 - 0.5 * Math.cos(Math.PI * u))} gap={54} cheer={am - 2} />
            <Crown x={x} y={y - 290} text={labels.one ?? ""} k={1} tip={m.lerp([na + 6, na + 26], [0, 1])} t={m.t} hit={zy + 2} />
            <Passport x={x + 190} y={y - 500} w={220} open={m.lerp([pa, pa + 14], [0, 1])} k={1} hit={pa + 12} t={m.t} />
            <Strike x={x + 190} y={y - 500} r={115} k={m.lerp([na, na + 10], [0, 1])} t={m.t} />
            <Quest x={800} y={430} k={1} t={m.t} size={170} text={labels.q ?? "?"} hit={na + 16} />
          </g>
        )}</At>
      )}
    </WorldBeat>
  );
};
export default Hook;
