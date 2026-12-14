// "सियोल या मुंबई, आपको कहाँ ज़्यादा भीड़ लगती है? कमेंट कीजिए।" Asia by night: a pin drops on Seoul with its name and a
// small crowd gathering round it on "सियोल", one on Mumbai on "मुंबई", both pins hop and ring on "कहाँ", then on
// "कमेंट" the pins leave, India lifts off its home and the camera settles exactly on the first frame: India hovering at
// true size, South Korea packed with people, the "काल्पनिक" tag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion, rng } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { MapPin } from "../../flat/map";
import { CountryDots } from "../../flat/people";
import { GOLD, Hover, Hypo, KOR, MUMBAI, OnMap, SEOUL, Tag, World, kor, lerpFrame } from "./props";
import { HOOK0, INDIA_HOVER } from "./Hook";

/** A little crowd gathering round a pin: `n` dots popping in one after another from `at`, jostling, leaving on `out`. */
const Crowd: React.FC<{ x: number; y: number; n: number; start: number; out: number; hit: number; t: number; color: string; seed: string }> = ({ x, y, n, start, out, hit, t, color, seed }) => {
  const r = rng(seed);
  const pts = Array.from({ length: n }, () => [(r() - 0.5) * 200, (r() - 0.2) * 110] as [number, number]);
  return (
    <g>
      {pts.map(([dx, dy], i) => {
        const a = t - start - i * 1.5, s = a <= 0 ? 0 : Math.min(1, a / 5) * (1 + 0.25 * Math.max(0, 1 - Math.abs(a - 5) / 3)) * (t < out ? 1 : Math.max(0, 1 - (t - out) / 8));
        if (s <= 0) return null;
        const hop = Math.max(0, 1 - Math.abs(t - hit - (i % 5) * 1.5) / 5);
        const jx = 2 * Math.sin(t / 5 + i * 1.9), jy = 1.5 * Math.cos(t / 6 + i) - 16 * hop;
        return (
          <g key={i} transform={`translate(${x + dx + jx} ${y + dy + jy}) scale(${s})`}>
            <circle cx={1.5} cy={2} r={11} fill={INK} opacity={0.35} />
            <circle r={11} fill={color} stroke={INK} strokeWidth={2.5} />
          </g>
        );
      })}
    </g>
  );
};

const FRAME = { center: [101, 25] as [number, number], scale: 1000 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const se = m.at("seoul", 11), mu = m.at("mumbai", 25), ka = m.at("kahan", 54), cm = m.at("comment", 102);
  const back = m.lerp([cm - 2, cm + 26], [0, 1]);
  const frame = lerpFrame(FRAME, HOOK0, back);
  const lift = m.lerp([cm, cm + 26], [0, 1], (x) => x * x * (3 - 2 * x));
  return (
    <Stage p={p} bg="#0f2236" vignette={0.3}>
      <View zoom={1 + m.wave(90, 0.008)}>
        <World frame={frame} t={m.t} india={1 - lift} colors={kor({ lift: 0.15 })}>
          {lift > 0 ? <Hover to={[INDIA_HOVER[0] - 3, INDIA_HOVER[1]]} k={lift} up={46 * lift + 6 * Math.sin(m.t / 14)} o={0.9} /> : null}
          <CountryDots name={KOR} n={56} k={0.55 * m.lerp([se, se + 30], [0, 1])} color={GOLD} r={4} t={m.t} seed="hook" />
          <OnMap at={SEOUL}>{(x, y) => <Crowd x={x} y={y + 30} n={26} start={se + 6} out={cm} hit={ka} t={m.t} color="#ffffff" seed="seoul" />}</OnMap>
          <OnMap at={MUMBAI}>{(x, y) => <Crowd x={x} y={y + 30} n={22} start={mu + 6} out={cm} hit={ka + 4} t={m.t} color={GOLD} seed="mumbai" />}</OnMap>
          <OnMap at={SEOUL}>{(x, y) => <Ring x={x} y={y - 10} r={46} k={m.lerp([se, se + 12], [0, 1])} hit={ka} out={cm} color="#ffffff" width={6} />}</OnMap>
          <OnMap at={MUMBAI}>{(x, y) => <Ring x={x} y={y - 10} r={46} k={m.lerp([mu, mu + 12], [0, 1])} hit={ka + 4} out={cm} color="#ffffff" width={6} />}</OnMap>
          <MapPin at={SEOUL} k={m.pop(se, 10)} hit={ka} out={cm} color="#3b6fd8" r={30} />
          <OnMap at={SEOUL}>{(x, y) => <Alive x={x - 60} y={y - 110} k={m.pop(se + 4, 10)} hit={ka} out={cm} idle={0.7}><Tag x={x - 60} y={y - 110} k={1} text="सियोल" bg="#ffffff" size={62} /></Alive>}</OnMap>
          <MapPin at={MUMBAI} k={m.pop(mu, 10)} hit={ka + 4} out={cm} r={30} />
          <OnMap at={MUMBAI}>{(x, y) => <Alive x={x + 40} y={y - 110} k={m.pop(mu + 4, 10)} hit={ka + 4} out={cm} idle={0.7}><Tag x={x + 40} y={y - 110} k={1} text="मुंबई" size={62} /></Alive>}</OnMap>
        </World>
      </View>
      <Alive x={560} y={250} k={m.pop(cm + 6, 12)} idle={0}><Hypo t={m.t} /></Alive>
    </Stage>
  );
};

export default Loop;
