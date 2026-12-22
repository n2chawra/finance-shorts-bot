// "भारत में लोग भी {pop_ratio} ज़्यादा, फिर भी इसी छोटे पुर्तगाल ने, सदियों तक गोवा पर राज किया।" The payoff. "लोग": people dots pour
// into India while a handful gather in a single true-size Portugal floating in the Arabian Sea. "भी": a ratio sign drops
// between them; "ज़्यादा,": the dots ripple and the sign punches; "इसी": Portugal's lone dot pulses and it lifts. "फिर": the camera slides down the west coast. "छोटे": the Portugal copy is carried to the sea off Goa.
// "गोवा": Goa paints bright and its tag pops. "राज": a "सदियों तक" sign drops on its post beside Goa.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, FlowArrow, Sign } from "../../flat/life";
import { FlagArt } from "../../flat/flags";
import { INK } from "../../flat/kit";
import { DropOn } from "../../flat/momentsMore";
import { CountryDots } from "../../flat/people";
import { F, GOA, GOLD, Map, OnMap, PRT, Tag, lerpFrame, smooth } from "./props";

type Params = { fig?: { people?: string } };

const Goa: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const people = (p.beat.params as Params).fig?.people ?? "";
  const lo = m.at("log", 4), bh = m.at("bhi", 16), zy = m.at("zyada", 44), is = m.at("isi", 82), pu = m.at("prt", 150), ph = m.at("phir", 70), ch = m.at("chhote", 92), go = m.at("goa", 112), ra = m.at("raaj", 128);
  const pan = { center: [76, 18.2] as [number, number], scale: 2300 };   // a pan down the coast at the same size while the figure is said
  const frame = lerpFrame(lerpFrame(F.goaMid, pan, m.lerp([zy - 4, zy + 18], [0, 1], smooth)), F.goa, m.lerp([ph - 2, go + 6], [0, 1], smooth));
  const sea: [number, number] = [66.5 + 3.5 * m.lerp([ch, pu], [0, 1], smooth), 21 - 5 * m.lerp([ch, pu], [0, 1], smooth)];
  const goaK = m.lerp([go, go + 10], [0, 1]);
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.02 * m.pulse(ra + 2, 10)}>
        <Map frame={frame} home={1} homeFill={goaK > 0.3 ? { Goa: GOLD } : {}}>
          <CountryDots name="India" n={128} k={m.lerp([lo, lo + 24], [0, 1])} color="#ffffff" r={10 + 5 * m.pulse(zy + 2, 14)} t={m.t} />
          <DropOn name="Portugal" to={sea} k={m.t < is ? 1 : 0.86 + 0.14 * m.lerp([is, pu], [0, 1])} hit={pu} fill={PRT} ghost={false} t={m.t} detail="110m" height={30} />
          <OnMap at={sea}>{(x, y) => <circle cx={x} cy={y} r={12 * m.pop(lo + 6, 8) * (1 + 0.9 * m.pulse(is + 2, 12))} fill="#ffffff" stroke="#0b1a2a" strokeWidth={3} />}</OnMap>
          <OnMap at={[66.5, 21]}>{(x, y) => <Alive x={x + 40} y={y - 230} k={m.pop(bh, 9)} hit={zy} out={ph} idle={0.6}><Tag x={x + 40} y={y - 230} k={1} text={`लोग ${people}`} size={60} /></Alive>}</OnMap>
          <OnMap at={sea}>{(x, y) => <Alive x={x} y={y - 230} k={m.pop(ch, 9)} hit={pu} idle={0.6}><Tag x={x} y={y - 230} k={1} text="पुर्तगाल" bg="#ffffff" size={58} /></Alive>}</OnMap>
          <OnMap at={sea}>{(sx, sy) => <OnMap at={GOA}>{(gx, gy) => <FlowArrow from={[sx + 50, sy - 10]} to={[gx - 20, gy - 10]} k={m.lerp([go, go + 12], [0, 1])} hit={ra} width={34} color={PRT} />}</OnMap>}</OnMap>
          <OnMap at={GOA}>{(x, y) => (
            <g>
              <Alive x={x + 200} y={y + 70} k={m.pop(go + 2, 9)} hit={ra} idle={0.6}><Tag x={x + 200} y={y + 70} k={1} text="गोवा" bg={GOLD} size={64} /></Alive>
              <Sign x={Math.min(x + 280, 760)} y={y + 400} text="सदियों तक" h={140} k={m.pop(ra + 4, 10)} color="#ffffff" />
              {/* "राज": Portugal's flag is driven into Goa on a pole, dropping from above and waving */}
              {(() => {
                const fk = m.pop(go + 6, 12), drop = (1 - Math.min(1, fk)) * -220;
                if (fk <= 0) return null;
                return (
                  <g transform={`translate(${x} ${y + drop})`}>
                    <ellipse cx={0} cy={4} rx={30 * Math.min(1, fk)} ry={9} fill={INK} opacity={0.35} />
                    <rect x={-6} y={-230} width={12} height={232} rx={5} fill="#6b4a2a" stroke={INK} strokeWidth={4} />
                    <g transform="translate(6 -226)"><FlagArt name="Portugal" w={190} h={126} wave k={m.lerp([go + 10, go + 22], [0, 1])} /></g>
                  </g>
                );
              })()}
            </g>
          )}</OnMap>
        </Map>
      </View>
    </Stage>
  );
};

export default Goa;
