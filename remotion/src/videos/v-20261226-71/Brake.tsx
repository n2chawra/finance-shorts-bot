// Brake: "और ड्राइवर चूका तो? ब्रेक वो ख़ुद लगाता है।"
// Close on the Kavach screen, the train's dot on the braking curve. "ड्राइवर": the dot reaches the curve's limit and
// the screen and the desk lamps turn red. "चूका": the camera drops to the driver's hands: they stay on the desk, the
// brake handle beside them untouched. "ब्रेक": a pulse runs from the onboard Kavach unit by the back wall down its cable
// into the brake valve under the desk, which lights, and air rushes out of it; the handle still has not moved.
// "ख़ुद": cut low to the engine's wheels outside: the brake blocks clamp, sparks spray and the train slows.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { a9Knob, CamNow, camPath, FOG, FogLamp, k01, KavachWorld, KAVACH_SCREEN, KAVACH_VALVE, motion, Plume, WheelGlow } from "./props";
import { braking, cabPt, K, Line, rel, wheelsA } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const Brake: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const driver = Math.max(m.at("ड्राइवर", 6), 2);
  const chooka = Math.max(m.at("चूका", 22), driver + 10);
  const brake = Math.max(m.at("ब्रेक", 48), chooka + 12);
  const khud = Math.max(m.at("ख़ुद", 70), brake + 14);
  // the cab until the valve has let its air out, then the wheels outside
  const outAt = Math.max(khud + 13, brake + 22);
  const floor = f >= brake && f < outAt;
  const outside = f >= outAt;
  const a = -108 + braking(f, 0.5, brake + 6, 150);
  const c = (q: V3) => cabPt(a, q);
  const S = KAVACH_SCREEN;
  const knob = a9Knob(0);
  const valve = KAVACH_VALVE;
  const pose = outside
    ? camPath(f, [
      K(outAt, rel(a, [-1.8, 1.0, 4.3]), rel(a, [-5.4, 0.75, 0]), 48),
      K(outAt + 1, rel(a, [-2.4, 0.9, 3.9]), rel(a, [-5.4, 0.72, 0]), 46, 40),
    ], 22, 0, p.beat.frames)
    : floor
      // "ब्रेक": cut to behind the driver by the left wall, looking down along the floor: the command runs from the
      // onboard unit along its cable under the desk into the brake valve; the A9 handle above it never moves
      ? camPath(f, [
        K(brake, c([-0.5, 1.5, -1.3]), c([0.6, 0.3, -1.36]), 62),
        K(brake + 1, c([-0.38, 1.36, -1.34]), c([0.64, 0.26, -1.36]), 60, 30),
      ], 22, 0, p.beat.frames)
      : camPath(f, [
        K(0, c([S[0] - 0.56, S[1] + 0.3, S[2] + 0.12]), c([S[0] + 0.01, S[1] - 0.015, S[2] + 0.05]), 40),
        K(chooka, c([0.76, 1.34, -0.2]), c([0.3, 0.84, -0.95]), 50, 18),
      ], 22, 0, p.beat.frames);
  const alarm = k01(f, driver - 2, 6);
  const pulse = k01(f, brake - 2, 18);
  return (
    <KavachWorld f={f} look={pose.look} fog={outside ? FOG.line : FOG.thick} shadowBox={outside ? 6 : 4}>
      <CamNow pose={pose} />
      <Line f={f}
        a={outside ? { x: a, brake: 1, sparks: 1, beam: 1, lamp: 1, lampS: 3 } : { x: a, engine: false, lamp: 0, coaches: 0 }}
        cab={outside ? null : { speed: 0.78, handle: 0, pulse, screen: 1, curve: 1, dot: 0.52 + 0.03 * k01(f, 0, driver), alarm, hands: "desk", glance: 0.3, fog: 0.3, open: 0, label: "KAVACH", text: "", warn: "", f }}
        b={{ x: 100 - 0.3 * f, lamp: 1, lampS: 14 }} track={{ x0: a - 40, x1: a + 150, stones: outside ? 26 : 10 }} sigHalo={0.3} sigFog={0.9} station={null}>
        {/* "ब्रेक": Kavach's command runs from the onboard unit along the floor to the brake valve under the desk */}
        {outside && <WheelGlow id="bw" at={wheelsA(a)} k={1} f={f} s={0.9} />}
        {/* the command itself runs along the cab's own cable (`pulse`) */}
        {!outside && <FogLamp id="valve" at={c([valve[0], 0.3, valve[2]])} k={0.8 * k01(f, brake + 14, 6)} s={0.4} color="#3fd2ff" flare={0} f={f} hit={brake + 14} xray />}
        {!outside && <Plume at={c(valve)} t={f} k={k01(f, brake + 10, 6)} col="#f2f4f6" n={12} rise={0.5} spread={0.2} size={0.16} dir={[0.2, 0.4, 1]} rate={0.05} seed={7} opacity={0.6} />}
      </Line>
    </KavachWorld>
  );
};
export default Brake;
