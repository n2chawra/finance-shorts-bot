// Stop: "फिर भी ब्रेक लगे, और वो हाथ किसी इंसान का नहीं था।"
// Cut low on the rails ahead of the near engine, its headlight in the fog. "फिर": the brake blocks bite on every wheel
// and sparks spray, the engine still coming. "ब्रेक": the camera rises up the nose to the windscreen and in through it:
// the driver's hands still resting on the desk. "हाथ": close by the brake stand under the desk: the brake handle stays
// where it is, but the brake valve below it lights and air rushes out of it. "इंसान": a big "?" hangs beside the still
// handle; through the windscreen the far headlight keeps growing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { a9Knob, CamNow, camPath, FOG, FogLamp, k01, KavachWorld, KAVACH_VALVE, motion, Plume, QuestionMark, WheelGlow } from "./props";
import { braking, CAB, cabPt, centreA, DY, K, Line, rel, wheelsA } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const Stop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const phir = m.at("फिर", 2);
  const brake = Math.max(m.at("ब्रेक", 22), phir + 10);
  const haath = Math.max(m.at("हाथ", 54), brake + 16);
  const insaan = Math.max(m.at("इंसान", 80), haath + 12);
  const a = -112 + braking(f, 0.6, phir, 260);
  const b = 112 - 0.4 * f;
  const c = (q: V3) => cabPt(a, q);
  const knob = a9Knob(0);
  // "फिर" .. "ब्रेक लगे": close and low on A's leading bogie: the brake blocks clamp on the wheels, sparks spraying.
  // Then cut inside, behind the driver by the left wall: the A9 handle above, untouched; below it the brake valve under
  // the desk lights as Kavach's command runs down the cable and vents air. "हाथ": the driver's resting hands beside
  // the untouched handle, a "?" hanging over it
  const cutIn = Math.min(brake + 8, haath - 12);
  const pose = f < cutIn
    ? camPath(f, [
      K(0, rel(a, [-1.6, 0.62, 2.3]), rel(a, [-6.2, 0.5, 0.6]), 46),
      K(brake, rel(a, [-2.2, 0.58, 2.1]), rel(a, [-6.0, 0.48, 0.7]), 42, 22),
    ], 22, 0, p.beat.frames)
    : f < haath
    ? camPath(f, [
      K(cutIn, c([-0.5, 1.5, -1.3]), c([0.6, 0.3, -1.36]), 62),
      K(cutIn + 1, c([-0.4, 1.4, -1.33]), c([0.63, 0.27, -1.36]), 60, 30),
    ], 22, 0, p.beat.frames)
    : camPath(f, [
      // in front of the driver, over the desk: his hands resting on its edge, the A9 handle untouched beside them; under
      // the desk the brake valve glows as Kavach's command reaches it
      K(haath, c([0.78, 1.32, -0.22]), c([0.3, 0.72, -1.05]), 54),
      K(haath + 1, c([0.84, 1.38, -0.14]), c([0.3, 0.78, -1.0]), 54, 40),
    ], 22, 0, p.beat.frames);
  // inside the cab once the camera is behind the windscreen: the cab model is drawn in the engine's place
  const lx = pose.pos[0] - (centreA(a) + CAB.dx), ly = pose.pos[1] - (DY + CAB.dy);
  const inCab = lx < 1.22 && ly > 0 && ly < 2.3 && Math.abs(pose.pos[2]) < 1.5;
  const pulse = k01(f, cutIn - 4, 14);
  const air = k01(f, cutIn + 8, 6);
  const q = c([0.42, 1.12, -0.82]);
  const valve = c(KAVACH_VALVE);
  return (
    <KavachWorld f={f} look={pose.look} fog={FOG.line} shadowBox={inCab ? 4 : 10}>
      <CamNow pose={pose} />
      <Line f={f}
        a={{ x: a, brake: k01(f, 0, 8), sparks: k01(f, phir, 6), beam: 1, lamp: inCab ? 0 : 1, lampS: 3.5, engine: !inCab, coaches: inCab ? 0 : 2 }}
        cab={inCab ? { speed: 0.7 - 0.2 * k01(f, haath, 60), handle: 0, pulse, screen: 0, hands: "desk", glance: 0.1, fog: 0.3, open: 0, label: "", text: "", warn: "" } : null}
        b={{ x: b, lamp: 1, lampS: 14 + 0.12 * f, beam: 1 }}
        track={{ x0: a - 40, x1: b + 50, stones: 16 }} sigHalo={0.3} sigFog={0.9}>
        {!inCab && <WheelGlow id="sw" at={wheelsA(a)} k={k01(f, phir, 6)} f={f} s={1.2} />}
        {inCab && <Plume at={valve} t={f} k={air * (1 - k01(f, insaan + 10, 20))} col="#f2f4f6" n={12} rise={0.5} spread={0.2} size={0.16} dir={[0.2, 0.4, 1]} rate={0.05} seed={3} opacity={0.6} />}
        {/* "हाथ": the brake valve under the desk lights as Kavach's command reaches it */}
        {inCab && <FogLamp id="valve" at={valve} xray k={0.9 * k01(f, cutIn + 6, 6)} s={0.7} color="#3fd2ff" flare={0} f={f} hit={cutIn + 6} />}
        {inCab && (
          <group position={q}>
            <QuestionMark at={[0, 0, 0]} k={k01(f, insaan - 2, 10)} s={0.16} t={f} />
          </group>
        )}
      </Line>
    </KavachWorld>
  );
};
export default Stop;
