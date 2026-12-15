// Loop: "ये लकीर अरुणाचल से मिज़ोरम तक, कुल {fact5}। आप होते, तो किस तरफ़ सोते?" The chief's house shrinks into Longwa's pin
// as the camera pulls up on "लकीर"; the border's light runs from Arunachal on "अरुणाचल" down to Mizoram on "मिज़ोरम", each
// state lighting as it passes; the total sign drops on "कुल"; on "आप" the camera dives back to Longwa, the bed and the pot
// pop back either side of the line and bounce in turn on "तरफ़", so the last frame is the hook's first.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, motion } from "../../flat/kit";
import { At, C, LONGWA, LenSign, Longwa, MapBeat, Stretch, lit, mix, paramsOf, type Cam } from "./props";

const UP: Cam = { c: [95.21, 26.7], ppd: 900 };
const HALF: Cam = { c: [95.05, 26.4], ppd: 260 };
const BACK: Cam = { c: [94.8, 25.9], ppd: 140 };
const RUN: [string, [number, number]][] = [["Arunachal Pradesh", [28.4, 26.7]], ["Nagaland", [27.1, 25.1]], ["Manipur", [25.7, 23.8]], ["Mizoram", [24.4, 21.9]]];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig } = paramsOf(p);
  const lk = m.at("lakeer2", 4), ar = m.at("arunachal", 16), mz = m.at("mizoram", 34), ku = m.at("kul", 46), ap = m.at("aap", 90), ta = m.at("taraf", 110);
  const hs = 1 - m.lerp([0, lk + 14], [0, 1]);
  const run = (i: number) => m.lerp([ar + i * ((mz - ar) / 3), ar + i * ((mz - ar) / 3) + 12], [0, 1]);
  const back = m.lerp([ap, ap + 20], [0, 1]);
  // while the whole north-east is in frame Myanmar's flag dims onto a dark ground, so the caption never sits on its white star
  const wide = m.lerp([lk, lk + 24], [0, 1]) * (1 - m.lerp([ap, ap + 26], [0, 1]));
  return (
    <MapBeat p={p} keys={[[0, UP], [lk - 10, HALF, 22], [lk + 12, C.ne, 34], [ap - 6, BACK, 22], [ap + 14, C.hook0, 30]]}
      flagK={() => 0.55 - 0.3 * wide}
      nfill={() => mix("#e8d9a8", "#4f7d58", wide)} border={() => 1} glow={() => m.pulse(ku + 6, 12)}
      states={() => Object.fromEntries(RUN.filter((_, i) => i === 1 || Math.min(1, run(i)) * (1 - back) > 0.01).map(([st]) => [st, RUN.findIndex(([n]) => n === st)] as const).map(([st, i]) => [st, { ...lit(st, i === 1 ? 1 : Math.min(1, run(i)) * (1 - back)), lift: 0.35 * m.pulse(ar + i * ((mz - ar) / 3) + 8, 12) }]))}>
      {() => (
        <g>
          {RUN.map(([st, lat], i) => <Stretch key={st} state={st} lat={lat} k={run(i)} color="#fff6b0" width={14 + 6 * m.pulse(ku + 6, 12)} />)}
          <At at={[95.0, 25.2]}>{(x, y) => <LenSign x={x} y={y} text={fig.total ?? ""} k={m.pop(ku - 2, 9)} hit={ku + 8} out={ap} dx={-80} dy={-280} fs={84} />}</At>
          <Longwa m={m} name="" pinK={1} hit={ap + 4} s={1.35}
            bedK={m.pop(ap + 4, 9)} bedHit={ta + 2} potK={m.pop(ap + 9, 9)} potHit={ta + 9} />
          <At at={LONGWA}>{(x, y) => hs > 0.02 ? (
            <g transform={`translate(${x} ${y}) scale(${1.6 * hs})`} opacity={Math.min(1, hs * 3)}>
              <rect x={-150} y={-90} width={300} height={90} fill="#c9a36b" stroke={INK} strokeWidth={STROKE} />
              <path d="M-190 -80 L0 -230 L190 -80 Z" fill="#d8b25a" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
              <rect x={-26} y={-70} width={52} height={70} fill="#5a3a1e" stroke={INK} strokeWidth={4} />
              <line x1={0} y1={-240} x2={0} y2={40} stroke="#ffd84a" strokeWidth={10} strokeDasharray="18 12" />
            </g>
          ) : null}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Loop;
