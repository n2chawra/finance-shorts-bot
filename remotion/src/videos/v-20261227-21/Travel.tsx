// Travel: "On the old carrier Midway, a piston like it was set to move just {fact6} feet,"
// The engine's crosshead and its rails, the ram reset fully out. "Midway": a USS MIDWAY plate lands on the engine: an
// engine like this one. "piston": the crosshead and its ram start sliding in along the rails. "move" (close along the
// rail): a glowing tape unrolls on the floor beside the rail behind the crosshead, as long as it has travelled.
// "just": a dimension callout pops over the whole stroke with the travel figure. "feet": the crosshead stops at the
// callout's end, the ram all the way in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DimensionCallout, Focus, glow, Label3D, TECH, type CamAnchor } from "../../three/index";
import { camKeys, Engine, ENG, ENG_A, EngineRoom, IllTag, k01, SET_MARK, SetDial } from "./props";

type Params = { fig?: { travel?: string } };

const X_OUT = ENG.crossMin + ENG.travel, X_IN = ENG.crossMin;

const A: Record<string, CamAnchor> = {
  ...ENG_A,
  /** the cylinder's end, the ram and the crosshead on its rails, so the whole stroke is in frame */
  cylinder: { look: [3.4, 1.2, 0.3], dir: [0.3, 0.62, 1], d: 17 },
  tape: { look: [(X_OUT + X_IN) / 2 + 0.3, 1.0, 1.4], dir: [0.6, 0.85, 0.9], d: 22 },
};

const Travel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const midway = m.at("midway", 42);
  const piston = m.at("piston", 57);
  const move = m.at("move", 105);
  const just = m.at("just", 113);
  const feet = m.at("feet", 152);
  const stroke = k01(f, piston, Math.max(20, feet - piston), (t) => 1 - Math.pow(1 - t, 2.2));
  const xc = ENG.crossMin + ENG.travel * (1 - stroke);
  const tape = k01(f, move, 8);
  const stopK = k01(f, feet, 6);
  return (
    <EngineRoom f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v2721-travel" />
      <Focus at={f < move ? A.cylinder!.look : A.tape!.look} range={8} />
      <Engine f={f} stroke={stroke} cableLit={0.35} meterOn={false} hit={[piston, feet]} />
      <SetDial needle={SET_MARK} lit={0.15} />
      <Label3D at={[ENG.cylX1 + 0.6, ENG.Y + 0.4, 0.4]} offset={[0.3, 1.3, 0.5]} text="USS MIDWAY" sub="an engine like it" start={midway} px={60} color={TECH.white} dot={0.08} />
      {/* the tape on the floor beside the rail, as long as the crosshead has gone */}
      {tape > 0.02 && X_OUT - xc > 0.05 && (
        <mesh position={[(X_OUT + xc) / 2, 0.52, 1.75]} material={glow("#ffb340", Math.round((0.5 + 0.4 * tape + 0.3 * stopK) * 10) / 10)}>
          <boxGeometry args={[X_OUT - xc, 0.03, 0.22]} />
        </mesh>
      )}
      {tape > 0.02 && <mesh position={[X_OUT, 0.6, 1.75]} material={glow("#ffb340", 0.8)}><boxGeometry args={[0.05, 0.2, 0.3]} /></mesh>}
      {fig.travel && (
        <DimensionCallout a={[X_OUT, 2.25, 1.6]} b={[X_IN, 2.25, 1.6]} at={just} text={fig.travel} sub="feet of travel" offset={[0, 0.9, 0.4]} px={64} color={TECH.amber} f={f} arrow={0.25} />
      )}
    </EngineRoom>
  );
};
export default Travel;
