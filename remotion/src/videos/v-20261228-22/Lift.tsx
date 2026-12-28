// Lift: "Pointed up, those huge rotors lift up to {fact3} people straight off the ground,"
// Beside the Osprey on the desert pad, its right cabin wall cut away. "pointed": both nacelles swing up to point at the
// sky; "huge": the right rotor's tip-path ring lights round its huge disc, far wider than the cabin; "rotors": the camera rises to the right rotor
// as both spin up into blurred discs; "lift": air blasts straight down under both discs, arrows down; "people": close on
// the cut-open cabin: the seats along both walls light and fill with troops as the seat stencil counts; "ground": the
// whole aircraft rises off the pad, the dust ring blowing out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, LiftJet, SandRing, TECH } from "../../three/index";
import { anchors, Arrow, Dusk3D, k01, keys, onPod, rotorAngle, shot } from "./props";

type Params = { fig?: { seats?: string } };

const Lift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const pointed = m.at("pointed", 2);
  const huge = m.at("huge", 26);
  const rotors = m.at("rotors", 32);
  const lift = m.at("lift", 42);
  const people = m.at("people", 70);
  const ground = m.at("ground", 96);
  const tilt = keys(f, [[pointed - 2, 62], [pointed + 18, 90]]);
  const rate = (g: number) => 0.25 + 0.75 * k01(g, rotors - 4, 14);
  const psi = rotorAngle(f, rate);
  const blur = 0.35 + 0.5 * k01(f, rotors - 2, 12);
  const alt = 5.5 * k01(f, ground - 2, 30);
  const A = anchors(90);
  const blast = k01(f, lift - 2, 10);
  const hubY = onPod(1, 90, 3.55)[1];
  const hx = onPod(1, 90, 3.55)[0];
  return (
    <Dusk3D f={f} ground={{ kind: "pad", y: -alt }} bob={0.06 * k01(f, ground, 20)}
      jet={{ tilt, gear: 1, psiR: psi, psiL: -psi, blurR: blur, blurL: blur, ringR: 0.9 * k01(f, huge - 2, 8) * (1 - k01(f, people, 10)), ringColor: TECH.amber, cut: 1, cabinLit: k01(f, people - 4, 10), riders: k01(f, people, 22) }} hit={[pointed, lift, ground]}
      overlay={<SourceLine p={p} />}>
      {/* the whole aircraft on its pad, big, from frame 0 (both huge discs and the cabin in frame); one slow push on
          "people" onto the cut-open cabin at medium, held as it rises (the pad drops away under it) */}
      <Camera3D keys={[shot(A.whole!, 0, 0.95, { lift: 3 }), shot(A.whole!, people - 2, 0.9, { lift: 3 }), shot({ look: A.cabin!.look, dir: [0.75, 0.32, 1], d: 25 }, people + 36, 1)]} seed="v2822-lift" />
      <Focus at={f < people ? A.whole!.look : A.cabin!.look} range={f < people ? 16 : 9} />
      {([1, -1] as const).map((sd) => (
        <group key={sd}>
          <LiftJet at={[hx, hubY - 0.4, sd * 7.05]} len={hubY + alt - 0.6} r={2.4} k={blast * 0.85} f={f + (sd > 0 ? 0 : 9)} seed={`lw${sd}`} />
          {[-2.6, 2.6].map((dx) => <Arrow key={dx} from={[hx + dx, hubY - 1.0, sd * 7.05 + (sd > 0 ? 1.5 : 0)]} dir={[0, -1, 0]} len={3.4 * blast} color={TECH.cyan} r={0.14} />)}
        </group>
      ))}
      <SandRing at={[0, -alt + 0.05, 0]} k={0.25 + 0.65 * blast} f={f} r0={3} r1={18} n={90} />
      <FigLabel3D fig={fig.seats ?? ""} caption="SEATS" at={[0.4, 3.0, 1.6]} start={people + 2} count={20} px={110} color={TECH.amber} end={ground + 20} />
    </Dusk3D>
  );
};
export default Lift;
