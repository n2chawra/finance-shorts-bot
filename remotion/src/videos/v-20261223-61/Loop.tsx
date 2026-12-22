// "इस भारत में आपका स्टेट कहाँ होगा? कमेंट करो। और अगर…" Back to the hook's world. "इस": the moved India's outline flashes over
// home India. "स्टेट": home India's states pulse one after another. "कमेंट": a comment bubble pops beside India. "अगर…": India
// brushes saffron and lifts off again toward the hook's first frame (its southern tip under the "?").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { INDIA_STATES, stateColours } from "../../flat/india";
import { Badge, F, Hypo, Map, Moved, OnMap, PRT, TipQ, lerpFrame, moved, smooth } from "./props";

const PAL = ["#f7b267", "#79c2d0", "#a3d977", "#f4845f", "#c3a6e0", "#ffd84a"];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const is = m.at("iss", 2), st = m.at("state", 24), co = m.at("comment", 50), au = m.at("aur", 64), ag = m.at("agar", 72);
  const frame = lerpFrame(F.home, F.hook, m.lerp([au, m.end], [0, 1], smooth));
  const colours = stateColours(PAL);
  const lit = Math.floor(m.lerp([st, co], [0, INDIA_STATES.length]));
  const fill: Record<string, string> = {};
  INDIA_STATES.slice(0, lit).forEach((s) => { fill[s] = colours[s] ?? "#f7b267"; });
  const kUp = 0.12 * m.lerp([ag, m.end], [0, 1], smooth);
  const goUp = m.t >= ag;
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <Map frame={frame} home={1} homeFill={goUp ? {} : fill} colors={{ Portugal: { fill: PRT, flag: "Portugal", k: 1 } }}>
          {!goUp ? <Moved k={1} o={0.5 + 0.35 * m.pulse(is + 2, 18) - 0.25 * m.lerp([st, st + 12], [0, 1])} edge={0.8} /> : null}
          {goUp ? <Moved k={kUp} lift={m.lerp([ag, ag + 10], [0, 0.7])} ghost={0.9} o={m.lerp([ag, ag + 6], [0, 1])} /> : null}
          {goUp ? <TipQ k={m.pop(ag + 6, 10)} t={m.t} tipK={kUp} r={70} /> : null}
          {/* "आपका स्टेट कहाँ": a "?" hops on an arc from state to state of the moved India */}
          {!goUp && m.t >= st ? (() => {
            const spots: [number, number][] = [[73.8, 26.9], [85.3, 25.6], [75.7, 14.5], [79.0, 21.5]];
            const step = 10, q = (m.t - st) / step, i = Math.min(spots.length - 1, Math.floor(q)), f = Math.min(1, q - i);
            const a = moved(spots[Math.max(0, i - 1)]!, 1), b = moved(spots[i]!, 1);
            const e = i === 0 ? 1 : smooth(Math.min(1, f * 1.6));
            const at: [number, number] = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
            return <OnMap at={at}>{(x, y) => <Badge x={x} y={y - 90 * Math.sin(Math.PI * e) * (i === 0 ? 0 : 1)} k={m.pop(st, 8) * (1 - m.lerp([co + 6, co + 14], [0, 1]))} t={m.t} mark="?" fill="#e8453c" r={78} />}</OnMap>;
          })() : null}
          <OnMap at={[90, 27]}>{(x, y) => (
            <Alive x={Math.min(x, 760)} y={y - 200} k={m.pop(co, 9)} out={au} idle={0.8}>
              <g transform={`translate(${Math.min(x, 760)} ${y - 200})`}>
                <path d="M -150 -70 h 300 a 26 26 0 0 1 26 26 v 90 a 26 26 0 0 1 -26 26 h -200 l -50 44 l 8 -44 h -58 a 26 26 0 0 1 -26 -26 v -90 a 26 26 0 0 1 26 -26 z" fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
                <Txt x={0} y={4} size={52} fill={INK} weight={800}>कमेंट</Txt>
              </g>
            </Alive>
          )}</OnMap>
        </Map>
      </View>
      <Hypo t={m.t} k={m.lerp([ag, ag + 8], [0, 1])} />
    </Stage>
  );
};

export default Loop;
