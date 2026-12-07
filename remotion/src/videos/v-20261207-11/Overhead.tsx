// "So who is nearest? Sometimes not anyone at sea, but the crew of the space station overhead." Point Nemo from
// above: on "nearest" a far ship's tiny crew wave at the frame's edge; on "Sometimes" the ship sails off; on "sea" the
// empty ring round the pin pulses; on "space" the station's orbit line draws across; on "station" the space station
// glides in as the camera closes; on "overhead" it passes right over the pin; on "crew" two astronauts wave.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { SpaceStation } from "../../flat/space";
import { CLOSE, Freighter, GeoLine, MID, NEMO, NIGHT, NMap, NemoPin, On, R, camMix, circle } from "./props";


const Overhead: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ne = m.at("nearest", 6), so = m.at("people", 20), se = m.at("sea", 40), sp = m.at("space", 60), st = m.at("station", 72), ov = m.at("overhead", 88), cr = m.at("crew", 80);
  const cam = camMix(MID, CLOSE, m.lerp([st, st + 30], [0, 0.6]));
  const orbit = m.lerp([sp, sp + 18], [0, 1]);
  const k = m.lerp([sp, m.end + 20], [0, 1]);
  const sx = -260 + 1500 * k, sy = 1250 - 950 * k;
  return (
    <Stage p={p} bg={NIGHT} vignette={0.45}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <NMap cam={cam}>
          <GeoLine pts={circle(NEMO, R * 0.15)} color="#ffd84a" width={12 + 6 * m.pulse(se, 14)} dash="24 16" />
          <On at={NEMO} draw={(x, y) => <NemoPin x={x} y={y} k={1} t={m.t} glow={m.pulse(se, 14)} />} />
        </NMap>
      </View>
      <Freighter x={300 - 120 * m.lerp([so, m.end], [0, 1])} y={430} s={300} t={m.t} dir={-1} k={m.pop(ne - 6)} crew={m.lerp([ne, ne + 8], [0, 1])} />
      {orbit > 0 ? <path d={`M -100 1360 Q 540 900 1180 120`} fill="none" stroke="#ffffff" strokeWidth={8} strokeDasharray={`${2400 * orbit} 4000`} opacity={0.75} /> : null}
      {m.t > sp - 4 ? <Alive x={sx} y={sy} hit={ov} idle={0}><SpaceStation x={sx} y={sy} w={480} rot={-35} t={m.t} crew={m.lerp([cr, cr + 10], [0, 1])} /></Alive> : null}
    </Stage>
  );
};
export default Overhead;
