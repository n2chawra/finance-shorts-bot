// Fan: "Its lift fan pulls air in on the deck and blows it down under the hull."
// Animator (2026-12-11): opens on the hook's 3/4 front view of the whole craft (medium on "hero"). "Its": the near
// side turns see-through; "lift": the fan's grille lights; "fan" (close on "fanTop": the fan with the cabin and deck
// round it, never a ring filling the frame): the blades spin up to a blur; "air": dots stream down into the intake;
// "down" (wide on "cutSide", the whole x-rayed craft side-on from a little above): they rush down the duct; "hull":
// they spread out under the deck to the skirt.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CushionAir, Focus, HOVER, Label3D, Stage3D, TECH } from "../../three/index";
import { camKeys, Craft, k01, OpenSea, SKY, RecTag } from "./props";

const Fan: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const its = m.at("its", 1);
  const lift = m.at("lift", 6);
  const fanW = m.at("fan", 12);
  const air = m.at("air", 22);
  const down = m.at("down", 44);
  const hull = m.at("hull", 56);
  // spin-up: angle is the integral of a speed that eases from slow to fast on "fan"
  let spin = 0;
  for (let x = 0; x < f; x++) spin += 0.2 + 0.95 * k01(x, fanW, 14);
  const dots = k01(f, air, 14);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={0.7} dof={0.6} blur={1} light={0.9} threshold={0.92} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1122-fan" />
        <Focus at={f < down ? [HOVER.fan[0], 0.8, 0] : [0, 0.4, 0]} range={4} />
        <directionalLight position={[5, 9, 6]} intensity={1.4} color="#fff6e6" />
        <OpenSea f={f} travel={0.04 * f} />
        <Craft f={f} hit={[lift, down]} fan={spin} props={f * 0.5} see={k01(f, its, 8)} fanLit={0.7 * k01(f, lift, 6) * (1 - 0.6 * k01(f, down, 10))} air={k01(f, fanW, 10)} spray={0.6} />
        <CushionAir k={dots * (f >= hull ? 1 : 0.8)} t={f * (1 + 0.6 * k01(f, down, 10))} escape={0.15} n={110} />
        <Label3D at={[HOVER.fan[0], 1.15, 0]} offset={[-0.7, 0.6, 0.3]} text="lift fan" start={lift + 2} px={56} color={TECH.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Fan;
