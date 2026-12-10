// Thin: "The tank is open to the thin air outside. The cabin's thicker air shoves everything down the pipe toward it."
// The rear of the airliner cut open (medium). "tank": the shell goes see-through; "open": the vent line lights;
// "thin": sparse dots stream out of the vent; "outside": the outside air thins; "cabin's" (medium on the pipe): dense
// dots fill the cabin; "thicker": they press down on the bowl; "shoves": they push a slug down the pipe; "pipe"
// (close on the tank): it races in.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirDots, Camera3D, Focus, Label3D, LAV, pipeAt, Stage3D, TECH, VentFlow } from "../../three/index";
import { camKeys, k01, PlaneSet, T, TK } from "./props";

const Thin: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tank = m.at("tank", 2);
  const open = m.at("open", 10);
  const thin = m.at("thin", 24);
  const outside = m.at("outside", 32);
  const cabins = m.at("cabins", 48);
  const thicker = m.at("thicker", 56);
  const shoves = m.at("shoves", 66);
  const pipe = m.at("pipe", 80);
  const u = f < shoves ? -1 : k01(f, shoves, Math.max(10, pipe - shoves + 12));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1.1} dof={1} blur={1} light={0.55}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1022-thin" />
        <Focus at={f >= cabins ? pipeAt(0.4) : TK} range={3} />
        <pointLight position={[TK[0], 1.2, 1.5]} intensity={1.5} distance={6} color="#e6f0ff" />
        <PlaneSet floorGhost={1} f={f} hit={[open, pipe]} tankLit={f >= tank ? 0.6 : 0} ventLit={f >= open ? 0.9 : 0} slug={u} pipeLit={f >= shoves ? 0.4 : 0} fill={0.4 + 0.1 * k01(f, pipe + 8, 8)} />
        <VentFlow at={LAV.vent} dir={[0.4, -1, 0]} k={k01(f, thin, 8)} t={f} n={7} />
        {f >= outside && <AirDots at={[LAV.vent[0] + 0.6, LAV.vent[1] - 1.4, 0]} size={[2.4, 1.6, 1]} n={6} t={f} />}
        {f >= cabins && <AirDots at={[T[0] + 2.0, 1.3, 0]} size={[5, 1.6, 1.4]} n={Math.round(30 + 40 * k01(f, cabins, 8))} t={f} k={0.3 * k01(f, thicker, 10)} push={[0, -1, 0]} color="#ffd9a0" />}
        <Label3D at={[LAV.vent[0] + 0.6, LAV.vent[1] - 1.0, 0]} offset={[0.3, -0.4, 0.3]} text="thin air" start={thin + 2} px={58} color={TECH.cyan} />
        <Label3D at={[T[0] + 2.0, 1.9, 0]} offset={[0, 0.5, 0.3]} text="cabin air" start={cabins + 2} px={58} color="#ffd9a0" />
      </Stage3D>
    </Freeze>
  );
};
export default Thin;
