// Bahrain walks out: close on the island, still the dark ? piece on its tether to the union. On "Bahrain" its card
// flips: the ? flies off, the island fills with its flag and its name lands, and its delegate stands up from his chair
// on the water; on "people" a crowd fills the island, the most people of any piece; on "vote" a ballot with one tick
// drops in front of him and tears in two; on "walked" he turns and walks off the table toward his island; on "own" the
// island bursts out of the union (its tether snaps) and its own flag rises alone on a pole.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, ImpactRing } from "../../flat/life";
import { Char } from "../../flat/cast";
import { Breakout } from "../../flat/studied2";
import { Ballot, Chair, FlagIn, FlagPole, Hidden, NameTag, QMark, Tether, type LL } from "./props";
import { GulfScene, On, ease } from "./Gulf";

const ISLAND: LL = [50.55, 26.05];
const SEAT: LL = [50.9, 25.78];
// small figures on the island (lon, lat), the crowd that makes it the most populous piece
const CROWD: LL[] = [[50.57, 26.2], [50.5, 26.15], [50.62, 26.12], [50.55, 26.08], [50.48, 26.02], [50.6, 26.0], [50.53, 25.95], [50.58, 25.9], [50.5, 26.22], [50.62, 26.2]];

const Walk: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const b = m.at("bahrain", 2), pe = m.at("people", 20), v = m.at("vote", 40), w = m.at("walked", 70), o = m.at("own", 95);
  const flip = m.lerp([b, b + 10], [0, 1]);
  const stand = m.lerp([b, b + 10], [0, 1]);
  const go = ease(m.lerp([w, w + 40], [0, 1]));
  const snap = m.lerp([o, o + 10], [0, 1]);
  return (
    <GulfScene p={p} colors={{ Bahrain: { fill: "#ce1126", k: flip } }}>
      {flip < 1 ? <Hidden name="Bahrain" k={1 - flip} t={m.t} /> : null}
      <FlagIn name="Bahrain" country="Bahrain" k={flip} />
      {m.t >= o ? <Breakout names={["Bahrain"]} start={o} dur={12} spread={0.05} fill="#ce1126" /> : null}
      <On ll={ISLAND} draw={(ix, iy) => (
        <g>
          <On ll={[52.2, 25.3]} draw={(ux, uy) => <Tether a={[ux, uy]} b={[ix + 90, iy + 40]} k={1} snap={snap} t={m.t} />} />
          {[0, 1, 2].map((i) => <ImpactRing key={i} x={ix} y={iy} r={120} p={m.lerp([o + i * 5, o + i * 5 + 22], [0, 1])} color="#ffffff" width={10} />)}
          <QMark x={ix} y={iy - 80 - flip * 300} size={160} t={m.t} o={1 - flip} />
          <NameTag x={ix + 10} y={iy - 330} text="BAHRAIN" size={60} k={m.pop(b + 4)} hit={o} bg="#ffffff" />
          {m.t >= o ? <FlagPole name="Bahrain" x={ix + 20} y={iy - 40} k={m.lerp([o, o + 24], [0, 1])} t={m.t} s={1.1} /> : null}
        </g>
      )} />
      {CROWD.map((ll, i) => (
        <On key={i} ll={ll} draw={(x, y) => (
          <Alive x={x} y={y} k={m.pop(pe + i * 2)} hit={o} seed={`c${i}`} idle={0.6}>
            <Char x={x} y={y + m.wave(40 + i * 3, 2, i)} s={55} outfit={i % 3 ? "kurta" : "tee"} top={["#f6f3ea", "#3a78c0", "#e0b23a", "#c8463a"][i % 4]}
              face="happy" armR={[60 + 80 * m.pulse(o + 8 + i, 10), 40]} />
          </Alive>
        )} />
      ))}
      <On ll={SEAT} draw={(x, y) => {
        const wx = x + (-70) * go, wy = y + (-20) * go;
        const stride = Math.sin(m.t / 3) * 20 * (go > 0 && go < 1 ? 1 : 0);
        return (
          <g>
            <Chair x={x + 90} y={y} color="#5a6470" k={1} card="" flip={1} tip={m.lerp([w, w + 10], [0, 1])} t={m.t} />
            <Ballot x={x + 220} y={y - 150} s={1.35} k={m.lerp([v, v + 10], [0, 1])} tear={m.lerp([v + 14, v + 26], [0, 1])} />
            <Alive x={wx} y={wy} k={1} hit={b} seed="delegate" shadow={90}>
              <Char x={wx} y={wy + m.wave(64, 2) + (1 - stand) * 40} s={140} outfit="kurta" top="#f6f3ea" accent="#ce1126" hat="#ffffff" hair="bald"
                face={m.t >= v ? "angry" : "neutral"} look={[go > 0 ? -1 : 1, 0]} back={go > 0.5} armR={[30 + stride, 10]} armL={[20 - stride, 10]} />
            </Alive>
          </g>
        );
      }} />
    </GulfScene>
  );
};
export default Walk;
