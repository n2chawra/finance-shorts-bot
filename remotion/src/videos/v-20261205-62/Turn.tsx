// "फिर {fact14} में, देश के दो कोनों पर एक साथ, गोवा, अरुणाचल, मिज़ोरम।" The calendar flips with a low hit on "फिर", the camera
// pulls back over all of India on "देश", the west coast and the north-east glow on "कोनों", a bright arc links them on "साथ",
// then Goa, Arunachal Pradesh and Mizoram paint in on their names.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FillBeat } from "./Fill";
import { F, G87 } from "./props";
import { useAt } from "../../flat/map";

const Arc: React.FC<{ k: number; glow: number }> = ({ k, glow }) => {
  const at = useAt();
  const a = at([74.0, 15.4]), b = at([93.5, 26.0]);
  if (!a || !b || k <= 0) return null;
  const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 260;
  const len = 1400;
  return (
    <g data-probe="skip">
      {[a, b].map((c, i) => <circle key={i} cx={c[0]} cy={c[1]} r={50 + 30 * glow} fill="#ffd84a" opacity={0.35 * glow} />)}
      <path d={`M ${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}`} fill="none" stroke="#ffd84a" strokeWidth={12} strokeLinecap="round" strokeDasharray={`${len * k} ${len}`} />
    </g>
  );
};

const Turn: React.FC<SceneProps> = (p) => (
  <FillBeat p={p} id="turn" names={G87} events={["goa", "arunachal", "mizoram"]} hit={"phir"} bg="#1d1430" tagAt={{ "Arunachal Pradesh": [93.0, 27.6] }} tagDy={{ "Arunachal Pradesh": 110, Mizoram: 90 }}
    keys={[["start", F.mid], ["desh", F.band], ["goa", F.goa], ["arunachal", F.ne]]} years={[["y1987", "phir"]]}>
    {(m) => <Arc k={m.lerp([m.at("saath", 60), m.at("saath", 60) + 14], [0, 1]) * (1 - m.lerp([m.at("goa", 80) - 6, m.at("goa", 80)], [0, 1]))} glow={m.pulse(m.at("kono", 50) + 6, 16)} />}
  </FillBeat>
);
export default Turn;
