// Coil: "So the same current makes the coil a magnet,"
// Inside the cut breaker's magnetic side: the copper coil on its bobbin in a steel yoke, the steel plunger inside, the
// contacts and arc plates below. "current": the surge's bright bead runs in from the top terminal down the copper strap
// to the coil. "coil": close on the coil as its windings light one by one, top to bottom, and a COIL tag lands.
// "magnet": glowing field loops bloom out round it and the steel plunger inside twitches toward the coil's middle.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { anchors, Breaker, camKeys, HallStage, IllTag, k01, mcbPoint, PathBead } from "./props";

const Coil: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const current = m.at("current", 5);
  const coil = m.at("coil", 25);
  const magnet = m.at("magnet", 45);
  const A = anchors();
  const lit = k01(f, coil - 2, 18, (t) => t);
  const field = k01(f, magnet - 2, 14);
  const twitch = f < magnet ? 0 : 0.12 * Math.abs(Math.sin((f - magnet) * 0.9)) * (1 - k01(f, magnet + 20, 10)) + 0.06 * k01(f, magnet, 6);
  return (
    <HallStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v2821-coil" />
      <Focus at={f < coil ? A.inside!.look : mcbPoint("coil")} range={f < coil ? 2.2 : 1.0} />
      <Breaker f={f} open={1} lever={1} bend={0.06} heat={0.2} current={0.4 + 0.5 * k01(f, current, 10)} coilLit={lit} field={field} plunger={twitch}
        plungerLit={0.7 * field} stripDim={0.6} hit={[current, coil, magnet]} />
      <PathBead u={k01(f, current - 2, 20, (t) => t)} from={0} to={0.22} size={0.09} />
      <Label3D at={mcbPoint("coilTop")} offset={[-0.45, 0.4, 0.1]} text="COIL" start={coil + 2} px={56} color={TECH.cyan} dot={0.012} />
      <Label3D at={mcbPoint("coil")} offset={[0.55, 0.15, 0.1]} text="MAGNET" start={magnet + 4} px={56} color={TECH.cyan} dot={0.012} />
    </HallStage>
  );
};
export default Coil;
