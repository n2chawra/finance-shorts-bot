// Belly: "Its steel belly slams into the air like a dropped plank, so the air brakes it, with no fuel."
// Under the falling ship, looking along its belly of black heat tiles. "belly": the "?" fades as the camera rides under
// the long tiled belly. "slams": streams of air pile up against the whole length of the belly and split round its sides
// (white dashed streamlines flowing). "plank": beside it a long wooden plank drops flat, air piling under it the same
// way. "brakes": the air streaks rushing past slow, the fall easing. "fuel": the hull turns to glass over the tanks:
// the propellant lies still along the belly side, the bells dark.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, Plank, type CamAnchor, type V3 } from "../../three/index";
import { BELLY_Q } from "./Off";
import { twitch } from "./Hook";
import { Ask, beside, camKeys, FLAT, k01, keys, pulse, Ship, Sky3D, Streaks } from "./props";

/** the whole flat ship seen from below; the plank's shot puts the ship in the top half and the plank under it */
const AIR0: CamAnchor = { look: [6, -4, 0], dir: [0.85, -0.6, 0.5], d: 125 };
const A: Record<string, CamAnchor> = {
  belly: { look: [6, -4, 0], dir: [0.85, -0.7, 0.42], d: 150 },
  air: { ...AIR0, look: beside(AIR0, 0, -13) },
  tank: { look: [8, -1, 0], dir: [0.8, 0.55, 0.5], d: 135 },
};
/** where the plank falls level under the ship, in that shot */
const PLANK_AT = beside(AIR0, 2, -36, 12);

/** One air stream: rising from below toward the belly at x, splitting to one side round the hull. */
function stream(x: number, side: 1 | -1, lift: number): V3[] {
  return Array.from({ length: 18 }, (_, i) => {
    const u = i / 17;
    if (u < 0.6) return [x, -40 + (u / 0.6) * 34 + lift, side * 0.4] as V3;
    const v = (u - 0.6) / 0.4;
    return [x, -6 + v * 7 + lift, side * (0.4 + 4.8 * Math.sin(v * Math.PI / 2) + 6 * v * v)] as V3;
  });
}

const Belly: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const belly = m.at("belly", 4);
  const slams = m.at("slams", 14);
  const plank = m.at("plank", 34);
  const brakes = m.at("brakes", 54);
  const fuel = m.at("fuel", 76);
  const air = k01(f, slams - 2, 12);
  const speed = keys(f, [[0, 3], [brakes - 2, 3], [brakes + 18, 1.1]]);
  const plankIn = k01(f, plank - 4, 14);
  // it flies in from the left on "plank", dropping as it comes, and lands level under the ship
  const plankX = keys(f, [[plank - 4, -46], [plank + 14, 0]], (t) => 1 - (1 - t) ** 3);
  const plankY = keys(f, [[plank - 4, 14], [plank + 14, 0]]) - 0.03 * Math.max(0, f - plank - 14);
  const [fr, fl] = twitch(f, 4);
  const xs = [-12, -5, 2, 9, 16, 23];
  return (
    <Sky3D f={f} rise={(30 + f * speed) % 60} dark={0.2}>
      <Camera3D keys={camKeys(p, A)} seed="v2922-belly" />
      <Focus at={f < fuel ? FLAT.belly.look : A.tank!.look} range={f >= plank - 4 && f < fuel ? 55 : 30} />
      <Ship hit={[belly, slams]} up={0.015 * Math.sin(f / 15)} ship={{ f, fore: fr, aft: fl, see: k01(f, fuel - 2, 12), fuel: 0.72, level: "belly", detail: "simple" }} />
      <Streaks f={f} speed={speed} r={40} n={40} />
      {/* air piling against the belly and splitting round its sides */}
      {xs.map((x, i) => (
        <group key={i}>
          <GlowLine points={stream(x, 1, 0)} color="#ffffff" width={4} opacity={0.85} dashed dash={2} gap={1.4} flow={f * 0.5 * speed} k={air} />
          <GlowLine points={stream(x + 2, -1, 0)} color="#e6f4ff" width={4} opacity={0.75} dashed dash={2} gap={1.4} flow={f * 0.5 * speed} k={air} />
        </group>
      ))}
      {/* the dropped plank beside it, flat, air piling under it too */}
      {plankIn > 0.02 && (
        <group position={[PLANK_AT[0] + plankX * 0.43, PLANK_AT[1] + plankY, PLANK_AT[2] - plankX * 0.74]} rotation-z={0.25 * (1 - k01(f, plank + 6, 10))}>
          <group scale={[1, 1 + 0.25 * pulse(f, plank + 12, 6), 1]}><Plank L={34} w={4.5} t={0.8} /></group>
          {[-10, 0, 10].map((x, i) => (
            <GlowLine key={i} points={Array.from({ length: 8 }, (_, j) => [x, -22 + j * 3, j > 5 ? (j - 5) * 2 : 0] as V3)} color="#ffffff" width={3} opacity={0.7} dashed dash={1.5} gap={1} flow={f * 0.5 * speed} k={plankIn} />
          ))}
        </group>
      )}
      <Ask at={BELLY_Q} start={0} end={belly + 6} px={130} />
    </Sky3D>
  );
};
export default Belly;
