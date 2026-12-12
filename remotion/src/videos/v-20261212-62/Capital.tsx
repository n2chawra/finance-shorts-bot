// "राजधानी पाटलिपुत्र, यानी आज का पटना, बिहार में।" A walled city of wooden palisades rises on the Ganga's bank under a
// मौर्य साम्राज्य banner on "राजधानी", the पाटलिपुत्र board drops on "पाटलिपुत्र", flips to पटना on "यानी" as the camera
// eases back, the pin ripples on "पटना", then on "बिहार" the whole city shrinks into a medallion that lands on Patna's pin
// on the map (the camera pulling out of the city onto the map) and Bihar is traced. Birds cross the sky and a boat
// drifts down the Ganga so the city lives while it stands.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Glow, INK, STROKE, Stage, Txt, View, motion, rng } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Flock } from "../../flat/nature";
import { MapPin } from "../../flat/map";
import { F, GOLD, Map, OCHRE, OCHRE_D, PATNA, Tag } from "./props";

const City: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const r = rng("pataliputra");
  const posts = Array.from({ length: 34 }, (_, i) => ({ x: 90 + i * 27, h: 120 + r() * 30 }));
  const rise = Math.min(1, k);
  return (
    <g>
      {/* the Ganga: a wide river across the lower frame, its ripples drifting */}
      <path d="M -100 1180 C 200 1120 520 1260 800 1190 S 1200 1150 1300 1170 L 1300 1460 L -100 1460 Z" fill="#4f8fb8" />
      {Array.from({ length: 18 }, (_, i) => (
        <path key={i} data-probe="skip" d={`M ${((i * 173 + t * 2) % 1300) - 100} ${1240 + (i % 4) * 50} q 20 -10 40 0 q 20 10 40 0`} fill="none" stroke="#a9d3ee" strokeWidth={5} strokeLinecap="round" />
      ))}
      <path d="M -100 1460 L 1300 1460 L 1300 2000 L -100 2000 Z" fill="#c8b07a" />
      {/* the walled city on the bank */}
      <g transform={`translate(0 ${(1 - rise) * 260})`} opacity={rise}>
        <rect x={60} y={900} width={960} height={260} fill="#a7763f" />
        {posts.map((q, i) => <path key={i} d={`M ${q.x} 1160 L ${q.x} ${1160 - q.h} L ${q.x + 12} ${1160 - q.h - 18} L ${q.x + 24} ${1160 - q.h} L ${q.x + 24} 1160 Z`} fill={i % 2 ? "#8a5a2b" : "#9c6a35"} stroke={INK} strokeWidth={3} />)}
        <Block x={430} y={930} w={220} h={230} r={8} fill="#6e4520" sw={STROKE} />
        <path d="M 470 1160 L 470 1050 Q 540 990 610 1050 L 610 1160 Z" fill="#2e1d0c" />
        {[180, 330, 750, 900].map((x, i) => (
          <g key={i}>
            <Block x={x - 50} y={780} w={100} h={140} r={6} fill="#b98a4c" sw={STROKE} />
            <path d={`M ${x - 70} 790 L ${x} 720 L ${x + 70} 790 Z`} fill={OCHRE_D} stroke={INK} strokeWidth={4} />
            <Glow x={x} y={850} r={40} color="#ffd27a" o={0.35 + 0.15 * Math.sin(t / 9 + i)} />
          </g>
        ))}
      </g>
    </g>
  );
};

const Boat: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const bob = Math.sin(t / 8) * 5, tilt = Math.sin(t / 11) * 3;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${tilt})`}>
      <path d="M -110 0 Q 0 40 110 0 L 90 -26 L -90 -26 Z" fill="#6e4520" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <line x1={0} y1={-26} x2={0} y2={-150} stroke={INK} strokeWidth={7} />
      <path d={`M 4 -146 Q ${60 + Math.sin(t / 6) * 8} -100 4 -40 Z`} fill="#fff2d6" stroke={INK} strokeWidth={4} />
    </g>
  );
};

const Capital: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ra = m.at("rajdhani", 0), pa = m.at("pataliputra", 12), ya = m.at("yani", 30), pt = m.at("patna", 40), bi = m.at("bihar", 56);
  const flip = m.lerp([ya, ya + 10], [0, 1]);
  const wave = Math.sin(m.t / 10) * 4;
  // "बिहार": the city closes into a medallion that flies onto Patna's pin, the camera pulling out onto the map
  const shrink = m.lerp([bi - 14, bi + 18], [0, 1], (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2));
  const PIN: [number, number] = [573, 884];
  const r = Math.exp(Math.log(1250) + (Math.log(70) - Math.log(1250)) * shrink);
  const sc = Math.min(1, r / 1000);   // the city shrinks whole into the medallion, never just cropped
  const mx = 540 + (PIN[0] - 540) * shrink, my = 960 + (PIN[1] - 960) * shrink;
  const medal = m.lerp([bi + 18, bi + 26], [1, 0]);
  const mapOn = m.t >= bi - 15;
  return (
    <Stage p={p} bg="#1d3a52" vignette={0.3}>
      {mapOn ? (
        <View zoom={1.06 + m.wave(80, 0.01) + 0.5 * (1 - shrink)} cx={540 + 33 * (1 - shrink)} cy={960 - 40 * (1 - shrink)}>
          <Map frame={F.bihar} states={{ Bihar: { fill: GOLD, lift: 0.8 * shrink, trace: m.lerp([bi + 4, bi + 30], [0, 1]) } }}>
            <MapPin at={PATNA} k={1} color="#d8432f" hit={bi + 20} />
          </Map>
        </View>
      ) : null}
      {mapOn ? <Alive x={540} y={420} hit={bi + 20}><Tag x={540} y={420} k={m.pop(bi + 10, 10)} text="पटना · बिहार" bg={GOLD} size={60} /></Alive> : null}
      {medal > 0 ? (
        <g opacity={medal}>
          <defs><clipPath id="capitalMedal"><circle cx={mx} cy={my} r={r} /></clipPath></defs>
          <g clipPath="url(#capitalMedal)">
            <g transform={`translate(${mx} ${my}) scale(${sc}) translate(-540 -960)`}>
            <View zoom={1.12 - m.lerp([ya, ya + 20], [0, 0.1]) + m.lerp([0, ra + 10], [0.14, 0]) + m.wave(90, 0.008)} cy={m.lerp([ya, ya + 20], [900, 960])}>
              <rect x={-400} y={-400} width={1880} height={2800} fill="#f6c77a" />
              <circle cx={860} cy={380} r={110} fill="#ffe7a3" />
              <Flock x0={-150} y0={520} x1={1250} y1={360} k={m.lerp([0, m.end], [0.05, 1], (x) => x)} t={m.t} n={5} s={40} seed={4} />
              <City k={m.lerp([0, ra + 14], [0.25, 1])} t={m.t} />
              <Boat x={-120 + m.t * 4.2} y={1330} t={m.t} />
              {/* the banner on its pole */}
              <g opacity={m.lerp([ra - 2, ra + 6], [0, 1])} transform={`translate(0 ${(1 - m.lerp([ra - 2, ra + 10], [0, 1])) * 120})`}>
                <line x1={540} y1={930} x2={540} y2={560} stroke={INK} strokeWidth={10} />
                <path d={`M 540 570 L 900 ${590 + wave} L 880 ${650 + wave} L 900 ${710 + wave} L 540 690 Z`} fill={OCHRE} stroke={INK} strokeWidth={5} />
                <Txt x={712} y={640 + wave} size={50} fill="#ffffff" weight={900}>मौर्य साम्राज्य</Txt>
              </g>
              {/* the name board: पाटलिपुत्र, flipping to पटना */}
              <Alive x={300} y={480} hit={pt + 2}>
                <g transform={`translate(300 ${480 - (1 - m.pop(pa, 12)) * 300}) scale(1 ${Math.max(0.02, Math.abs(Math.cos(flip * Math.PI)))})`} opacity={m.lerp([pa, pa + 3], [0, 1])}>
                  <Block x={-210} y={-70} w={420} h={140} r={16} fill={flip < 0.5 ? "#5b3a1a" : "#1d3557"} sw={STROKE} />
                  <Txt x={0} y={4} size={68} fill="#ffffff" weight={900}>{flip < 0.5 ? "पाटलिपुत्र" : "आज: पटना"}</Txt>
                </g>
              </Alive>
            </View>
            </g>
          </g>
          {shrink > 0 ? <circle cx={mx} cy={my} r={r} fill="none" stroke={GOLD} strokeWidth={14} /> : null}
          {shrink > 0 ? <circle cx={mx} cy={my} r={r + 9} fill="none" stroke={INK} strokeWidth={5} /> : null}
        </g>
      ) : null}
    </Stage>
  );
};

export default Capital;
