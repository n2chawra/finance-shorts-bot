// Hook: "SpaceX's Starship falls through the sky sideways,"
// Frame 0 (to "Starship"): a flash-forward of the swing over the landing pad, the ship mid-turn from flat to upright,
// two flames pushing sideways. On "Starship" a hard cut (white flash) to the whole steel ship lying flat high above the
// cloud deck, seen from below and ahead, already falling, its flaps twitching; a STARSHIP label writes on along it.
// "falls": the cloud tops rush up past it, streaks of air with them. "sky": the camera eases back, the ship against the
// deep blue sky with the deck below. "sideways": a dashed path draws straight down behind it, the ship flat across it.
// Off opens on this framing; Loop ends on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, Label3D, TECH, TestPad, type CamAnchor, type V3 } from "../../three/index";
import { camKeys, FLAT, k01, keys, pulse, Ship, Sky3D, Streaks } from "./props";

/** The hook's anchors: the flat ship (FLAT.ship), the swing flash, and the wide fall. */
export const HOOK_A: Record<string, CamAnchor> = {
  swing: { look: [0, 24, 0], dir: [0.35, 0.08, 1], d: 128 },
  ship: FLAT.ship,
  fall: { look: [6, -10, 0], dir: [0.85, 0.6, 0.5], d: 62 },
};

/** The flaps' twitch while it falls (shared with Off and Loop). */
export const twitch = (f: number, seed = 0): [number, number] => [0.12 + 0.07 * Math.sin(f / 7 + seed), 0.12 + 0.07 * Math.sin(f / 8.3 + 1.7 + seed)];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const starship = m.at("starship", 12);
  const falls = m.at("falls", 24);
  const sky = m.at("sky", 40);
  const sideways = m.at("sideways", 50);
  const flash = f < starship;
  const cam = camKeys(p, HOOK_A);
  if (flash) {
    // the swing: tail swinging down, two engines lit and gimballed hard, low over the pad
    const up = 0.42 + 0.012 * f;
    return (
      <Sky3D f={f} clouds={false}>
        <TestPad f={f} />
        <Camera3D keys={cam} seed="v2922-hook-flash" />
        <Focus at={HOOK_A.swing!.look} range={30} />
        <Ship hit={[starship, falls]} at={[0, 26, 0]} up={up} ship={{ f, lit: [1, 1, 0], gimbal: [0.26, 0.26, 0], plume: 22, aft: 0.9, fore: 0.1, detail: "full" }} />
      </Sky3D>
    );
  }
  // the cloud deck rises past it from "falls" (the ship drops), the sky darkening a touch as the camera pulls back
  const rise = keys(f, [[starship, 0], [falls, 4], [p.beat.frames, 4 + (p.beat.frames - falls) * 0.9]], (t) => t);
  const streak = 1.4 + 1.6 * k01(f, falls - 2, 10);
  const [fr, fl] = twitch(f);
  const path: V3[] = Array.from({ length: 24 }, (_, i) => [-2, 20 - i * 6, -1]);
  const cut = pulse(f, starship, 5);
  return (
    <Sky3D f={f} rise={rise} dark={0.25 * k01(f, sky, 20)}
      overlay={cut > 0.05 ? <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: cut * 0.8 }} /> : undefined}>
      <Camera3D keys={cam} seed="v2922-hook" />
      <Focus at={FLAT.ship.look} range={40} />
      <Ship hit={[starship, falls]} up={0.02 * Math.sin(f / 13)} ship={{ f, fore: fr, aft: fl, detail: "simple" }} />
      <Streaks f={f} speed={streak} k={k01(f, starship, 6)} r={34} n={46} />
      <Label3D at={[10, 4.5, 0]} offset={[2, 9, 2]} text="STARSHIP" sub="SpaceX" start={starship + 2} end={sky + 6} px={64} color={TECH.white} dot={0.08} />
      <GlowLine points={path} color={TECH.amber} width={6} dashed dash={2.5} gap={1.6} flow={f * 0.4} k={k01(f, sideways - 2, 14)} />
    </Sky3D>
  );
};
export default Hook;
