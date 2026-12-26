// Payoff: "सामने वाली की हद भी पहले ख़त्म थी, तो दोनों रुकीं, टकराईं नहीं।"
// From the brake beat's view by the near engine's wheels, the camera lifts over the single line, the train braking at
// the end of its green band. "सामने": the far train's own
// green band lights along the rails from the other side, toward the station. "हद": the camera comes down the line, the
// far band still running on. "ख़त्म": its front stops dead short of its red signal: both bands end with bare rail and the
// station between them. "रुकीं": both trains
// grind to a halt, sparks dying, each at the end of its band. "टकराईं": the camera lifts as the fog thins: the two
// headlights hold steady, nose to nose, the station's tower between them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, FogLamp, k01, KavachWorld, KT, LightBead, motion, WheelGlow } from "./props";
import { braking, brakingEnd, headA, headB, K, Line, rel, STOP_A, STOP_B, wheelsA, wheelsB } from "./shots";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const saamne = m.at("सामने", 2);
  const had = Math.max(m.at("हद", 22), saamne + 10);
  const khatm = Math.max(m.at("ख़त्म", 46), had + 10);
  const ruki = Math.max(m.at("रुकीं", 70), khatm + 10);
  const takraai = Math.max(m.at("टकराईं", 92), ruki + 12);
  const len = ruki + 8;
  const v0 = 0.9;
  const left = brakingEnd(v0, 0, len);
  const a = STOP_A - left + braking(f, v0, 0, len);
  const b = STOP_B + left - braking(f, v0, 0, len);
  const moving = f < len ? 1 - f / len : 0;
  // from the brake beat's view at A's wheels (a match), up and back over the line: A big in the foreground at the end
  // of its band, the station in the middle, B beyond at the end of its own band, the red signals between
  const pose = camPath(f, [
    K(0, rel(a, [-2.4, 0.9, 3.9]), rel(a, [-5.4, 0.72, 0]), 46),
    // high behind A in a long lens: A at the bottom of the frame, the station in the middle, B at the top, each at the
    // end of its own green band
    K(saamne, [-200, 40, 12], [0, 0, 0], 22, 30),
    K(takraai - 4, [-196, 36, 11], [0, 1, 0], 21, 30),
  ], 22, 0, p.beat.frames);
  const thin = k01(f, takraai - 6, 26);
  const fog = { near: 90 + 60 * thin, far: 620 + 300 * thin };
  return (
    <KavachWorld f={f} look={pose.look} fog={fog} shadowBox={pose.pos[1] > 50 ? 90 : 40}>
      <CamNow pose={pose} />
      <Line f={f}
        a={{ x: a, brake: 1, sparks: moving, beam: 1, lamp: 0 }}
        b={{ x: b, brake: 1, sparks: moving, beam: 1, lamp: 0 }}
        bandA={1} bandB={k01(f, saamne, Math.max(12, khatm - saamne))} station={{ racks: 1 }} sigHalo={0.8}>
        {/* each train's limit as a lit band on the rails from its nose to its stop: A's already there, B's painted on
            "सामने"; each train eats its band and halts at its end, the bare rail and the station between them */}
        <LightBead id="bandA" pts={[[a, KT.railTop + 0.05, 0], [STOP_A, KT.railTop + 0.05, 0]]} k={1} r={0.5} color="#2ee07a" f={f} />
        <LightBead id="bandB" pts={[[STOP_B, KT.railTop + 0.05, 0], [b, KT.railTop + 0.05, 0]]} k={k01(f, saamne, 18)} r={0.8} color="#2ee07a" f={f} hit={saamne} />
        <FogLamp id="endA" at={[STOP_A, KT.railTop + 0.4, 0]} k={0.8} s={3} color="#2ee07a" flare={0} f={f} hit={ruki} />
        <FogLamp id="endB" at={[STOP_B, KT.railTop + 0.4, 0]} k={0.8 * k01(f, khatm - 6, 10)} s={3} color="#2ee07a" flare={0} f={f} hit={khatm} />
        <WheelGlow id="pwa" at={wheelsA(a)} k={moving} f={f} s={2.2} />
        <WheelGlow id="pwb" at={wheelsB(b)} k={moving} f={f} s={3} />
        {/* "रुकीं": both headlights settle as the trains come to rest, nose to nose */}
        <FogLamp id="pa" at={headA(a)} k={1} s={7} f={f} hit={ruki} />
        <FogLamp id="pb" at={headB(b)} k={1} s={7} f={f} hit={ruki} />
      </Line>
    </KavachWorld>
  );
};
export default Payoff;
