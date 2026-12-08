// Hook: "Russia has {fact2} time zones, and one country has even more." Frame 0: Russia big in its flag over the
// coloured world; it traces on "Russia", a clock per time zone pops along it (the count read from params.fig), the
// sign drops with the count on "zones", the camera pulls back on "country" and a question mark drops over the rest.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Sign } from "../../flat/life";
import { TexturedTerritory } from "../../flat/texture";
import { Clock, On, QMark, SEA, TZMap, camMix, dataOf, figOf } from "./props";

export const RUSSIA = { center: [104, 52] as [number, number], scale: 390 };
const WIDE = { center: [60, 30] as [number, number], scale: 230 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p), fig = figOf(p);
  const ru = m.at("russia", 2), ti = m.at("time", 12), zo = m.at("zones", 22), co = m.at("country", 40), ev = m.at("even", 55), mo = m.at("more", 64);
  const cam = camMix(RUSSIA, WIDE, m.lerp([co, co + 26], [0, 1]));
  const n = Math.max(1, Math.min(14, parseInt(fig.zones ?? "", 10) || 1));
  const lons = Array.from({ length: n }, (_, i) => 32 + (i * (172 - 32)) / Math.max(1, n - 1));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <TZMap w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale} data={d} hit={mo}
          flagged={{ Russia: { flag: "Russia", trace: m.lerp([ru, ru + 24], [0, 1]), lift: 0.3 + 0.3 * m.pulse(zo, 16) } }}>
          <TexturedTerritory name="Russia" detail="110m" at={ru} dur={22} color="#ffd84a" opacity={0.25} hit={zo} />
          {lons.map((lon, i) => (
            <On key={i} at={[lon, 64 - 6 * Math.sin((i / Math.max(1, n - 1)) * Math.PI)]} draw={(x, y) => (
              <Clock x={x} y={y} r={34} t={m.t} seed={`c${i}`} k={m.pop(ti + (i * (zo - ti + 6)) / n)} hit={zo} />
            )} />
          ))}
          <MapLabel at={[96, 52]} text="RUSSIA" size={60} hit={ru} />
          <On at={[100, 72]} draw={(x, y) => (
            <Sign x={Math.min(Math.max(x, 330), 760)} y={Math.max(y - 120, 380)} text={`${fig.zones ?? ""} TIME ZONES`} size={60} w={560} h={120} pole={140} k={m.pop(zo - 2)} hit={zo + 8} />
          )} />
          <On at={[20, 10]} draw={(x, y) => <QMark x={Math.min(Math.max(x, 200), 880)} y={Math.min(y, 1250)} size={220} k={m.pop(ev - 3)} hit={mo} t={m.t} />} />
        </TZMap>
      </View>
    </Stage>
  );
};
export default Hook;
