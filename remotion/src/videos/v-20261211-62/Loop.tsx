// Loop: "आपके स्टेट का जीआई खाना कौन-सा है? कमेंट करो, और बताओ..." The camera pulls back to all of India with nine states
// painted; the unpainted states pulse grey on "स्टेट", a blank tag drops on "खाना", a comment bubble pops on "कमेंट", and
// the camera glides back to Bengal and Odisha with the bowl, the opening frame, on "बताओ".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Txt, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { At, Bowl, F, FillBeat, FoodTag, ORDER } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const st = m.at("state", 12), kh = m.at("khana", 26), cm = m.at("comment", 44), bt = m.at("batao", 60);
  const grey = ["Rajasthan", "Uttar Pradesh", "Gujarat", "Maharashtra", "Chhattisgarh", "Jharkhand", "Kerala", "Punjab", "Assam"];
  return (
    <FillBeat p={p} before={ORDER} items={[]} keys={[[0, F.india], ["batao", F.east]]}
      extra={() => Object.fromEntries(grey.map((g) => [g, { fill: "#9a9ea6", k: 0.25 + 0.5 * m.pulse(st + 4, 18) * (m.t < bt ? 1 : 0) }]))}
      children={() => (
        <>
          <At at={[78.0, 22.5]}>{(x, y) => <FoodTag x={x} y={y} name="?" k={m.pop(kh - 2, 8) * (m.t < bt ? 1 : 0)} hit={cm} dy={-200} />}</At>
          <At at={[86.4, 21.6]}>{(x, y) => <Bowl x={x + 30} y={y + 40} s={1.15 * Math.min(1, m.pop(bt + 4, 10))} t={m.t} />}</At>
        </>
      )}
      over={() => (cm > 0 && m.t >= cm - 2 && m.t < bt ? (
        <Alive x={700} y={520} k={m.pop(cm - 2, 8)} idle={0.5}>
          <rect x={520} y={440} width={380} height={150} rx={40} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
          <path d="M600 588 L580 650 L650 588 Z" fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
          <Txt x={710} y={520} size={60} fill={INK} weight={800}>कमेंट</Txt>
        </Alive>
      ) : null)}
    />
  );
};
export default Loop;
