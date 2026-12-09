// Seam: "The gas splits the cover along a hidden seam, and the folded bag bursts out."
// The wheel from the driver's side (close on the hub). "splits": the cover bulges; "cover": its label; "hidden": the
// seam lights; "seam": it tears; "folded": the flaps swing open; "bursts" (medium): the bag shoots out and swells.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirbagBag, BAG, Camera3D, Label3D, Stage3D, SteeringWheel, TECH } from "../../three/index";
import { BACK, camKeys, Dash, Driver, k01 } from "./props";

const Seam: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const splits = m.at("splits", 6);
  const cover = m.at("cover", 18);
  const hidden = m.at("hidden", 30);
  const seam = m.at("seam", 40);
  const folded = m.at("folded", 56);
  const bursts = m.at("bursts", 70);
  const open = k01(f, seam, 6) * 0.35 + k01(f, folded, 8) * 0.65;
  const [wx, wy, wz] = BAG.wheel;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={5}>
        <Camera3D keys={camKeys(p, m.at)} drift={0.12} seed="v0922-seam" />
        <Dash f={f} />
        <SteeringWheel f={f} hit={[splits, seam]} ghost={0} open={open} gas={0} seamLit={f >= hidden ? 1 : 0} folded={1 - k01(f, bursts, 8)} />
        <AirbagBag fill={k01(f, folded + 4, Math.max(10, bursts - folded + 10))} />
        <Driver grip={1} />
        <Label3D at={[wx - 0.3, wy + 0.1, wz + 0.15]} offset={[-0.5, 0.6, 0.3]} text="cover" start={cover} end={folded} px={58} color={TECH.white} />
        <Label3D at={[wx + 0.2, wy, wz + 0.15]} offset={[0.5, -0.5, 0.3]} text="seam" start={hidden} end={bursts} px={60} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Seam;
