// Neck: "और अगरतला से कोलकाता, भारत के रास्ते? असम घूमकर, चिकन नेक से होकर, जबकि सीधा कोलकाता, बस बांग्लादेश के उस पार!"
// On "कोलकाता" the camera eases back once to the whole road and Kolkata's pin lights far to the west; on "असम" the truck leaves Tripura's door,
// its road drawing north up through Assam; on "चिकन" it squeezes west through the thin Siliguri Corridor under a sign;
// Bangladesh's flag plants between on "बांग्लादेश"; on "पार" a short dashed straight line flashes from Agartala to Kolkata across Bangladesh, tiny beside the long road.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { MapPin, MapRoute } from "../../flat/map";
import { AGARTALA, At, BdFlag, DirSign, GREEN, MapBeat, Pill, ROUTEV, TRI, Truck, lit, type LL } from "./props";

const KOLKATA: LL = [88.36, 22.57];
const ROAD: LL[] = [AGARTALA, [92.05, 24.1], [92.45, 24.75], [92.4, 25.4], [91.74, 26.14], [90.3, 26.45], [89.2, 26.6], [88.43, 26.71], [88.2, 25.6], [88.1, 24.2], KOLKATA];

const Neck: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ko = m.at("kolkata", 20), ra = m.at("raste", 34), hk = m.at("hokar", 100), jb = m.at("jabki", 106), as = m.at("assam2", 60), gh = m.at("ghoom", 75), ne = m.at("neck", 90), sd = m.at("seedha", 112), pa = m.at("paar", 130), bn = m.at("bd_n", 122);
  const roadK = m.lerp([ra, as + 4], [0, 0.08]) + m.lerp([as + 4, gh], [0, 0.28]) + m.lerp([gh, ne + 4], [0, 0.22]) + m.lerp([ne + 4, hk + 6], [0, 0.08]) + m.lerp([hk + 6, sd], [0, 0.08]) + m.lerp([sd, pa - 4], [0, 0.26]);
  return (
    <MapBeat p={p} keys={[[0, { c: [90.9, 24.3], ppd: 290 }], ["kolkata", ROUTEV, 40]]}
      states={() => ({
        Tripura: lit("Tripura", { fill: TRI, lift: 0.3 }), Assam: lit("Assam", { k: 0.6 + 0.4 * m.lerp([as, as + 12], [0, 1]) }),
        "West Bengal": lit("West Bengal", { paint: m.lerp([ko - 2, ko + 18], [0, 1]), from: KOLKATA, trace: m.lerp([ne, ne + 24], [0, 1]) }),
        Meghalaya: lit("Meghalaya", { k: 0.5 }),
      })}>
      {() => (
        <g>
          <MapPin at={AGARTALA} k={1} color="#e8453c" r={20} />
          <At at={[90.25, 23.55]}>{(x, y) => <BdFlag x={x} y={y} k={m.pop(bn - 4)} hit={pa + 2} s={0.8} />}</At>
          <MapPin at={KOLKATA} k={m.pop(ko)} hit={sd + 2} color="#e8453c" r={22 + 8 * m.pulse(pa + 4, 10)} />
          <At at={KOLKATA}>{(x, y) => <Pill x={Math.max(250, x + 40)} y={y - 10} text="कोलकाता" k={m.pop(ko + 4)} hit={pa + 10} fs={56} stem={40} />}</At>
          <MapRoute via={ROAD} k={roadK} color={GREEN} width={18} mover={(x, y) => (roadK > 0.01 && roadK < 0.99 ? <Truck x={x} y={y + 20} s={0.95} k={1} face={1} roll={roadK * 3000} /> : null)} />
          <At at={[88.43, 26.6]}>{(x, y) => <DirSign x={Math.max(250, x + 60)} y={y} text="चिकन नेक" dir="w" k={m.pop(ne)} hit={ne + 8} color="#b3462f" fs={60} />}</At>
          <MapPin at={AGARTALA} k={m.pop(bn)} hit={pa} color="#ffffff" r={16} />
          <MapRoute via={[AGARTALA, KOLKATA]} k={m.lerp([pa - 2, pa + 14], [0, 1])} color="#ffffff" width={14} dash />
        </g>
      )}
    </MapBeat>
  );
};
export default Neck;
