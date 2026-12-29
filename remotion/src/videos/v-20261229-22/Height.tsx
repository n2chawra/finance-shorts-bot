// Height: "On the first prototype to land and survive, that fall began {fact3} kilometres up, on a ship {fact1} feet tall,"
// Part 1, a tall cutaway of the sky (an illustration, heights squeezed): the landing pad at the foot, a cloud layer
// half way, a ruled altitude pole on the left, the prototype small at the top. "prototype": it stands upright at the
// top, its flames cutting off. "land": the pad lights at the foot of the column. "survive": a green ring pulses round
// it. "fall": the ship tips over flat at the top. "kilometres": the pole's marker slides up to the ship, its tag reads
// fig.alt. Part 2, cut on "ship": the same prototype standing on the pad, a pickup truck parked at its feet. "tall": a
// height tape runs up the hull from the pad to the nose and its tag reads fig.height.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { AltPole, Camera3D, Focus, GlowLine, glow, Label3D, Pickup, SN, TECH, TestPad, type CamAnchor, type V3 } from "../../three/index";
import { CloudDeck } from "../../three/daylight/rocket";
import { camKeys, IllTag, k01, keys, pulse, Ship, Sky3D, STAND_Y } from "./props";

type Params = { fig?: { alt?: string; height?: string } };

/** The column's height (squeezed) and the little ship's scale at its top. */
const COL = 300, S = 0.6;
const A: Record<string, CamAnchor> = {
  column: { look: [-4, COL - 14, 0], dir: [0.3, 0.45, 1], d: 66 },
  top: { look: [-5, COL - 6, -3], dir: [0.45, 0.12, 1], d: 112 },
  pad: { look: [2, 24, 0], dir: [0.55, 0.12, 1], d: 60 },
  tape: { look: [4, 28, 2], dir: [0.55, 0.12, 1], d: 94 },
};

const Height: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const prototype = m.at("prototype", 8);
  const land = m.at("land", 18);
  const survive = m.at("survive", 28);
  const fall = m.at("fall", 40);
  const km = m.at("kilometres", 66);
  const ship = m.at("ship", 82);
  const tall = m.at("tall", 98);
  const cams = camKeys(p, A);
  if (f < ship) {
    const lit = 1 - k01(f, prototype, 10);
    const up = 1 - k01(f, fall - 2, 18);
    const mark = keys(f, [[0, 0.05], [km - 4, 0.05], [km + 16, (COL - 4) / COL]]);
    const padK = k01(f, land - 2, 8);
    const ring = pulse(f, survive + 6, 14);
    return (
      <Sky3D f={f} clouds={false} dof={0.02} overlay={<><IllTag /><SourceLine p={p} y={330} /></>}>
        <Camera3D keys={cams} seed="v2922-height" />
        <Focus at={f < km ? A.column!.look : A.top!.look} range={120} />
        <TestPad f={f} glow={Math.max(padK * 0.4, ring)} />
        <CloudDeck y={COL * 0.7} f={f} n={50} spread={170} />
        <group position={[-26, 0, -6]}><AltPole h={COL} mark={mark} w={2.2} /></group>
        <Ship hit={[prototype, fall]} at={[0, COL - 4, 0]} up={up} scale={S} ship={{ f, lit: [lit, lit, lit], plume: 18 }} />
        {padK > 0.02 && <mesh position={[0, 0.3, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.amber, Math.round(padK * 10) / 10)}><ringGeometry args={[12, 14, 48]} /></mesh>}
        <Label3D at={[-26, (COL - 4) * mark, -6]} offset={[-4, -10, 4]} text={fig.alt ?? ""} start={km + 10} px={70} color={TECH.amber} dot={0.2} />
      </Sky3D>
    );
  }
  // part 2: on the pad, standing on its legs, a pickup at its feet; the tape runs up the hull on "tall"
  const tape = k01(f, tall - 2, 20);
  const tapePts: V3[] = Array.from({ length: 20 }, (_, i) => [SN.r + 1.2, (SN.h * i) / 19, 2.6]);
  return (
    <Sky3D f={f} clouds={false} overlay={<SourceLine p={p} y={330} />}>
      <Camera3D keys={cams} seed="v2922-height2" />
      <Focus at={f < tall ? A.pad!.look : A.tape!.look} range={40} />
      <TestPad f={f} />
      <Ship hit={[prototype, fall]} at={[0, STAND_Y, 0]} up={1} yaw={-0.3} ship={{ f, legs: 1, scorch: 0.6 }} />
      <group position={[12, 0, 9]} rotation-y={-0.6}><Pickup /></group>
      <GlowLine points={tapePts} color={TECH.amber} width={9} k={tape} />
      {Array.from({ length: 6 }, (_, i) => (
        tape > (i + 1) / 6 ? <mesh key={i} position={[SN.r + 1.2, (SN.h * (i + 1)) / 6, 2.6]} material={glow(TECH.amber, 1)}><boxGeometry args={[2.2, 0.3, 0.3]} /></mesh> : null
      ))}
      <Label3D at={[SN.r + 1.2, SN.h, 2.6]} offset={[5, 2, 0]} text={fig.height ?? ""} start={tall + 16} px={70} color={TECH.amber} dot={0.25} />
    </Sky3D>
  );
};
export default Height;
