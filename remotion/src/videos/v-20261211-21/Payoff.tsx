// Payoff: "More than {fact1} parts, each loaded by its two hands, and they went into more than {fact3} BMW SUVs."
// The end of the line under a parts counter (medium). "More": the counter lights; "parts": its figure counts up;
// "loaded": a part drops onto the stack under it; "went" (wide down the line): the bodies roll forward; "BMW":
// they glide on; "SUVs": the car count writes on over the line.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, FIX, Focus, SheetPart, ShopSign, Stage3D, TECH } from "../../three/index";
import { Cell, glide, k01, Punch, RecTag } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { parts?: string; cars?: string } }).fig ?? {};
  const more = m.at("more", 2);
  const parts = m.at("parts", 14);
  const loaded = m.at("loaded", 34);
  const went = m.at("into", 50);
  const bmw = m.at("bmw", 80);
  const suvs = m.at("suvs", 96);
  const drop = k01(f, loaded, 12, (x) => x * x);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.75} overlay={<RecTag />}>
        {/* the counter board, the shells under it and the stack of parts in one frame from the first frame; on "into"
            one eased pull back down the line, then it holds while the SUV count writes on */}
        <Camera3D keys={glide([
          { at: 0, look: [0.55, 1.75, -2.5], dir: [0.35, 0.15, 1], d: 6.4 },
          { at: went - 2, look: [0.4, 1.45, -2.8], dir: [0.75, 0.3, 1], d: 8.4, dur: 42 },
        ])} seed="v1121-pay" />
        <Focus at={f >= went ? [0.6, 1.3, -2.6] : [0.4, 2.0, -2.6]} range={3.5} />
        <Cell f={f} robots={false} cellLight={0.5} lineShift={6 + 1.2 * k01(f, went, 20) + 1.6 * k01(f, bmw, 30)} />
        <Punch f={f} hit={[more, parts]} at={[0, 2.5, -3.1]}><ShopSign position={[0, 2.5, -3.1]} w={2.3} h={1.1} lit={k01(f, more, 8)} /></Punch>
        {fig.parts && <FigLabel3D fig={fig.parts} caption="parts loaded" at={[0, 2.55, -3.0]} start={parts} count={24} px={170} color={TECH.amber} plate={false} />}
        <group position={[1.6, 0, -1.6]}>
          {Array.from({ length: 6 }, (_, i) => <SheetPart key={i} position={[0, 0.12 + i * 0.05, 0]} rotation-y={0.04 * (i % 2)} />)}
          {f >= loaded - 2 && <SheetPart position={[0, 0.42 + 0.6 * (1 - drop), 0]} rotation-z={0.3 * (1 - drop)} />}
        </group>
        {fig.cars && <FigLabel3D fig={fig.cars} caption="BMW SUVs" at={[1.1, 1.55, -1.6]} start={suvs} count={14} px={150} color={TECH.cyan} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
