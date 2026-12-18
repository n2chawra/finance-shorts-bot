// Payoff: "That's Vatican City: just {fact1}, smaller than a city park, the last scrap of a land that cut Italy in two."
// Close in Rome: Vatican City fills in its flag, a sign drops with its area, the real park next door (Villa Pamphili)
// fills green with trees and is plainly bigger, then the camera pulls all the way back over Italy, the Vatican a glowing
// dot, and the old Papal band ghosts back across Italy as Italy traces in its flag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Sign } from "../../flat/life";
import { Area, Line, Map, On, PAPAL, PAPAL_Y, SEA, STPETER, TIBER, VATICAN, mix, type Frame, type LL , CityBlocks, cityStep } from "./props";
import { INK } from "../../flat/kit";

const TIBER_BAND: [number, number][] = [[12.488, 41.96], [12.473, 41.93], [12.466, 41.915], [12.461, 41.905], [12.464, 41.897], [12.471, 41.89], [12.476, 41.885], [12.47, 41.875], [12.463, 41.86], [12.467, 41.86], [12.474, 41.875], [12.48, 41.885], [12.475, 41.89], [12.468, 41.897], [12.465, 41.905], [12.47, 41.915], [12.477, 41.93], [12.492, 41.96]];
const PARK: LL[] = [[12.437, 41.889], [12.447, 41.8905], [12.452, 41.886], [12.447, 41.880], [12.437, 41.878], [12.428, 41.882], [12.430, 41.888]];
const CLOSE: Frame = { center: [12.447, 41.894], scale: 1400000 };
const WIDE: Frame = { center: [12.6, 42.8], scale: 4600 };

const Trees: React.FC<{ k: number }> = ({ k }) => {
  if (k <= 0) return null;
  const pts: LL[] = [[12.434, 41.885], [12.44, 41.887], [12.446, 41.886], [12.438, 41.881], [12.444, 41.882], [12.449, 41.884], [12.431, 41.882], [12.436, 41.8875], [12.442, 41.8845], [12.447, 41.8885]];
  return <g>{pts.map((p, i) => <On key={i} at={p} draw={(x, y) => {
    const q = Math.max(0, Math.min(1, k * 11 - i));
    return q > 0 ? <g transform={`translate(${x} ${y}) scale(${q * 2})`}><rect x={-5} y={-8} width={10} height={24} fill="#7a5230" /><circle cx={0} cy={-22} r={24} fill="#3f8f4a" stroke={INK} strokeWidth={4} /></g> : null;
  }} />)}</g>;
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { area?: string } }).fig ?? {};
  const va = m.at("vatican", 4), ci = m.at("city", 12), sm = m.at("smaller", 52), pa = m.at("park", 62), la = m.at("last", 76), sc = m.at("scrap", 86), cu = m.at("cut", 110), it = m.at("italy", 120), ln = m.at("land", 100), tw = m.at("two", 116);
  const ju = m.at("just", 30);
  const roll = m.lerp([va, ju + 20], [0, 1]);
  const out = m.lerp([la - 2, cu + 4], [0, 1]);
  // a pull-back that keeps the Vatican on screen: the scale eases geometrically and the centre follows it in screen space
  const fs = mix(CLOSE, WIDE, out).scale;
  const wc = (1 / fs - 1 / CLOSE.scale) / (1 / WIDE.scale - 1 / CLOSE.scale);
  const f: Frame = { scale: fs, center: [CLOSE.center[0] + (WIDE.center[0] - CLOSE.center[0]) * wc, CLOSE.center[1] + (WIDE.center[1] - CLOSE.center[1]) * wc] };
  const pan = m.lerp([63, 80], [0, 1]);
  const push = 1 + 0.06 * pan * (1 - out);
  const close = f.scale > 60000;
  const cityO = 1 - m.lerp([la - 2, la + 10], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={(1.02 + m.wave(80, 0.01)) * push}>
        <Map f={f} colors={{ Italy: { fill: "#4f9a5a", k: 0.9, flag: "Italy", trace: m.lerp([it, it + 20], [0, 1]) }, Vatican: { fill: PAPAL_Y, k: 1, flag: "Vatican" } }} marks={close ? 0 : 0.3}>
          {close ? <CityBlocks box={[f.center[0] - 640 / (f.scale * 0.01745), f.center[1] - 1100 / (f.scale * 0.01745 * 1.34), f.center[0] + 640 / (f.scale * 0.01745), f.center[1] + 1100 / (f.scale * 0.01745 * 1.34)]} step={cityStep(CLOSE.scale)} avoid={[TIBER_BAND, VATICAN, PARK]} o={cityO} /> : null}
          {close ? <Line via={TIBER} k={1} color="#5aa7d6" width={60} /> : null}
          {close ? <Area ring={PARK} fill="#6fbf6a" k={m.lerp([sm, sm + 12], [0, 1])} o={0.95} sw={7} glow={m.pulse(pa, 14)} /> : null}
          {close ? <Trees k={m.lerp([pa, pa + 16], [0, 1])} /> : null}
          {close ? <On at={[12.4534, 41.9022]} draw={(x, y) => <g transform={`translate(${x} ${y}) scale(${Math.max(0.05, roll)}) translate(${-x} ${-y})`}><Area ring={VATICAN} fill={PAPAL_Y} k={1} o={1} sw={7} glow={m.pulse(ci + 4, 14)} /></g>} /> : null}
          {close ? <MapLabel at={[12.4515, 41.8985]} text="VATICAN CITY" size={60} k={1} hit={va} /> : null}
          {close ? <MapLabel at={[12.439, 41.874]} text="CITY PARK" size={60} k={m.pop(pa - 2)} hit={pa + 8} /> : null}
          {f.scale > 9000 ? null : <Area ring={PAPAL} fill={PAPAL_Y} k={1} o={0.35 * m.lerp([la, la + 16], [0, 1]) + 0.35 * m.lerp([ln, ln + 10], [0, 1])} stroke="#ffffff" sw={6} />}
          <Line via={[[10.9, 43.95], [13.9, 43.35]]} k={m.lerp([tw, tw + 12], [0, 1])} color="#ffffff" width={10} head />
          <On at={STPETER} draw={(x, y) => {
            const on = m.lerp([la - 2, la + 6], [0, 1]);
            if (on <= 0) return null;
            const r = 26 + 30 * m.pulse(sc, 20) + 4 * Math.sin(m.t / 5);
            return (
              <g opacity={on}>
                <Glow x={x} y={y} r={r * 2.2} color="#fff2b0" o={0.9} />
                <circle cx={x} cy={y} r={r * 0.55} fill={PAPAL_Y} stroke={INK} strokeWidth={5} />
                <circle cx={x} cy={y} r={r * (1.2 + 0.6 * ((m.t % 24) / 24))} fill="none" stroke="#ffffff" strokeWidth={5} opacity={1 - (m.t % 24) / 24} />
              </g>
            );
          }} />
        </Map>
      </View>
      <Sign x={330} y={700} text={countText(fig.area ?? "", roll)} size={84} h={130} pole={170} k={m.pop(va)} hit={ci + 4} out={la + 2} />
      <SourceLine p={p} />
    </Stage>
  );
};
export default Payoff;
