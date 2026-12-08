// Piston: "The crank shoves the piston up, squeezing fuel and air into {fact1} cubic centimetres."
// The cut-open barrel (medium). "crank": the pin swings up; "shoves": the rod pushes; "piston": it rises, labelled;
// "squeezing" (close on the head): the charge above it glows as it shrinks; "fuel": it thickens; "cylinder" (medium):
// the displacement figure lands on the barrel's plate.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, KICK, KickEngine, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, camKeys, FOG, k01 } from "./props";

type Params = { fig?: { cc?: string } };

const Piston: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const crank = m.at("crank", 4);
  const shoves = m.at("shoves", 12);
  const piston = m.at("piston", 22);
  const upW = m.at("up", 28);
  const sq = m.at("squeezing", 34);
  const fuel = m.at("fuel", 48);
  const air = m.at("air", 56);
  const into = m.at("into", 60);
  const cm = m.at("centimetres", 80);
  const cyl = m.at("cubic", 66);
  // from the bottom (pi) up to the top (2pi) over the line
  const ca = Math.PI + Math.PI * (0.8 * k01(f, crank, Math.max(20, air - crank)) + 0.2 * k01(f, air, Math.max(6, into - air))) + 0.25 * k01(f, cm, 12);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG} overlay={<SourceLine p={p} />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0823-piston" />
        <KickEngine f={f} hit={[shoves, piston, upW, air, into, cyl]} kick={1} crank={ca} clutch={ca * 0.4} ratchet={0} crankLit={f >= crank && f < piston ? 0.7 : 0}
          pistonLit={f >= piston ? 0.6 : 0} squeeze={f >= sq ? 0.5 + 0.3 * k01(f, fuel, 10) + 0.2 * k01(f, air, 8) : 0} />
        <Label3D at={[KICK.bore, 1.3, 0.3]} offset={[0.6, -0.4, 0.3]} text="piston" start={piston} end={cyl} px={58} color={TECH.cyan} />
        {f >= cyl && <FigLabel3D fig={`${fig.cc ?? ""} cc`} caption="Bullet 350 cylinder" at={[-1.2, 2.1, 0.4]} start={cyl} count={14} px={96} />}
      </Stage3D>
    </Freeze>
  );
};
export default Piston;
