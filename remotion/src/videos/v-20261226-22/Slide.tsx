// Slide: "Its wings just slide back into its body as it speeds up,"
// The hook's own shot over the sea, the same jet, from where the hook ended. "wings" (close on the right pivot): the
// panel turns about its pivot and slides over the glove's slot; "slide": its root runs into the glove; "body": the
// glove's skin turns see-through, the panel's inner part showing inside it; "speeds": both afterburners light and the
// sea streams back faster below.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { A, camKeys, IllTag, Jet, k01, lerp, SeaStage, tomcatPoint, travel } from "./props";
import { HookDial, hookSweep } from "./Hook";

/** The sweep the hook ended on (read from the hook's own timing). */
export function hookEnd(p: SceneProps): number {
  const h = p.tl.beats.find((b) => b.id === "hook");
  const ev = (h?.events ?? {}) as Record<string, number>;
  return hookSweep((h?.frames ?? 107) - 1, ev.tomcat ?? 37, ev.swept ?? 58, ev.own ?? 73);
}

const Slide: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wings = m.at("wings", 18);
  const slide = m.at("slide", 35);
  const body = m.at("body", 69);
  const speeds = m.at("speeds", 94);
  const s0 = hookEnd(p);
  const sweep = s0 + 0.03 * f + lerp(0, 9, k01(f, wings, 18)) + lerp(0, 68 - s0 - 9 - 0.03 * 111, k01(f, slide, 34));
  const ghost = 0.75 * k01(f, body, 10);
  const burn = 0.15 + 0.85 * k01(f, speeds, 6);
  return (
    <SeaStage f={f} s={travel(f + 160, 0.9, 2.6, speeds + 160, 14)} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p)} seed="v2622-slide" />
      <Focus at={f < wings ? A.glove!.look : f < speeds ? A.pivot!.look : A.jet!.look} range={f < speeds ? 12 : 22} />
      <Jet f={f} sweep={sweep} ghost={ghost} pivotLit={k01(f, wings, 8)} panelLit={0.35 * k01(f, wings, 8)} burn={burn} gear={0} hit={[wings, slide, body, speeds]} pitch={0.01 * Math.sin(f / 23)} />
      <HookDial sweep={sweep} lit={0.5 + 0.5 * k01(f, wings, 8) * (1 - k01(f, body, 12))} />
      <Label3D at={tomcatPoint("pivotR")} offset={[1.6, 1.2, 2.6]} text="PIVOT" sub="the wing turns here" start={wings + 2} end={body + 4} px={54} color={TECH.cyan} dot={0.08} />
      <Label3D at={tomcatPoint("glove")} offset={[2.2, 1.4, 0.8]} text="INTO THE BODY" start={body} px={54} color={TECH.amber} dot={0.08} />
    </SeaStage>
  );
};
export default Slide;
