// Share: "कवच वाली पटरी पर, पापा की ट्रेन में एक ड्राइवर और जागता है।"
// Back in the dawn fog, low beside the near train's first sleeper coach running on. "कवच": the green band lights along
// the rails under it, ahead into the fog. "पापा": the camera rises to the coach's window, the side turning to glass: a
// father asleep under his blanket on the lower berth, the blue night lamps on. "ड्राइवर": the camera flies forward along
// the train and into the engine's cab: the Kavach screen glowing on the desk beside the driver, its curve and the
// train's dot on it. "जागता": out through the windscreen and down beside the leading bogie, the far headlight growing
// ahead on the same rails: back to the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, coachX, FOG, FogLamp, k01, KavachWorld, KAVACH_SCREEN, KL, KT, LightBead, motion, SLEEPER_HEAD } from "./props";
import { CAB, cabPt, centreA, DY, headB, K, Line, rel } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kavach = m.at("कवच", 2);
  const papa = Math.max(m.at("पापा", 30), kavach + 14);
  const driver = Math.max(m.at("ड्राइवर", 66), papa + 16);
  const jaagta = Math.max(m.at("जागता", 96), driver + 16);
  const a = -150 + 0.45 * f;
  const b = 140 - 0.45 * f;
  const coach0 = coachX(centreA(a) - KL.coupler, 0);
  const head: V3 = [coach0 + SLEEPER_HEAD[0], DY + SLEEPER_HEAD[1], SLEEPER_HEAD[2]];
  const S = KAVACH_SCREEN;
  // three places, each cut on its word: low beside the first sleeper coach rising to the father asleep at the window;
  // "ड्राइवर": in the cab over the driver's shoulder to the Kavach screen; "जागता": low beside A's leading bogie
  // looking up the line at the far headlight in the fog (the hook's first frame: the loop)
  const pose = f < driver
    ? camPath(f, [
      K(0, [coach0 + 4, 1.5, 5.4], [coach0 + 14, 0.7, 0], 50),
      K(papa, [head[0] + 1.3, head[1] + 0.65, 4.3], [head[0] + 0.3, head[1] + 0.1, head[2]], 44, 22),
    ], 22, 0, p.beat.frames)
    : f < jaagta
      ? camPath(f, [
        // behind and beside the driver: his head and shoulder, and on the desk the Kavach screen awake beside him
        K(driver, cabPt(a, [-0.7, 1.72, 0.1]), cabPt(a, [0.85, 1.15, -0.62]), 50),
        K(driver + 1, cabPt(a, [-0.5, 1.66, 0.02]), cabPt(a, [0.85, 1.12, -0.66]), 46, 34),
      ], 22, 0, p.beat.frames)
      : camPath(f, [
        K(jaagta, rel(a, [-8.5, 1.45, 2.8]), rel(a, [30, 1.9, -0.7]), 42),
        K(jaagta + 1, rel(a, [-9.5, 1.5, 2.9]), rel(a, [30, 1.9, -0.7]), 42, 30),
      ], 22, 0, p.beat.frames);
  const lx = pose.pos[0] - (centreA(a) + CAB.dx), ly = pose.pos[1] - (DY + CAB.dy);
  const inCab = lx > -1.2 && lx < 1.22 && ly > 0 && ly < 2.3 && Math.abs(pose.pos[2]) < 1.5;
  const near = Math.abs(pose.pos[0] - head[0]) < 8;
  return (
    <KavachWorld f={f} look={pose.look} fog={FOG.line} shadowBox={8}>
      <CamNow pose={pose} />
      <Line f={f}
        a={{ x: a, beam: 1, lamp: inCab ? 0 : 1, lampS: 3, engine: !inCab, see: near ? k01(f, papa - 6, 12) : 0, night: 0.75, coaches: 2 }}
        cab={inCab ? { speed: 0.6, handle: 0, screen: 1, curve: 1, dot: 0.3, hands: "drive", glance: 0.35 * k01(f, driver + 8, 14), fog: 0.3, open: 0, label: "KAVACH", text: "", warn: "" } : null}
        b={{ x: b, lamp: 0, beam: 1 }}
        bandA={k01(f, kavach - 2, 24)} track={{ x0: a - 90, x1: a + 220, stones: 16 }} sigHalo={0.25} station={null}>
        {/* "कवच": Kavach's limit lights along the near rail, racing ahead of the train into the fog */}
        {f < driver && <LightBead id="band" pts={[[coach0 - 10, KT.railTop + 0.06, 0.84], [a + 160, KT.railTop + 0.06, 0.84]]} k={k01(f, kavach - 2, 30)} r={0.09} color="#2ee07a" f={f} hit={kavach} />}
        {/* "जागता": the far headlight grows ahead on the same rails, back to the first frame */}
        <FogLamp id="shareB" at={headB(b)} k={k01(f, jaagta, 20)} s={8 + 10 * k01(f, jaagta, 30)} f={f} hit={jaagta + 8} />
      </Line>
    </KavachWorld>
  );
};
export default Share;
