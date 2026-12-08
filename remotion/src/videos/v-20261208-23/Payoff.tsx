// Payoff: "The engine outruns the kick gear, so the pawl just clicks over its teeth, and a spring snaps the lever up,
// where the trip plate tucks the pawl away."
// The kick gear and pawl beside the running engine (medium). "outruns": the gearbox gear spins the kick gear fast;
// "pawl": it lights; "clicks" (close): it bobs over the teeth; "teeth": they slide past; "spring": it lights; "snaps"
// (medium on the engine): the lever whips up, the boot lifts off; "trip": the plate lights; "tucks": the pawl folds in.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, KICK, BikeTop, KickEngine, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, BootOnPedal, camKeys, FOG, k01, RUN } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const engine = m.at("engine", 2);
  const outruns = m.at("outruns", 6);
  const gearW = m.at("gear", 14);
  const away = m.at("away", 120);
  const rat = m.at("pawl", 24);
  const slanted = m.at("clicks", 34);
  const slip = m.at("teeth", 46);
  const spring = m.at("spring", 62);
  const snaps = m.at("snaps", 74);
  const up = away;
  const trip = m.at("plate", 96);
  const tucks = m.at("tucks", 110);
  const ca = f * RUN * (0.3 + 0.3 * k01(f, engine, 8) + 0.4 * k01(f, outruns, 12));
  const kick = 1 - k01(f, snaps, 6, (t) => 1 - (1 - t) * (1 - t));
  const bob = f >= slanted && f < snaps ? 0.75 + 0.25 * Math.abs(Math.sin((f - slanted) * 0.7)) : 1;
  const pawl = f < snaps ? bob : 1 - k01(f, tucks, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0823-payoff" />
        <BikeTop />
        <KickEngine f={f} hit={[gearW, rat, slip, snaps, tucks]} kick={kick} crank={ca} clutch={ca * (KICK.engineR / KICK.clutchR)} ratchet={ca * 0.4} kickGear={-ca * 0.4 * (KICK.ratchetR / KICK.quadR)}
          pawl={pawl} pawlLit={f >= rat ? 0.9 : 0} quadLit={f >= gearW && f < snaps ? 0.6 : 0} tripLit={f >= trip ? 0.9 : 0} springLit={f >= spring ? 0.9 - 0.5 * k01(f, up, 10) : 0} crankLit={f >= engine ? 0.6 : 0.2} />
        <BootOnPedal kick={kick} lift={0.6 * k01(f, up, 10)} />
        <Label3D at={[KICK.kickShaft[0] + 0.15, KICK.kickShaft[1] + 0.1, 1.05]} offset={[0.8, 0.8, 0.3]} text="pawl slips" start={slanted} end={snaps} px={58} color={TECH.lime} />
        <Label3D at={[KICK.kickShaft[0] + 0.15, KICK.kickShaft[1] + 0.12, 1.1]} offset={[0.8, 0.7, 0.3]} text="trip plate" start={trip} px={56} color={TECH.pink} />
        <Label3D at={[KICK.kickShaft[0], KICK.kickShaft[1], 1.12]} offset={[0.8, -0.7, 0.3]} text="return spring" start={spring} px={56} color={TECH.pink} />
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
