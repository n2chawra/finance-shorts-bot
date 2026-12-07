// "{fact2} में ये और बड़ा हुआ: कच्छ, सौराष्ट्र, मराठवाड़ा और विदर्भ जुड़े।" Wide on Bombay State; a second year tag slides in
// and the state swells on "बड़ा"; each region lights with its pin on its name; on "जुड़े" four arrows pull them in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AT, Arrow, Bombay, F, GJ_C, MH_C, MapView, OnMap, Patch, PlacePin, YearTag, lerpFrame } from "./props";

type Params = { fig?: { year?: string } };

const REG: { key: string; name: string; word: string; fb: number; color: string; side: 1 | -1 }[] = [
  { key: "kutch", name: "कच्छ", word: "kachchh", fb: 14, color: GJ_C, side: 1 },
  { key: "saurashtra", name: "सौराष्ट्र", word: "saurashtra", fb: 22, color: GJ_C, side: 1 },
  { key: "marathwada", name: "मराठवाड़ा", word: "marathwada", fb: 32, color: MH_C, side: -1 },
  { key: "vidarbha", name: "विदर्भ", word: "vidarbha", fb: 42, color: MH_C, side: -1 },
];

const Grow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const bd = m.at("bada", 6), md = m.at("marathwada", 32), jd = m.at("jude", 52);
  const frame = lerpFrame(lerpFrame(F.mumbai, F.west, m.lerp([0, 18], [0, 1])), F.both, m.lerp([md - 6, md + 18], [0, 0.6]) - m.lerp([jd, jd + 18], [0, 0.6]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(bd + 2, 8)}>
        <MapView frame={frame} dim={0.5}>
          <Bombay lift={0.3 + 0.5 * m.pulse(bd + 4, 14) + 0.4 * m.pulse(jd + 10, 12)} />
          {REG.map((r) => {
            const at = m.at(r.word, r.fb);
            const pull = m.lerp([jd, jd + 14], [0, 1]);
            return (
              <OnMap key={r.key} at={AT[r.key]!}>{(x, y) => (
                <g>
                  <Patch x={x} y={y} r={90} k={m.pop(at, 10) * (1 - 0.6 * pull)} fill={r.color} />
                  <OnMap at={[73.8, 21.0]}>{(cx, cy) => <Arrow x1={x} y1={y} x2={x + (cx - x) * 0.45} y2={y + (cy - y) * 0.45} k={m.lerp([jd, jd + 12], [0, 1]) * (1 - m.lerp([m.end - 8, m.end], [0, 1]))} color={r.color} />}</OnMap>
                </g>
              )}</OnMap>
            );
          })}
          {REG.map((r) => <PlacePin key={`p${r.key}`} at={AT[r.key]!} k={m.pop(m.at(r.word, r.fb) + 2, 10)} name={r.name} t={m.t} side={r.side} />)}
        </MapView>
      </View>
      <YearTag x={540 + (1 - Math.min(1, m.pop(bd, 10))) * 500} y={330} k={m.pop(bd, 10)} value={year} fill="#7a3fb0" />
    </Stage>
  );
};

export default Grow;
