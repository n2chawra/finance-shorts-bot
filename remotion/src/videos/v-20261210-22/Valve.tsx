// Valve: "So what pulls it away? The button opens a valve at the bottom of the bowl, and everything is yanked
// straight down." Close inside the see-through bowl. "what": the camera pushes down to the outlet; "pulls": the waste
// trembles; "button": the button lights; "opens": the valve swings open; "valve": its label; "bottom": the outlet
// glows; "yanked" (medium): the waste is pulled down; "down": the valve snaps shut.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, Stage3D, TECH } from "../../three/index";
import { camKeys, k01, PlaneSet, T } from "./props";

const Valve: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pulls = m.at("pulls", 10);
  const away = m.at("away", 16);
  const button = m.at("button", 24);
  const opens = m.at("opens", 32);
  const valve = m.at("valve", 40);
  const bottom = m.at("bottom", 52);
  const bowl = m.at("bowl", 58);
  const every = m.at("everything", 64);
  const yanked = m.at("yanked", 70);
  const down = m.at("down", 84);
  const shake = f >= pulls && f < yanked ? 0.15 * Math.sin(f * 1.7) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.55}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1022-valve" />
        <Focus at={[T[0], 0.15, T[2]]} range={1.5} />
        <pointLight position={[T[0] + 0.5, 1.4, 0.9]} intensity={1.6} distance={5} color="#fff3dc" />
        <PlaneSet f={f} hit={[opens, yanked]} bowlGhost={1} press={f >= button && f < button + 10 ? 1 : 0} panelLit={f >= button ? 0.8 : 0}
          valve={f >= down ? 1 - k01(f, down, 5) : k01(f, opens, 8)} valveLit={f >= bottom && f < down ? 0.9 : f >= away ? 0.5 : 0} rinse={f >= bowl ? (f - bowl) / 30 : 0} waste={0.25 * k01(f, every, 6) + 0.75 * k01(f, yanked, 6) + shake * (1 - k01(f, yanked, 2))} />
        <Label3D at={[T[0], 0.13, T[2]]} offset={[0.45, -0.25, 0.3]} text="valve" start={valve} px={60} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Valve;
