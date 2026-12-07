// Hook: "If Earth stopped spinning, would your country still be dry land?" The whole world hangs in space, turning
// (its central meridian sliding by), spin streaks over the top. On "Earth" the rim glows; on "stopped" the turning
// jolts to a halt with a flash and the streaks snap off; on "country" question pins drop on every continent and the
// camera moves in; on "dry" the oceans shiver.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Sign, Stage, View, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { ATLANTIC_F, EMap, Nebula, PolarSea, SPACE, Stars, mixF } from "./props";

const PINS: [number, number][] = [[-100, 40], [15, 47], [-5, 20], [-55, -10], [25, 2], [-75, 8]];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ea = m.at("earth", 4), st = m.at("stopped", 20), co = m.at("country", 50), dr = m.at("dry", 70);
  const spin = m.t < st ? m.t * 2.2 : st * 2.2 + 6 * (1 - Math.exp(-(m.t - st) / 4));
  const lon0 = -10 - spin;
  const f = mixF(ATLANTIC_F, { center: [-30, 45], scale: 640 }, m.lerp([co, m.end], [0, 1]));
  const streak = m.t < st ? 1 : Math.max(0, 1 - (m.t - st) / 6);
  return (
    <Stage p={p} bg={SPACE} vignette={0.3}>
      <Nebula />
      <Stars />
      <View zoom={1.0 + m.wave(90, 0.01) + 0.03 * m.pulse(st, 6)}>
        <g transform={`translate(${m.wave(3, 4 * m.pulse(dr + 6, 14))} 0)`}>
          <EMap f={{ center: [lon0 + f.center[0] + 10, f.center[1]], scale: f.scale }} lon0={lon0}>
            <PolarSea north edge={50} k={0.3 + 0.15 * m.lerp([st, st + 20], [0, 1]) + 0.15 * m.lerp([dr, m.end], [0, 1])} t={m.t * (1 + 2 * m.pulse(st + 4, 12))} lon0={lon0} />
            {PINS.map((ll, i) => <MapPin key={i} at={ll} k={m.pop(co + i * 3)} hit={dr} color="#ffd84a" r={26} />)}
          </EMap>
        </g>
        <g opacity={streak} data-probe="skip">
          {[0, 1, 2].map((i) => <path key={i} d={`M ${120 + ((m.t * 9 + i * 300) % 900)} ${560 + i * 30} q 120 -40 240 0`} fill="none" stroke="#bfe6ff" strokeWidth={8} strokeLinecap="round" opacity={0.7} />)}
        </g>
        <g opacity={m.pulse(ea, 10) * 0.5}><ellipse cx={540} cy={960} rx={500} ry={270} fill="none" stroke="#bfe6ff" strokeWidth={30} /></g>
      </View>
      <Sign x={540} y={470} text="YOUR COUNTRY?" w={560} h={110} size={60} color="#f6e2a8" k={m.pop(co)} hit={dr} />
      <Flash k={m.pulse(st, 5) * 0.4} />
    </Stage>
  );
};
export default Hook;
