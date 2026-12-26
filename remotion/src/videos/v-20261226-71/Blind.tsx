// Blind: "लाल सिग्नल धुंध में छिप गया, और ड्राइवर ने ब्रेक छुआ तक नहीं।"
// Inside the near engine's cab at speed, the windscreen white with fog, the wipers going. "लाल": over the driver's
// shoulder, the red signal ahead is only a faint red smudge in the fog, swelling and fading as the line runs on.
// "सिग्नल": it pulses once and is nearly gone. "छिप": the fog closes over the red light; the camera pulls back to the
// back wall (the whole cab, the far train's headlight growing in the glass). "ड्राइवर": the camera swings round to the
// driver: both his hands rest on the desk, the speed needle high. "ब्रेक": close on the brake handle: it does not move.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { a9Knob, CamNow, camPath, FOG, FogLamp, k01, KavachWorld, motion, QuestionMark } from "./props";
import { CAB, cabPt, centreA, Glare, headB, K, Line, onScreen, SIG_A, sigLamp } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const Blind: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const laal = m.at("लाल", 2);
  const signal = Math.max(m.at("सिग्नल", 14), laal + 6);
  const chhip = Math.max(m.at("छिप", 40), signal + 8);
  const driver = Math.max(m.at("ड्राइवर", 72), chhip + 12);
  const brake = Math.max(m.at("ब्रेक", 98), driver + 12);
  const a = -186 + 0.55 * f;
  const b = 150 - 0.55 * f;
  const c = (q: V3) => cabPt(a, q);
  const knob = a9Knob(0);
  const pose = camPath(f, [
    K(0, c([-0.72, 1.74, -0.32]), c([3.2, 1.5, -0.45]), 52),
    K(chhip, c([-1.05, 1.95, 0.95]), c([1.25, 1.2, -0.55]), 60, 26),
    // "ड्राइवर": behind his right shoulder, looking forward: his hands resting on the desk, the windscreen beyond with
    // the far headlight still growing in it
    K(driver, c([-0.6, 1.75, -0.25]), c([0.9, 1.2, -0.62]), 56, 24),
    // "ब्रेक": by the left wall, over the untouched A9 handle, the windscreen and the growing headlight beyond it
    K(brake, c([-0.3, 1.6, -1.3]), c([0.9, 1.25, -1.05]), 62, 18),
  ], 22, 0, p.beat.frames);
  // the red light: a smudge that swells on "लाल" as the train closes on it, flickers on "सिग्नल", then the fog closes
  // over it on "छिप"
  const flick = f > signal && f < signal + 10 ? 0.55 + 0.45 * Math.cos((f - signal) * 1.3) : 1;
  const red = Math.min(1, 0.6 + 0.6 * k01(f, laal, 10)) * flick * (1 - k01(f, chhip, 16) * 0.94);
  const redS = 28 + 18 * k01(f, laal, 40);
  // lamps seen through the fogged windscreen are drawn just inside the glass on the line from the eye to the lamp, at
  // the size they have out there (the glass's fog layer would otherwise wash them out)
  const inside = (at: V3, s: number): { at: V3; s: number } => {
    const d: V3 = [at[0] - pose.pos[0], at[1] - pose.pos[1], at[2] - pose.pos[2]];
    // just inside the glass: where the line from the eye crosses the cab's x = 1.0 (or 1.5 m on, if it never does)
    const L = Math.hypot(d[0], d[1], d[2]);
    const camX = pose.pos[0] - (centreA(a) + CAB.dx);
    const toGlass = d[0] > 1e-3 ? ((1.0 - camX) / d[0]) * L : 1.5;
    const u = Math.max(0.35, Math.min(toGlass, 2.4)) / L;
    return { at: [pose.pos[0] + d[0] * u, pose.pos[1] + d[1] * u, pose.pos[2] + d[2] * u], s: s * u };
  };
  const sigIn = inside(sigLamp(SIG_A, 2.7, -1), redS);
  // the far headlight: on screen through the whole beat, growing as the gap shrinks
  const grow = Math.min(1, f / p.beat.frames);
  const bK = 0.6 + 0.4 * grow;
  const bIn = inside(headB(b), 10 + 26 * grow * grow);
  // the "?" beside the untouched handle, turned to face the camera
  const qAt = c([knob[0], knob[1] + 0.24, knob[2] - 0.12]);
  const wiper = 0.5 + 0.5 * Math.sin(f * 0.11);
  return (
    <KavachWorld f={f} look={pose.look} fog={FOG.thick} shadowBox={4}
      overlay={<Glare at={onScreen(pose, bIn.at)} r={70 + 200 * grow * grow} k={bK} color="255,168,52" tint />}>
      <CamNow pose={pose} />
      <Line f={f}
        a={{ x: a, engine: false, lamp: 0, coaches: 0 }}
        cab={{ speed: 0.86, handle: 0, pulse: 0, screen: 0, hands: "desk", glance: 0.05, fog: 0.3, wiper, open: 0, label: "", text: "", warn: "" }}
        b={{ x: b, lamp: 0 }}
        track={{ x0: a - 30, x1: b + 50, stones: 10 }} sigHalo={0} sigFog={0.9}>
        {/* the red signal ahead, a smudge in the fog: it swells on "लाल" and the fog swallows it on "छिप" */}
        <FogLamp id="sigA" at={sigIn.at} k={red} s={sigIn.s} color="#e0281a" flare={0} f={f} hit={laal} solid />
        {/* the far train's headlight growing in the glass from "छिप" */}
        <FogLamp id="bIn" at={bIn.at} k={bK} s={bIn.s} color="#ffd27a" flare={0} f={f} hit={chhip} solid />
        <FogLamp id="bInCore" at={bIn.at} k={bK} s={bIn.s * 0.3} color="#ffe9b0" flare={0} f={f} solid />
        {/* "ड्राइवर": a "?" hangs beside the untouched handle: who will brake? */}
        <group position={qAt} rotation-y={Math.atan2(pose.pos[0] - qAt[0], pose.pos[2] - qAt[2])}>
          <QuestionMark at={[0, 0, 0]} k={k01(f, driver + 4, 10)} s={0.15} t={f} />
        </group>
      </Line>
    </KavachWorld>
  );
};
export default Blind;
