// Hook: "Boeing's MAX Ten could scrape its tail."
// A long Boeing jet racing down a runway at dusk, seen low from behind its wing (medium): "Boeing": its name;
// "stretched": the body glows along its length; "far": the nose starts to lift; "tail" (close): down to the tail
// sinking toward the tarmac; "scrape": a red gap bracket flashes under it; "runway": the edge lights streak past.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bracket3D, Camera3D, DesertRidge, direct, JET, Label3D, MaxJet, Runway, Stage3D, tailClear, tailPoint, TECH } from "../../three/index";
import { DUSK, FOG, HOOK_D, HOOK_DIR, HOOK_LOOK, k01, Over } from "./props";

/** the runway's scroll and the jet's pitch at frame f of the hook (the loop ends on the same) */
export const hookShift = (f: number) => f * 0.55;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const boeing = m.at("boeing", 4);
  const stretched = m.at("max", 14);
  const far = m.at("max", 20) + 4;
  const tail = m.at("tail", 60);
  const scrape = m.at("tail", 60) + 4;
  const runway = m.at("tail", 90) + 8;
  const pitch = 0.13 * k01(f, far, Math.max(20, scrape - far));
  const [tx] = tailPoint(JET.long, 0);
  const clear = tailClear(JET.long, 0, pitch);
  const tX = tx * Math.cos(pitch);
  const keys = direct({}, [
    { at: 0, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, from: HOOK_D + 0.4, to: HOOK_D, dur: 20, fov: 40 },
    { at: tail, move: "push", look: [tX + 0.3, 0.35, 0], dir: [-0.35, 0.18, 0.92], from: HOOK_D, to: 5.5, dur: 18 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={false} bloom={1} dof={0} blur={1} shadowBox={12} fog={FOG} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0821-hook" />
        <DesertRidge />
        <Runway shift={hookShift(f)} lit={0.6 + 0.4 * k01(f, runway, 6)} />
        <MaxJet pitch={pitch} spin={f * 0.6} bodyLit={k01(f, stretched, 8) * (1 - k01(f, far, 12))} tailLit={k01(f, scrape, 6)} f={f} hit={[boeing, scrape]} />
        <Label3D at={[1.5, 1.5, 0.5]} offset={[0.4, 0.9, 0.3]} text="Boeing MAX Ten" start={boeing} end={tail + 4} px={58} color={TECH.white} />
        {f >= scrape - 2 && <Bracket3D from={[tX, Math.max(0.01, clear), 0.3]} to={[tX, 0.01, 0.3]} side={[1, 0, 0]} start={scrape} color={JET.red} />}
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
