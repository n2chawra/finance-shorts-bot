// Hook: "SpaceX's Raptor burns its fuel twice," (the sentence runs on into beat `nothing`, one continuous shot)
// Frame 0 (flash-forward of "mirror"): the cut-open Raptor hanging in its night test stand, its powerhead big in frame,
// both small preburner flames already burning inside their casings and both turbopumps turning, the bell nozzle below
// dark. "SpaceX's": the flames flicker, the pumps turn. "Raptor": the RAPTOR name tag writes on over the engine's mount.
// "burns" (close on the powerhead): the methane side's flame flares bright. "twice": the oxygen side's flame flares.
// Beat `nothing` (Nothing.tsx) carries on the same shot through HookShot: "and" both flare, "first" the pumps spin up
// and the dark nozzle shivers, "nothing" (medium) the thrust gauge beside the bell still reads zero, a "?" over it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { raptorPoint } from "../../three/Raptor";
import { A, camKeys, IllTag, k01, pulse, RaptorStage, spin, W } from "./props";

/** The engine's state at the hook's frame 0 (the loop's last frame lands here too). */
export const HOOK0 = { cut: 0.8, fire: 0.62, spin: 0.16 } as const;

/** The hook's continuous shot, on the clock of the hook's first frame (`nothing` passes merged events and camera). */
export const HookShot: React.FC<SceneProps & { hit?: number[] }> = ({ hit: more = [], ...p }) => {
  const m = motion(p);
  const f = m.t;
  const raptor = m.at("raptor", 27);
  const burns = m.at("burns", 40);
  const twice = m.at("twice", 77);
  const and = m.at("and", 1e9);
  const first = m.at("first", 1e9);
  const nothing = m.at("nothing", 1e9);
  const both = 0.25 * pulse(f, and + 4, 8);
  const fuelFire = Math.min(1, HOOK0.fire + 0.38 * k01(f, burns, 6) - 0.12 * k01(f, burns + 16, 14) + 0.25 * pulse(f, burns + 4, 8) + both);
  const oxFire = Math.min(1, HOOK0.fire + 0.38 * k01(f, twice, 6) - 0.12 * k01(f, twice + 16, 14) + 0.25 * pulse(f, twice + 4, 8) + both);
  const s = spin(f, HOOK0.spin, 0.42, first, 14);
  return (
    <RaptorStage f={f} hit={[raptor, burns, twice, ...more]} overlay={<><IllTag /><SourceLine p={p} y={250} /></>}
      engine={{
        cut: HOOK0.cut, fuelFire, oxFire, fuelSpin: s, oxSpin: -s, mainFire: 0,
        highlight: f >= burns && f < twice + 20 ? (f < twice ? "fuelPreburner" : ["fuelPreburner", "oxPreburner"]) : undefined,
        highlightColor: "#9a5416", seed: "v2522",
      }}
      stand={{ needle: 0.02 * pulse(f, first + 6, 10), dialHit: [nothing] }}>
      <Camera3D keys={camKeys(p)} seed="v2522-hook" />
      <Focus at={f < burns ? A.engine!.look : f < nothing ? A.powerhead!.look : A.engine!.look} range={6} />
      <Label3D at={W(raptorPoint("dome"))} offset={[-0.32, -0.12, 0.3]} text="RAPTOR" sub="SpaceX" start={raptor} end={burns + 12} px={62} color={TECH.white} />
      {/* "nothing": the dark bell itself is labelled (the gauge sits off frame on this shot), the bell's mouth stays black */}
      <Label3D at={W([0.34, 1.15, 0.42])} offset={[0.05, 0.62, 0.25]} text="NO THRUST" sub="the bell is still dark" start={Math.min(nothing - 2, first + 24)} px={56} color={TECH.amber} />
    </RaptorStage>
  );
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  return <HookShot {...p} hit={[m.at("burns", 40), m.at("twice", 77)]} />;
};
export default Hook;
