// Why Russia sold: Russian America in 1867, Alaska in Russia's flag. On "Russia" a Russian official slams a SOLD stamp
// down; on "sold" the REFUND receipt unrolls over Alaska; on "just" the camera pushes in and the price prints on it;
// on "poor" the official turns out an empty purse (a moth flutters out) and the flag on the log fort at New Archangel
// sags; on "Britain" the camera pulls out south-east, the receipt rolls away and a British warship steams up from
// British Columbia toward the thin fort.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, Stamp } from "../../flat/life";
import { Char } from "../../flat/cast";
import { MapLabel } from "../../flat/map";
import { MapStage, On, ease, figOf } from "./Atlas";
import { FLAGS, Fort, LOOKS, Purse, Receipt, Warship } from "./props";

const Price: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const price = figOf(p).price ?? "";
  const too = m.at("too", 66), r = m.at("russia", 2), so = m.at("sold", 12), j = m.at("just", 24), po = m.at("poor", 70), br = m.at("britain", 110);
  const unroll = m.lerp([so - 2, so + 14], [0, 1]) * (1 - m.lerp([br, br + 10], [0, 1]));
  const slam = m.lerp([r - 6, r], [0, 1]);
  const purse = m.lerp([po, po + 14], [0, 1]);
  const sail = ease((m.t - po - 4) / 46);   // the warship steams up toward the fort from "poor" on
  return (
    <MapStage p={p} look={LOOKS.old} colors={{ Alaska: { ...FLAGS.russia!, k: 1 } }}>
      <MapLabel at={[-121.8, 52.6]} text="BRITAIN" size={60} k={m.pop(br - 4)} hit={br} />
      <On ll={[-153.5, 65.3]} draw={(x, y) => (
        <g>
          <Receipt x={x} y={y} to="TO: RUSSIA" price={price} k={unroll} printed={m.lerp([j, j + 10], [0, 1])} s={0.95} rot={-3 + m.wave(44, 1.5)} />
          {unroll > 0.9 ? <Stamp x={x + 10} y={y + 300} text="SOLD" size={60} k={m.t >= j + 27 ? 1 : 0} enter={j + 27} rot={-14} /> : null}
        </g>
      )} />
      <On ll={[-135.3, 57.05]} draw={(x, y) => (
        <Alive x={x} y={y} k={1} hit={po} seed="fort" idle={0.3}>
          <Fort x={x} y={y} s={1.1} t={m.t} sag={m.lerp([po, po + 16], [0, 1])} />
        </Alive>
      )} />
      <On ll={[-146.5, 62.3]} draw={(x, y) => (
        <Alive x={x} y={y} k={m.pop(0, 6)} hit={r} seed="clerk" shadow={50}>
          <Char x={x} y={y + m.wave(64, 3)} s={130} outfit="suit" top="#2a3a5a" pants="#2a2a3a" hair="side" hairColor="#c9b79a" moustache
            face={m.t >= po ? "sad" : m.t >= too ? "worried" : m.t >= r ? "smirk" : "neutral"} look={[-1, 0]}
            armR={m.t >= po ? [70, 40] : m.t >= too ? [40, 20] : [100 + 60 * (1 - slam), 60 + 50 * slam]}
            holdR={m.t >= po ? (hand) => <Purse x={hand[0]} y={hand[1] + 10} s={1.1} t={m.t} k={purse} /> : undefined} />
        </Alive>
      )} />
      {m.t >= po + 4 ? (
        <On ll={[-131.0 - 2.4 * sail, 52.6 + 2.2 * sail]} draw={(x, y) => (
          <Alive x={x} y={y} k={m.pop(po + 4)} hit={br} seed="ship" idle={0.4}>
            <Warship x={x} y={y} s={1.25} t={m.t} />
          </Alive>
        )} />
      ) : null}
    </MapStage>
  );
};
export default Price;
