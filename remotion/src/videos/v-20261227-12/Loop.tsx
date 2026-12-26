// The loop: over the united coast, on "Next" a jet appears high over the Gulf; on "friend" a traveller with a suitcase stands on the Dubai shore; on "flying" a
// jet comes down onto Dubai; on "Dubai" the towers light up; on "tell" the seven pieces flicker one by one; on
// the first "country" the towers punch and the camera starts back; on the second "Dubai" the camera settles on the
// hook's first framing, the other pieces fade back, Qatar and Bahrain go dark under their ? tags and the ? swings back
// over Dubai; on the last "country" the NOT A COUNTRY stamp slams: frame 0 again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, Stamp } from "../../flat/life";
import { Char } from "../../flat/cast";
import { FlagIn, Hidden, Jet, NameTag, QMark, Skyline, Suitcase, TONE, TOWN, Tether, type Emirate, type LL } from "./props";
import { Emirates, GulfScene, On, ease, geoOf, type EmSpec } from "./Gulf";
import { BAHRAIN, QATAR } from "./Hook";

const ALL: Emirate[] = ["abudhabi", "dubai", "sharjah", "ajman", "uaq", "rak", "fujairah"];
const AIRPORT: LL = [56.0, 24.62];
const TRAVELLER: LL = [53.05, 24.08];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const geo = geoOf(p);
  const nx = m.at("next", 0), fr = m.at("friend", 4), fl = m.at("flying", 20), du = m.at("dubai", 50), te = m.at("tell", 66), cn = m.at("country", 46), d2 = m.at("dubai2", 80), co = m.at("end", 96);
  const back = m.lerp([d2 - 4, d2 + 10], [0, 1]);
  const spec: Partial<Record<Emirate, EmSpec>> = {};
  ALL.forEach((e, i) => {
    const flick = m.pulse(te + i * 3, 4);
    spec[e] = e === "dubai"
      ? { fill: TONE.dubai, k: 1, flag: 1 - back, hit: du }
      : { fill: flick > 0.5 ? "#fff3c4" : TONE[e], k: 1, flag: (1 - back) * (1 - flick), opacity: 0.9 * (1 - back) };
  });
  const ld = du;
  const land = ease(m.lerp([nx, ld], [0, 1]));
  return (
    <GulfScene p={p} colors={{ Bahrain: { fill: "#ce1126", k: 1 - back }, Qatar: { fill: "#8a1538", k: 1 - back }, "United Arab Emirates": { fill: "#e8d4a2", k: 1 } }}>
      <Emirates geo={geo} spec={spec} />
      <FlagIn name="Bahrain" country="Bahrain" k={1 - back} />
      <FlagIn name="Qatar" country="Qatar" k={1 - back} />
      {[QATAR, BAHRAIN].map((ll, i) => (
        <g key={i} opacity={back}>
          <Hidden name={i ? "Bahrain" : "Qatar"} k={back} t={m.t} />
          <On ll={ll} draw={(x, y) => <QMark x={x + (i ? -20 : 30)} y={y - 60} size={i ? 165 : 185} t={m.t + i * 20} o={back} />} />
        </g>
      ))}
      {back > 0 ? (
        <On ll={[52.0, 24.1]} draw={(ax, ay) => (
          <g opacity={back}>
            <On ll={QATAR} draw={(bx, by) => <Tether a={[ax, ay]} b={[bx + 40, by + 30]} k={1} t={m.t} />} />
            <On ll={BAHRAIN} draw={(bx, by) => <Tether a={[ax, ay - 30]} b={[bx + 20, by + 30]} k={1} t={m.t + 9} />} />
          </g>
        )} />
      ) : null}
      <On ll={TOWN.dubai} draw={(x, y) => (
        <g>
          <Alive x={x - 60} y={y} k={1} hit={cn} seed="dubai2" idle={0.4}>
            <Skyline x={x - 60} y={y} s={1.2} t={m.t} k={1} lit={m.lerp([du, du + 12], [0.35, 1])} />
          </Alive>
          <QMark x={x - 70} y={y - 460} size={240} t={m.t} swing={10} o={back} />
          <NameTag x={x - 80} y={y + 70} text="DUBAI" size={56} hit={du} />
          {m.t >= co ? <Stamp x={x - 230} y={y + 230} text="NOT A COUNTRY" size={60} k={m.pop(co)} enter={co} rot={-9} /> : null}
        </g>
      )} />
      <On ll={AIRPORT} draw={(x, y) => {
        const jx = x - 520 * (1 - land), jy = y - 40 - 420 * (1 - land);
        const roll = m.lerp([ld, ld + 30], [0, 1]);
        return m.t >= nx ? (
          <g opacity={1 - m.lerp([ld + 24, ld + 34], [0, 1])}>
            <Jet x={jx + roll * 70} y={jy} s={1} a={22 * (1 - land) + 2 * (1 - roll)} />
            {m.t >= ld ? [0, 1, 2].map((i) => <circle key={i} cx={jx - 20 - i * 30} cy={jy + 50} r={(14 + i * 8) * (0.5 + roll)} fill="#e8d4a2" opacity={0.7 * (1 - roll)} />) : null}
          </g>
        ) : null;
      }} />
      <On ll={TRAVELLER} draw={(x, y) => (
        <Alive x={x} y={y} k={m.pop(fr)} hit={fl} seed="trav" shadow={80} out={d2 - 6}>
          <Char x={x} y={y + m.wave(60, 2)} s={140} who="priya" face={m.t >= du ? "happy" : "neutral"} look={[1, -0.6]} armR={[150 * m.lerp([fl, fl + 10], [0.2, 1]), 140]}
            holdL={(h) => <Suitcase x={h[0] - 10} y={h[1] + 120} s={1} />} />
        </Alive>
      )} />
    </GulfScene>
  );
};
export default Loop;
