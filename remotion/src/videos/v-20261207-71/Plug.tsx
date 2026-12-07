// Plug: "पक्की ज़मीन पर पहुँचकर, नीचे कंक्रीट का प्लग, ऊपर ढक्कन लगता है।"
// Deep in the section: "पक्की": the cutting edge arrives on the dark hard layer and stops; "ज़मीन": the hard face
// glints; "प्लग": concrete runs out of the pipe's foot and fills the bottom; "ऊपर": rise up the shaft;
// "ढक्कन": a thick cap slides onto the top and the pier starts to rise on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CapPier, NM, Section, Tremie, Well } from "../../three/daylight/narmada";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, Cutaway, k01, orbit } from "./props";

export const TOP = 2;

const Plug: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pakki = m.at("पक्की", 4);
  const zameen = m.at("ज़मीन", 22);
  const plug = m.at("प्लग", 50);
  const upar = m.at("ऊपर", 70);
  const dhakkan = m.at("ढक्कन", 92);
  const H = NM.hard;
  const pose = orbit(camAt(f, [
    { at: 0, pos: [8, H + 10, 46], look: [0, H + 5, 0], fov: 46 },
    { at: zameen, pos: [-8, H + 9, 38], look: [0, H + 4, 0], fov: 46 },
    { at: Math.round((zameen + plug) / 2), pos: [6, H + 8, 34], look: [0, H + 4, 0], fov: 46 },
    { at: plug, pos: [2, H + 5, 21], look: [0, H + 3.5, 0], fov: 44 },
    { at: upar, pos: [6, -8, 50], look: [0, -4, 0], fov: 46 },
    { at: dhakkan, pos: [14, 10, 70], look: [0, 6, 0], fov: 46 },
  ], 18), f, 0.003, 0.03);
  const arrive = k01(f, pakki - 6, 34);
  const bottom = H + 3 * (1 - arrive);
  const top = TOP + 3 * (1 - arrive);
  const plugTop = bottom + 0.05 + 7 * k01(f, plug - 4, 26);
  const pour = k01(f, plug - 6, 6) * (1 - k01(f, upar + 10, 10));
  const glint = Math.max(0, Math.sin((f - zameen) * 0.25)) * k01(f, zameen, 4) * (1 - k01(f, zameen + 16, 8));
  return (
    <Cutaway f={f} look={pose.look}>
      <Cam pose={pose} />
      <Section f={f} wellX={0} wellBottom={bottom} />
      {glint > 0.01 && <mesh position={[0, H - 0.4, 0.05]}><planeGeometry args={[60, 0.8]} /><meshBasicMaterial color="#fff2c8" transparent opacity={0.5 * glint} toneMapped={false} /></mesh>}
      <Well top={top} bottom={bottom} cut water={-999} sand={bottom + 0.4} plug={plugTop} />
      {pour > 0.01 && <Tremie top={top + 2} bottom={plugTop + 0.4} pour={pour} f={f} />}
      <Punch f={f} hit={dhakkan} at={[0, TOP, 0]} amt={0.035}><CapPier top={TOP} k={k01(f, dhakkan - 2, 16)} pier={k01(f, dhakkan + 14, 30) * 0.5} cut /></Punch>
    </Cutaway>
  );
};
export default Plug;
