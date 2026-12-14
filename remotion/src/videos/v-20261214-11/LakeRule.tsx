// "If it's a lake, the neighbours have to agree how to share all of it, line by line."
// The coastal bands drain away as the sign flips to LAKE on "lake"; the five flags pop up round the shore on
// "neighbours"; a handshake pops in the middle on "agree"; the whole water tints on "share"; the first dividing line
// draws from the Russia-Kazakhstan border on "line" and the rest follow from "line" (the second).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Sign, Stage, View, motion } from "../../flat/kit";
import { CoastZone } from "../../flat/seazones";
import { BOX, COAST, COL, CaspianMap, FlagPin, Lines, On, SEA, SHORES, Slices } from "./props";

/** a handshake: two forearms in sleeves slide in from either side on `k`, the hands clasp and pump up and down after `hit` */
const Shake: React.FC<{ x: number; y: number; k: number; hit?: number; t: number }> = ({ x, y, k, hit, t }) => {
  const inK = Math.min(1, k);
  const pump = hit !== undefined && t >= hit ? Math.sin((t - hit) / 2.6) * 12 * Math.max(0, 1 - (t - hit) / 36) : 0;
  const d = (1 - inK) * 120;
  return (
    <Alive x={x} y={y} k={k} idle={0.4} seed="hand" ring="#ffffff" ringR={110}>
      <circle cx={x} cy={y} r={110} fill="#fff6dc" stroke={INK} strokeWidth={7} />
      <g transform={`translate(0 ${pump})`}>
        {/* left arm: blue sleeve, hand reaching right */}
        <g transform={`translate(${-d} 0)`}>
          <rect x={x - 112} y={y - 6} width={62} height={44} rx={8} fill="#3d6fb6" stroke={INK} strokeWidth={6} transform={`rotate(-18 ${x - 80} ${y + 16})`} />
          <path d={`M${x - 56},${y - 8} q22,-22 54,-14 l34,10 q8,6 0,14 l-30,-2 q14,10 2,22 l-46,4 q-18,-4 -14,-34 z`} fill="#f2c99b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
        {/* right arm: red sleeve, hand over the top, fingers wrapped */}
        <g transform={`translate(${d} 0)`}>
          <rect x={x + 50} y={y - 30} width={62} height={44} rx={8} fill="#c8473a" stroke={INK} strokeWidth={6} transform={`rotate(18 ${x + 80} ${y - 8})`} />
          <path d={`M${x + 56},${y - 24} q-26,-16 -56,-4 l-30,14 q-10,8 2,14 l34,-6 l-6,16 q20,8 40,-2 q22,-10 16,-32 z`} fill="#e8b98a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {[0, 1, 2].map((f) => <path key={f} d={`M${x - 16 + f * 14},${y - 2} q-4,12 4,20`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
        </g>
      </g>
    </Alive>
  );
};

const LakeRule: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const la = m.at("lake", 2), ne = m.at("neighbours", 16), ag = m.at("agree", 30), sh = m.at("share", 44), l1 = m.at("line", 62), l2 = m.at("line2", 74);
  const zoneW = m.lerp([la, la + 16], [60, 0]);
  const lineAt = [l1, l2, l2 + 5, l2 + 10, l2 + 15, l2 + 20, l2 + 25];
  const zoom = m.lerp([sh - 4, sh + 16], [1.22, 1.06]) + m.lerp([l2, l2 + 30], [0, 0.06]);
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={zoom} cx={540} cy={m.lerp([0, m.end], [700, 740])}>
        <CaspianMap w={p.tl.width} h={p.tl.height} tint={0.6}>
          {zoneW > 0.5 ? <CoastZone names={[...SHORES]} colors={COL} width={zoneW} area={BOX} opacity={0.75} /> : null}
          {/* "share all of it": the whole water fills slice by slice in its countries' colours, nothing left open */}
          {SHORES.map((s, i) => <Slices key={s} only={[s]} o={m.lerp([sh + i * 3, sh + 14 + i * 3], [0, 0.7])} k={m.lerp([sh + i * 3, sh + 18 + i * 3], [0, 1])} hit={l1} />)}
          <Lines t={m.t} at={lineAt} width={10 + 6 * Math.max(...lineAt.map((f) => m.pulse(f + 10, 8)))} />
          {SHORES.map((s, i) => <On key={s} at={COAST[s]} draw={(x, y) => <FlagPin x={x} y={y} name={s} k={m.pop(ne + i * 3)} hit={ag} />} />)}
          <On at={[50.5, 41.4]} draw={(x, y) => <Shake x={x} y={y} k={m.pop(ag - 2)} hit={ag + 6} t={m.t} />} />
        </CaspianMap>
      </View>
      <Sign x={780} y={300} text={m.t >= la + 4 ? "LAKE" : "LAKE?"} size={64} w={230} pole={130} k={1} hit={la} color="#fff6dc" />
    </Stage>
  );
};
export default LakeRule;
