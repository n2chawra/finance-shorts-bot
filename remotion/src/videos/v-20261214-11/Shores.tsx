// "The Caspian has {fact3} countries on its shore: Russia, Kazakhstan, Turkmenistan, Iran and Azerbaijan."
// Close on the shores: the coastline traces bright on "Caspian"; on "shore" a counter on the water starts; each
// country lights in its flag with a flag pin dropping on its coast on its own name, the counter rolling up with them
// to the figure on "Azerbaijan". The camera rides from the north shore round to the south.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { CountPop } from "../../flat/countpop";
import { CoastZone } from "../../flat/seazones";
import { BOX, COAST, CaspianMap, FlagPin, On, SEA, SHORES, Slices } from "./props";

type Params = { fig?: { n?: string } };
// each shore country is filled with its own flag on its name (CaspianMap's flagK): flag: "Russia", flag: "Kazakhstan",
// flag: "Turkmenistan", flag: "Iran", flag: "Azerbaijan"

const Shores: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const n = (p.beat.params as Params).fig?.n ?? "";
  const ca = m.at("caspian", 4), sh = m.at("shore", 18);
  const when = SHORES.map((s, i) => m.at(s.toLowerCase(), 30 + i * 14));
  const lit = (i: number) => m.lerp([when[i]!, when[i]! + 12], [0, 1]);
  const flagK = Object.fromEntries(SHORES.map((s, i) => [s, lit(i)]));
  const trace = Object.fromEntries(SHORES.map((s, i) => [s, m.lerp([when[i]!, when[i]! + 16], [0, 1])]));
  // the camera: one slow eased ride from the north shore down to the south, landing close on Russia, gliding to
  // Turkmenistan, then easing out to medium on Azerbaijan to hold all five (no move per name)
  const ride = m.lerp([when[0]! - 10, when[3]! + 6], [0, 1]);
  const out = m.lerp([when[4]! - 6, when[4]! + 24], [0, 1]);
  const cx = 500 + 90 * ride - 50 * out;
  const cy = 600 + 380 * ride - 210 * out;
  const zoom = m.lerp([sh - 10, when[0]! + 6], [1.1, 1.24]) - 0.16 * out;
  // the figure shows whole on its spoken word ("has five"), then each pin drop punches it
  const words = ((p.beat as unknown as { voice?: { start: number; words: { w: string; s: number }[] } }).voice);
  const hasAt = words ? words.words.findIndex((w) => w.w.toLowerCase().startsWith("has")) : -1;
  const figAt = words && hasAt >= 0 && words.words[hasAt + 1] ? Math.round(words.start + words.words[hasAt + 1]!.s * p.fps) : ca + 14;
  const values = [n, ...SHORES.map(() => n)];
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={zoom} cx={cx} cy={cy}>
        <CaspianMap w={p.tl.width} h={p.tl.height} flagK={flagK} trace={trace} tint={0.45}>
          {/* the coastline lights round in bright blue on "Caspian", the water tinting by shore from "shore" */}
          <CoastZone names={[...SHORES]} colors={Object.fromEntries(SHORES.map((s) => [s, "#9fe8ff"]))} width={m.lerp([ca, ca + 18], [0, 16])} area={BOX} opacity={0.95 - 0.5 * m.lerp([sh, sh + 20], [0, 1])} hit={ca + 10} />
          <Slices o={0.3} k={m.lerp([sh, sh + 30], [0, 1])} />
          {SHORES.map((s, i) => <On key={s} at={COAST[s]} draw={(x, y) => <FlagPin x={x} y={y} name={s} k={m.pop(when[i]! - 2)} hit={when[i]! + 6} s={1.1} />} />)}
        </CaspianMap>
      </View>
      <CountPop x={440} y={215} size={130} values={values} hits={[figAt, ...when]} label="SHORES" />
    </Stage>
  );
};
export default Shores;
