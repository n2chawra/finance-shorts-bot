// Loop: "Mask or wafer: which would you trust to stop on a nanometre? In ASML's machine, the mask slams back again."
// The cleanroom and the cut-open scanner from the hook (wide). "Mask": the holder lights; "wafer": the table lights;
// "trust": both hold still, trembling; "nanometre": a tiny gap between the mask and its end stop glows; "ASML's"
// (medium): the camera glides back to the hook's view; "slams"/"again": the holder slams back along its track.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, LITHO, Stage3D, TECH } from "../../three/index";
import { atStop, CLEAN, glide, IllTag, k01, OPENING, Scanner, slam, StopFlare, WHOLE } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const mask = m.at("mask", 2);
  const wafer = m.at("wafer", 14);
  const trust = m.at("trust", 30);
  const nano = m.at("nanometre", 50);
  const asml = m.at("asmls", 70);
  const slams = m.at("slams", 86);
  const again = m.at("again", 100);
  const held = LITHO.track * 0.98;
  const go = f >= slams ? LITHO.track * slam(f - slams + 8.5, 34) : held;
  const tremble = f < slams ? 0.008 * Math.sin(f * 2.3) * k01(f, trust, 6) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={CLEAN} floor="reflect" bloom={0.5} dof={1} blur={1} light={0.75} overlay={<IllTag />}>
        <Camera3D keys={glide([WHOLE, { at: nano - 10, look: [held + 0.6, LITHO.maskY + 0.35, 0.2], dir: OPENING.dir, d: 4.6, dur: 20 }, { ...OPENING, at: asml, dur: 24 }])} seed="v2022-loop" />
        <Focus at={f < nano - 10 ? [0.6, 2.6, 0] : f < asml ? [held, LITHO.maskY, 0] : [1.6, LITHO.maskY, 0]} range={4} />
        <Scanner mx={go + tremble} wx={-0.25 * go} slit={1} beam={1} maskLit={0.4 + 0.5 * k01(f, mask, 8)} printed={0.3} f={f} hit={[mask, slams]} whit={[wafer]} />
        {f >= nano && f < slams && <mesh position={[held + (LITHO.maskW + 0.5) / 2 + 0.03, LITHO.maskY + 0.32, 0]} material={glow(TECH.amber, Math.round((0.5 + 0.5 * k01(f, nano, 6)) * 10) / 10)}><boxGeometry args={[0.025, 0.2, 1.7]} /></mesh>}
        {f >= slams && <StopFlare k={atStop(f - slams + 8.5, 34, 1)} />}
        <Label3D at={[held + (LITHO.maskW + 0.5) / 2 + 0.03, LITHO.maskY + 0.7, 0.5]} offset={[0.0, 0.5, 0.2]} text="a nanometre" start={nano} end={asml} px={48} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
