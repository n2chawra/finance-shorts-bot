// "Polar sea or equator land: where would you rather live, if Earth stopped spinning?" The new world from space: on
// "Polar" the polar ocean flashes; on "sea" waves roll on it; on "equator" the land belt flashes; on "land" sand drifts
// across it; on "live" a YOU? pin hops between the two; on "stopped" the world starts turning back toward its old map,
// the picture the video opens on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { EMap, Equator, PolarSea, SEA, SEABED, SPACE, Nebula, Stars, WORLD, dryingSea } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const po = m.at("polar", 4), se = m.at("sea", 14), eq = m.at("equator", 30), la = m.at("land", 44), li = m.at("live", 70), st = m.at("stopped", 100);
  const back = m.lerp([st - 4, m.end], [0, 1]);
  const lon0 = -10 - 15 * (1 - back);
  const hop = m.t > li ? (Math.floor((m.t - li) / 12) % 2 ? 1 : 0) : 0;
  return (
    <Stage p={p} bg={SPACE} vignette={0.3}>
      <Nebula />
      <Stars />
      <View zoom={1.0 + m.wave(80, 0.01)}>
        <EMap f={{ center: [lon0 - 15 - 5 * back, 38 - 30 * (1 - back)], scale: 560 * (0.8 + 0.2 * back) }} lon0={lon0} sea={back > 0 ? dryingSea(1 - back) : SEABED}>
          <PolarSea north edge={48 + 30 * back} k={1 - back} t={m.t * (1 + m.pulse(se, 10))} lon0={lon0} />
          <PolarSea north={false} edge={-46 - 30 * back} k={1 - back} t={m.t} lon0={lon0} seed={5} />
          <Equator k={1 - back} lon0={lon0} w={10} glow={m.pulse(eq, 14) + m.pulse(la, 14)} color="#fff1b8" />
          <MapPin at={hop ? [-20, 62] : [-20, 5]} k={m.pop(li)} hit={li + hop * 12} color="#ffd84a" r={30} />
        </EMap>
      </View>
      <g opacity={m.pulse(po, 10) * 0.25}><rect x={0} y={700} width={1080} height={200} fill={SEA} /></g>
      <Sign x={540} y={470} text="YOU?" w={300} h={110} size={64} color="#f6e2a8" k={m.pop(li)} hit={st} />
    </Stage>
  );
};
export default Loop;
