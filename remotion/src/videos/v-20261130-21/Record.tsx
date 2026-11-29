// Record: "On a test line, one hit {fact1} kilometres an hour, a world record, and held nearly that
// for {fact2} seconds."
// Dusk over green mountains: the guideway runs out of a tunnel along a viaduct, a speed board beside it
// (wide); "line": the train shoots out of the tunnel; "hit" (medium): the board's figure counts up;
// "world": a gold band lights round the board; "record" (close): the words write on; "held" (wide): the
// camera follows the train along the viaduct; "nearly": the board's timer counts; "seconds": it lands.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, glow, Guideway, Label3D, mat, MaglevTrain, rnd, Stage3D, TECH } from "../../three/index";
import { AirGap, camAt, k01, q } from "./Parts";

type Params = { fig?: { speed?: string; secs?: string } };
const H = 2.4; // the viaduct's deck height
const BOARD: [number, number, number] = [3, H + 1.6, -1.6];

const Mountains: React.FC = () => (
  <group>
    {Array.from({ length: 14 }, (_, i) => {
      const x = -40 + i * 6.5 + rnd("mt", i) * 3;
      const z = -14 - rnd("mt", i + 20) * 14;
      const h = 6 + rnd("mt", i + 40) * 9;
      return (
        <mesh key={i} position={[x, h / 2 - 1, z]} material={mat("clay", i % 2 ? "#28433a" : "#1f3830", { roughness: 1 })}>
          <coneGeometry args={[5 + rnd("mt", i + 60) * 4, h, 7]} />
        </mesh>
      );
    })}
    <mesh position={[0, -1, 0]} rotation-x={-Math.PI / 2} material={mat("clay", "#2c4a32", { roughness: 1 })} receiveShadow>
      <planeGeometry args={[200, 200]} />
    </mesh>
  </group>
);

const Record: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const line = m.at("line", 10);
  const hit = m.at("hit", 22);
  const world = m.at("world", 50);
  const record = m.at("record", 58);
  const held = m.at("held", 68);
  const nearly = m.at("nearly", 80);
  const seconds = m.at("seconds", 110);
  const nx = -14 + 0.13 * Math.max(0, f - line + 6);
  const c = camAt(f, [
    { at: 0, pos: [9, H + 3.5, 9], look: [-2, H + 0.6, 0], fov: 40 },
    { at: hit, pos: [BOARD[0] + 2.0, BOARD[1] - 0.6, BOARD[2] + 9.0], look: [BOARD[0] - 0.8, BOARD[1] - 1.4, BOARD[2]], fov: 40 },
    { at: record, pos: [BOARD[0] + 1.2, BOARD[1] - 0.5, BOARD[2] + 6.6], look: [BOARD[0] - 0.3, BOARD[1] - 0.8, BOARD[2]], fov: 40 },
    { at: held, pos: [Math.min(nx, 30) - 2, H + 3.2, 9.5], look: [Math.min(nx, 30) - 4, H + 0.6, 0], fov: 42 },
  ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const band = k01(f, world, 10);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#1c2b55", bottom: "#f2a35f", glow: "rgba(255,190,120,0.2)" }} floor={false}
        fog={{ color: "#c98a63", near: 18, far: 70 }} bloom={1.1} dof={0} blur={1} shadowBox={12} overlay={<SourceLine p={p} />}>
        <Camera3D keys={keys} seed="v3021-record" />
        <Mountains />
        <directionalLight position={[-10, 8, 6]} intensity={1.6} color="#ffd2a0" castShadow />
        <ambientLight intensity={0.35} color="#9fb6ff" />
        {/* the tunnel mouth in the hillside, the viaduct on piers */}
        <mesh position={[-14, H + 1, 0]} material={mat("clay", "#22382f", { roughness: 1 })}><boxGeometry args={[4, 6, 8]} /></mesh>
        <mesh position={[-11.99, H + 0.6, 0]} material={glow("#05070a", 1)}><boxGeometry args={[0.02, 1.4, 1.8]} /></mesh>
        <Guideway position={[14, H, 0]} length={52} coils={false} />
        {Array.from({ length: 12 }, (_, i) => (
          <mesh key={i} position={[-10 + i * 4, H / 2 - 0.6, 0]} material={mat("clay", "#9a9ca2")}><boxGeometry args={[0.5, H + 0.8, 0.8]} /></mesh>
        ))}
        <group position={[nx, H, 0]}>
          <MaglevTrain cars={3} lift={1} gear={0} magnets={0.4} lit={0.9} />
          <AirGap x0={-1.7 - 3 * 3.28} x1={-1.2} lift={1} k={0.7} />
        </group>
        {/* the speed board on its mast */}
        <mesh position={[BOARD[0] - 0.9, BOARD[1] - 2.3, BOARD[2] - 0.2]} material={mat("brushed")}><boxGeometry args={[0.14, 4.6, 0.14]} /></mesh>
        <mesh position={[BOARD[0] + 0.9, BOARD[1] - 2.3, BOARD[2] - 0.2]} material={mat("brushed")}><boxGeometry args={[0.14, 4.6, 0.14]} /></mesh>
        <mesh position={[BOARD[0], BOARD[1], BOARD[2] - 0.06]} material={glow("#0a0f1c", 1)}><boxGeometry args={[2.2, 1.4, 0.1]} /></mesh>
        {band > 0 && <mesh position={[BOARD[0], BOARD[1], BOARD[2] - 0.1]} material={glow("#ffc94a", q(band))}><boxGeometry args={[2.34, 1.54, 0.06]} /></mesh>}
        {f >= hit && fig.speed && <FigLabel3D fig={fig.speed} caption="km per hour" at={[BOARD[0], BOARD[1] + 0.2, BOARD[2]]} start={hit} count={24} face="front" height={0.5} />}
        {f >= record && f < held + 30 && <Label3D at={[BOARD[0], BOARD[1] - 0.9, BOARD[2]]} offset={[0, -0.35, 0]} text="world record" start={record} px={56} color="#ffc94a" align="center" />}
        {f >= nearly && fig.secs && <FigLabel3D fig={fig.secs} caption="seconds" at={[Math.min(nx, 30) - 3, H + 2.4, 0]} start={nearly} count={Math.max(10, seconds - nearly)} px={96} color={TECH.white} />}
      </Stage3D>
    </Freeze>
  );
};
export default Record;
