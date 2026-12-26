// Payoff: "so a hollow shaft runs across its body, locking both wings in step."
// Straight above the jet over the sea, the left wing still lagging. "hollow": the skin over the middle fades to
// see-through and the hollow crossover shaft glows across the wing box between the two actuators; "shaft" (close): the
// camera slides in along the shaft; "body": the shaft turns as both actuators push; "locking": the lagging left wing
// snaps back into line with the right; "step" (wide): the camera pulls out to both wings sweeping back exactly
// together.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, Label3D, TECH, type CamAnchor } from "../../three/index";
import { A, camKeys, IllTag, Jet, k01, lerp, pulse, SeaStage, TOMCAT, travel } from "./props";
import { driftSweeps } from "./Drift";

/** "step" pulls out to the whole jet from above, big in frame (the shared "jet" wide is too far) */
const AN: Record<string, CamAnchor> = { ...A, jet: { look: [-3.4, 0, 0], dir: [-0.28, 1, 0.12], d: 27 }, shaft: { look: [-1.5, 0, 0], dir: [-0.35, 1, 0.12], d: 30 } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hollow = m.at("hollow", 18);
  const shaft = m.at("shaft", 27);
  const body = m.at("body", 62);
  const locking = m.at("locking", 71);
  const step = m.at("step", 106);
  const d = p.tl.beats.find((b) => b.id === "drift");
  const end = driftSweeps((d?.frames ?? 163) - 1, (d?.events as Record<string, number> | undefined)?.drift ?? 66);
  const push = Math.max(0, f - body) * 0.12;
  const R = end.R + push;
  const snap = k01(f, locking, 8, (t) => 1 - Math.pow(1 - t, 3));
  const L = lerp(end.L + push * 0.3, R, snap);
  const ghost = lerp(0.15, 1, k01(f, hollow, 15));
  const lit = k01(f, hollow, 10);
  const spin = Math.max(0, f - body) * 0.32 + 0.02 * f;
  return (
    <SeaStage f={f} s={travel(f + 1500, 2.0)} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, AN)} seed="v2622-payoff" />
      <Focus at={f < locking ? AN.shaft!.look : AN.jet!.look} range={f < step ? 5 : 30} />
      <Jet f={f} sweepL={L} sweepR={R} ghost={ghost} shaftLit={lit} shaftSpin={spin} actLit={0.5 + 0.5 * k01(f, body, 8)} boxLit={0}
        pivotLit={0.8 * pulse(f, locking + 4, 12)} burn={0.6} gear={0} hit={[hollow, body, locking, step]}>
        {/* the turn carried across the body: a dashed glow running along the shaft from one wing root to the other */}
        <GlowLine points={[[TOMCAT.shaftX, 0.7, -2.6], [TOMCAT.shaftX, 0.7, 0], [TOMCAT.shaftX, 0.7, 2.6]]} color="#fffbe0" width={9}
          k={k01(f, shaft, 14)} dashed dash={0.35} gap={0.25} flow={Math.max(0, f - body) * 0.08} opacity={0.9 * (1 - k01(f, step, 10))} />
      </Jet>
      <Label3D at={[TOMCAT.shaftX, 0.1, 0.6]} offset={[-1.6, 0.8, 1.2]} text="HOLLOW SHAFT" sub="ties both wings" start={hollow + 4} end={locking + 8} px={56} color={TOMCAT.colors.shaft} dot={0.05} />
      <Label3D at={[-3, 0.4, 0]} offset={[-2, 2, 0]} text="IN STEP" start={step - 6} px={60} color={TECH.cyan} dot={0.08} />
    </SeaStage>
  );
};
export default Payoff;
