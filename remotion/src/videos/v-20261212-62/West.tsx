// "आज के पाकिस्तान के भी पार, पहाड़ों से होकर कंधार तक।" The ochre edge reaches today's India's western border on "आज",
// Pakistan shows its flag as the edge rolls over the Indus on "पाकिस्तान", rolls past Pakistan's western edge on "पार",
// snow-capped ridges of the Sulaiman and the Hindu Kush rise one after another as the front climbs over them on "पहाड़ों",
// and the camera follows the front west until a pin drops on Kandahar and the edge stops there on "कंधार". Pakistan's
// flag shows on its word and fades back to plain land once the empire has rolled past it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion, shade } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { MapLabel, MapPin } from "../../flat/map";
import { Neighbour } from "../../flat/india";
import { Empire, F, KANDAHAR, Map, OnMap, dirs, lerpFrame } from "./props";

// ridges between the Indus and Kandahar (never on Kandahar itself), east to west in the order the front climbs them
const RIDGES: { at: [number, number]; w: number; h: number }[] = [
  { at: [70.2, 31.2], w: 120, h: 120 }, { at: [69.6, 30.0], w: 110, h: 100 }, { at: [70.6, 32.6], w: 120, h: 110 },
  { at: [69.0, 34.6], w: 150, h: 150 }, { at: [67.4, 34.9], w: 140, h: 130 }, { at: [71.2, 35.3], w: 140, h: 140 },
];

const Ridge: React.FC<{ x: number; y: number; w: number; h: number; k: number }> = ({ x, y, w, h, k }) => {
  if (k <= 0) return null;
  const hh = h * k, c = "#8d6e4c";
  return (
    <g>
      <ellipse cx={x} cy={y + 6} rx={w * 0.55} ry={14} fill={INK} opacity={0.22 * Math.min(1, k)} />
      <path d={`M ${x - w / 2} ${y} L ${x - w * 0.12} ${y - hh} L ${x + w * 0.05} ${y - hh * 0.72} L ${x + w * 0.2} ${y - hh * 0.92} L ${x + w / 2} ${y} Z`} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${x - w * 0.12} ${y - hh} L ${x + w * 0.05} ${y - hh * 0.72} L ${x + w / 2} ${y} L ${x + w * 0.12} ${y} Z`} fill={shade(c, -0.22)} opacity={0.8} />
      <path d={`M ${x - w * 0.24} ${y - hh * 0.66} L ${x - w * 0.12} ${y - hh} L ${x + w * 0.0} ${y - hh * 0.78} L ${x - w * 0.06} ${y - hh * 0.7} Z`} fill="#ffffff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

const West: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const aa = m.at("aaj", 0), pk = m.at("pakistan", 10), pr = m.at("paar", 24), ph = m.at("pahadon", 32), ka = m.at("kandhar", 50);
  // the camera follows the front: on India's western border, over Pakistan, then landing on Kandahar and holding
  const frame = lerpFrame({ center: [72, 26.5], scale: 2300 }, { center: [69.5, 29.5], scale: 2700 }, m.lerp([aa, pr + 4], [0, 1]));
  const land = lerpFrame(frame, { center: [67.2, 31.4], scale: 3300 }, m.lerp([ph + 4, ka + 8], [0, 1]));
  const w = m.lerp([aa - 4, pk + 6], [0.15, 0.35]) + m.lerp([pr - 2, ka + 4], [0, 0.4]);
  const flagK = m.lerp([pk, pk + 10], [0, 1]) * (1 - m.lerp([pr + 4, ph + 12], [0, 0.75]));
  return (
    <Stage p={p} bg="#1d3a52" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(ka + 4, 10)}>
        <Map frame={land}>
          <Neighbour name="Pakistan" fill="#2f7a4a" flag="Pakistan" k={m.lerp([pk - 2, pk + 8], [0, 1]) * (1 - m.lerp([ph, ka], [0, 0.5]))} flagK={flagK} lift={m.pulse(pk + 6, 10)} />
          <Empire reach={dirs(0.4, 0.4, w, 0.25 + w * 0.3)} o={0.95} />
          {RIDGES.map((r, i) => (
            <OnMap key={i} at={r.at}>{(x, y) => <Ridge x={x} y={y} w={r.w} h={r.h} k={m.pop(ph - 4 + i * 4, 12)} />}</OnMap>
          ))}
          <MapPin at={KANDAHAR} k={m.pop(ka, 12)} color="#d8432f" hit={ka + 14} r={30} />
          <MapLabel at={KANDAHAR} text="कंधार" size={64} k={m.pop(ka + 4, 12)} dy={-110} hit={ka + 14} />
        </Map>
      </View>
    </Stage>
  );
};

export default West;
