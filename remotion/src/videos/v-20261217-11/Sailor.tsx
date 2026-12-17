// Payoff: "In {fact1}, Spanish sailor Ortiz de Retes thought its people looked like those of Africa's Guinea Coast, and
// called it New Guinea." Close on New Guinea's north coast: a Spanish galleon sails in, the year on a sign on the
// shore; the sailor (drawn, no portrait exists) steps onto the beach and raises a spyglass; a thought bubble opens with
// Africa's Guinea Coast inside; he plants Spain's flag, a NUEVA GUINEA sign drops, and the camera pulls back as
// NEW GUINEA writes across the whole island.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { FlagArt } from "../../flat/flags";
import { Sign } from "../../flat/life";
import { MapLabel, WorldMap } from "../../flat/map";
import { CoastLine, ES_RED, GB, GN, GQ, GUINEA_COAST, Galleon, Map, NEW_GUINEA, NG_NORTH, NORTH_COAST, On, PG, Planted, SEA, Thought, flagFill, mix } from "./props";

type Params = { fig?: { year?: string } };

const Sailor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const sp = m.at("spanish", 4), sa = m.at("sailor", 14), pe = m.at("people", 40), af = m.at("africas", 62), ca = m.at("called", 92), nw = m.at("new", 106);
  const f = mix(NORTH_COAST, NEW_GUINEA, m.lerp([nw - 2, nw + 26], [0, 1]));
  const near = 1 - m.lerp([nw + 8, nw + 20], [0, 1]);
  const look = m.lerp([pe, pe + 8], [0, 1]);
  // the ship sails in along the coast from the first word; on "sailor" he jumps off it onto the beach, on an arc
  const shipX = (x: number) => x - 330 + 150 * m.lerp([0, sa + 24], [0, 1]);
  const walk = m.lerp([sa - 4, sa + 14], [0, 1]);
  const colors = { [PG]: flagFill(PG, { k: 0.35, trace: 1 }) };
  // the year sign stands by him until the memory opens; the memory closes as he plants the flag
  const memory = m.pop(af) * (1 - m.lerp([ca - 4, ca + 6], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.08 + 0.08 * m.lerp([pe, pe + 14], [0, 1]) - 0.08 * m.lerp([ca, ca + 14], [0, 1]) - 0.08 * m.lerp([nw, nw + 20], [0, 1])} cy={960 - 80 * m.lerp([pe, pe + 14], [0, 1]) * (1 - m.lerp([ca, ca + 14], [0, 1]))}>
        <Map f={f} t={m.t} colors={colors}>
          <On at={NG_NORTH} draw={(x, y) => (
            <g opacity={near}>
              <Galleon x={shipX(x)} y={y - 170} s={0.9} t={m.t} />
              {[0, 1].map((i) => {
                const k = m.pop(pe - 6 + i * 5);
                const wave = m.wave(14, 30, i * 1.7);
                return k > 0 ? (
                  <g key={i} opacity={Math.min(1, k * 2)}>
                    <Char x={x + 330 + i * 110} y={y + 200 + i * 14 + (1 - Math.min(1, k)) * 30} s={115} skin="#6b4226" outfit="tee" top={i ? "#d98c2b" : "#3f8a4a"} hair={i ? "bun" : "spiky"} hairColor="#1b1b2a" blink face="happy"
                      look={[-0.8, -0.3]} armL={i ? [12, 8] : [150 + wave, 150]} armR={[12, 8]} />
                  </g>
                ) : null;
              })}
              <Sign x={x + 240} y={y + 40} text={year} h={110} pole={170} k={m.pop(sp)} hit={sa} out={af - 6} />
              <Planted x={x + 210} y={y + 30} k={m.pop(ca)} size={1.1} t={m.t}>{(fx, fy, w, h) => <FlagArt name="Spain" x={fx} y={fy} w={w} h={h} />}</Planted>
              <g opacity={Math.min(1, walk * 4)}><Char x={shipX(x) + 40 + (x + 20 - shipX(x) - 40) * walk} y={y + 90 - Math.sin(Math.PI * walk) * 70} s={150} outfit="shirt" top={ES_RED} hair="side" moustache blink face={look > 0.5 ? "happy" : "neutral"}
                look={look > 0 ? [1 * look, 0.15 * look] : [0, 0]}
                armR={look > 0 ? [150 * look, 160 * look] : [12, 8]} holdR={look > 0.3 ? ([hx, hy]) => <rect x={hx - 8} y={hy - 70} width={16} height={70} rx={6} fill="#b8862e" stroke="#1b1b2a" strokeWidth={4} /> : undefined} /></g>
              <Thought x={x - 230} y={y - 800} w={560} h={400} k={memory} tail={[x + 50, y - 300]}>
                <WorldMap w={560} h={400} center={[-2.6, 7]} scale={900} kind="flat" look="vintage" political={0.3} sea={SEA} detail="110m"
                  colors={{ [GN]: flagFill(GN, { lift: 0.3 }), [GB]: flagFill(GB, { lift: 0.3 }), [GQ]: flagFill(GQ, { lift: 0.3 }) }}>
                  <CoastLine via={GUINEA_COAST} k={m.lerp([af, af + 20], [0, 1])} width={9} />
                </WorldMap>
              </Thought>
              <Sign x={x + 230} y={y - 230} text="NUEVA GUINEA" h={100} pole={150} k={m.pop(ca + 8)} hit={nw} />
            </g>
          )} />
          <MapLabel at={[141, -5.5]} text="NEW GUINEA" size={80} k={m.pop(nw + 4)} hit={nw + 14} />
        </Map>
      </View>
      <SourceLine p={p} />
    </Stage>
  );
};
export default Sailor;
