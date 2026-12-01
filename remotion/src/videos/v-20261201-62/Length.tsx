// Length: "और लद्दाख से कन्याकुमारी, {fact1} लंबा।" The width ruler stays; on "ऊपर" a second ruler starts at Ladakh and on "नीचे" it reaches
// Kanyakumari and its board drops with the length.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { At, Board, F, GOLD, MapWith, Ruler, lerpF } from "./props";

const Length: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { len?: string; width?: string } }).fig ?? {};
  const au = m.at("aur", 0), up = m.at("upar", 2), ne = m.at("neeche", 14), lb = m.at("lamba", 40);
  const f = lerpF(F.wide, { center: [F.wide.center[0], F.wide.center[1] - 1.0], scale: F.wide.scale * 1.04 }, m.lerp([60, m.end], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012) + 0.03 * m.pulse(lb, 6)}>
        <MapWith f={f} t={m.t} states={{ "Arunachal Pradesh": { fill: GOLD, lift: 0.2 }, Gujarat: { fill: "#5a86b8", lift: 0.2 }, Ladakh: { fill: "#c9b6f2", k: m.lerp([up, up + 10], [0, 1]) }, "Tamil Nadu": { fill: "#c9b6f2", k: m.lerp([ne, ne + 10], [0, 1]) } }}>
          <Ruler a={[68.2, 23.6]} b={[97.3, 27.9]} k={1} />
          <At ll={[88.5, 26.4]}>{(x, y) => <Board x={x} y={y + 150 - 30 * m.pulse(au + 2, 10)} k={1} value={fig.width ?? ""} fs={60} />}</At>
          <Ruler a={[77.3, 35.6]} b={[77.55, 8.2]} k={m.lerp([up, ne], [0, 1])} color="#ff8fc4" />
          <At ll={[77.55, 8.2]}>{(x, y) => <circle cx={x} cy={y} r={20 + 26 * m.pulse(60, 16)} fill="#ff8fc4" opacity={0.6 * m.pulse(60, 16)} data-probe="skip" />}</At>
          <At ll={[77.3, 35.6]}>{(x, y) => <circle cx={x} cy={y} r={20 + 26 * m.pulse(60, 16)} fill="#ff8fc4" opacity={0.6 * m.pulse(60, 16)} data-probe="skip" />}</At>
          <At ll={[77.4, 15.5]}>{(x, y) => <Board x={x + 230} y={y} k={m.pop(lb - 2, 10)} value={fig.len ?? ""} bg="#ff8fc4" fg="#1d1a2b" />}</At>
        </MapWith>
      </View>
    </Stage>
  );
};
export default Length;
