// Sides: "पर पानी नहीं, बांग्लादेश: उत्तर, पश्चिम, दक्षिण, तीनों तरफ़, और राजधानी अगरतला ठीक बॉर्डर पर।" On "पानी" the hook's
// sea drains back to the bay and land is left; on "बांग्लादेश" its flag plants on that land with its name; its border then
// lights one side per word (north, west, south) with an arrow sign dropping on each while the camera holds on the whole
// state; "तीनों" joins them into one glowing line; on "राजधानी" the camera eases to the west edge and on "अगरतला" the
// capital's pin drops right beside the glowing line with its name.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { ImpactRing } from "../../flat/life";
import { AGARTALA, At, BDC, BdFlag, C, DirSign, Edge, MapBeat, Pill, Rings, TRI, lit, WHOLE, CAPITAL } from "./props";

const BOX = { n: [90.9, 24.15, 92.6, 24.8], w: [90.9, 22.8, 91.42, 24.6], s: [90.9, 22.8, 92.6, 23.3] } as const;

const Sides: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pa = m.at("pani", 2), bd = m.at("bangladesh", 16), u = m.at("uttar", 30), w = m.at("paschim", 18), d = m.at("dakshin", 34), th = m.at("teeno", 48), rj = m.at("rajdhani", 62), a = m.at("agartala", 70);
  const side = (f: number) => m.lerp([f - 2, f + 16], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, C.close], ["pani", WHOLE, 34], ["rajdhani", CAPITAL, 30]]}
      sea={() => 1 - m.lerp([pa, Math.max(pa + 26, bd + 30)], [0, 1])}
      states={() => ({ Tripura: lit("Tripura", { fill: TRI, lift: 0.4 + 0.3 * m.pulse(th + 10, 12) + 0.25 * m.pulse(a + 4, 12) }) })}>
      {() => (
        <g>
          <Rings m={m} from={-60} k={1 - m.lerp([pa, Math.max(pa + 16, bd + 20)], [0, 1])} n={5} color="#dff4ff" />
          <Edge part="bd" k={m.lerp([bd, bd + 24], [0, 1])} color={BDC} width={10} glow={0.3} />
          <Edge part="bd" k={m.lerp([th - 2, th + 20], [0, 1])} color="#fff27a" width={22 + 12 * m.pulse(th + 12, 12)} />
          <Edge part="bd" box={[...BOX.n]} k={side(u)} color="#fff27a" width={20 + 8 * m.pulse(u + 8, 8)} />
          <Edge part="bd" box={[...BOX.w]} k={side(w)} color="#fff27a" width={20 + 8 * m.pulse(w + 8, 8) + 14 * m.pulse(a + 22, 10)} />
          <Edge part="bd" box={[...BOX.s]} k={side(d)} color="#fff27a" width={20 + 8 * m.pulse(d + 8, 8)} />
          <At at={[91.18, 23.2]}>{(x, y) => <BdFlag x={x} y={y} k={m.pop(bd - 2)} hit={th + 6} s={1.05} left />}</At>
          <At at={[91.18, 23.2]}>{(x, y) => <Pill x={Math.max(230, x - 60)} y={y + 120} text="बांग्लादेश" k={m.pop(bd + 2)} hit={th + 8} bg="#006a4e" fg="#ffffff" fs={58} stem={16} />}</At>
          <At at={[91.7, 24.42]}>{(x, y) => <DirSign x={x} y={y} text="उत्तर" dir="n" k={m.pop(u)} hit={th + 4} out={rj} />}</At>
          <At at={[91.08, 24.1]}>{(x, y) => <DirSign x={Math.max(230, x)} y={y} text="पश्चिम" dir="w" k={m.pop(w)} hit={th + 6} out={rj} />}</At>
          <At at={[91.78, 23.02]}>{(x, y) => <DirSign x={x} y={y} text="दक्षिण" dir="s" k={m.pop(d)} hit={th + 8} out={rj} />}</At>
          <MapPin at={AGARTALA} k={m.pop(a)} hit={a + 22} color="#e8453c" r={26} />
          <At at={AGARTALA}>{(x, y) => (m.t > a + 20 && m.t < a + 36 ? <ImpactRing x={x} y={y} r={120} p={(m.t - a - 20) / 16} color="#fff27a" width={8} /> : null)}</At>
          <At at={AGARTALA}>{(x, y) => <Pill x={x + 150} y={y - 24} text="अगरतला" k={m.pop(a + 4)} hit={a + 12} fs={62} stem={34} />}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Sides;
