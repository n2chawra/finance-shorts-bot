// Steam: "Older carriers use steam from the ship's reactors, blasted into pistons under the deck,"
// An older grey carrier's bow by day, cut open below its catapult: the hull's side shell behind, a Super Hornet
// hooked to the catapult. "Older": the day deck, the jet waiting. "steam": the deck plates over the track turn clear;
// white steam starts climbing the lagged steam main from deep in the hull toward a big receiver tank. "reactors": the
// reactor compartment at the main's foot lights up warm, its pressure vessel and steam generator in view (a reactor
// makes the steam; nothing burns). "blasted": the launch valves open and steam rushes into the two long slotted
// cylinders under the track. "pistons": the pistons shoot forward in one violent burst, the shuttle with them.
// "deck": the jet is flung down the deck and off the bow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Dots3D, Focus, Label3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import { launchX, ReactorRoom, STEAM, SteamCat } from "../../three/Emals";
import { camKeys, DayDeck, EMALS, Flash, IllTag, J0, Jet, k01, pulse, shuttleAt } from "./props";

const A: Record<string, CamAnchor> = {
  /** from outside the cut-away, above the deck turning to glass: the jet on top, the cylinders under it, the receiver,
   * the main going down to the reactor compartment (portrait: tall, not wide) */
  deck: { look: [-63.5, -6.8, 0], dir: [-0.12, 0.12, 1], d: 14.5 },
  /** ahead along the track, looking down through the glass deck: the pistons shoot forward under the jet as it goes */
  run: { look: [J0 + 10, -0.6, 0], dir: [-0.45, 0.5, 0.8], d: 11 },
};

/** Points along the steam main from the reactor compartment up to the receiver (deck frame). */
const MAIN: [V3, V3] = [[STEAM.reactor[0] + 2.5, STEAM.reactor[1] + 3.2, 0], [STEAM.recX - 2, STEAM.recY - STEAM.recR + 0.1, 0]];
/** The launch-valve pipes from the receiver up to the two cylinders' aft ends (deck frame, as SteamCat draws them). */
const VALVE_B: V3 = [STEAM.recX + STEAM.recL / 2 - 0.5, STEAM.recY + STEAM.recR * 0.6, 0];
const VALVES: [V3, V3][] = [-1, 1].map((sd) => [VALVE_B, [EMALS.x0 - 2.1, STEAM.cylY - 0.4, sd * STEAM.cylZ]]);
/** Along the cylinders from their aft ends to the pistons. */
const cylRun = (piston: number, sd: number): [V3, V3] => [[EMALS.x0 - 1.5, STEAM.cylY, sd * STEAM.cylZ], [Math.max(EMALS.x0 - 1, piston - 0.6), STEAM.cylY, sd * STEAM.cylZ]];
function along(a: V3, b: V3, n: number, f: number, speed: number): V3[] {
  return Array.from({ length: n }, (_, i) => {
    const u = (((i / n + f * speed) % 1) + 1) % 1;
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  });
}

const Steam: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const older = m.at("older", 2);
  const steam = m.at("steam", 16);
  const reactors = m.at("reactors", 34);
  const blasted = m.at("blasted", 52);
  const pistons = m.at("pistons", 70);
  const jx = J0 + launchX(f - pistons, 0.06);
  const piston = shuttleAt(jx);
  const see = k01(f, steam - 2, 10);
  const main = k01(f, steam, 14);
  const fill = k01(f, blasted, 6);
  return (
    <DayDeck f={f} hullTone="#262c33" overlay={<><IllTag /><Flash k={0.5 * pulse(f, older, 4)} /></>}
      deck={{ ghost: see, tracks: [{ z: 0, trough: false, see, seeX: [EMALS.x0 - 4, EMALS.x1 + 2], lamps: 0 }] }}>
      <Camera3D keys={camKeys(p, A)} seed="v3122-steam" drift={0.004} />
      <Focus at={f < pistons ? A.deck!.look : A.run!.look} range={f < pistons ? 30 : 14} />
      <SteamCat piston={piston} see={see} main={main} fill={fill} valve={k01(f, blasted, 4)} f={f} hit={[blasted, pistons]} />
      {[-70, -58].map((x) => <pointLight key={x} position={[x, -6, 6]} intensity={45} distance={22} decay={1.5} color="#ffe6c4" />)}
      <pointLight position={[-62, -1.6, 3]} intensity={40} distance={16} decay={1.5} color="#fff1dc" />
      <ReactorRoom at={STEAM.reactor} glowK={0.25 + 0.75 * k01(f, reactors, 10)} f={f} hit={[reactors]} dark />
      {/* the steam's way, bright as it is said: reactor → main → receiver ("steam"), receiver → valves → cylinders ("blasted") */}
      {main > 0.02 && <Dots3D points={along(MAIN[0], MAIN[1], 40, f, 0.035)} color="#ffffff" size={0.75} bright={2.6} show={main} />}
      {fill > 0.02 && VALVES.map(([a, b], i) => <Dots3D key={`v${i}`} points={along(a, b, 14, f, 0.08)} color="#ffffff" size={0.45} bright={2.6} show={fill} />)}
      {fill > 0.02 && f < pistons + 30 && [-1, 1].map((sd) => { const [a, b] = cylRun(piston, sd); return <Dots3D key={`c${sd}`} points={along(a, b, 24, f, 0.09)} color="#ffffff" size={0.35} bright={2.4} show={fill} />; })}
      <Label3D at={[STEAM.reactor[0] - 1.8, STEAM.reactor[1] + 1.5, 0]} offset={[6, 2.5, 6]} text="REACTOR" sub="makes the steam" start={reactors} end={blasted + 20} px={56} color={TECH.amber} dot={0.4} />
      <Jet f={f} x={jx} burn={1} bar={1} hit={[pistons]} pitch={0.02 * k01(f, pistons + 20, 20)} wheelSpin={-Math.max(0, f - pistons) * 0.6} />
    </DayDeck>
  );
};
export default Steam;
