// Flaps: "But a plank tumbles. Starship doesn't: nose and tail flaps fold in and out like a skydiver's arms and legs."
// Beside the falling ship through thin cloud, on its right side. "plank": the plank from Belly falls beside it.
// "tumbles": the plank flips end over end and spins away. "Starship": a level line draws along its hull. "flaps": the camera lands on
// the nose flap on its hinge, as big as a barn door, flashing green (studied: component-highlight-pulse). "fold": the
// nose flaps fold in toward the hull while the tail flaps swing out, then back, the nose dipping and rising with them.
// "skydiver's": a skydiver (drawn big beside it) pulls an arm in the same way; "legs": pushes a leg out as the tail
// flap swings out, and both fall level.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, GreenHighlight, TECH, Plank, Skydiver, snPoint, snWorld, type CamAnchor } from "../../three/index";
import { beside, camKeys, IllTag, k01, keys, Ship, Sky3D, Streaks } from "./props";

const FLAP = snWorld(snPoint("foreFlap"));
/** the whole ship from above its right side: ship in the top half, the plank (then the skydiver) under it */
const P0: CamAnchor = { look: [6, -2, 0], dir: [0.85, 0.7, -0.5], d: 125 };
const D0: CamAnchor = { look: [6, -2, 0], dir: [0.8, 0.65, -0.6], d: 60 };
const A: Record<string, CamAnchor> = {
  plank: { ...P0, look: beside(P0, 0, -12) },
  flap: { look: FLAP, dir: [0.6, 0.75, -0.55], d: 92 },
  pair: { ...D0, look: beside(D0, 0, -14) },
};
const PLANK_AT = beside(P0, 0, -36, 14);
const DIVER_AT = beside(D0, 2, -40, 16);

const Flaps: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const plank = m.at("plank", 6);
  const tumbles = m.at("tumbles", 12);
  const starship = m.at("starship", 26);
  const noseW = m.at("nose", 38);
  const flaps = m.at("flaps", 48);
  const fold = m.at("fold", 60);
  const sky = m.at("skydiver's", 86);
  const legs = m.at("legs", 108);
  // the plank falls beside it, then tumbles end over end and drops away
  const spin = keys(f, [[tumbles - 2, 0], [p.beat.frames, (p.beat.frames - tumbles) * 0.16]], (t) => t);
  // it falls faster than the ship as it tumbles: sinks away down the frame
  const plankY = -0.12 * Math.max(0, f - tumbles) - 0.0025 * Math.max(0, f - tumbles) ** 2;
  // nose flaps fold in, tail flaps swing out, then both back; the second swing on "legs"
  const fore = keys(f, [[noseW - 2, 0.12], [noseW + 8, 0.55], [Math.min(noseW + 20, fold - 3), 0.12], [fold - 2, 0.12], [fold + 14, 0.8], [fold + 34, 0.25], [legs - 2, 0.25], [legs + 14, 0.7], [legs + 30, 0.3]]);
  const aft = keys(f, [[fold - 2, 0.35], [fold + 14, 0.0], [fold + 34, 0.3], [legs - 2, 0.3], [legs + 14, 0.0], [legs + 30, 0.25]]);
  const nose = -0.035 * (fore - 0.25) + 0.02 * Math.sin(f / 14);
  const diver = k01(f, sky - 4, 12);
  return (
    <Sky3D f={f} rise={(20 + f * 1.4) % 60} dark={0.2} overlay={f >= sky - 4 ? <IllTag /> : undefined}>
      <Camera3D keys={camKeys(p, A)} seed="v2922-flaps" />
      <Focus at={f < flaps ? A.plank!.look : f < sky ? FLAP : A.pair!.look} range={f < sky && f >= flaps ? 22 : 55} />
      <Ship hit={[starship, fold]} up={nose} ship={{ f, fore, aft, detail: "simple", wrapFlaps: (el) => <GreenHighlight at={flaps} hold={45} f={f}>{el}</GreenHighlight> }} />
      <Streaks f={f} speed={1.4} r={42} n={36} />
      {/* "Starship": a level line draws along the hull: it stays flat */}
      <GlowLine points={Array.from({ length: 12 }, (_, i) => [-22 + i * 5, 0, -6] as [number, number, number])} color={TECH.cyan} width={6} dashed dash={2} gap={1.2}
        k={k01(f, starship - 2, 12)} opacity={1 - k01(f, flaps, 10)} />
      {f < tumbles + 70 && (
        <group position={[PLANK_AT[0] - 0.08 * Math.max(0, f - tumbles), PLANK_AT[1] + plankY + 10 * (1 - k01(f, plank - 6, 10)), PLANK_AT[2]]} rotation-z={spin} rotation-x={0.2 * spin}>
          <Plank L={30} w={4} t={0.7} />
        </group>
      )}
      {diver > 0.02 && (
        <group position={[DIVER_AT[0], DIVER_AT[1] + 0.4 * Math.sin(f / 11), DIVER_AT[2]]} scale={13 * diver} rotation-y={0.15}>
          <Skydiver f={f} armIn={[k01(f, sky, 12) * (1 - k01(f, legs + 20, 14)), 0]} legOut={[k01(f, legs - 2, 12), 0]} />
        </group>
      )}
    </Sky3D>
  );
};
export default Flaps;
