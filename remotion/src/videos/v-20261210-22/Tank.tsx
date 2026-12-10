// Tank: "There it lands in a holding tank near the tail, which ground crews empty after landing."
// The rear hold, the steel tank (close). "lands": the slug drops in; "holding": the shell goes see-through; "tank": the
// level rises; "tail": its label; "crews" (medium): a service hose reaches the drain; "empty": the level drops;
// "landing": the hose pulls away.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, LAV, Stage3D, TECH, VacuumPipe } from "../../three/index";
import { camKeys, k01, PlaneSet, TK } from "./props";

const Tank: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const lands = m.at("lands", 4);
  const tank = m.at("tank", 20);
  const tail = m.at("tail", 30);
  const crews = m.at("crews", 45);
  const empty = m.at("empty", 58);
  const landing = m.at("landing", 75);
  const hose = k01(f, crews, 12) * (1 - k01(f, landing, 10));
  const drain: [number, number, number] = [TK[0], TK[1] - LAV.tankR - 0.05, 0.1];
  const fill = 0.35 + 0.2 * k01(f, tank, 10) - 0.5 * k01(f, empty, 16);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.55}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1022-tank" />
        <Focus at={TK} range={2} />
        <pointLight position={[TK[0], 0.4, 1.0]} intensity={2.4} distance={5} color="#e6f0ff" />
        <PlaneSet floorGhost={1} f={f} hit={[lands, empty]} slug={f < lands + 6 ? 0.9 + 0.1 * k01(f, lands - 6, 8) : -1} pipeLit={0.3} fill={fill} tankLit={f >= tank ? 0.5 : 0} ghost={1} />
        {hose > 0.02 && <VacuumPipe path={[[drain[0] + 0.3, drain[1] - 2.0, 1.2], [drain[0] + 0.2, drain[1] - 1.0 * hose, 0.8 * hose], drain]} r={0.06} flow={f >= empty ? 1 : 0} t={f} />}
        <Label3D at={TK} offset={[0.3, 0.55, 0.4]} text="holding tank" start={tail} px={60} color={TECH.amber} />
        <Label3D at={drain} offset={[0.5, -0.4, 0.5]} text="emptied on the ground" start={empty} px={54} color={TECH.white} />
      </Stage3D>
    </Freeze>
  );
};
export default Tank;
