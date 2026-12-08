// Pawl: "As the lever turns, a pawl swings out and grabs the kick gear."
// The hook's framing on the engine, then a push in on the kick-start shaft (close). "shaft": the shaft lights; "turns":
// the lever swings down; "spring": the pawl leaves the trip plate; "flicks": it swings out; "pawl": lit, labelled;
// "catch": its tip meets the teeth inside the kick gear; "grabs": it locks with a jolt; "kick": the gear turns, lit.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, BikeTop, KickEngine, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, BootOnPedal, camKeys, FOG, k01, KICKSHAFT } from "./props";

const Pawl: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shaft = m.at("lever", 4);
  const turns = m.at("turns", 12);
  const pawlW = m.at("pawl", 22);
  const flicks = m.at("swings", 30);
  const spring = m.at("turns", 14);
  const grabs = m.at("grabs", 66);
  const kickW = m.at("kick", 60);
  const gearW = m.at("gear", 66);
  const end = Math.max(m.end, kickW + 20);
  // the lever creeps off its rest before the pawl grips, then the gear goes round with it
  const kick = 0.12 * k01(f, turns, 20) + 0.5 * k01(f, grabs, Math.max(20, end - grabs));
  const out = k01(f, flicks, 8);
  const gearTurn = f >= grabs ? (kick - 0.12) * 1.5 : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0823-pawl" />
        <BikeTop />
        <KickEngine f={f} hit={[grabs, kickW]} kick={kick} kickGear={gearTurn} ratchet={-gearTurn * 2} clutch={-gearTurn * 2} crank={-gearTurn * 5}
          pawl={out} pawlLit={f >= pawlW ? 1 : f >= flicks ? 0.5 : 0} tripLit={f >= spring && f < flicks ? 0.8 : 0}
          quadLit={f >= kickW ? 0.8 : 0} springLit={f >= shaft && f < spring ? 0.5 : 0} />
        <BootOnPedal kick={kick} />
        <Label3D at={[KICKSHAFT[0] + 0.2, KICKSHAFT[1] + 0.1, 1.05]} offset={[0.8, 0.7, 0.3]} text="pawl" start={pawlW} end={kickW} px={60} color={TECH.lime} />
        <Label3D at={[KICKSHAFT[0] - 0.5, KICKSHAFT[1] - 0.3, 1.0]} offset={[-0.3, -0.8, 0.3]} text="kick gear" start={gearW} px={58} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Pawl;
