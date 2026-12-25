// Rule: "ज़मीन में भारत {landc_ratio} बड़ा, तो बराबर भीड़ के लिए लोग भी बस इतने ही गुना हों। हैं क्या?" India's home, empty since
// it flew away, is a dashed ghost with Japan lying in it. On "ज़मीन" Japan-sized land blocks (each a square of Japan's
// area, Japan's flag on it) thud into the ghost one after another until India is full of them; on "भारत" India's ghost
// edge flashes; on "बड़ा," the land sign drops in on the left with a land-block icon and the ratio. On "बराबर" the crowd
// scale under the map levels off with a 'बराबर' stamp on its post (equal crowding); on "भीड़" and "लोग" people pour onto
// both pans; on "इतने" a second sign, a dashed target with a person icon, drops beside the first with the same ratio (the
// people India would need), the camera closing on the two signs; on "क्या?" a big '?' stamps onto the target sign.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Stamp, View, countText, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { tilesIn } from "../../flat/india";
import { Badge, Crowd, GOLD, Hypo, InIndia, JAPAN_SIDE_KM, JPN, JapanBlock, Map, Moved, SC, Scale, lerpFrame, paramsOf, smooth } from "./props";
import { DropOn } from "../../flat/momentsMore";

const CELLS = tilesIn("India", [JAPAN_SIDE_KM, JAPAN_SIDE_KM], [68, 98], [7, 37]);
// drop order: from the south tip up to the north, so the blocks pile up the way water fills a tank
const ORDER = [...CELLS].sort((a, b) => a[1] - b[1]);

const WIDE = { center: [82, 6] as [number, number], scale: 1200 };
const MED = { center: [82, 6.6] as [number, number], scale: 1290 };

/** a little land-block icon (a red square, Japan's flag on it) */
const BlockIcon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-34} y={-34} width={68} height={68} rx={6} fill={JPN} stroke={INK} strokeWidth={STROKE} />
    <rect x={-22} y={-15} width={44} height={30} rx={3} fill="#ffffff" stroke={INK} strokeWidth={3} />
    <circle cx={0} cy={0} r={9} fill="#bc002d" />
  </g>
);
/** a little person icon */
const PersonIcon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-26} y={-4} width={52} height={44} rx={20} fill="#3d5a80" stroke={INK} strokeWidth={STROKE} />
    <circle cx={0} cy={-24} r={20} fill="#f5d3b0" stroke={INK} strokeWidth={STROKE} />
  </g>
);

const Rule: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const za = m.at("zameen", 13), bt = m.at("bharat", 28), ba = m.at("bada", 72), br = m.at("barabar", 94), bd = m.at("bheed", 117);
  const lg = m.at("log", 143), it = m.at("itne", 165), ky = m.at("kya", 216), gu = m.at("guna", 64);
  const step = Math.max(3, (ba - 6 - za) / Math.max(1, ORDER.length));
  const frame = lerpFrame(WIDE, MED, m.lerp([ba - 4, ba + 16], [0, 1], smooth));
  // close on the two signs on "इतने": the camera leans up and in over the map
  const close = m.lerp([it - 2, it + 18], [0, 1], smooth);
  const level = m.lerp([br - 2, br + 14], [0, 1], smooth);
  const tip = (-0.45 + 0.08 * Math.sin(m.t / 9)) * (1 - level);
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1.02 + 0.13 * close + m.wave(90, 0.008)} cy={960 - 86 * close}>
        <Map frame={frame} home={0}>
          <InIndia id="rule-india">
            <rect x={-200} y={-200} width={1480} height={2320} fill="#1f5a86" opacity={0.6} />
              {ORDER.map((c, i) => {
                const at = za + 2 + i * step;
                const k = m.lerp([at, at + 9], [0, 1], (x) => x * x) + m.lerp([at + 9, at + 21], [0, 0.5], (x) => x);
                return <JapanBlock key={i} at={c} k={k} t={m.t} tone={i % 2 ? "#f06a5e" : JPN} />;
              })}
          </InIndia>
          <Moved k={0} o={0.45 * m.pulse(bt + 2, 18)} fill={GOLD} edge={m.pulse(bt + 2, 18)} />
          <DropOn name="Japan" to={[80, 23]} k={1} fill={JPN} ghost={false} t={m.t} detail="110m" height={40} />
        </Map>
        <BlockIcon x={170} y={225} s={m.pop(za + 2, 10) * (1 + 0.15 * m.pulse(gu, 8))} />
        <Sign x={340} y={295 + 90} pole={90} text={countText(fig.land ?? "", m.lerp([za + 4, za + 2 + ORDER.length * step + 9], [0, 1], (x) => x))} h={140} k={m.pop(za, 10)} hit={ba} color={GOLD} />
        <PersonIcon x={585} y={225} s={m.pop(it, 10)} />
        <Sign x={760} y={295 + 90} pole={90} text={fig.land ?? ""} h={140} k={m.pop(it - 2, 10)} hit={it + 6} color="#fff6e6" />
        {m.t >= it ? (
          <rect x={620} y={155} width={280} height={140} rx={14} fill="none" stroke={INK} strokeWidth={7} strokeDasharray="20 12" strokeDashoffset={-m.t * 1.5} opacity={m.lerp([it + 6, it + 14], [0, 1])} data-probe="skip" />
        ) : null}
        <Badge x={890} y={150} k={m.pop(ky, 9)} t={m.t} r={62} />
      </View>
      <Scale x={SC.x} y={SC.y} tip={tip} t={m.t} k={1} s={SC.s} left={labels.india ?? ""} right={labels.japan ?? ""} qk={0}
        leftIn={(x, y) => <Crowd x={x} y={y} n={Math.round(10 + 20 * m.lerp([bd, lg + 20], [0, 1]))} k={1} t={m.t} seed={5} size={1.9} />}
        rightIn={(x, y) => <Crowd x={x} y={y} n={Math.round(10 + 20 * m.lerp([bd + 6, lg + 26], [0, 1]))} k={1} t={m.t} seed={2} size={1.9} />} />
      <Stamp x={SC.x} y={SC.y - 250} text={labels.even ?? ""} size={56} k={m.pop(br + 4, 8)} hit={br + 4} color="#2a9d8f" rot={-4} />
      <Hypo t={m.t} x={185} y={760} s={0.7} k={1 - close} />
    </Stage>
  );
};
export default Rule;
