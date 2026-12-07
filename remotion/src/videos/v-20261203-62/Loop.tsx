// Loop: "आप किस स्टेशन से बैठेंगे? पहला स्टॉप, मुंबई।" Every station board blinks in turn on "आप"; a ticket slides out on
// "बैठेंगे"; on "पहला" the camera glides south down the coast to Mumbai, and on "मुंबई" the train sits at Mumbai's pin with its
// lights on, as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { Board, COL, Skyline, DNH, GJ, MH, MapWith, Route, SCALE, STN, lerpF, on } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ap = m.at("aap", 2), ba = m.at("baithenge", 22), pe = m.at("pehla", 34), mu = m.at("mumbai4", 46);
  const glide = m.lerp([pe - 2, mu + 8], [0, 1]);
  const f = lerpF(on(72.8, 21.0, SCALE.coast * 1.05, 180), on(73.05, 19.25, SCALE.coast * 4.5, 100), glide);
  const tk = m.pop(ba, 12) * (1 - glide);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} done={[GJ, DNH]} cur={{ [MH]: { fill: COL[MH]!, lift: 0.3 } }}>
          <Route k={glide > 0.5 ? 0.02 : 1} ts={glide > 0.85 ? 1.1 : 0} t={m.t} lights={m.lerp([mu - 4, mu + 6], [0, 1])} />
          {glide < 0.4 ? STN.map((_, i) => (i % 3 === 0 || i === 11 ? <Board key={i} i={i} k={1 - glide * 2.5} size={44} flash={m.pulse(ap + i * 2, 6)} /> : null)) : null}
          <Skyline k={m.lerp([pe, pe + 16], [0, 1])} t={m.t} />
          <MapPin at={STN[0]!.at} k={1} r={30} />
        </MapWith>
      </View>
      {tk > 0 ? (
        <g transform={`translate(${760 - (1 - Math.min(1, tk)) * 300} 420) rotate(6)`}>
          <rect x={-180 + 8} y={-80 + 10} width={360} height={160} rx={14} fill={INK} opacity={0.35} />
          <rect x={-180} y={-80} width={360} height={160} rx={14} fill="#fff4dc" stroke={INK} strokeWidth={STROKE} strokeDasharray="0" />
          <line x1={80} y1={-80} x2={80} y2={80} stroke={INK} strokeWidth={4} strokeDasharray="10 8" />
          <Txt x={-50} y={0} size={56} fill={INK} weight={900}>टिकट</Txt>
          <Txt x={130} y={0} size={48} fill="#e8453c" weight={900}>?</Txt>
        </g>
      ) : null}
    </Stage>
  );
};
export default Loop;
