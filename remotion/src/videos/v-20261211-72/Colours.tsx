// Colours: "कैनुला अक्सर अलग रंगों की होती है: नीली, हरी, नारंगी।"
// "कैनुला": the trolley's drawer slides open and cannulas tip out onto the tray; "नीली": a blue one stands up;
// "हरी": a green one beside it; "नारंगी।": an orange one last, the three in a row.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { CANNULA, Cannula } from "../../three/daylight/cannula";
import { Bay, Cam, camAt, k01, TRAY } from "./props";

const COLS = [CANNULA.blue, CANNULA.green, CANNULA.orange];

const Colours: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const can = m.at("कैनुला", 4);
  const colour = m.at("रंगों", 16);
  const hits = [m.at("नीली", 30), m.at("हरी", 44), m.at("नारंगी।", 58)];
  const S = 2.6;
  const pose = camAt(f, [
    { at: 0, pos: [TRAY[0] + 0.15, TRAY[1] + 0.35, TRAY[2] + 0.65], look: [TRAY[0], TRAY[1] - 0.06, TRAY[2] + 0.1], fov: 42 },
    { at: hits[0]!, pos: [TRAY[0] - 0.05, TRAY[1] + 0.14, TRAY[2] + 0.38], look: [TRAY[0] - 0.08, TRAY[1] + 0.06, TRAY[2]], fov: 38 },
    { at: hits[2]!, pos: [TRAY[0] + 0.02, TRAY[1] + 0.2, TRAY[2] + 0.5], look: [TRAY[0], TRAY[1] + 0.06, TRAY[2]], fov: 40 },
  ], 16);
  return (
    <Bay f={f} look={pose.look} drawer={k01(f, can, 12)}>
      <Cam pose={pose} />
      {COLS.map((c, i) => {
        const tip = k01(f, can + 6 + i * 3, 12);
        const spin = k01(f, colour + i * 3, 10);
        const up = k01(f, hits[i]!, 10);
        const x = TRAY[0] - 0.12 + i * 0.12;
        const y = TRAY[1] + 0.008 + up * 0.075 * S * 0.5;
        const z = TRAY[2] + 0.16 - tip * 0.16;
        return (
          <Punch key={i} f={f} hit={hits[i]!} at={[x, y, z]} amt={0.12}>
            <Cannula at={[x, y, z]} color={c} needle={up < 0.5} s={S} pitch={-up * Math.PI / 2} yaw={(1 - up) * (0.3 + i * 0.4 + spin * Math.PI * 2)} />
          </Punch>
        );
      })}
    </Bay>
  );
};
export default Colours;
