// Mirror: "On every shot, its mirror leaps up out of the light, and your view goes black."
// Opens on the hook's last framing (close on the eyepiece), mirror down. "every": light floods in through the lens onto
// the tilted mirror as the camera glides in to it. "shot": the light bounces up through the screen and the prism and the
// eyepiece lights. "mirror": the mirror's face lights cyan. "leaps": it swings up on its hinge. "light": it clears the
// beam, which now runs straight back to the closed shutter. "black" (medium, the whole box): the eyepiece goes dark.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, dslrPt, Focus, Label3D, TECH } from "../../three/index";
import { Easing } from "remotion";
import { A, camKeys, DslrStage, EyeView, IllTag, k01 } from "./props";

const Mirror: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const every = m.at("every", 14);
  const shot = m.at("shot", 25);
  const mirrorW = m.at("mirror", 39);
  const leaps = m.at("leaps", 47);
  const light = m.at("light", 82);
  const black = m.at("black", 118);
  // the real mirror flips in a blink: a short wind-down, a snap up, a small bounce off its stop, then it rests
  const wind = f >= leaps - 4 && f < leaps + 1 ? 0.05 * Math.sin(((f - leaps + 4) / 5) * Math.PI) : 0;
  const snap = k01(f, leaps + 1, 7, Easing.in(Easing.quad));
  const settle = f > leaps + 8 && f < leaps + 22 ? 0.08 * Math.sin(((f - leaps - 8) / 14) * Math.PI) * Math.exp(-(f - leaps - 8) / 10) : 0;
  const up = Math.max(0, snap - wind - settle);
  const inB = k01(f, every - 2, 10);
  const fin = k01(f, shot - 2, 10) * Math.pow(1 - up, 1.4);
  // your view: bright while the mirror is down, a little light leaking past it, then black on "black"
  const eye = Math.max(fin, 0.3 * k01(f, shot, 8) * (1 - k01(f, black - 2, 6)));
  return (
    <DslrStage f={f} hit={[mirrorW, leaps]} overlay={<><IllTag /><EyeView view={eye} /></>}
      cam={{
        mirror: up, inBeam: Math.max(inB * (1 - up), k01(f, leaps + 6, 8)), finder: fin, through: 0, af: 0,
        back: Math.max(k01(f, leaps + 6, 8) * 0.6, k01(f, light - 4, 8)), view: eye,
        mirrorLit: k01(f, mirrorW, 6), topAsk: true, topBars: 0.3,
      }}>
      <Camera3D keys={camKeys(p)} seed="v2222-mirror" />
      <Focus at={f < every + 10 ? A.finder!.look : f < black ? A.mirror!.look : A.box!.look} range={8} />
      <Label3D at={dslrPt(24, -6, 0)} offset={[0.7, -0.7, 0.4]} text="MIRROR" start={mirrorW} end={black + 6} px={58} color={TECH.cyan} />
      <Label3D at={dslrPt(-40, 32, 0)} offset={[-0.4, 0.8, 0.4]} text="VIEW: BLACK" start={black} px={52} color={TECH.amber} />
    </DslrStage>
  );
};
export default Mirror;
