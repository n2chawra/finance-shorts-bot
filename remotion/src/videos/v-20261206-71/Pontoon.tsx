// Pontoon: "पहले यहाँ नावों पर तैरता पुल था, जहाज़ आता तो खोलना पड़ता।"
// Cut to the same river long ago, hazy: a floating bridge of moored boats, bullock carts crossing; "नावों": close on
// the boats rocking; "तैरता": the deck bobs with a wave; "जहाज़": a steamship comes up the river; "खोलना": the
// middle swings open, the carts stop at the gap and the ship passes through.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BoatBridge, Cart, Steamer, Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, World } from "./props";

const Pontoon: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const naav = m.at("नावों", 16);
  const tairta = m.at("तैरता", 32);
  const jahaz = m.at("जहाज़", 56);
  const khol = m.at("खोलना", 84);
  const pose = camAt(f, [
    { at: 0, pos: [-34, 7, 24], look: [-16, 2, 0], fov: 44 },
    { at: naav, pos: [-30, 6.5, 15], look: [-24, 0.8, 0], fov: 42 },
    { at: jahaz, pos: [22, 9, 34], look: [0, 4, -24], fov: 48 },
    { at: khol, pos: [18, 8, 28], look: [0, 3, -4], fov: 46 },
  ], 18);
  const open = k01(f, khol - 4, 28);
  const wave = 0.5 * k01(f, tairta - 2, 6) * (1 - k01(f, tairta + 10, 20));
  const shipZ = -8 - 0.75 * (khol + 30 - f);
  const cartL = Math.min(-15, -70 + 0.2 * f);
  const cartR = Math.max(15, 60 - 0.18 * f);
  return (
    <World f={f} look={pose.look} old>
      <Cam pose={pose} />
      <group position={[0, wave * Math.sin(f * 0.4), 0]}>
        <Punch f={f} hit={tairta} amt={0.04}><BoatBridge f={f} open={open} /></Punch>
        <Cart x={cartL} z={-1.6} f={f} />
        <Cart x={cartR} z={1.6} dir={-1} f={f + 13} />
        <Cart x={Math.min(-22, -110 + 0.2 * f)} z={-1.6} f={f + 7} />
      </group>
      <group rotation-y={Math.PI}><Steamer z={-shipZ} f={f} /></group>
    </World>
  );
};
export default Pontoon;
