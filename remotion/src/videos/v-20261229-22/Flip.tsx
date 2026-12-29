// Flip: "Lying flat, how does it stand up? Near the ground, {fact4} Raptor engines light and swivel full tilt,"
// Low over the landing pad, the ship flat and dropping. "flat": it lies broadside over the pad, the pad rushing up.
// "stand": a dashed upright outline of the ship draws itself over the pad where it must end up. "ground": the pad is close
// under the tail now. "Raptor": the camera pushes into the skirt, the three bells dark. "light": two bells burst into
// blue-white flame, a tag on them reads fig.lit. "swivel": both lit bells swing hard on their mounts, the flames pointing
// across the pad. "tilt": full tilt, and the tail starts swinging down (Swing carries on from here).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, Label3D, SN, snPoint, snWorld, TECH, type CamAnchor, type V3 } from "../../three/index";
import { camKeys, cutAt, k01, keys, Pad3D, Ship, STAND_Y } from "./props";

type Params = { fig?: { lit?: string } };

/** The flip's state at a frame, shared with Swing: centre-of-mass height and the lit engines' gimbal. */
export const FLIP_Y0 = 70, FLIP_Y1 = 40;
export const GIMBAL = 0.26;
/** Swing opens on this. */
export const FLIP_END_UP = 0.06;

const Flip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const flat = m.at("flat", 4);
  const stand = m.at("stand", 22);
  const ground = m.at("ground", 46);
  const raptor = m.at("raptor", 62);
  const light = m.at("light", 74);
  const swivel = m.at("swivel", 84);
  const tilt = m.at("tilt", 98);
  const y = keys(f, [[flat, FLIP_Y0], [ground + 10, FLIP_Y1 + 4], [p.beat.frames, FLIP_Y1]]);
  const lit = k01(f, light - 2, 6);
  const g = GIMBAL * k01(f, swivel - 2, 12) + 0.04 * k01(f, tilt - 2, 8);
  const up = FLIP_END_UP * k01(f, tilt, Math.max(6, p.beat.frames - tilt));
  const origin: V3 = [0, y, 0];
  const bay = snWorld(snPoint("engines"), 0, [0, FLIP_Y1 + 4, 0]);
  const A: Record<string, CamAnchor> = {
    ship: { look: [2, 54, 0], dir: [0.85, 0.42, 0.55], d: 128 },
    bells: { look: bay, dir: [-1, -0.25, 0.9], d: 62 },
    tail: { look: [bay[0] + 18, bay[1] - 2, bay[2]], dir: [-0.4, -0.2, 1], d: 128 },
  };
  // the upright outline where it must stand
  const R = SN.r, H = SN.h, b = 1.0;
  const outline: V3[] = [[-R, b, 0], [-R, b + H * 0.69, 0], [-R * 0.6, b + H * 0.88, 0], [0, b + H, 0], [R * 0.6, b + H * 0.88, 0], [R, b + H * 0.69, 0], [R, b, 0], [-R, b, 0]];
  return (
    <Pad3D f={f} overlay={<SourceLine p={p} y={330} />}>
      <Camera3D keys={cutAt(camKeys(p, A), p.beat.events.raptor ?? -1)} seed="v2922-flip" />
      <Focus at={f < raptor ? A.ship!.look : bay} range={f < raptor ? 50 : 28} />
      <Ship hit={[light, swivel]} at={origin} up={up} ship={{ f, lit: [lit, lit, 0], gimbal: [g, g, 0], plume: 20, aft: 0.15, fore: 0.2, detail: f > raptor - 20 ? "full" : "simple" }} />
      <GlowLine points={outline} color={TECH.cyan} width={6} dashed dash={2} gap={1.4} flow={f * 0.3} k={k01(f, stand - 2, 18)} opacity={0.9} />
      <Label3D at={snWorld([0, 0.5, 0], up, origin)} offset={[-6, 5, 4]} text={fig.lit ?? ""} start={light + 4} px={70} color={TECH.amber} dot={0.2} />
    </Pad3D>
  );
};
export const flipStandY = STAND_Y;
export default Flip;
