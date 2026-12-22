// "और जिस पुर्तगाल की जगह भारत गया, उसे भारत पर रखो, तो भारत उससे {pr_ratio} बड़ा।" A cut back to India at home, wide, with
// Portugal in frame. "जिस": Portugal traces gold with its flag. "पुर्तगाल": it lifts off Iberia. "रखो,": it is carried and
// dropped onto India at true size with a ripple. "भारत" (3rd): more true-size copies of Portugal drop across India, one after
// another (their count pictures the ratio), and the tally board drops on its post. "बड़ा।": the board rolls to the figure
// and India's border flashes gold.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion, SourceLine } from "../../flat/kit";
import { Alive, Ring, Sign } from "../../flat/life";
import { DropOn } from "../../flat/momentsMore";
import { tilesIn } from "../../flat/india";
import { F, GOLD, Map, OnMap, PRT, Tag, lerpFrame, smooth } from "./props";

type Params = { fig?: { times?: string } };
const CELLS = tilesIn("India", [300, 300], [68, 98], [7, 37]);

const Fit: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const times = (p.beat.params as Params).fig?.times ?? "";
  const ji = m.at("jis", 4), po = m.at("portugal", 18), ra = m.at("rakho", 60), b2 = m.at("bharat2", 80), us = m.at("usse", 92), jg = m.at("jagah", 34), ga = m.at("gaya", 44), bd = m.at("bada", 120);
  const drift = m.lerp([us + 40, us + 64], [0, 1], smooth);   // a pan across India at the same size while the figure is said
  const frame = lerpFrame(lerpFrame(lerpFrame(F.homeWide, F.home, m.lerp([ra - 14, ra + 18], [0, 1], smooth)), { center: [77, 21] as [number, number], scale: 1500 }, drift), { center: [79, 23] as [number, number], scale: 1350 }, m.lerp([bd - 6, bd + 10], [0, 1], smooth));
  const drop = m.lerp([po, jg + 4], [0, 0.2]) + m.lerp([ga, ra + 4], [0, 0.8]);
  return (
    <>
      <Stage p={p} bg="#2f6f9f" vignette={0.3}>
        <View zoom={1.02 + m.wave(90, 0.008)}>
          <Map frame={frame} home={1} homeFill={{}} colors={{ Portugal: { fill: PRT, flag: "Portugal", k: 1, trace: m.lerp([ji, ji + 20], [0, 1]), traceColor: GOLD, lift: 0.4 * m.pulse(jg + 2, 16) } }}>
            {/* "पुर्तगाल": Portugal is named where it sits, ringed, its tag hopping, before it is lifted */}
            <OnMap at={[-8.2, 39.6]}>{(x, y) => (
              <g>
                <Ring x={x} y={y} r={70} k={m.lerp([po - 2, po + 8], [0, 1])} hit={jg} out={ra} color={GOLD} width={10} />
                <Alive x={x + 120} y={y - 120} k={m.pop(ji + 2, 9)} hit={po} out={ra} idle={0.6}><Tag x={x + 120} y={y - 120} k={1} text="पुर्तगाल" bg="#ffffff" size={62} /></Alive>
              </g>
            )}</OnMap>
            <DropOn name="Portugal" to={[79, 22]} k={drop} fill={PRT} t={m.t} hit={ra + 4} detail="110m" height={110} />
            {CELLS.map((c, i) => {
              const at = b2 + 2 + i * 1.1;
              const k = m.lerp([at - 10, at], [0, 1]);
              return k > 0 && !(Math.abs(c[0] - 79) < 1.6 && Math.abs(c[1] - 22) < 1.6) ? <DropOn key={i} name="Portugal" to={c} k={0.8 + 0.2 * k} fill={i % 2 ? "#f06a5e" : PRT} ghost={false} t={m.t} detail="110m" height={40} /> : null;
            })}
            <OnMap at={[90, 30.5]}>{(x, y) => <Sign x={Math.min(x, 760)} y={y - 120} text={`${times} बड़ा`} h={150} k={m.pop(us, 10)} hit={bd} color={GOLD} />}</OnMap>
            
          </Map>
        </View>
      </Stage>
      <SourceLine p={p} y={120} />
    </>
  );
};

export default Fit;
