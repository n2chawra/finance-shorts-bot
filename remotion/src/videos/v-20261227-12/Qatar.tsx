// Qatar follows (on "gone" Bahrain's empty chair tips over; on "day" the calendar races on): the camera glides from Bahrain, now its own red island, onto the last dark ? piece, Qatar's
// peninsula. On "rival" its card flips: the ? flies off, the peninsula fills with its flag and its name lands, and its
// delegate rises on the water, turned toward Bahrain's empty, tipped chair; on "weeks" a calendar tears off its pages
// and the peninsula's tether to the union snaps; on "World" a stadium rises at Lusail on its east coast; on "Cup" a gold
// cup lights over it (a line of fans walks to it on "host") and Qatar's own flag rises alone on a pole.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { Calendar, Chair, Cup, FlagIn, FlagPole, Hidden, NameTag, QMark, Stadium, Tether, type LL } from "./props";
import { GulfScene, On, ease } from "./Gulf";

const PEN: LL = [51.2, 25.35];
const LUSAIL: LL = [51.49, 25.42];
const BAH_SEAT: LL = [50.85, 25.8];
const DELEGATE: LL = [51.78, 25.85];
const CAL: LL = [51.15, 26.5];

const Qatar: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bh = m.at("bahrain", 2), gn = m.at("gone", 12), dy = m.at("day", 60), r = m.at("rival", 22), wk = m.at("weeks", 50), ho = m.at("host", 66), wo = m.at("world", 80), cu = m.at("cup", 96);
  const flip = m.lerp([r, r + 10], [0, 1]);
  const snap = m.lerp([wk + 6, wk + 16], [0, 1]);
  return (
    <GulfScene p={p} colors={{ Bahrain: { fill: "#ce1126", k: 1 }, Qatar: { fill: "#8a1538", k: flip } }}>
      <FlagIn name="Bahrain" country="Bahrain" k={1} />
      {flip < 1 ? <Hidden name="Qatar" k={1 - flip} t={m.t} /> : null}
      <FlagIn name="Qatar" country="Qatar" k={flip} />
      {/* Bahrain's tag lands once the last beat's own tag has faded out (one tag, never a ghost) */}
      <On ll={[50.55, 26.05]} draw={(x, y) => <NameTag x={x - 20} y={y - 120} text="BAHRAIN" size={50} bg="#ffffff" k={m.pop(13)} hit={bh + 14} />} />
      <On ll={BAH_SEAT} draw={(x, y) => <Chair x={x} y={y} color="#5a6470" k={1} card="" flip={1} tip={m.lerp([gn, gn + 10], [0, 1])} t={m.t} />} />
      <On ll={PEN} draw={(x, y) => (
        <g>
          <On ll={[52.3, 24.6]} draw={(ux, uy) => <Tether a={[ux, uy]} b={[x + 80, y + 60]} k={1} snap={snap} t={m.t} />} />
          <QMark x={x} y={y - 60 - flip * 320} size={170} t={m.t} o={1 - flip} />
          <NameTag x={x - 30} y={y + 120} text="QATAR" size={60} bg="#ffffff" k={m.pop(r + 4)} hit={cu} />
        </g>
      )} />
      <On ll={DELEGATE} draw={(x, y) => (
        <Alive x={x} y={y} k={m.pop(r - 2)} hit={r} seed="qdel" shadow={90}>
          <Char x={x} y={y + m.wave(64, 2)} s={140} outfit="kurta" top="#f6f3ea" accent="#8a1538" hat="#ffffff" hair="bald"
            face={m.t >= wk ? "smirk" : "worried"} look={[-1, -0.2]} armR={[70 + 60 * m.lerp([wk, wk + 10], [0, 1]), 60]} />
        </Alive>
      )} />
      <On ll={CAL} draw={(x, y) => (
        <Calendar x={x} y={y} s={1.1} k={m.pop(wk - 2)} flips={m.lerp([wk, wk + 20], [0, 1.99]) + m.lerp([dy, dy + 14], [0, 2])} />
      )} />
      {[0, 1, 2, 3, 4].map((i) => {
        const g = ease(m.lerp([ho + i * 3, ho + i * 3 + 40], [0, 1]));
        return m.t >= ho + i * 3 ? (
          <On key={i} ll={[50.95 + 0.42 * g - i * 0.05, 25.3 + 0.1 * g + (i % 2) * 0.04]} draw={(x, y) => (
            <Char x={x} y={y + Math.abs(Math.sin(m.t / 3 + i)) * -6} s={78} outfit="tee" top={["#8a1538", "#ffffff", "#3a78c0", "#e0b23a", "#8a1538"][i]!} face="happy"
              armR={[30 + Math.sin(m.t / 3 + i) * 20, 10]} armL={[30 - Math.sin(m.t / 3 + i) * 20, 10]} />
          )} />
        ) : null;
      })}
      <On ll={LUSAIL} draw={(x, y) => (
        <g>
          <Alive x={x} y={y} k={m.t >= wo ? 1 : 0} hit={cu} seed="stadium" idle={0.2}>
            <Stadium x={x} y={y} s={1.25} t={m.t} k={ease(m.lerp([wo, wo + 16], [0, 1]))} />
          </Alive>
          <Cup x={x} y={y - 150} s={1.4} k={m.pop(cu)} glow={0.6 + 0.4 * Math.sin(m.t / 6)} />
          {m.t >= cu ? <FlagPole name="Qatar" x={x - 260} y={y + 40} k={m.lerp([cu, cu + 22], [0, 1])} t={m.t} /> : null}
        </g>
      )} />
    </GulfScene>
  );
};
export default Qatar;
