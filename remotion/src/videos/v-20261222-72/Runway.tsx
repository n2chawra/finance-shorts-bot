// Runway: "पहिये ब्रेक मारें, तो जेट डेक पार करके सीधा समुंदर में।"
// The what-if on the hook's jet: "पहिये": its wheels lock and smoke streams back; "डेक": it skids down the deck,
// the bow close ahead; "पार": a ghost of it slides past the ski-jump's end; "समुंदर": the ghost drops into the sea
// with a splash.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ArrestWire } from "../../three/daylight/carrier";
import { Splash } from "../../three/daylight/carrier";
import { QuestionMark } from "../../three/daylight/freight";
import { Glow } from "../../three/daylight/ejection";
import { Cam, CV, deckY, Jet, k01, ride, World } from "./props";
import type { V3 } from "../../three/daylight/stage";

const Runway: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wheels = m.at("पहिये", 2);
  const deck = m.at("डेक", 40);
  const paar = m.at("पार", 60);
  const sea = m.at("समुंदर", 90);
  // the what-if: the hook's jet on the brakes alone. It lands at about 72 m/s; locked wheels on a wet steel deck take
  // only a little off, so it is still fast at the ski-jump's lip just after "पार" and falls to the sea on "समुंदर".
  const v0 = 2.5;
  const fOff = Math.max(paar + 4, 20);
  const dec = 0.5 / (2 * fOff);
  const x0 = CV.bow - v0 * fOff + dec * fOff * fOff;
  const vOff = v0 - 2 * dec * fOff;
  const onDeck = f <= fOff;
  const x = onDeck ? x0 + v0 * f - dec * f * f : CV.bow + vOff * (f - fOff);
  const tf = Math.max(0, f - fOff);
  const hOff = deckY(CV.bow) - 1.0;
  const fWater = Math.max(sea + 8, m.end - 6);
  const g = (2 * hOff) / Math.max(1, (fWater - fOff) ** 2);
  const y = onDeck ? deckY(x) : Math.max(-1, hOff + 0.04 * tf - 0.5 * g * tf * tf);
  const pitch = onDeck ? (x > CV.jumpFrom ? 0.12 : 0.02) : Math.max(-0.7, 0.08 - 0.03 * tf);
  // the wheels are locked: they don't turn
  const fl = { x, y, pitch, speed: 1, caughtAt: null, rot: 0 };
  // a chase behind the jet down the deck, then on "पार" it eases out to the port bow, so the lip, the falling jet
  // and the sea under it are all in one frame
  const near = ride(f, [
    { at: 0, pos: [-18, 4.2, 11], look: [4, 1.2, 0], fov: 42 },
    { at: deck, pos: [-30, 9, 16], look: [26, 0.5, -2], fov: 44 },
  ], [Math.min(x, CV.bow - 6), CV.deck, CV.laneZ], 16);
  // off the port bow: it follows the jet off the lip and down to the water
  const far = { pos: [CV.bow + 4, CV.deck + 7, 52] as V3, look: [CV.bow + 0.75 * Math.max(0, x - CV.bow) + 8, Math.max(4, 0.6 * y + 2), CV.laneZ] as V3, fov: 46 };
  const u = k01(f, paar - 10, 26);
  const mix = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const pose = { pos: mix(near.pos, far.pos), look: mix(near.look, far.look), fov: near.fov + (far.fov - near.fov) * u };
  const smoke = k01(f, wheels, 6) * (onDeck ? 1 : 0);
  return (
    <World f={f + 160} look={pose.look} eye={pose.pos}>
      <Cam pose={pose} />
      <Punch f={f} hit={wheels} at={[x, CV.deck, CV.laneZ]} amt={0.02}>
        <Jet fl={fl} f={f} hook={0} burner={0.1} smoke={smoke} />
      </Punch>
      {CV.wires.map((wx, i) => <ArrestWire key={i} x={wx} lift={0} />)}
      <group position={[x, 0, CV.laneZ]} scale={2.6}><Splash at={[0, 0, 0]} age={f - fWater} /></group>
      <group position={[x + 6, 0, CV.laneZ + 4]} scale={2}><Splash at={[0, 0, 0]} age={f - fWater - 4} /></group>
      {/* brake smoke pouring back from the locked wheels */}
      {onDeck && smoke > 0.02 && Array.from({ length: 12 }, (_, i) => (
        <Glow key={i} at={[x - 3 - i * 2.2, CV.deck + 0.6 + i * 0.25, CV.laneZ + (i % 2 ? 1.2 : -1.2)]} s={2.2 + i * 0.7} color="#d8d4cc" o={0.85 * smoke * (1 - i / 13)} />
      ))}
      <QuestionMark at={onDeck ? [Math.min(x + 24, CV.bow), CV.deck + 5.5, CV.laneZ - 1] : [CV.bow + 4, CV.deck + 6, CV.laneZ]} k={1} s={onDeck ? 3.2 : 6} t={f} />
    </World>
  );
};
export default Runway;
