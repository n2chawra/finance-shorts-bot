// Boom: "Meanwhile that soil races along the boom at over {fact6} miles an hour, onto belts out of the pit,"
// Along the boom's belt, its casing now glass. "meanwhile": the heaps ride on, the rollers turning under them, the belt
// lit. "races": the belt speeds up, the heaps streaming. "boom": wide: the long lattice boom and the soil crossing the
// machine's huge body. "miles": a speed board on the belt frame shows the figure (params.fig.belt). "belts": the soil
// drops onto the discharge boom's belt, then the long bench conveyor. "pit": the bench conveyor lights up the terraces
// toward the pit's rim, its soil running on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, FigLabel3D, Focus, GlowLine, paintedMetal, TECH, type CamAnchor, type V3, type WordCam } from "../../three/index";
import { Bagger, GROUND_BELT } from "../../three/Bagger";
import { anc, boomBeltAt, camKeys, Flash, k01, MineStage, OMEGA, pulse, W } from "./props";

type Fig = { belt?: string };
const C: V3 = [10, 10, -10];
const BOARD: V3 = (() => { const q = boomBeltAt(0.4); return [q[0], q[1] + 3.2, q[2] + 2.6]; })();
const A: Record<string, CamAnchor> = {
  belt: anc((() => { const q = boomBeltAt(0.3); return [q[0], q[1] + 0.6, q[2]] as V3; })(), C, [0.25, 0.35, 1], 3.6),
  body: anc([12, 17, -6], C, [0.45, 0.4, 1], 7.2),
  // the discharge boom's end dropping the soil onto the bench conveyor, which runs off along the terrace
  discharge: anc([-24, 7, -40], C, [0.7, 0.55, 1], 5),
};

/** The move to the whole body is a cut on "boom" (a glide across 100 m in under a second read as a jerk); the move to the
 * discharge starts on "belts", where the line says where the soil goes. */
const CAMS: WordCam[] = [
  { sec: 0, size: "medium", on: "belt" },
  { at: "boom", size: "wide", on: "body", move: "cut" },
  { at: "belts", size: "medium", on: "discharge" },
];

const Boom: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = ((p.beat.params as { fig?: Fig }).fig ?? {}) as Fig;
  const meanwhile = m.at("meanwhile", 3);
  const races = m.at("races", 22);
  const boom = m.at("boom", 40);
  const miles = m.at("miles", 62);
  const belts = m.at("belts", 84);
  const pit = m.at("pit", 102);
  const travel = 0.12 * f + 0.2 * Math.max(0, f - races);
  const dTravel = 0.3 * f;
  const ground = 0.3 * f;
  const groundFront = f < belts ? 0 : (f - belts) * 2.4;
  const run = k01(f, pit, 26, (t) => t);
  const gPath: V3[] = GROUND_BELT.map((q) => W([q[0], q[1] + 0.8, q[2]], C));
  const gLen = Math.max(2, Math.round(gPath.length * run));
  return (
    <MineStage f={f} c={C} shadow={f < boom ? 5 : 12} overlay={<Flash k={0.55 * pulse(f, boom, 4)} />} ground={ground} groundFront={groundFront} groundLit={0.6 * k01(f, pit, 12)} fog={{ near: 30, far: 160 }}
      world={<>
        <Camera3D keys={camKeys(p, A, 34, 30, CAMS)} seed="v3121-boom" drift={0.004} />
        <Focus at={f < boom ? A.belt!.look : f < belts ? A.body!.look : A.discharge!.look} range={f < boom ? 2 : 8} />
        {fig.belt && <FigLabel3D fig={fig.belt} caption="miles an hour" at={W([BOARD[0], BOARD[1] + 1.4, BOARD[2]], C)} start={miles} end={belts + 6} count={16} px={150} color={TECH.amber} />}
        {run > 0.02 && <GlowLine points={gPath.slice(0, gLen)} color={TECH.amber} width={10} opacity={0.85} />}
      </>}>
      <Bagger hit={[races]} f={f} wheel={0.3 + f * OMEGA} t={f} stream={1} travel={travel} dTravel={dTravel} casing={0.15} beltLit={0.7 * pulse(f, meanwhile, 14) + 0.3 * k01(f, races, 10)} />
      {/* the speed board on the belt frame */}
      <group position={BOARD}>
        <mesh material={paintedMetal("#2b2f36")} castShadow receiveShadow><BevelGeometry args={[6, 2.2, 0.25]} /></mesh>
      </group>
    </MineStage>
  );
};
export default Boom;
