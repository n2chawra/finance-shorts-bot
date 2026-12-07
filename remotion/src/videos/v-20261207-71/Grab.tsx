// Grab: "फिर अंदर से एक ग्रैब, नीचे की रेत खोदकर बाहर निकालता है।"
// Cut to the riverbed in section, the well cut in half (red faces), water inside, sand at its bottom; "अंदर": the
// open grab drops down the middle through the water; "ग्रैब": its jaws hit the sand; "खोदकर": they close on a load,
// a crater left behind; "बाहर": it rises out and swings over to drop the sand on the barge's heap.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CraneBarge, Grab as GrabPiece, Section, Well } from "../../three/daylight/narmada";
import { Punch } from "../../three/daylight/howrah";
import { aim, Cam, camAt, Cutaway, k01 } from "./props";

export const W0 = { top: 3.5, bottom: -16, sand: -11.5 };

const Grab: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const phir = m.at("फिर", 4);
  const andar = m.at("अंदर", 18);
  const grab = m.at("ग्रैब", 44);
  const khod = m.at("खोदकर", 66);
  const bahar = m.at("बाहर", 96);
  const pose = camAt(f, [
    { at: 0, pos: [-3, -4, 44], look: [0, -7, 0], fov: 46 },
    { at: phir, pos: [2, -5, 42], look: [0, -7, 0], fov: 46 },
    { at: grab, pos: [3, -9, 19], look: [0, -10.5, 0], fov: 44 },
    { at: khod, pos: [-2, -9.5, 18], look: [0, -10.5, 0], fov: 44 },
    { at: bahar, pos: [16, 6, 66], look: [7, 2, -6], fov: 46 },
  ], 16);
  // the grab: down from above the top to the sand, closes, back up and over to the heap
  const down = k01(f, andar - 4, Math.max(12, grab - andar + 4));
  const up = k01(f, khod + 10, 26);
  const over = k01(f, bahar + 6, 24);
  const sandY = W0.sand + 1.9;
  const y = 9 + (sandY - 9) * down + (12 - sandY) * up * down;
  const x = 16 * over;
  const z = -10 * over;
  const open = f < khod ? 1 : 1 - k01(f, khod, 8) + k01(f, bahar + 26, 10);
  const crater = 2.2 * k01(f, khod, 10);
  const a = aim(0, -26, x, z);
  return (
    <Cutaway f={f} look={pose.look}>
      <Cam pose={pose} />
      <Section f={f} wellX={0} wellBottom={W0.bottom} />
      <Well top={W0.top} bottom={W0.bottom} cut water={0} sand={W0.sand} crater={crater} />
      <CraneBarge x={0} z={-26} yaw={a.yaw} luff={a.luff} hook={[x, y, z]} f={f} />
      <Punch f={f} hit={grab} at={[x, y, z]} amt={0.035}><GrabPiece at={[x, y, z]} open={Math.min(1, Math.max(0, open))} load={f > khod ? 1 - k01(f, bahar + 26, 10) : 0} /></Punch>
      {/* the heap on a small barge */}
      <mesh position={[18, 0.8, -12]}><boxGeometry args={[12, 1.8, 8]} /><meshStandardMaterial color="#56636b" roughness={0.7} /></mesh>
      <mesh position={[18, 1.7 + 0.8 * k01(f, bahar + 30, 20), -12]} scale={[1, 0.5 + 0.5 * k01(f, bahar + 30, 20), 1]}><sphereGeometry args={[3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#b39669" roughness={1} /></mesh>
    </Cutaway>
  );
};
export default Grab;
