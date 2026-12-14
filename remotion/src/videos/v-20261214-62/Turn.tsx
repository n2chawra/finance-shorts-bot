// "तो बराबर ज़मीन के टुकड़े काटिए, भारत का और कोरिया का। भीड़ कहाँ ज़्यादा?" The same Asia map as before, India and Korea
// in place. "बराबर": the same small dashed square draws on India and on Korea. "टुकड़े": scissors snip round both squares.
// "काटिए": both pieces lift out of the map on arcs and land side by side on a paper table that slides up, the map
// dimming behind. "भारत"/"कोरिया": each plot gets its flag, waving, with a hop. "भीड़": a question badge pops between
// the empty plots, which keep breathing while the line asks.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Fly, GOLD, KOREA_AT, OnMap, Plot, Question, World, kor } from "./props";

const FRAME = { center: [101, 25] as [number, number], scale: 1000 };
const IN_AT: [number, number] = [79, 22];
const SQ = 80;

const Scissors: React.FC<{ x: number; y: number; k: number; t: number; s?: number }> = ({ x, y, k, t, s = 1 }) => {
  if (k <= 0 || k >= 1) return null;
  const a = 14 * Math.abs(Math.sin(t * 0.8));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`rotate(${-a})`}><path d="M 0 0 L 70 -12 L 70 0 Z" fill="#c9ced6" stroke={INK} strokeWidth={4} /><circle cx={-22} cy={-12} r={16} fill="none" stroke="#e8453c" strokeWidth={8} /></g>
      <g transform={`rotate(${a})`}><path d="M 0 0 L 70 12 L 70 0 Z" fill="#c9ced6" stroke={INK} strokeWidth={4} /><circle cx={-22} cy={12} r={16} fill="none" stroke="#e8453c" strokeWidth={8} /></g>
    </g>
  );
};

/** A point along a square's edge (side `w`, centred), u 0..1 round it. */
const edge = (u: number, w: number): [number, number] => {
  const q = (Math.min(0.999, u) % 1) * 4, i = Math.floor(q), f = q - i;
  const [x, y] = i === 0 ? [f * w, 0] : i === 1 ? [w, f * w] : i === 2 ? [w - f * w, w] : [0, w - f * w];
  return [x - w / 2, y - w / 2];
};

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ba = m.at("barabar", 14), tu = m.at("tukde", 39), ka = m.at("katiye", 50), bh = m.at("bharat", 72), ko = m.at("korea", 102), bd = m.at("bheed", 128);
  const draw = m.lerp([ba, ba + 16], [0, 1]);
  const cut = m.lerp([tu - 4, ka + 2], [0, 1]);
  const lift = m.lerp([ka + 2, ka + 22], [0, 1], (x) => 1 - Math.pow(1 - x, 3));
  const table = m.lerp([ka - 4, ka + 24], [0, 1], (x) => 1 - Math.pow(1 - x, 3));
  const [ex, ey] = edge(cut, SQ);
  const plot = (side: "in" | "kr", x: number, y: number) => {
    const tx = side === "in" ? 255 : 755, ty = 920;
    const isIn = side === "in";
    const fk = m.pop(isIn ? bh : ko, 9);
    return (
      <g>
        {lift <= 0 ? (
          <g>
            <rect x={x - SQ / 2} y={y - SQ / 2} width={SQ} height={SQ} fill="none" stroke={INK} strokeWidth={9} pathLength={1} strokeDasharray={`${draw} 1`} opacity={0.6} />
            <rect x={x - SQ / 2} y={y - SQ / 2} width={SQ} height={SQ} fill="none" stroke={GOLD} strokeWidth={5} pathLength={1} strokeDasharray={draw < 1 ? `${draw} 1` : "0.04 0.03"} />
            <Scissors x={x + ex} y={y + ey} k={cut} t={m.t} s={0.8} />
          </g>
        ) : null}
        {lift > 0 ? <rect x={x - SQ / 2} y={y - SQ / 2} width={SQ} height={SQ} fill="#0b1724" stroke={INK} strokeWidth={4} opacity={0.85} /> : null}
        {lift > 0 ? (
          <Fly from={[x, y]} size0={SQ} to={[tx, ty]} k={lift}>
            <Alive x={tx} y={ty} hit={isIn ? bh : ko} idle={lift >= 1 ? 1 : 0} seed={side}>
              <Plot x={tx} y={ty} k={1} draw={1} flag={isIn ? "India" : "South Korea"} flagK={fk} label={isIn ? "भारत" : "कोरिया"} pts={[]} color={isIn ? GOLD : "#ffffff"} t={m.t} />
            </Alive>
          </Fly>
        ) : null}
      </g>
    );
  };
  return (
    <Stage p={p} bg="#0f2236" vignette={0.32}>
      <View zoom={m.lerp([bd - 4, bd + 16], [1.0, 1.04]) + m.wave(90, 0.008)} cy={m.lerp([ka, ka + 20], [960, 980])}>
        <World frame={FRAME} t={m.t} colors={kor({ lift: 0.1 })}>
          <rect x={-400} y={-400} width={1880} height={2720} fill="#0b1724" opacity={0.45 * table} />
          <g transform={`translate(0 ${(1 - table) * 500})`} opacity={Math.min(1, table * 1.5)}>
            <rect x={20} y={560} width={1040} height={880} rx={40} fill="#0b1724" opacity={0.35} transform="translate(10 14)" />
            <rect x={20} y={560} width={1040} height={880} rx={40} fill="#e9dcc1" stroke={INK} strokeWidth={STROKE} />
          </g>
          <OnMap at={IN_AT}>{(x, y) => plot("in", x, y)}</OnMap>
          <OnMap at={KOREA_AT}>{(x, y) => plot("kr", x, y)}</OnMap>
          <Alive x={505} y={920} k={m.pop(ka + 24, 10)} hit={bd} idle={0.8} ring="#ffffff" ringR={50}>
            <circle cx={511} cy={928} r={44} fill={INK} opacity={0.3} />
            <circle cx={505} cy={920} r={44} fill={GOLD} stroke={INK} strokeWidth={STROKE} />
            <Txt x={505} y={924} size={70} fill={INK} weight={900}>=</Txt>
          </Alive>
        </World>
      </View>
      <Alive x={540} y={420} k={m.pop(bd, 9)} idle={0.8}><Question x={540} y={420} k={1} t={m.t} /></Alive>
    </Stage>
  );
};

export default Turn;
