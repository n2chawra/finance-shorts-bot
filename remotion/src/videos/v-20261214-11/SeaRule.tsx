// "If it's a sea, the law of the sea cuts it up: every shore gets its own zone, reaching out from its coast."
// The SEA? sign flips to SEA on "sea"; a LAW OF THE SEA rulebook drops open on the water on "law"; scissors snip across
// on "cuts"; bands in each country's colour grow out from every coast on "zone", reach further on "reaching", and the
// zones keep growing until they meet their neighbours on "reaching", and lines draw where they touch on "coast" (the
// Caspian is too narrow for any water to be left open under the sea rule).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Sign, Stage, View, motion } from "../../flat/kit";
import { CoastZone } from "../../flat/seazones";
import { BOX, COAST, COL, CaspianMap, Lines, On, SEA, SHORES, Slices } from "./props";
import { MapPin } from "../../flat/map";

const Book: React.FC<{ x: number; y: number; k: number; hit?: number; out?: number; open: number }> = ({ x, y, k, hit, out, open }) => (
  <Alive x={x} y={y + 90} k={k} hit={hit} out={out} idle={0.5} seed="book" shadow={260}>
    <g transform={`translate(${x} ${y})`}>
      <rect x={-200} y={-120} width={200} height={230} rx={10} fill="#8a2f2f" stroke={INK} strokeWidth={6} transform={`skewY(${-6 * open})`} />
      <rect x={0} y={-120} width={200} height={230} rx={10} fill="#8a2f2f" stroke={INK} strokeWidth={6} transform={`skewY(${6 * open})`} />
      <rect x={-184} y={-108} width={180} height={206} rx={6} fill="#fff6dc" opacity={open} transform={`skewY(${-6 * open})`} />
      <rect x={4} y={-108} width={180} height={206} rx={6} fill="#fff6dc" opacity={open} transform={`skewY(${6 * open})`} />
      <text x={0} y={-150} fontFamily="Poppins" fontWeight={900} fontSize={50} textAnchor="middle" fill="#fff6dc" stroke={INK} strokeWidth={10} paintOrder="stroke">LAW OF THE SEA</text>
      {[0, 1, 2, 3].map((i) => <line key={i} x1={-160} x2={-30} y1={-70 + i * 40} y2={-70 + i * 40} stroke="#b9a98a" strokeWidth={6} opacity={open} />)}
      {[0, 1, 2, 3].map((i) => <line key={`r${i}`} x1={30} x2={160} y1={-70 + i * 40} y2={-70 + i * 40} stroke="#b9a98a" strokeWidth={6} opacity={open} />)}
    </g>
  </Alive>
);

const Scissors: React.FC<{ x: number; y: number; snip: number }> = ({ x, y, snip }) => {
  const a = 14 + 16 * Math.abs(Math.sin(snip * Math.PI * 3));
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`rotate(${-a})`}><rect x={0} y={-8} width={150} height={16} rx={8} fill="#d8dde6" stroke={INK} strokeWidth={5} /><circle cx={-34} cy={0} r={28} fill="none" stroke="#e8453c" strokeWidth={14} /></g>
      <g transform={`rotate(${a})`}><rect x={0} y={-8} width={150} height={16} rx={8} fill="#d8dde6" stroke={INK} strokeWidth={5} /><circle cx={-34} cy={0} r={28} fill="none" stroke="#e8453c" strokeWidth={14} /></g>
      <circle r={8} fill={INK} />
    </g>
  );
};

const SeaRule: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const se = m.at("sea", 2), la = m.at("law", 12), cu = m.at("cuts", 34), sh = m.at("shore", 50), zo = m.at("zone", 62), re = m.at("reaching", 76), co = m.at("coast", 92);
  // the water starts open (no colour on it); on "zone" a band of each shore's colour grows out from its own coast,
  // on "reaching" the bands keep reaching out until they meet their neighbours, and on "coast" the lines draw where they touch
  const width = m.lerp([zo - 2, zo + 14], [0, 70]) + m.lerp([re, re + 22], [0, 90]);
  const fill = m.lerp([re + 10, co + 4], [0, 1]);
  // camera: medium; close on the north-west coast on "zone" to watch the band leave the shore; back to medium on "coast"
  const zoom = m.lerp([zo - 6, zo + 14], [1.08, 1.28]) - m.lerp([co - 8, co + 14], [0, 0.2]);
  const cx = m.lerp([zo - 6, zo + 14], [540, 470]) + m.lerp([co - 8, co + 14], [0, 70]);
  const cy = m.lerp([zo - 6, zo + 14], [780, 700]) + m.lerp([co - 8, co + 14], [0, 60]);
  const snip = m.lerp([cu, cu + 26], [0, 1]);
  const pins = SHORES.map((_, i) => m.pop(sh + i * 2));
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={zoom} cx={cx} cy={cy}>
        <CaspianMap w={p.tl.width} h={p.tl.height} tint={0.6}>
          {fill > 0 ? <Slices o={0.7 * fill} k={1} /> : null}
          {width > 0.5 ? <CoastZone names={[...SHORES]} colors={COL} width={width} area={BOX} opacity={0.85} hit={re} /> : null}
          {m.t >= co ? <Lines t={m.t} at={[co, co + 2, co + 4, co + 6, co + 8, co + 10, co + 12]} width={9} /> : null}
          {SHORES.map((s, i) => <MapPin key={s} at={COAST[s]} color={COL[s]} r={26} k={pins[i]!} hit={zo} />)}
          <On at={[50.7, 41.9]} draw={(x, y) => (
            <g>
              {snip > 0 && snip < 1 ? <g transform={`translate(${x - 300 + 600 * snip} ${y - 60 + 120 * snip}) scale(1.7) translate(${-x} ${-y})`}><Scissors x={x} y={y} snip={snip} /></g> : null}
              {/* the cut stays open on the water as a white seam until the zones take over */}
              {snip > 0 ? <path d={`M ${x - 300} ${y - 60} L ${x - 300 + 600 * snip} ${y - 60 + 120 * snip}`} stroke="#ffffff" strokeWidth={12 + 6 * m.pulse(cu + 26, 8)} strokeLinecap="round" strokeDasharray="30 14" opacity={1 - m.lerp([zo - 4, zo + 8], [0, 1])} /> : null}
            </g>
          )} />
        </CaspianMap>
      </View>
      <Book x={540} y={420} k={m.pop(la)} open={m.lerp([la + 4, la + 16], [0, 1])} hit={cu} out={zo - 4} />
      <Sign x={260} y={330} text={m.t >= se + 4 ? "SEA" : "SEA?"} size={64} w={210} pole={130} k={1} hit={se} color="#fff6dc" />
    </Stage>
  );
};
export default SeaRule;
