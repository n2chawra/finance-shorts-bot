// Palace: "Elisha Otis showed it in {fact1}: he stood on his platform while its rope was cut."
// New York's Crystal Palace under its iron and glass dome (wide): "elisha": the camera glides in, the hoist tower in
// the middle; "otis": his photo head appears, named; "showed": a banner with the year unrolls on the tower; "stood"
// (medium): the platform rises high up the tower, the crowd looking up; "platform": it stops near the top; "rope": the
// rope glows; "cut" (close): an axe swings through it, the platform drops a little and holds.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Photo } from "../../studio/photo";
import { Axe, Block, Camera3D, Crowd3D, direct, ELEV, ElevatorCar, FigLabel3D, glow, HoistRope, mat, ropeTie, Stage3D, TECH, ToothRail } from "../../three/index";
import { HALL, k01 } from "./props";

type Params = { fig?: { year?: string } };
const TOWER = 10;

const Palace: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const otis = m.at("otis", 8);
  const showed = m.at("elisha", 2);
  const stood = m.at("stood", 30);
  const platform = m.at("platform", 40);
  const rope = m.at("rope", 54);
  const cut = m.at("cut", 64);
  const end = Math.max(m.end, cut + 18);
  const rise = 0.3 + 5.6 * k01(f, stood - 4, Math.max(10, platform + 6 - stood));
  const carY = rise - 0.25 * k01(f, cut + 3, 5, (t) => t * t);
  const sq = 1 - k01(f, cut + 2, 4);
  const tie = ropeTie(sq);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 4.5, 0], dir: [0.3, 0.12, 0.95], from: 24, to: 20, dur: Math.max(10, stood), fov: 42 },
    { at: stood, move: "crane", look: [0, carY + 1.4, 0], base: [3.5, 0, 9], from: 3, to: 7.5, dur: Math.max(10, rope - stood) },
    { at: cut, move: "push", look: [0, rise + ELEV.h + 0.6, 0], dir: [0.4, 0.1, 0.91], to: 4.6, dur: Math.max(10, end - cut) },
  ]);
  const head = k01(f, otis, 8);
  const swing = f < cut - 6 ? 0.9 : 0.9 - 2.2 * k01(f, cut - 6, 7);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={HALL} floor={{ color: "#2a2018", grid: false }} bloom={1} dof={0} blur={1} shadowBox={12} fog={{ color: "#120e14", near: 16, far: 60 }}
        overlay={(
          <>
            <SourceLine p={p} />
            {head > 0 && (
              <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: head * (1 - k01(f, cut - 4, 8)) }}>
                <g transform={`translate(270, ${720 - 20 * (1 - head)})`}><Photo name="otis" s={360} t={f / 30} /></g>
                <text x={270} y={970} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={60} fill="#ffffff">Elisha Otis</text>
              </svg>
            )}
          </>
        )}>
        <Camera3D keys={keys} seed="v120321-palace" />
        {/* the hall: a ring of iron columns, a glass dome of ribs */}
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return <mesh key={i} position={[Math.cos(a) * 14, 6, Math.sin(a) * 14 - 4]} material={mat("brushed", "#6d6a72")}><cylinderGeometry args={[0.18, 0.22, 12, 10]} /></mesh>;
        })}
        <mesh position={[0, 12, -4]} material={mat("glass", "#d9ecff", { opacity: 0.14 })}><sphereGeometry args={[14, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        {Array.from({ length: 12 }, (_, i) => (
          <mesh key={`r${i}`} position={[0, 12, -4]} rotation-y={(i / 12) * Math.PI} material={mat("brushed", "#8a8590")}>
            <torusGeometry args={[14, 0.06, 6, 48, Math.PI]} />
          </mesh>
        ))}
        {/* the hoist tower: four timber posts and cross braces */}
        {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz], i) => (
          <mesh key={`p${i}`} position={[sx! * 1.35, TOWER / 2, sz! * 0.9]} material={mat("clay", "#6b4526")} castShadow><boxGeometry args={[0.16, TOWER, 0.16]} /></mesh>
        ))}
        {Array.from({ length: 4 }, (_, i) => (
          <mesh key={`b${i}`} position={[0, 2 + i * 2.4, -0.9]} rotation-z={i % 2 ? 0.6 : -0.6} material={mat("clay", "#5a3a20")}><boxGeometry args={[3.2, 0.1, 0.08]} /></mesh>
        ))}
        <Block size={[3.2, 0.3, 2.2]} preset="clay" color="#5a3a20" position={[0, TOWER + 0.15, 0]} />
        <ToothRail side={-1} y0={0} height={TOWER} />
        <ToothRail side={1} y0={0} height={TOWER} />
        <ElevatorCar squeeze={sq} crate position={[0, carY, 0]} />
        {/* Otis on his platform: a coat and a top hat */}
        <group position={[0.35, carY + 0.05, 0.2]}>
          <mesh position={[0, 0.45, 0]} material={mat("clay", "#22252c")}><cylinderGeometry args={[0.14, 0.12, 0.9, 10]} /></mesh>
          <mesh position={[0, 1.15, 0]} material={mat("clay", "#1a1c22")}><capsuleGeometry args={[0.2, 0.5, 4, 10]} /></mesh>
          <mesh position={[0, 1.65, 0]} material={mat("clay", "#e1b896")}><sphereGeometry args={[0.15, 14, 10]} /></mesh>
          <mesh position={[0, 1.88, 0]} material={mat("clay", "#101114")}><cylinderGeometry args={[0.12, 0.12, 0.26, 14]} /></mesh>
          <mesh position={[0, 1.76, 0]} material={mat("clay", "#101114")}><cylinderGeometry args={[0.22, 0.22, 0.02, 16]} /></mesh>
        </group>
        <HoistRope top={[0, TOWER, 0]} bottom={[0, carY + tie[1], 0]} cut={f >= cut ? k01(f, cut, 8) : 0} at={0.5} taut={f >= rope && f < cut ? k01(f, rope, 6) : 0} />
        {/* the axe, swung by a hand at the tower's top */}
        <Axe position={[-0.7, carY + ELEV.h + 1.4 + (TOWER - carY - ELEV.h) * 0.3, 0.4]} swing={swing} />
        {f >= cut && f < cut + 8 && <mesh position={[0, carY + tie[1] + (TOWER - carY - tie[1]) * 0.5, 0.1]} material={glow("#fff1c4", 1 - (f - cut) / 8)}><sphereGeometry args={[0.2, 12, 10]} /></mesh>}
        <Crowd3D count={46} area={[11, 5]} height={1.7} seed="palace" mood="lookUp" position={[0, 0, 4.6]} />
        {f >= showed && <FigLabel3D fig={fig.year ?? ""} caption="New York" at={[2.8, 6.6, 1]} start={showed} count={14} px={110} end={end + 10} />}
        <pointLight position={[0, 9, 4]} intensity={30} distance={24} color="#ffd9a8" />
        <mesh position={[0, 0.02, 0]} material={glow(TECH.amber, 0.05)}><cylinderGeometry args={[2, 2, 0.01, 24]} /></mesh>
      </Stage3D>
    </Freeze>
  );
};
export default Palace;
