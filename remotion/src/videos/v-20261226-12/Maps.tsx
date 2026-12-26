// "Most world maps cut the Pacific in half at their edges": a classroom world map centred on Europe, the Pacific's two
// halves glowing at the left and right edges, scissor lines down each edge on "half"; on "edges" the map rolls round
// (its central meridian turning to the date line) until the whole Pacific sits in the middle on "whole".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, INK, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { MapLabel, WorldMap } from "../../flat/map";
import { SEA } from "./Pacific";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const ease = (v: number) => { const x = clamp01(v); return x * x * x * (x * (6 * x - 15) + 10); };

const Maps: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const W = p.tl.width;
  const no = m.at("no", 0), maps = m.at("maps", 8), cut = m.at("cut", 20), half = m.at("half", 30), edges = m.at("edges", 40), whole = m.at("whole", 60);
  const unroll = 0.12 + 0.88 * ease(m.lerp([Math.min(0, no), maps + 10], [0, 1]));
  const roll = m.lerp([edges, whole + 6], [0, 1]);
  const e = roll * roll * (3 - 2 * roll);
  const lon0 = -160 * e;
  const glow = m.lerp([cut, cut + 10], [0, 1]) * (1 - e);
  const scis = m.lerp([half - 4, half + 12], [0, 1]) * (1 - e);
  // the map fills the frame's width; the teacher is small beside it, under its left end
  const mapW = W - 40, mapH = 600, left = 20, top = 400;
  // the camera: wide on the wall; on "cut" it pushes in on the map's left edge, on "half" it slides to the right edge (the
  // two halves, one each), on "edges" it eases back out and lands framing the whole map while it rolls round
  const k1 = ease(m.lerp([cut - 16, cut + 30], [0, 1])), k2 = ease(m.lerp([half - 6, half + 26], [0, 1])), k3 = ease(m.lerp([edges - 2, edges + 36], [0, 1]));
  const zoom = 1 + 0.45 * k1 - 0.45 * k3;
  const cx = 540 - 250 * k1 + 500 * k2 - 250 * k3;
  const cy = 900 - 190 * k1 + 60 * k3;
  const sway = Math.sin(m.t / 26) * 0.5 * unroll;
  return (
    <Stage p={p} bg="#e9d9b8" vignette={0.2}>
      <View zoom={zoom + m.wave(120, 0.006)} cx={cx} cy={cy}>
        {/* the classroom wall, a skirting board and the map hanging on its rail */}
        <rect x={-400} y={-400} width={W + 800} height={2800} fill="#e9d9b8" />
        <rect x={-400} y={1640} width={W + 800} height={40} fill="#c8a878" stroke={INK} strokeWidth={4} />
        <rect x={0} y={top - 56} width={W} height={36} rx={14} fill="#7a5a3a" stroke={INK} strokeWidth={5} />
        <g transform={`rotate(${sway} ${W / 2} ${top - 40})`}>
          <g transform={`translate(0 ${top}) scale(1 ${unroll}) translate(0 ${-top})`}>
            <rect x={left} y={top} width={mapW} height={mapH} fill={SEA} stroke={INK} strokeWidth={6} />
            <svg x={left} y={top} width={mapW} height={mapH} viewBox={`0 0 ${mapW} ${mapH}`}>
              <WorldMap w={mapW} h={mapH} kind="world" lon0={lon0} look="vintage" political={0.5} sea={SEA} detail="110m" pad={6}>
                <MapLabel at={[-150, -8]} text="PACIFIC" size={72} fill="#ffffff" k={clamp01(e * 1.4)} hit={whole} />
              </WorldMap>
              {glow > 0 ? <g>
                <Glow x={40} y={mapH / 2} r={190} color="#bff4ff" o={0.8 * glow * (0.85 + 0.15 * Math.sin(m.t / 5))} />
                <Glow x={mapW - 40} y={mapH / 2} r={190} color="#bff4ff" o={0.8 * glow * (0.85 + 0.15 * Math.sin(m.t / 5 + 1))} />
              </g> : null}
              {scis > 0 ? <g stroke="#e8453c" strokeWidth={10} strokeDasharray="24 14" strokeLinecap="round">
                <line x1={10} y1={0} x2={10} y2={mapH * scis} />
                <line x1={mapW - 10} y1={0} x2={mapW - 10} y2={mapH * scis} />
              </g> : null}
            </svg>
            {/* the bottom bar of the roll weighs the map down */}
            <rect x={left - 10} y={top + mapH - 6} width={mapW + 20} height={24} rx={12} fill="#7a5a3a" stroke={INK} strokeWidth={5} />
          </g>
        </g>
        {/* a desk globe at the right turns steadily: the round world no flat map can show whole */}
        <g opacity={m.pop(maps)}>
          <rect x={790} y={1430} width={180} height={26} rx={10} fill="#7a5a3a" stroke={INK} strokeWidth={5} />
          <path d={`M880,1430 L880,1390`} stroke={INK} strokeWidth={10} />
          <path d={`M745,1250 A140,140 0 0 0 1010,1300`} fill="none" stroke="#c8963c" strokeWidth={12} strokeLinecap="round" />
          <svg x={740} y={1110} width={280} height={280} viewBox="0 0 280 280">
            <WorldMap w={280} h={280} kind="globe" center={[-160 + m.t * 1.2, 10]} scale={128} look="vintage" political={0.3} sea={SEA} detail="110m" />
          </svg>
        </g>
        {/* a small teacher under the map's left end points up at the cut edge, then grins at the whole ocean */}
        <Alive x={120} y={1500} k={m.pop(maps)} hit={half} seed="teacher" shadow={50}>
          <Char x={120} y={1500 + m.wave(64, 3)} s={150} outfit="shirt" face={m.t >= whole ? "grin" : m.t >= cut ? "smirk" : "neutral"}
            talk={m.t >= cut && m.t < whole ? 0.5 + 0.5 * Math.sin(m.t / 2.4) : 0}
            armR={[150 * m.lerp([cut - 2, cut + 10], [0.3, 1]), m.t >= whole ? 60 : 135]} />
        </Alive>
        <Alive x={640} y={top + mapH + 110} k={m.pop(whole)} hit={whole} seed="whole">
          <text x={640} y={top + mapH + 130} fontFamily="Poppins" fontWeight={900} fontSize={66} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={12} paintOrder="stroke">THE WHOLE PACIFIC</text>
        </Alive>
      </View>
    </Stage>
  );
};
export default Maps;
