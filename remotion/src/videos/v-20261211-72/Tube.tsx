// Tube: "नली नरम प्लास्टिक की है, जो सुई के ऊपर चढ़ी थी।"
// "नली": on the tray under the lamp the cannula lies big and its soft tube turns see-through; "प्लास्टिक": the tube
// bends in a curve and springs straight; "सुई": the steel needle slides in from behind; "चढ़ी": it threads all the
// way in, its sharp bevel poking just past the tube's end.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { CANNULA, Cannula } from "../../three/daylight/cannula";
import { Bay, Cam, camAt, k01, TRAY } from "./props";

const Tube: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tube = m.at("नली", 2);
  const soft = m.at("प्लास्टिक", 20);
  const needle = m.at("सुई", 44);
  const onto = m.at("चढ़ी", 64);
  const S = 3.2;
  const c: [number, number, number] = [TRAY[0], TRAY[1] + 0.03, TRAY[2]];
  const bend = Math.sin(Math.PI * k01(f, soft, 22)) * 3;
  const pull = 1 - k01(f, needle, onto - needle + 8);
  const pose = camAt(f, [
    { at: 0, pos: [c[0] + 0.05, c[1] + 0.32, c[2] + 0.5], look: [c[0], c[1], c[2]], fov: 40 },
    { at: needle, pos: [c[0] + 0.2, c[1] + 0.36, c[2] + 0.55], look: [c[0] + 0.04, c[1], c[2]], fov: 42 },
    { at: onto, pos: [c[0] - 0.08, c[1] + 0.22, c[2] + 0.36], look: [c[0] - 0.06, c[1], c[2] + 0.04], fov: 38 },
  ], 18);
  return (
    <Bay f={f} look={pose.look}>
      <Cam pose={pose} />
      <group position={c} rotation-y={-0.75}>
        <Punch f={f} hit={tube} at={[0, 0, 0]} amt={0.08}>
          <Cannula at={[0.05, 0, 0]} color={CANNULA.blue} needle={false} bend={bend} see={k01(f, tube, 10)} s={S} />
        </Punch>
        {f >= needle - 2 && (
          <group position={[pull * 0.4, 0, 0]}>
            <Cannula at={[0.05, 0, 0]} color={CANNULA.blue} cath={false} s={S} />
          </group>
        )}
      </group>
    </Bay>
  );
};
export default Tube;
