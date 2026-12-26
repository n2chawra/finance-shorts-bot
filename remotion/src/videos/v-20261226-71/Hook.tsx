// Hook: "धुंध में, एक ही पटरी पर दो ट्रेनें आमने-सामने,"
// Frame 0 is the brake beat's moment (story.json first_ten): low beside the near engine's leading bogie, its brake
// blocks clamped on the wheels and throwing sparks, the far train's headlight huge in the fog ahead on the same rails,
// the gap not yet closed; on "धुंध" the camera eases along the bogie toward the light. "पटरी": cut high and wide over the
// one line in the dawn fog, the near train below with its headlight cone, the fields fading out. "दो": the far train's
// headlight swings out of the fog on the same rails. "आमने-सामने": the camera drops in behind the near engine's cab:
// the two headlights face each other down one line, the gap between them shrinking.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, FogLamp, k01, KavachWorld, motion, WheelGlow } from "./props";
import { Glare, headB, K, Line, onScreen, rel, wheelsA } from "./shots";

/** frame 0: the brake beat's positions (A braking hard, B close in the fog ahead) */
const FLASH_A = -96, FLASH_B = 6;
/** the fog of the hook: thick enough to hide the far train's body, thin enough for its shape to loom */
const HOOK_FOG = { near: 16, far: 270 };
const WIDE_FOG = { near: 30, far: 460 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dhundh = m.at("धुंध", 2);
  const patri = Math.min(Math.max(m.at("पटरी", 30), dhundh + 12), 44);
  const do_ = Math.max(m.at("दो", 44), patri + 8);
  const aamne = Math.max(m.at("आमने-सामने", 62), do_ + 10);

  if (f < patri) {
    // the flash (story.json first_ten frame 0): close and low behind A's leading bogie, its brake blocks clamped on the
    // wheels and sparks spraying along the left of the frame; ahead on the same rails B's headlight HUGE in the fog
    const a = FLASH_A + 0.18 * f;
    const b = FLASH_B - 0.55 * f;
    const pose = camPath(f, [
      K(0, rel(a, [-10.5, 0.62, 1.95]), rel(a, [30, 1.5, -0.55]), 46),
      K(dhundh, rel(a, [-9.6, 0.6, 1.9]), rel(a, [30, 1.7, -0.5]), 44, 30),
    ], 22, 0, patri);
    return (
      <KavachWorld f={f} look={rel(a, [6, 1.2, 0])} fog={HOOK_FOG} shadowBox={10} exposure={0.92}
        overlay={<Glare at={onScreen(pose, headB(b))} r={470 + 3 * f + 60 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - dhundh) / 16)) * Math.PI))} k={1} />}>
        <CamNow pose={pose} />
        <Line f={f} a={{ x: a, brake: 1, sparks: 1, beam: 1, lamp: 1, lampS: 3 }} b={{ x: b, lamp: 0, beam: 1 }}
          track={{ x0: a - 60, x1: b + 40, stones: 22 }} sigHalo={0}>
          <WheelGlow id="hw" at={wheelsA(a)} k={1} f={f} s={1.5} />
          {/* the far headlight, huge in the fog: it flares on "धुंध" */}
          <FogLamp id="flashB" at={rel(headB(b)[0] - 1.5, [0, headB(b)[1], headB(b)[2]])} k={1} s={62 + 0.5 * f} f={f} hit={dhundh} xray />
          {/* its glare whitening a third of the frame (tints the fog, so it reads on the pale grey) */}
          <FogLamp id="flashB3" at={rel(headB(b)[0] - 1.5, [0, headB(b)[1], headB(b)[2]])} k={0.85} s={46} color="#fff4d6" flare={0} f={f} hit={dhundh} xray solid />
          <FogLamp id="flashB2" at={rel(headB(b)[0] - 1.5, [0, headB(b)[1], headB(b)[2]])} k={1} s={20} flare={0} f={f} hit={dhundh} xray />
        </Line>
      </KavachWorld>
    );
  }

  // the hook's own shot: both trains at speed on one line in the fog, seen down the line in a long lens so both are in
  // the frame on the same rails, the gap closing
  const v = 0.9;
  const a = -150 + v * f;
  const b = 150 - v * f;
  const pose = camPath(f, [
    // high behind A in a long lens: A at the bottom of the frame, B's headlight at the top, one line between them
    // lower and closer in a long lens, so both engines read: A big at the bottom, B on the same rails at the top
    K(patri, rel(a, [-70, 15, 5]), [(a + b) / 2, 0.5, 0], 15),
    K(do_, rel(a, [-64, 13, 4.5]), [(a + b) / 2 + 4, 1, 0], 14, 20),
    K(aamne, rel(a, [-21, 6.6, 3.4]), rel(a, [90, 3.2, 0]), 24, 26),
  ], 22, 0.02, p.beat.frames);
  const lampB = k01(f, do_ - 6, 18);
  return (
    <KavachWorld f={f} look={pose.look} fog={WIDE_FOG} shadowBox={40}>
      <CamNow pose={pose} />
      <Line f={f} a={{ x: a, beam: 1, lamp: 1, lampS: 5 }} b={{ x: b, beam: 1, lamp: 0 }} sigHalo={0.6}>
        {/* "दो": the far train's headlight swings out of the fog */}
        <FogLamp id="wideB" at={headB(b)} k={0.35 + 0.65 * lampB} s={10 + 16 * lampB} f={f} hit={do_} />
      </Line>
    </KavachWorld>
  );
};
export default Hook;
