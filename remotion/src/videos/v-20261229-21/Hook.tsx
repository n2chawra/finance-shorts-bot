// Hook: "The C-Five Galaxy kneels down before it eats a tank."
// Frame 0 (the flash from the nose beat): low beside the right main gear pod, looking forward along the grey fuselage,
// the whole nose already swung high over the cockpit at the far end, the jet already sinking on its gear, a tank waiting
// at the nose far below the cargo floor. "galaxy": the camera eases back to the whole crouching jet and its tag writes
// on; "kneels": it keeps sinking, the height pole's amber ring sliding toward the cyan truck-bed mark; "down": the sink
// speeds up as the nose gear shortens too; "eats": the bay's lamps come on in the open mouth; "tank": the tank rolls up
// to the foot of the nose and stops, the floor still far above it (the open thing until the floor beat).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { Galaxy, galaxyPoint } from "../../three/Galaxy";
import { Abrams, HeightPole } from "../../three/Convoy";
import { anchors, BED_MARK, Dawn3D, floorAt, IllTag, k01, keys, OPEN, shot, SIDE } from "./props";

/** The kneel at frame 0 (the loop's last frame lands here) and where the hook leaves it. */
export const HOOK_KNEEL0 = 0.03;
export const HOOK_KNEEL1 = 0.36;
/** The visor at frame 0, still finishing its swing up (the loop's last frame lands here). */
export const HOOK_VISOR0 = 0.86;
/** Where the tank waits before it rolls up, and where it stops. */
export const TANK_X0 = 47.5;
export const TANK_X1 = 43.5;
export const TANK_Z = 4;
export const POLE: [number, number, number] = [33.5, 0, 6.2];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const galaxy = m.at("galaxy", 14);
  const kneels = m.at("kneels", 28);
  const down = m.at("down", 36);
  const eats = m.at("eats", 46);
  const tank = m.at("tank", 56);
  const end = p.beat.frames;
  // it sinks from frame 0, then visibly faster on "kneels" and again on "down" (camera held on SIDE)
  const kneel = keys(f, [[0, HOOK_KNEEL0], [14, 0.13], [Math.max(16, kneels - 2), 0.16], [Math.max(18, down - 2), 0.25], [Math.max(down + 16, eats), 0.33], [end, HOOK_KNEEL1]], (t) => t);
  const visor = keys(f, [[0, HOOK_VISOR0], [26, 1]], (t) => 1 - (1 - t) * (1 - t));
  const tx = keys(f, [[tank - 3, TANK_X0], [Math.min(tank + 16, end - 2), TANK_X1]]);
  const A = anchors(kneel);
  // frame 0 already moving: a slow push in on the nose; on "galaxy" it eases back and round to the whole jet and holds
  // there; on "down" it settles a little lower and closer so the belly sinking toward the apron reads.
  const cam = [
    shot(OPEN.look, OPEN.dir, OPEN.d, 0),
    shot(OPEN.look, OPEN.dir, OPEN.d - 3, galaxy),
    shot(SIDE.look, SIDE.dir, SIDE.d, Math.min(galaxy + 24, kneels - 2)),
    shot(SIDE.look, SIDE.dir, SIDE.d, end),
  ];
  return (
    <Dawn3D f={f} overlay={<IllTag top={250} />}>
      <Camera3D keys={cam} seed="v2921-hook" />
      <Focus at={f < galaxy + 10 ? OPEN.look : SIDE.look} range={f < galaxy + 10 ? 30 : 40} />
      <Galaxy f={f} kneel={kneel} visor={visor} bayLit={k01(f, eats - 2, 10)} bayRun={k01(f, eats - 2, 20)} chocks hit={[kneels, tank]} />
      <HeightPole position={POLE} mark={BED_MARK} ring={floorAt(kneel)} h={4.5} lit={k01(f, kneels - 4, 10)} />
      <Abrams position={[tx, 0, TANK_Z]} rotation-y={Math.PI} roll={-tx} turret={0.05 * Math.sin(f / 18)} />
      <Label3D at={galaxyPoint("hinge", kneel, visor)} offset={[-5, 1.5, 5]} text="GALAXY" sub="cargo jet" start={galaxy + 6} px={60} color={TECH.white} dot={0.2} />
      <Label3D at={[POLE[0], floorAt(kneel), POLE[2]]} offset={[2.4, 1.8, 1.2]} text="FLOOR" start={kneels + 2} end={tank + 30} px={50} color={TECH.amber} dot={0.12} />
    </Dawn3D>
  );
};
export default Hook;
