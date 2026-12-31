// Hook: "The USS Ford throws fighter jets off its deck without a single puff of steam."
// Frame 0 (first_ten.frame0, the flash-forward from Wave): close beside a Super Hornet tearing down the Ford's bow at
// night, afterburners lit, the deck plates under it clear as glass and a band of blue coils lit under the slot just
// ahead of its nose, no steam anywhere. "Ford": a hard cut (white flash) to the wide bow at night, the island lit
// behind, the same jet waiting at the catapult's start, crew round it. "throws": its afterburners light, the shooter
// crouches and points down the deck. "fighter": the jet squats forward on its nose leg as the catapult takes tension.
// "without": the camera drops to the slot ahead of the nose wheel, its track lamps glowing, nothing venting. "steam":
// a faint ghost of a steam puff rises over the slot and thins away to nothing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { DeckHand, SteamCloud } from "../../three/Emals";
import { camKeys, CREW, Flash, G0, IllTag, J0, Jet, JET_A, k01, NightDeck, pulse, runX, shuttleAt } from "./props";

/** The flash-forward's run: the jet `g` frames into its launch, the deck clear round it and the wave under its nose
 * (Loop ends on exactly this at g = G0). */
export function runState(g: number) {
  const X = runX(g);
  const sh = shuttleAt(X);
  return { X, deck: { tracks: [{ z: 0, head: sh + 1.6, band: 10, shuttle: sh, field: 0.7, see: 1, seeX: [sh - 22, sh + 14] as [number, number], lamps: 1 }] } };
}

/** The crew round the jet at the catapult's start: shooter in yellow, two green catapult crew, a white safety. */
export const Crew: React.FC<{ f: number; crouch?: number; point?: number; near?: boolean }> = ({ f, crouch = 0, point = 0, near = true }) => (
  <group>
    <DeckHand position={CREW.shooter} rotY={Math.PI * 0.75} jersey="#e8c21e" crouch={crouch} point={0.3 + 1.2 * point} turn={0.3 * point} />
    <DeckHand position={CREW.green1} rotY={-Math.PI / 2} jersey="#3f9a4a" crouch={0.4 * crouch} point={0.2} walk={0} turn={0.02 * Math.sin(f / 9)} />
    {near && <DeckHand position={CREW.green2} rotY={Math.PI / 2} jersey="#3f9a4a" crouch={0.6 * crouch} point={0.1} />}
    <DeckHand position={CREW.safety} rotY={0.2} jersey="#e9ece8" point={0.15 + 0.1 * Math.sin(f / 13)} />
  </group>
);

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ford = m.at("ford", 14);
  const throws = m.at("throws", 24);
  const fighter = m.at("fighter", 40);
  const without = m.at("without", 78);
  const steam = m.at("steam", 118);
  const cam = camKeys(p, JET_A);
  if (f < ford) {
    // the flash-forward: mid-launch, racing, the coils lit under the clear deck ahead of the nose
    const s = runState(G0 + f);
    return (
      <NightDeck f={f} X={s.X} deck={s.deck} overlay={<IllTag />} under={<Crew f={f} crouch={1} point={1} />}>
        <Camera3D keys={cam} seed="v3122-hook" drift={0.004} />
        <Focus at={JET_A.run!.look} range={20} />
        <Jet f={f} burn={1} bar={1} pitch={0.004} hit={[0]} wheelSpin={-(G0 + f) * 0.4} />
      </NightDeck>
    );
  }
  // at rest at the catapult's start: burners from "throws", the squat on "fighter"
  const burn = 0.15 + 0.85 * k01(f, throws, 8);
  const squat = k01(f, fighter, 6) * (1 - 0.3 * k01(f, fighter + 10, 20));
  const lampK = 0.8 + 0.2 * k01(f, without, 8);
  const ghost = k01(f, steam - 2, Math.max(8, m.end - steam), (t) => t);
  return (
    <NightDeck f={f} X={J0} deck={{ tracks: [{ z: 0, head: undefined, lamps: lampK, hit: [without] }] }} overlay={<><IllTag /><Flash k={0.8 * pulse(f, ford, 5)} /></>}
      under={<Crew f={f} crouch={k01(f, throws, 10)} point={k01(f, throws + 3, 10)} />}>
      <Camera3D keys={cam} seed="v3122-hook" drift={0.004} />
      <Focus at={f < without ? [0, 1, 0] : JET_A.slot!.look} range={f < without ? 30 : 8} />
      <Jet f={f} burn={burn} bar={0} x={0.25 * squat} dy={-0.12 * squat} pitch={-0.022 * squat} hit={[throws, fighter]} />
      {/* the steam a viewer expects: a faint ghost puff over the slot that thins to nothing */}
      <SteamCloud at={[7.5, 0, 0]} len={6} k={0.2 + 0.7 * ghost} opacity={0.7 * k01(f, steam - 4, 6) * (1 - k01(f, steam + 4, 16))} n={22} size={1.6} rise={2.5} roll={3} seed="v3122-ghost" f={f} />
    </NightDeck>
  );
};
export default Hook;
