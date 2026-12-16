// "It's Slovenia, just {fact1}: a running hen, with a comb, a beak and a tail."
// Just under Austria: the "?" bursts and Slovenia's real outline lifts off the map in its flag on "Slovenia", its area
// rolls up on a signpost beside it from "just" (the hen is the whole country the figure counts), two legs grow and
// run on "running", a red comb pops on its north-east corner on "comb", a yellow beak pokes out and pecks on "beak",
// and tail feathers fan out at its western end on "tail".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { Cutout } from "../../flat/shapes";
import { ImpactRing, Sign } from "../../flat/life";
import { Comb, DayMap, Leg, Parts, Tag, ext, outlinePts } from "./props";

type Params = { fig?: { area?: string } };
const H = { x: 480, y: 880, size: 600 };

const Hen: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const area = (p.beat.params as Params).fig?.area ?? "";
  const sl = m.at("slovenia", 4), ju = m.at("just", 14), ru = m.at("running", 40), co = m.at("comb", 56), be = m.at("beak", 66), ta = m.at("tail", 78), he = m.at("hen", 46), la = m.at("all", 32);
  const lift = m.lerp([0, 10], [0, 1]);
  const reveal = m.lerp([sl, sl + 10], [0, 1]);
  const pts = outlinePts("Slovenia", H.size);
  const comb = ext(pts, -55), beak = ext(pts, -5), tail = ext(pts, 180);
  const under = (fx: number): [number, number] => {
    const near = pts.filter((q) => Math.abs(q[0] - fx * H.size) < H.size * 0.04);
    return [fx * H.size, near.length ? Math.max(...near.map((q) => q[1])) - 10 : H.size * 0.25];
  };
  const run = m.t > ru ? (m.t - ru) / 3 : 0;
  const hop = (m.t > ru ? Math.abs(Math.sin(run)) * -14 : 0) - 40 * m.pulse(he + 4, 6) - 30 * m.pulse(la, 5) + (m.t < ru ? m.wave(22, 7) : 0);
  const lk = m.lerp([ru, ru + 8], [0, 1]);
  const lean = m.lerp([ru, ru + 10], [0, -5]) + (m.t > ru ? Math.sin(run) * 1.5 : 0);
  const peck = m.t > be ? Math.max(0, Math.sin(((m.t - be) / 7) * Math.PI)) * 14 : 0;
  const fan = m.lerp([ta, ta + 10], [0, 1]);
  const x = H.x, y = H.y + hop;
  return (
    <>
    <Stage p={p} bg="#7fc3df">
      <View zoom={1.02 + m.lerp([sl, sl + 18], [0, 0.12]) - m.lerp([ta - 4, ta + 14], [0, 0.06])} cx={m.lerp([sl, sl + 18], [540, 520])} cy={m.lerp([sl, sl + 18], [900, 960])}>
        <DayMap center={[13, 45]} scale={2600} hide={["Slovenia"]} colors={{ Austria: { fill: "#ed2939", flag: "Austria", trace: 1, traceColor: "#e0302a" } }}>
          {m.t >= la && m.t < la + 14 ? <ImpactRing x={x} y={y + 200} r={320} p={m.lerp([la, la + 14], [0, 1])} color="#ffffff" /> : null}
          {m.t < sl + 10 ? <ImpactRing x={x} y={y} r={260} p={m.lerp([sl, sl + 10], [0, 1])} color="#ffd84a" /> : null}
          <g transform={`rotate(${lean} ${x} ${y + 120})`}>
          <Parts x={x} y={y} o={lk}>
            {[-0.08, 0.1].map((fx, i) => { const u = under(fx); return <Leg key={i} x={u[0]} y={u[1]} len={160} swing={Math.sin(run + i * Math.PI) * 30} color="#f2b233" />; })}
          </Parts>
          <Cutout name="Slovenia" x={x} y={y} size={H.size} k={lift} fill="#2c2f45" flag="Slovenia" flagK={reveal} idle={0} />
          {reveal < 1 ? <text x={x} y={y + 20 - 120 * reveal} fontFamily="Poppins" fontWeight={900} fontSize={260 * (1 + reveal)} textAnchor="middle" dominantBaseline="central"
            fill="#ffd84a" stroke={INK} strokeWidth={10} paintOrder="stroke" opacity={1 - reveal} transform={`rotate(${m.wave(9, 6)} ${x} ${y})`}>?</text> : null}
          <Parts x={x} y={y} o={1}>
            {fan > 0 ? [-30, 0, 30].map((a, i) => (
              <ellipse key={i} cx={tail[0] - 40 * fan} cy={tail[1] - 30} rx={70 * fan} ry={24 * fan} fill={["#2b59c3", "#e0302a", "#ffffff"][i]} stroke={INK} strokeWidth={6}
                transform={`rotate(${a - 20 + m.wave(20, 4, i)} ${tail[0]} ${tail[1] - 20})`} />
            )) : null}
            <Comb x={comb[0] - 10} y={comb[1] + 4} s={210} k={m.pop(co)} wob={m.wave(16, 5)} />
            {m.t >= be ? (
              <g transform={`translate(${beak[0] - 6} ${beak[1] + 30}) rotate(${peck})`}>
                <path d="M 0 -40 L 120 0 L 0 40 Z" fill="#f2b233" stroke={INK} strokeWidth={7} strokeLinejoin="round" transform={`scale(${m.pop(be)})`} />
              </g>
            ) : null}
            {m.t >= he ? <g>
              <circle cx={beak[0] - 50} cy={beak[1] + 8} r={34} fill="#ffffff" stroke={INK} strokeWidth={6} />
              <circle cx={beak[0] - 46} cy={beak[1] + 8} r={17} fill={INK} />
            </g> : null}
          </Parts>
          </g>
          <Tag x={x} y={y - 290} text="SLOVENIA" k={m.pop(sl + 6)} hit={ta} />
          <Sign x={250} y={1380} text={countText(area, m.lerp([ju, ju + 24], [0, 1]))} h={100} pole={150} k={m.pop(ju)} hit={ru} />
        </DayMap>
      </View>
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Hen;
