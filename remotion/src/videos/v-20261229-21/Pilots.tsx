// Pilots: "So where do the pilots sit? Upstairs, on a deck above the bay, and nothing blocks the floor."
// A side cut through the front section under the lifted visor: two floors. "pilots": the skin cuts away on two pilots at
// their controls behind the windscreen; "sit": the camera pushes in on them as they glance out over the open nose;
// "upstairs": the flight deck lights as its own level; "deck": the light runs back over the crew seats behind them;
// "bay": the cargo bay below lights blue, full height; "blocks": a tank rolls up the ramp and in under the deck with room
// above its turret; "floor": the camera pulls back as the floor lights from the open nose back, clear and flat.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bust3D, Camera3D, Focus, glow, Label3D, mat, TECH } from "../../three/index";
import { Galaxy, GAL } from "../../three/Galaxy";
import { Abrams } from "../../three/Convoy";
import { anchors, c01, Dawn3D, IllTag, k01, keys, onRamps, shot } from "./props";

const Pilots: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pilots = m.at("pilots", 6);
  const sit = m.at("sit", 14);
  const upstairs = m.at("upstairs", 26);
  const deck = m.at("deck", 40);
  const bay = m.at("bay", 54);
  const blocks = m.at("blocks", 66);
  const floor = m.at("floor", 76);
  const cut = k01(f, pilots - 4, 8);
  const run = k01(f, deck - 2, 22);
  const tx = keys(f, [[blocks - 6, 44], [blocks + 40, 16]], (t) => t);
  const tr = onRamps(tx, 1);
  const glance = 0.5 * k01(f, sit, 12) * (1 - k01(f, upstairs + 6, 16));
  const A = anchors(1);
  // one side-on framing of the cut front section (deck upstairs, bay below); a single push onto the two pilots on "sit",
  // held, then one ease back on "bay" to both floors as the tank rolls in under the deck.
  const SEC: [number, number, number] = [26, 5.4, 0];
  const PIL: [number, number, number] = [27.6, GAL.deckY + 0.9 - GAL.drop, 0.4];
  const cam = [
    shot(SEC, [0.25, 0.08, 1], 36, 0),
    shot(SEC, [0.25, 0.08, 1], 34, pilots),
    shot(PIL, [0.35, 0.1, 1], 16, pilots + 44),
    shot(PIL, [0.33, 0.1, 1], 15, bay - 6),
    shot([24, 4.6, 0], [0.22, 0.08, 1], 38, Math.min(p.beat.frames - 2, bay + 40)),
  ];
  const seats = Array.from({ length: 6 }, (_, i) => 24.2 - i * 1.5);
  const crew = (
    <group>
      {[1, -1].map((sd) => (
        <Bust3D key={sd} position={[27.85, GAL.deckY + 1.3, sd * 0.95]} rotation-y={Math.PI / 2} scale={0.2} turn={sd * glance} shirt="#56604a" hair="#3a2f28" blink={`pilot${sd}`} />
      ))}
      {/* the crew seats behind the flight deck, lit as the deck's light runs back */}
      {seats.map((x, i) => ([1.1, -1.1] as const).map((z) => (
        <group key={`${x}${z}`} position={[x, GAL.deckY + 0.11, z]}>
          <mesh position={[0, 0.25, 0]} material={mat("clay", "#39414a", { sheen: 0 })}><boxGeometry args={[0.55, 0.4, 0.8]} /></mesh>
          <mesh position={[-0.25, 0.7, 0]} material={c01(run * 6 - i) > 0.5 ? glow("#7fe3ff", 0.55) : mat("clay", "#39414a", { sheen: 0 })}><boxGeometry args={[0.12, 0.9, 0.8]} /></mesh>
        </group>
      )))}
      <mesh position={[24.5 - 5 * run, GAL.deckY + 2.55, 0]} rotation-x={Math.PI / 2} material={glow("#bfefff", 0.7 * c01(run * 3))}><planeGeometry args={[Math.max(0.01, 10 * run), 0.3]} /></mesh>
    </group>
  );
  return (
    <Dawn3D f={f} overlay={<IllTag top={250} />}>
      <Camera3D keys={cam} seed="v2921-pilots" />
      <Focus at={f < bay ? PIL : SEC} range={f < bay ? 10 : 34} />
      <Galaxy f={f} kneel={1} visor={1} ramp={1} cut={cut > 0.05 ? [6, 30] : null} deckLit={k01(f, upstairs - 2, 10)} bayLit={k01(f, bay - 2, 10)}
        bayRun={k01(f, floor - 2, 24) * 0.5 + 0.5 * k01(f, bay - 2, 10)} crew={crew} hit={[upstairs, blocks]} />
      {f > blocks - 8 && <group position={[tx, tr.y, 0]} rotation-z={tr.pitch}><Abrams rotation-y={Math.PI} roll={-tx} /></group>}
      <Label3D at={[27.9, GAL.deckY + 1.1 - GAL.drop, 1.0]} offset={[2.0, 2.6, 2.5]} text="FLIGHT DECK" start={upstairs + 2} px={52} color="#7fe3ff" dot={0.1} />
      <Label3D at={[14, GAL.floorY - GAL.drop + 0.2, 2.0]} offset={[-2, -2.6, 3]} text="CARGO FLOOR" start={floor + 2} px={52} color={TECH.amber} dot={0.12} />
    </Dawn3D>
  );
};
export default Pilots;
