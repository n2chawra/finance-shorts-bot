// Every refund, and Russia next door. Alaska sits docked on Russia's coast in Russia's flag; on "every" the camera
// pulls back over all of North America; on "country" a Mexican flag pops up on the desert; on "bought" a sealed REFUND
// receipt with a big "?" drops over the middle of the US as it glows, and the Gadsden strip is tagged SOLD. Then the
// Yukon border close: on "Overnight" the sun spins into the moon and back while Russian Alaska
// glides home into its old spot, still in Russia's flag; on "Russia" a Russian border guard pops up on the Alaska side
// under a Russian flag; on "Canada's" the Mountie across the line turns round, shocked; on "neighbour" the whole
// border runs red from the Arctic to the panhandle; on "Alaska" the guards step away, a ring draws round Alaska and the
// camera pulls back over Alaska and the whole US, the middle of the US glowing
// which glows under a sealed REFUND receipt with a big "?"; on "refund" the receipt shudders, still unopened.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Tag, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { Char } from "../../flat/cast";
import { MapLabel } from "../../flat/map";
import { Realm } from "../../flat/history";
import { MapStage, On, Track, camOf, ease, geoOf } from "./Atlas";
import { AlaskaGo, AlaskaHole, RU_LABEL } from "./Hook";
import { FLAGS, LOOKS, Pole, Receipt, SunMoon } from "./props";

const Canada: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const geo = geoOf(p);
  const ev = m.at("every", 10), la = m.at("land", 20), al = m.at("alaska", 90), co = m.at("country", 10), bo = m.at("bought", 30);
  const o = m.at("overnight", 4), r = m.at("russia", 22), c = m.at("canada's", 40), n = m.at("neighbour", 52), b = m.at("biggest", 100), f = m.at("refund", 112);
  // home again by the end of "overnight": the slide back west to east, a small bump as it seats
  const back = ease((m.t - o) / 22);
  const k = 1 - back;
  const seat = m.t >= o + 22 ? Math.sin((m.t - o - 22) / 2.4) * Math.exp(-(m.t - o - 22) / 8) : 0;
  const shud = m.t >= f ? Math.sin((m.t - f) / 1.3) * Math.exp(-(m.t - f) / 9) : 0;
  const rollUp = 1 - m.lerp([ev, ev + 12], [0, 1]);
  const zs = camOf(p, m).s;   // the ring round Alaska keeps to Alaska's size as the camera pulls back
  const away = m.lerp([al, al + 14], [0, 1]);   // the two guards step out of the shot as it pulls back
  const yukon = geo.yukon ?? [];
  const louisiana = geo.louisiana ?? [];
  const gadsden = geo.gadsden ?? [];
  return (
    <MapStage p={p} look={LOOKS.north}
      screen={<g opacity={m.lerp([o - 6, o], [0, 1]) * (1 - m.lerp([o + 30, o + 40], [0, 1]))}><SunMoon x={860} y={470} turn={m.lerp([o, o + 24], [0, 1], (x) => x)} r={60} /></g>}>
      <AlaskaHole k={1 - back} t={m.t} />
      {louisiana.length ? <Realm names={["United States of America"]} within={louisiana} fill="#ffd84a" k={m.lerp([la, bo + 16], [0, 1])} opacity={0.55 + 0.15 * Math.sin(m.t / 7)} from={[-90, 30]} /> : null}
      {gadsden.length ? <Realm names={["United States of America"]} within={gadsden} fill="#ffd84a" k={m.lerp([la + 4, la + 16], [0, 1])} opacity={0.8} /> : null}
      <On ll={[-108.5, 29.0]} draw={(x, y) => <Pole x={x} y={y} name="Mexico" k={m.pop(co)} t={m.t} s={0.9} />} />
      <On ll={[-111.0, 32.6]} draw={(x, y) => <Tag x={x - 90} y={y - 120} w={180} h={74} text="SOLD" size={50} bg="#ffd84a" k={m.pop(bo + 6)} hit={bo + 6} rot={-6} />} />
      {/* Alaska's own refund is done: its receipt rolls up and away as the camera pulls back over every other sale */}
      <AlaskaGo m={m} k={k} rot={seat * 2} flagK={1} receipt={rollUp} stampAt={rollUp > 0.55 ? -100 : 1e9} label={false} lift={0.3 * (1 - back)} v={k < 1 && k > 0 ? 0.25 : 0} />
      <MapLabel at={[-148, 62.5]} text="RUSSIA" size={60} k={m.pop(o + 18)} hit={r} out={al + 8} />
      <MapLabel at={[-134.5, 62.5]} text="CANADA" size={60} k={m.pop(o + 10)} hit={c} out={al + 8} />
      <On ll={[-152, 64]} draw={(x, y) => <Ring x={x} y={y} r={0.3 * zs} ry={0.19 * zs} k={m.lerp([al, al + 14], [0, 1])} hit={al + 12} seed="akring" />} />
      <MapLabel at={RU_LABEL} text="RUSSIA" size={64} k={1} out={o} />
      {yukon.length ? <Track line={yukon} k={m.lerp([n, n + 26], [0, 1], (x) => x)} color="#ff4a3c" width={12} glow={0.8} /> : null}
      <On ll={[-143.8, 64.1]} draw={(x, y) => (
        <g opacity={1 - away} transform={`translate(${x} ${y}) scale(${1 - 0.6 * away}) translate(${-x} ${-y})`}>
          <Pole x={x - 110} y={y} name={FLAGS.russia!.flag!} k={m.pop(r)} t={m.t} />
          <Alive x={x} y={y} k={m.pop(r)} hit={n} seed="ru" shadow={50}>
            <Char x={x} y={y + m.wave(64, 3)} s={140} outfit="suit" top="#4f6b3a" pants="#3a4a2a" hat="#4f6b3a" face={m.t >= n ? "smirk" : "neutral"} look={[1, 0]}
              armR={[m.lerp([n, n + 10], [20, 150]), 120]} />
          </Alive>
        </g>
      )} />
      <On ll={[-137.2, 63.7]} draw={(x, y) => (
        <g opacity={1 - away} transform={`translate(${x} ${y}) scale(${1 - 0.6 * away}) translate(${-x} ${-y})`}>
          <Pole x={x + 110} y={y} name={FLAGS.canada!.flag!} k={m.pop(o + 10)} t={m.t} />
          <Alive x={x} y={y} k={m.pop(o + 10)} hit={c} seed="ca" shadow={50}>
            <Char x={x} y={y + m.wave(60, 3)} s={140} outfit="suit" top="#c8102e" pants="#1d2340" hat="#7a5a3a" back={m.t < c} face={m.t >= c ? "shock" : "neutral"} look={[-1, 0]}
              armL={[m.lerp([c, c + 8], [10, 70]), 40]} armR={[m.lerp([c, c + 8], [10, 70]), 40]} />
          </Alive>
        </g>
      )} />
      <On ll={[-97.5, 43.5]} draw={(x, y) => (
        <g transform={`rotate(${shud * 6} ${x} ${y - 260})`}>
          <Receipt x={x} y={y - 300 - (1 - ease((m.t - bo) / 12)) * 260} k={m.t >= bo ? 1 : 0} sealed={1} s={0.78} rot={3 + m.wave(36, 2)} />
        </g>
      )} />
    </MapStage>
  );
};
export default Canada;
