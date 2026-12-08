// Gear: "That gear spins a gearbox gear, and the gearbox shaft turns with it."
// The gearbox end of the crankcase (medium). "kick": the kick gear turns, its teeth lit; "spins": the gearbox gear above
// spins the other way, fast; "gearbox" (close): its label; "shaft": the shaft lights to the clutch; "turns" (medium):
// the clutch drum turns.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, glow, KICK, KickEngine, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, BootOnPedal, camKeys, FOG, k01 } from "./props";

const Gear: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const that = m.at("that", 2);
  const kickW = m.at("gear", 4);
  const withW = m.at("with", 64);
  const andW = m.at("and", 70);
  const spins = m.at("spins", 14);
  const gearbox = m.at("gearbox", 28);
  const shaft = m.at("shaft", 40);
  const turns = m.at("turns", 52);
  const kick = 0.62 + 0.3 * k01(f, that, Math.max(20, m.end - that));
  const gt = (kick - 0.62) * 4;
  const box = -gt * (KICK.quadR / KICK.ratchetR) * (1 + 0.5 * k01(f, andW, 10));
  const [cx, cy] = KICK.clutch;
  const lineK = k01(f, shaft, 10);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0823-gear" />
        <KickEngine f={f} hit={[that, spins, gearbox, andW, turns, withW]} kick={kick} kickGear={gt} ratchet={box} clutch={f >= turns ? box : 0} crank={f >= withW ? box * 2.5 : 0}
          pawl={1} quadLit={f >= kickW ? 0.8 : 0} ratchetLit={f >= spins ? 0.9 : 0} chainLit={f >= withW ? 0.8 : f >= turns ? 0.4 : 0} />
        <BootOnPedal kick={kick} />
        {lineK > 0.02 && (
          <mesh position={[cx, cy, 0.95 - 0.33 * lineK / 2]} rotation-x={Math.PI / 2} material={glow(TECH.cyan, 1)}>
            <cylinderGeometry args={[0.1, 0.1, 0.33 * lineK + 0.02, 16]} />
          </mesh>
        )}
        <Label3D at={[cx + 0.25, cy + 0.2, 1.0]} offset={[0.8, 0.7, 0.3]} text="gearbox gear" start={gearbox} end={turns} px={58} color={TECH.lime} />
        <Label3D at={[cx - 0.4, cy + 0.3, 0.6]} offset={[-0.3, 0.9, 0.3]} text="gearbox shaft" start={shaft} px={56} color={TECH.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Gear;
