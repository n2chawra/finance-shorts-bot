// Curve: "तो इंजन का कंप्यूटर हद तक ढलान खींचता है, हर मीटर की रफ़्तार,"
// From beside the near engine, the green band running ahead of it (Radio's last view): "इंजन": the camera pushes in
// through the windscreen, past the driver to the Kavach screen on the desk. "कंप्यूटर": the screen takes the limit from the station: a flat line along
// the top of its chart, the lamp turning yellow. "ढलान": from it a curve draws itself down to zero at the red signal at
// the limit's end: the braking curve. "रफ़्तार": the train's dot rides the screen just under the curve, closing in on
// it, the speed bar beside it high.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, FOG, FogLamp, k01, KavachWorld, KAVACH_SCREEN, motion } from "./props";
import { CAB, cabPt, centreA, DY, K, Line, rel } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const Curve: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const engine = m.at("इंजन", 6);
  const computer = Math.max(m.at("कंप्यूटर", 22), engine + 10);
  const dhalan = Math.max(m.at("ढलान", 52), computer + 14);
  const raftar = Math.max(m.at("रफ़्तार", 92), dhalan + 16);
  const a = -111 + 0.4 * f;
  const c = (q: V3) => cabPt(a, q);
  const S = KAVACH_SCREEN;
  // outside: beside A, the camera leans in toward the windscreen; "इंजन": cut inside, over the driver's shoulder to the
  // Kavach screen, then a slow push onto it while the curve draws
  const pose = f < engine
    ? camPath(f, [
      K(0, rel(a, [14, 5, 7]), rel(a, [-4, 2.2, 0]), 48),
      K(1, rel(a, [9, 4.4, 4.2]), rel(a, [-2, 3.0, 0]), 44, Math.max(8, engine)),
    ], 22, 0, p.beat.frames)
    : camPath(f, [
      K(engine, c([S[0] - 0.9, S[1] + 0.45, S[2] + 0.36]), c([S[0], S[1], S[2] + 0.02]), 46),
      K(computer + 2, c([S[0] - 0.62, S[1] + 0.33, S[2] + 0.2]), c([S[0], S[1] - 0.01, S[2] + 0.02]), 42, 26),
      K(raftar, c([S[0] - 0.56, S[1] + 0.3, S[2] + 0.12]), c([S[0] + 0.01, S[1] - 0.015, S[2] + 0.05]), 40, 30),
    ], 22, 0, p.beat.frames);
  const lx = pose.pos[0] - (centreA(a) + CAB.dx), ly = pose.pos[1] - (DY + CAB.dy);
  const inCab = lx > -1.2 && lx < 1.22 && ly > 0 && ly < 2.3 && Math.abs(pose.pos[2]) < 1.5;
  const curve = 0.3 * k01(f, computer, 12) + 0.7 * k01(f, dhalan - 2, 26);
  const dot = curve > 0.3 ? 0.12 + 0.4 * k01(f, raftar - 4, Math.max(20, p.beat.frames - raftar)) : 0;
  return (
    <KavachWorld f={f} look={pose.look} fog={inCab ? FOG.thick : FOG.line} shadowBox={inCab ? 4 : 10} focus={f > engine + 10 ? c(S) : null}>
      <CamNow pose={pose} />
      <Line f={f}
        a={{ x: a, engine: !inCab, lamp: inCab ? 0 : 1, lampS: 4, beam: 1, coaches: inCab ? 0 : 2 }}
        bandA={1}
        cab={!inCab ? null : { speed: 0.8, handle: 0, screen: 1, curve, dot, hands: "desk", glance: 0.15, fog: 0.3, wiper: 0.5 + 0.5 * Math.sin(f * 0.11), open: 0, label: "KAVACH", text: "", warn: "" }}
        b={{ x: 120 - 0.4 * f, lamp: 0.7, lampS: 12 }} track={{ x0: a - 30, x1: a + 120, stones: 10 }} sigHalo={0.25} sigFog={0.9} station={null}>
        {/* "कंप्यूटर": the station's limit arrives on the screen as a flash of radio light */}
        <FogLamp id="lim" at={c([S[0] + 0.03, S[1] + 0.04, S[2]])} k={0.55 * (k01(f, computer - 2, 4) - k01(f, computer + 6, 12))} s={0.5} color="#7fe3ff" flare={0} f={f} hit={computer} />
        {/* the screen's yellow light spilling on the desk as the braking curve draws on "ढलान" */}
        <FogLamp id="dmi" at={c([S[0] + 0.03, S[1] - 0.02, S[2]])} k={0.32 * k01(f, dhalan - 2, 14)} s={0.8} color="#ffd25a" flare={0} f={f} hit={dhalan} />
      </Line>
    </KavachWorld>
  );
};
export default Curve;
