// Ras al-Khaimah comes in last: close on the grey northern piece. On "Ras" the Hajar's peaks rise in it; on "held" a
// closed gate drops across its road south, its ruler waiting behind it; on "year" a calendar by it tears off its last page; on "last" the gate swings up, he walks through
// and the piece paints in the UAE flag like the other six; on "pieces" the count sign punches from the founding count to
// the new one (params.fig); on "door" Qatar and Bahrain light up in their own flags; on "away" the camera pulls back over the whole Gulf: seven pieces in one flag, and next door
// Qatar and Bahrain lit in their own.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, ImpactRing } from "../../flat/life";
import { Char } from "../../flat/cast";
import { CountPop } from "../../flat/countpop";
import { Calendar, FlagIn, Gate, NameTag, Peaks, TONE, type Emirate, type LL } from "./props";
import { Emirates, GulfScene, On, ease, figOf, geoOf, type EmSpec } from "./Gulf";

const SIX: Emirate[] = ["abudhabi", "dubai", "sharjah", "ajman", "uaq", "fujairah"];
const GATE: LL = [55.97, 25.42];
const HAJAR: LL = [56.08, 25.68];

const Rak: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const geo = geoOf(p);
  const fig = figOf(p);
  const ra = m.at("ras", 2), he = m.at("held", 16), la = m.at("last", 44), yr = m.at("year", 30), pc = m.at("pieces", 70), dr = m.at("door", 90), aw = m.at("away", 100);
  const spec: Partial<Record<Emirate, EmSpec>> = {};
  for (const e of SIX) spec[e] = { fill: TONE[e], k: 1, flag: 1, hit: pc };
  const join = m.lerp([la + 6, la + 22], [0, 1]);
  spec.rak = { fill: TONE.rak, k: 1, dark: join < 0.5 ? 1 : 0, flag: join, hit: ra };
  const walk = ease(m.lerp([la + 4, la + 34], [0, 1]));
  const W = p.tl.width;
  return (
    <GulfScene p={p} colors={{ Bahrain: { fill: "#ce1126", k: 1 }, Qatar: { fill: "#8a1538", k: 1 }, "United Arab Emirates": { fill: "#e8d4a2", k: 1 } }}
      screen={<CountPop x={W * 0.3} y={400} size={150} values={[fig.count ?? ""]} hits={[pc]} from={fig.before} label="EMIRATES" color="#ffd84a" />}>
      <Emirates geo={geo} spec={spec} />
      <FlagIn name="Bahrain" country="Bahrain" k={m.lerp([dr, dr + 14], [0.4, 1])} />
      <FlagIn name="Qatar" country="Qatar" k={m.lerp([dr, dr + 14], [0.4, 1])} />
      {[[50.55, 26.05], [51.2, 25.3]].map((ll, i) => (
        <On key={i} ll={ll as LL} draw={(x, y) => <ImpactRing x={x} y={y} r={70} p={m.lerp([aw + 8 + i * 4, aw + 30 + i * 4], [0, 1])} color="#ffffff" width={9} />} />
      ))}
      <On ll={[50.55, 26.05]} draw={(x, y) => <NameTag x={x} y={y - 80} text="BAHRAIN" size={50} bg="#ffffff" k={m.pop(aw + 10)} />} />
      <On ll={[51.2, 25.2]} draw={(x, y) => <NameTag x={x} y={y + 60} text="QATAR" size={50} bg="#ffffff" k={m.pop(aw + 16)} />} />
      <On ll={HAJAR} draw={(x, y) => <Peaks x={x} y={y} s={1} k={m.lerp([ra, ra + 18], [0, 1])} />} />
      <On ll={GATE} draw={(x, y) => (
        <g>
          <Alive x={x} y={y} k={m.pop(he)} hit={la} out={dr} seed="gate" idle={0.2}>
            <Gate x={x} y={y} s={1} k={1} open={m.lerp([la, la + 12], [0, 1])} />
          </Alive>
          <Alive x={x - walk * 130} y={y - 20 + walk * 190} k={m.pop(he + 4)} hit={la} out={pc + 8} seed="rakruler" shadow={80}>
            <Char x={x - walk * 130} y={y - 20 + walk * 190 + m.wave(64, 2)} s={130} outfit="kurta" top="#f6f3ea" accent="#d49a6a" hat="#ffffff" hair="bald"
              face={m.t >= la ? "happy" : "neutral"} look={[walk > 0.05 ? -1 : 0, 0.2]} armR={[20 + Math.sin(m.t / 3) * 15 * walk, 10]} armL={[20 - Math.sin(m.t / 3) * 15 * walk, 10]} />
          </Alive>
          <Alive x={x + 230} y={y} k={1} out={dr} seed="rakcal" idle={0.2}>
            <Calendar x={x + 230} y={y - 60} s={0.9} k={m.pop(he + 6)} flips={m.lerp([yr, yr + 16], [0, 1.99])} />
          </Alive>
          <NameTag x={x - 40} y={y - 420} text="RAS AL-KHAIMAH" size={50} bg="#ffffff" k={m.pop(ra + 4)} hit={la + 12} out={la + 30} />
        </g>
      )} />
    </GulfScene>
  );
};
export default Rak;
