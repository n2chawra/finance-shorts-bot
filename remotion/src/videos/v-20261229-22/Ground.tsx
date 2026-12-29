// Ground: "but the {fact6} ships before it all exploded, and on one, an engine never relit for the flip."
// The landing pad by the sea under a grey sky, a row of earlier test ships standing along its edge. "ships": the row
// stands there; the board on the pad fence reads fig.lost. "exploded": each ship in the row flares into a fireball and
// is gone in turn, smoke rising. "engine": cut close under one falling ship's tail (the earlier prototype that crashed
// for this): of its three Raptor bells, one is lit, one is cold, one is left unlit. "relit": the cold bell's igniter
// sparks once and dies, no flame. "flip": the ship starts to tip toward the pad on its single flame, still on its side;
// the beat ends before it reaches the ground.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Fireball, Focus, Label3D, paintedMetal, Smoke, snEngineAt, snPoint, snWorld, TECH, type CamAnchor, type V3 } from "../../three/index";
import { camKeys, k01, keys, Pad3D, pulse, Ship, STAND_Y } from "./props";

type Params = { fig?: { lost?: string } };

/** Where the falling prototype's centre of mass is at frame g (it drops slowly through the beat). */
const WRECK = (g: number, from: number): V3 => [8, 70 - 0.12 * Math.max(0, g - from), 24];

const Ground: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const lost = (p.beat.params as Params).fig?.lost ?? "";
  const ships = m.at("ships", 12);
  const exploded = m.at("exploded", 30);
  const engine = m.at("engine", 48);
  const relit = m.at("relit", 60);
  const flip = m.at("flip", 76);
  // how many ships stand in the row: the count the board shows (its leading figure), drawn, never typed
  const n = Math.max(1, Math.min(8, parseInt(lost, 10) || 1));
  const xs = Array.from({ length: n }, (_, i) => -((n - 1) * 16) / 2 + i * 16);
  const boom = (i: number) => exploded + i * 7;
  const up = keys(f, [[flip - 2, 0], [p.beat.frames, 0.05 + 0.006 * (p.beat.frames - flip)]], (t) => t);
  const at = WRECK(f, engine);
  const atCut = WRECK(engine, engine);
  const A: Record<string, CamAnchor> = {
    row: { look: [-2, 22, -38], dir: [0.3, 0.12, 1], d: 92 },
    bells: { look: snWorld(snPoint("engines"), 0, atCut, 0.5), dir: [-0.9, 0.55, 0.8], d: 100 },
    wreck: { look: WRECK(flip + 8, engine), dir: [0.75, 0.3, 1], d: 140 },
  };
  const board = paintedMetal("#2b3240");
  const spark = pulse(f, relit + 2, 5);
  return (
    <Pad3D f={f} grey overlay={<SourceLine p={p} y={330} />}>
      <Camera3D keys={camKeys(p, A)} seed="v2922-ground" />
      <Focus at={f < engine ? A.row!.look : A.bells!.look} range={f < engine ? 50 : 30} />
      {/* the row of earlier test ships, each going up in turn */}
      {xs.map((x, i) => {
        const k = (f - boom(i)) / 45;
        return (
          <group key={i}>
            {f < boom(i) + 4 && <Ship hit={[engine, relit]} at={[x, STAND_Y, -40]} up={1} yaw={0.2 * i} scale={0.92} ship={{ f, legs: 1, detail: "simple" }} />}
            <group position={[x, 6, -40]}><Fireball k={k} s={20} seed={`gfb${i}`} /></group>
            {f > boom(i) + 6 && <Smoke frame={f - boom(i)} at={[x, 1, -40]} height={30} width={10} count={18} life={90} color="#4a4844" opacity={0.6} seed={`gsm${i}`} />}
          </group>
        );
      })}
      {/* the board on the pad fence */}
      <group position={[-30, 0, -14]}>
        <mesh position={[0, 3, 0]} material={paintedMetal("#8a8f96")}><cylinderGeometry args={[0.2, 0.2, 6, 8]} /></mesh>
        <mesh position={[0, 6.5, 0]} material={board}><boxGeometry args={[9, 4, 0.3]} /></mesh>
        <Label3D at={[0, 6.5, 0.4]} offset={[0, 0.01, 0]} text={lost} start={ships} px={72} color={TECH.amber} align="center" dot={0.001} />
      </group>
      {/* the falling prototype: of its three engines one lit, one cold (its igniter sparks once), one left unlit */}
      {f >= engine - 2 && (
        <Ship hit={[engine, relit]} at={at} up={up} yaw={0.5} ship={{ f, lit: [k01(f, engine - 6, 6), 0, 0], spark: [0, spark, 0], plume: 14, aft: 0.6, detail: "simple" }} />
      )}
      {f >= engine - 2 && (
        <Label3D at={snWorld([snEngineAt(1)[0], 0, snEngineAt(1)[1]], up, at, 0.5)} offset={[-3, 4, 3]} text="NO RELIGHT" start={relit} end={flip} px={60} color={TECH.white} dot={0.2} />
      )}
    </Pad3D>
  );
};
export default Ground;
