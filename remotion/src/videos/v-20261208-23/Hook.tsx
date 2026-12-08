// Hook: "One kick spins a Royal Enfield Bullet to life."
// The cut-open engine side-on, a boot on the kick lever (medium). "leg": the boot settles on the pedal; "pushes": it
// stamps the lever down; "lever" (close on the pedal): it swings through its arc, labelled; "once": it bottoms out;
// "Bullet's": the engine's label; "crankshaft" (medium): the flywheels whirl, lit; "spins": the piston races; "fire":
// the plug flashes.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, BikeTop, KickEngine, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, BootOnPedal, camKeys, CRANK_PER_KICK, EnfieldMark, FOG, k01 } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const push = m.at("kick", 2);
  const leg = Math.max(0, push - 6);
  const lever = m.at("spins", 12);
  const once = lever + 10;
  const bullet = m.at("royal", 22);
  const crank = lever;
  const spins = m.at("bullet", 30);
  const fire = m.at("life", 48);
  const kick = k01(f, push, Math.max(8, once - push));
  const ca = kick * CRANK_PER_KICK + Math.max(0, f - once) * 0.35;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG} overlay={<EnfieldMark k={0.6 + 0.4 * k01(f, bullet, 8)} />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0823-hook" />
        <BikeTop />
        <KickEngine f={f} hit={[once, crank, fire]} kick={kick} crank={ca} clutch={ca * 0.4} ratchet={kick * 2.5}
          crankLit={f >= crank ? 0.7 : 0} pistonLit={f >= spins ? 0.5 : 0} spark={f >= fire && f < fire + 10 ? 1 : 0} fire={f >= fire + 2 ? 1 - k01(f, fire + 4, 12) : 0} />
        <BootOnPedal kick={kick} lift={0.25 * (1 - k01(f, leg, 6))} />
        <Label3D at={[-3.0, -1.1, 0.9]} offset={[-0.2, -0.8, 0.3]} text="kick lever" start={lever} end={bullet} px={58} color={TECH.white} />
        <Label3D at={[0.6, 2.6, 0.2]} offset={[0.4, 0.6, 0.3]} text="Bullet" start={bullet} px={58} color={TECH.amber} />
        <Label3D at={[0.3, -0.3, 0.6]} offset={[0.5, -0.8, 0.3]} text="crankshaft" start={crank} px={58} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
