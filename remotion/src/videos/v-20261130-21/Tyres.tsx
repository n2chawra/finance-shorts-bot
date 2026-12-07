// Tyres: "Leaving the station, it rolls on rubber tyres, like a plane on a runway."
// The station platform's glowing edge beside the guideway, the train pulling out slowly (wide); "station":
// the station sign passes; "rolls": down low ahead of the nose, the tyres turning (close); "rubber": the
// tyre's label; "plane" (medium): a glowing outline of an airliner's nose gear rolls beside the train;
// "runway": runway-style centre lights streak past on the guideway floor.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, GlowLine, Label3D, MAGLEV, maglevBogies, Stage3D, TECH, type V3 } from "../../three/index";
import { camAt, k01, NIGHT, q, Run } from "./Parts";

const Tyres: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const station = m.at("station", 10);
  const rolls = m.at("rolls", 22);
  const rubber = m.at("rubber", 32);
  const plane = m.at("plane", 52);
  const runway = m.at("runway", 64);
  const nx = -1 + 0.05 * f + 0.0004 * f * f;
  const spin = -nx / 0.12;
  const bx = nx + maglevBogies(3)[0]!;
  const pz = -(MAGLEV.inner / 2 + MAGLEV.wallT + 0.7);
  const c = camAt(f, [
    { at: 0, pos: [nx + 2.6, 2.6, 3.6], look: [nx - 2.4, 0.6, -0.6], fov: 40 },
    { at: rolls, pos: [nx + 1.4, 0.2, 0.3], look: [bx, 0.12, 0.25], fov: 42 },
    { at: plane, pos: [nx + 2.2, 1.3, 2.3], look: [bx + 0.4, 0.3, 0], fov: 40 },
  ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const gear = k01(f, plane, 14);
  const gx = bx + 1.1;
  const wheel: V3[] = Array.from({ length: 25 }, (_, i) => [gx + 0.14 * Math.cos((i / 24) * Math.PI * 2), 0.16 + 0.14 * Math.sin((i / 24) * Math.PI * 2), 0.55]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1.15} dof={0} blur={0.6} shadowBox={6}>
        <Camera3D keys={keys} seed="v3021-tyres" />
        <Run nx={nx} lift={0} gear={1} spin={spin} magnets={0.2} gap={0} length={40} open />
        {/* the platform beside the guideway, its edge lit, a sign on posts */}
        <mesh position={[0, 0.5, pz]} material={glow("#1b2434", 1)}><boxGeometry args={[40, 1, 1.4]} /></mesh>
        <mesh position={[0, 1.01, pz + 0.68]} material={glow("#ffd36b", 0.9)}><boxGeometry args={[40, 0.02, 0.04]} /></mesh>
        <mesh position={[-1.5, 2.2, pz]} material={glow("#0f3b66", 1)}><boxGeometry args={[1.8, 0.5, 0.06]} /></mesh>
        {f < rolls && <Label3D at={[-1.5, 2.2, pz]} offset={[0, 0.45, 0]} text="station" start={station} px={52} color={TECH.white} align="center" />}
        {f >= rubber && f < plane && <Label3D at={[bx, 0.16, 0.29]} offset={[0.25, 0.32, 0.2]} text="rubber tyre" start={rubber} px={50} color={TECH.amber} align="center" />}
        {f >= plane && (
          <group>
            <GlowLine points={wheel} color={TECH.white} width={3} k={gear} />
            <GlowLine points={[[gx, 0.3, 0.55], [gx, 0.75, 0.55], [gx - 0.25, 0.95, 0.55]]} color={TECH.white} width={3} k={gear} />
            <Label3D at={[gx, 0.8, 0.55]} offset={[0.2, 0.4, 0.2]} text="landing gear" start={plane + 4} px={48} color={TECH.white} align="center" />
          </group>
        )}
        {f >= runway && Array.from({ length: 16 }, (_, i) => (
          <mesh key={i} position={[Math.floor(nx) + 4 - i * 1.0, 0.01, 0]} rotation-x={-Math.PI / 2} material={glow("#fff3c4", q(k01(f, runway + i, 6)))}>
            <planeGeometry args={[0.3, 0.05]} />
          </mesh>
        ))}
      </Stage3D>
    </Freeze>
  );
};
export default Tyres;
