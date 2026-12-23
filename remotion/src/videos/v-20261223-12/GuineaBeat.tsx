// Guinea: "Then New Guinea lifts off: a Spanish sailor thought its people looked like Africa's Guinea coast, so Guinea gets
// it all." Close on New Guinea: on "lifts" the whole island (Papua New Guinea and Indonesia's half) tears up off the sea,
// spray ringing its coast; a Spanish ship sails along its shore, its sailor pointing at the people on the beach, and on
// "thought" a thought bubble opens over him with Africa's Guinea coast in it. On "Africa's" the camera eases out over the
// Indian Ocean and back in on West Africa as the island flies west beside it; Guinea's coast traces on "coast" and on
// "gets" the island lands next to Guinea, dwarfing it, and takes Guinea's flag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { MapLabel, Slide } from "../../flat/map";
import { ImpactRing } from "../../flat/life";
import { Char } from "../../flat/cast";
import { FlagArt } from "../../flat/flags";
import { Arc, Debris, F, HOME, On, PinFlag, SEA, Ship, TO, World, mixF } from "./props";

const GuineaBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gu = m.at("guinea", 4), li = m.at("lifts", 12), sp = m.at("spanish", 24), sa = m.at("sailor", 32), th = m.at("sailor", 32) + 8, pe = m.at("people", 44), lo = m.at("looked", 48);
  const af = m.at("africas", 60), cst = m.at("coast", 72), ge = m.at("gets", 84), al = m.at("all", 96);
  // the flight west: a small hop on "lifts", then the long journey from just before "Africa's" to the landing on "gets"
  const hop = m.lerp([li, li + 12], [0, 0.025], (q) => 1 - Math.pow(1 - q, 3));
  const fly = Math.min(1, hop + m.lerp([pe + 2, ge], [0, 1], (q) => q * q * (3 - 2 * q)));
  // one eased journey for the camera: out over the ocean, then in on West Africa (no jumps)
  const j = m.lerp([pe - 2, ge + 8], [0, 1]);
  const f = j <= 0 ? F.newGuinea : j < 0.5 ? mixF(F.newGuinea, F.world, j * 2) : mixF(F.world, F.westAfrica, (j - 0.5) * 2);
  const at = (from: [number, number], to: [number, number]): [number, number] => [from[0] + (to[0] - from[0]) * fly, from[1] + (to[1] - from[1]) * fly];
  const landed = m.lerp([ge, ge + 18], [0, 1], (q) => q);
  const flagK = m.lerp([ge + 2, ge + 14], [0, 1]);
  const bubble = m.t >= th && m.t < af - 4 ? m.pop(th) : 0;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.035 * m.pulse(ge + 2, 6)}>
        <World f={f} political={0.6} colors={{ Guinea: { fill: "#ce1126", k: 1, flag: "Guinea", trace: m.lerp([cst - 2, cst + 12], [0, 1]) } }}>
          <Arc a={[142, -5.5]} b={HOME.guinea} k={m.lerp([af - 10, af + 6], [0, 1])} bow={300} />
          {/* spray thrown off the coast as the island tears up */}
          <On at={[142, -6]} draw={(x, y) => (
            <g>
              <ImpactRing x={x} y={y} r={420} p={m.lerp([li, li + 18], [0, 1], (q) => q)} color="#ffffff" flat={0.45} width={10} />
              <Debris x={x - 120} y={y + 60} p={m.lerp([li, li + 22], [0, 1], (q) => q)} n={16} spread={420} seed={9} />
            </g>
          )} />
          <Slide name="Papua New Guinea" to={at([145, -6.5], TO.png)} k={1} fill="#e07b39" flag="Guinea" flagK={flagK} ghost={m.lerp([li, li + 10], [0, 1])} />
          <Slide name="Western New Guinea" to={at([137.5, -4], TO.westNG)} k={1} fill="#e07b39" flag="Guinea" flagK={flagK} ghost={m.lerp([li, li + 10], [0, 1])} />
          <MapLabel at={[141, -1.2]} text="NEW GUINEA" size={60} hit={li} out={af} />
          <On at={HOME.guinea} draw={(x, y) => <ImpactRing x={x - 160} y={y} r={300} p={landed} color="#ffffff" flat={0.55} width={10} />} />
          <MapLabel at={[-10.9, 12.9]} text="GUINEA" size={56} hit={al} enter={cst - 2} />
          <PinFlag at={[-11.5, 10.5]} flag="Guinea" k={m.pop(cst)} t={m.t} />
          {/* the Spanish sailor on his ship along the coast, pointing at the shore */}
          <On at={[146.5, -10.4]} draw={(x, y) => (m.t >= sp - 4 && m.t < af + 4 ? (
            <g transform={`translate(${m.lerp([sp - 4, af - 4], [-260, 40], (q) => 1 - Math.pow(1 - q, 2))} 0)`} opacity={1 - m.lerp([af - 6, af + 2], [0, 1])}>
              <Ship x={x} y={y} s={2.0} t={m.t} />
              <Char x={x + 14} y={y - 8} s={130} outfit="shirt" top="#aa151b" hair="side" face={m.t > pe ? "happy" : "neutral"} blink talk={m.t > sa && m.t < lo ? 0.3 : 0}
                armR={m.t > sa ? [150, 160] : [12, 8]} armL={m.t > lo ? [170, 150] : [12, 8]} />
              {bubble > 0 ? (
                <g transform={`translate(${x - 40} ${y - 470}) scale(${Math.min(1.1, bubble)})`} opacity={Math.min(1, bubble * 2)}>
                  <circle cx={40} cy={210} r={16} fill="#ffffff" stroke={INK} strokeWidth={4} />
                  <circle cx={10} cy={160} r={26} fill="#ffffff" stroke={INK} strokeWidth={4} />
                  <ellipse cx={-60} cy={0} rx={220} ry={140} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
                  <FlagArt name="Guinea" x={-170} y={-80} w={210} h={140} />
                  <Txt x={-65} y={110} size={46} fill={INK}>GUINEA?</Txt>
                </g>
              ) : null}
            </g>
          ) : null)} />
        </World>
      </View>
    </Stage>
  );
};
export default GuineaBeat;
