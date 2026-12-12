// Hook: "केरलम उठाकर रूस पर बिछाइए, गिनती रुकेगी नहीं।" Frame 0: close on India's official map with Keralam lit green
// and ringed; the camera pulls back to the top of the world (Russia lit with its flag) as it lifts. Keralam traces on "केरलम", a copy
// lifts on "उठाकर", Russia traces on "रूस", the copy lands in Siberia on "बिछाते", a tally board drops on "गिनती",
// a second copy lifts on "रुकेगी".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { IndiaLift, northRot } from "../../flat/india";
import { useMap } from "../../flat/map";
import { Arctic, F, FIRST, GOLD, GREEN, GREEN2, HOME, OnMap, RUS, Tag, Tally, lerpFrame, type LL } from "./props";

const Copy: React.FC<{ k: number; to: LL; lift: number; fill: string }> = ({ k, to, lift, fill }) => {
  const { proj } = useMap();
  const here: LL = [HOME[0] + (to[0] - HOME[0]) * k, HOME[1] + (to[1] - HOME[1]) * k];
  const rot = northRot(proj as unknown as (p: LL) => LL | null, here) * k;
  return <g transform={`translate(0 ${-lift * 40})`}><IndiaLift state="Kerala" to={to} k={k} fill={fill} rot={rot} /></g>;
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ke = m.at("keralam", 0), ut = m.at("uthakar", 10), ro = m.at("roos", 20), bi = m.at("bichhate", 30), gi = m.at("ginti", 42), ru = m.at("rukegi", 52);
  // frame 0 is close on Keralam (the hook's subject, above the captions), pulling back to the top of the world as it lifts
  const frame = lerpFrame(lerpFrame(F.kerala, F.wide, m.lerp([ut - 2, ut + 18], [0, 1])), F.top, m.lerp([bi - 4, bi + 22], [0, 1]));
  const slide = m.lerp([ut + 4, bi + 6], [0, 1]);
  const lift1 = m.lerp([ut, ut + 8], [0, 1]) * (1 - m.lerp([bi, bi + 8], [0, 1]));
  // where the flying copy is now (on the map), for its ring, its name tag and the trail behind it
  const here: LL = [HOME[0] + (FIRST[0] - HOME[0]) * slide, HOME[1] + (FIRST[1] - HOME[1]) * slide];
  const trail: LL[] = Array.from({ length: 24 }, (_, i) => { const u = (i / 23) * slide; return [HOME[0] + (FIRST[0] - HOME[0]) * u, HOME[1] + (FIRST[1] - HOME[1]) * u]; });
  const flying = m.t >= ut - 1 && m.t < bi + 10;
  return (
    <Stage p={p} bg="#2d5b80" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.025 * m.pulse(bi + 6, 8)}>
        <Arctic frame={frame} russia={{ fill: RUS, flag: "Russia", trace: m.lerp([ro, ro + 30], [0, 1]) }} india={{ Kerala: GREEN }}>
          {/* Keralam at home: lit from frame 0, a ring draws round it on its word so the viewer finds it on India */}
          <Alive x={540} y={1500} hit={ke + 2}><IndiaLift state="Kerala" to={HOME} k={0} fill={GREEN} o={0.4 + 0.6 * m.pulse(ke + 4, 18)} /></Alive>
          <OnMap at={HOME}>{(x, y) => <Ring x={x} y={y} r={54} ry={78} k={m.lerp([ke - 4, ke + 10], [0.35, 1])} hit={ke + 2} out={bi + 20} color={GOLD} width={9} seed="home" />}</OnMap>
          {/* the flight: a dashed trail behind the copy, the copy wrapped in a ring with its name riding along */}
          {m.t >= ut && slide > 0.02 && m.t < gi + 10 ? (
            <OnMapPath pts={trail} o={1 - m.lerp([bi + 6, gi + 6], [0, 1])} />
          ) : null}
          {m.t >= ut - 1 ? <Alive x={540} y={900} hit={bi + 6}><Copy k={slide} to={FIRST} lift={lift1} fill={GREEN} /></Alive> : null}
          {flying ? <OnMap at={here}>{(x, y) => (
            <g transform={`translate(0 ${-lift1 * 40})`}>
              <circle cx={x} cy={y} r={70} fill="none" stroke={GOLD} strokeWidth={8} opacity={0.9} />
              <Tag x={x + 150} y={y - 40} k={m.pop(ut, 10)} text="केरलम" bg={GREEN} fg="#ffffff" size={50} />
            </g>
          )}</OnMap> : null}
          {/* it lands in Siberia with a thud: an impact ring, then a lit ring stays round it */}
          <OnMap at={FIRST}>{(x, y) => (
            <g>
              <Alive x={x} y={y} k={m.t >= bi + 4 ? 1 : 0} hit={bi + 6} ring="#ffffff" ringR={60}><g /></Alive>
              <Ring x={x} y={y} r={66} ry={84} k={m.lerp([bi + 6, bi + 20], [0, 1])} color={GOLD} width={9} seed="first" />
            </g>
          )}</OnMap>
          {m.t >= ru - 1 ? <Copy k={m.lerp([ru + 2, ru + 40], [0, 0.35])} to={[90, 60]} lift={m.lerp([ru, ru + 8], [0, 1])} fill={GREEN2} /> : null}
          {m.t >= ru ? <OnMap at={[HOME[0] + (90 - HOME[0]) * m.lerp([ru + 2, ru + 40], [0, 0.35]), HOME[1] + (60 - HOME[1]) * m.lerp([ru + 2, ru + 40], [0, 0.35])]}>{(x, y) => (
            <circle cx={x} cy={y - m.lerp([ru, ru + 8], [0, 40])} r={66} fill="none" stroke={GOLD} strokeWidth={8} opacity={m.lerp([ru, ru + 6], [0, 0.9])} />
          )}</OnMap> : null}
          <OnMap at={[118, 70]}>{(x, y) => <Alive x={x} y={y} hit={gi + 6}><Tally x={x} y={y} k={m.pop(gi, 10)} text="?" t={m.t} /></Alive>}</OnMap>
        </Arctic>
      </View>
    </Stage>
  );
};

/** A dashed flight trail through map points (screen pixels from the current projection). */
const OnMapPath: React.FC<{ pts: LL[]; o: number }> = ({ pts, o }) => {
  const { proj } = useMap();
  const xy = pts.map((q) => (proj as unknown as (p: LL) => LL | null)(q)).filter((q): q is LL => !!q && isFinite(q[0]));
  if (xy.length < 2 || o <= 0) return null;
  const d = xy.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");
  return (
    <g opacity={o} data-probe="skip">
      <path d={d} fill="none" stroke="#1d1a2b" strokeWidth={14} strokeLinecap="round" opacity={0.35} />
      <path d={d} fill="none" stroke="#ffd84a" strokeWidth={8} strokeLinecap="round" strokeDasharray="22 16" />
    </g>
  );
};

export default Hook;
