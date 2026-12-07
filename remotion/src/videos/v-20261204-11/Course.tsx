// "On his map, a straight line is a steady compass course, so a ship can follow it without ever turning." The open
// Atlantic on Mercator's map; a ruler lays a straight line from Lisbon to the Caribbean on "straight"; a compass rose
// drops on it, its needle fixed on one bearing; the ship sails the line end to end, the camera riding with it, and on
// "turning" it arrives with the needle never having moved.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { ATL, At, Compass, GOLD, GeoMap, LISBON, SAN_JUAN, SEA, Ship, between, mix } from "./props";

const Course: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const mp = m.at("map", 2), st = m.at("straight", 10), co = m.at("compass", 30), sh = m.at("ship", 56), fo = m.at("follow", 66), tu = m.at("turning", 96);
  const line = m.lerp([st, st + 18], [0, 1]);
  const go = m.lerp([sh, tu + 8], [0, 1]);
  const camA = { center: [-30, 30] as [number, number], scale: 440 };
  const cam = between(camA, { center: [mix(-22, -55, go), mix(34, 22, go)], scale: 560 }, m.lerp([fo - 6, fo + 14], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.01)} cy={960}>
        <GeoMap cam={m.t < mp + 4 ? ATL : cam}>
          <MapPin at={LISBON} k={m.pop(st - 6)} />
          <MapPin at={SAN_JUAN} k={m.pop(st + 14)} />
          <MapLabel at={[-8, 42.5]} text="LISBON" size={46} k={m.pop(st - 3)} />
          <MapLabel at={[-66, 14]} text="CARIBBEAN" size={46} k={m.pop(st + 16)} />
          <At ll={LISBON}>{(x1, y1) => <At ll={SAN_JUAN}>{(x2, y2) => {
            const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
            const bx = mix(x1, x2, go), by = mix(y1, y2, go);
            return (
              <g>
                {line > 0 ? <line x1={x1} y1={y1} x2={mix(x1, x2, line)} y2={mix(y1, y2, line)} stroke={GOLD} strokeWidth={12} strokeDasharray="34 18" strokeLinecap="round" /> : null}
                {line > 0 && line < 1 ? <rect x={mix(x1, x2, line) - 40} y={mix(y1, y2, line) - 22} width={260} height={44} fill="#e8c27a" stroke="#1d1a2b" strokeWidth={4} transform={`rotate(${ang} ${mix(x1, x2, line)} ${mix(y1, y2, line)})`} /> : null}
                {go > 0 ? <Ship x={bx} y={by - 10} s={1.05} t={m.t} a={ang} /> : null}
                <Compass x={mix(x1, x2, 0.5)} y={mix(y1, y2, 0.5) - 260} r={110} deg={ang + 90 + m.wave(40, 1.5)} k={m.pop(co)} />
              </g>
            );
          }}</At>}</At>
        </GeoMap>
      </View>
    </Stage>
  );
};
export default Course;
