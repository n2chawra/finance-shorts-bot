// France is next in the queue: still close on Saint Barthélemy, now in Sweden's flag. On "France" the French flag left
// on its pole droops; on "loses" a GONE stamp slams on the island; on "island" the French flag tears off its pole and
// flies away north-west; on "far" the camera pulls all the way back to North America, where the sealed REFUND receipt
// over the middle of the US shakes and its seal starts to tear; on "back" the flying French flag lands on it and the
// counter flips to FRANCE.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, Stamp } from "../../flat/life";
import { FlagArt } from "../../flat/flags";
import { MapLabel, type Fill } from "../../flat/map";
import { Realm } from "../../flat/history";
import { MapStage, On, ease, geoOf } from "./Atlas";
import { SB } from "./Barts";
import { FLAGS, LOOKS, Pole, Receipt } from "./props";

const Queue: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const louisiana = geoOf(p).louisiana ?? [];
  const fr = m.at("france", 2), lo = m.at("loses", 10), is = m.at("island", 22), fa = m.at("far", 52), bk = m.at("back", 80);
  const colors: Record<string, Fill> = { [SB]: { ...FLAGS.sweden!, k: 1 } };
  // the torn-off French flag: screen space, from the pole up and away to the north-west, then down onto the receipt
  const fl = ease((m.t - is) / Math.max(14, bk - is));
  const fx = 470 + (1 - fl) * 140 + Math.sin(fl * Math.PI) * -200, fy = 860 - Math.sin(fl * Math.PI) * 220 - 330 * fl;
  // the island's poles and stamp shrink away with the island as the camera pulls back
  const away = m.lerp([fa, fa + 16], [0, 1]);
  const shake = m.t >= fa + 10 ? Math.sin(m.t / 1.4) * 3 * (1 - m.lerp([bk, bk + 20], [0, 1])) : 0;
  return (
    <MapStage p={p} look={LOOKS.dusk} colors={colors}
      screen={m.t >= is ? (
        <g transform={`translate(${fx} ${fy}) rotate(${Math.sin(m.t / 4) * 12 * (1 - fl) - 8}) scale(${1.45 - 0.6 * fl})`}>
          <FlagArt name={FLAGS.france!.flag!} x={-90} y={-60} w={180} h={120} wave />
        </g>
      ) : null}>
      <MapLabel at={[-62.84, 17.862]} text="SAINT BARTHÉLEMY" size={54} k={1} hit={lo} out={fa} />
      <On ll={[-62.868, 17.9]} draw={(x, y) => (
        <g opacity={1 - away} transform={`translate(${x} ${y}) scale(${1 - 0.8 * away}) translate(${-x} ${-y})`}>
          <Alive x={x} y={y} hit={fr} seed="frpole" idle={0.3}>
            <Pole x={x} y={y} name={m.t < is ? "France" : "none"} k={1} raise={0} sag={m.lerp([fr, fr + 12], [0, 1])} t={m.t} s={0.85} />
          </Alive>
          <Pole x={x + 125} y={y - 4} name="Sweden" k={1} t={m.t} s={0.85} />
          {m.t >= lo ? <Stamp x={x + 60} y={y - 280} text="GONE" size={64} k={1} enter={lo} rot={-10} out={fa} /> : null}
        </g>
      )} />
      {louisiana.length ? <Realm names={["United States of America"]} within={louisiana} fill="#ffd84a" k={m.lerp([fa + 10, fa + 26], [0, 1])} opacity={0.55 + 0.15 * Math.sin(m.t / 7)} /> : null}
      <On ll={[-97.5, 43.5]} draw={(x, y) => (
        <g transform={`rotate(${shake} ${x} ${y - 300})`}>
          <Alive x={x} y={y - 100} hit={bk} seed="qrec" idle={0}>
          <Receipt x={x} y={y - 300} k={m.t >= fa + 14 ? 1 : 0} sealed={1} tear={0.18 * m.lerp([fa + 16, bk], [0, 1])} s={0.78} rot={3 + m.wave(36, 2)} />
          </Alive>
        </g>
      )} />
    </MapStage>
  );
};
export default Queue;
