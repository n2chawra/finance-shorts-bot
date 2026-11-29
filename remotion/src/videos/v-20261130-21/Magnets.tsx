// Magnets: "Magnets. Super cold ones ride on its sides, and the walls beside them are lined with coils."
// One slice of the train and guideway seen end-on (medium): the U-shaped trough, the train's white body cut
// open, the bogie under it. "Magnets": an amber outline marks the cut; "cold": frost glints; "ones": the
// magnet boxes on both sides glow blue (close on one); "ride": frost drifts off them; "sides": their label
// writes on; "walls" (medium): the wall faces turn to glass, dark inside; "beside": the camera drifts to
// the far wall; "lined": the figure-eight coils inside light up; "coils" (close): one coil, its label.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Guideway, Label3D, MAGLEV, maglevBase, maglevBogies, MaglevTrain, mat, rnd, Stage3D, TECH } from "../../three/index";
import { AirGap, camAt, k01, NIGHT, q } from "./Parts";

const Magnets: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const mag = m.at("magnets", 2);
  const cold = m.at("cold", 12);
  const ones = m.at("ones", 18);
  const ride = m.at("ride", 26);
  const sides = m.at("sides", 36);
  const walls = m.at("walls", 50);
  const beside = m.at("beside", 58);
  const lined = m.at("lined", 68);
  const coils = m.at("coils", 82);
  // the front bogie sits at x = 0; the slice of guideway around it
  const off = maglevBogies(1)[0]!;
  const zi = MAGLEV.inner / 2;
  const my = MAGLEV.base + MAGLEV.rise + MAGLEV.magnetY;
  const c = camAt(f, [
    { at: 0, pos: [3.2, 1.7, 2.6], look: [0.2, 0.6, 0], fov: 38 },
    { at: ones, pos: [1.5, 1.25, 3.3], look: [-0.1, 0.62, 0.4], fov: 38 },
    { at: walls, pos: [3.6, 1.8, 2.4], look: [0.6, 0.55, -0.3], fov: 38 },
    { at: beside, pos: [3.4, 1.4, 1.2], look: [1.51, 0.5, -zi], fov: 38 },
    { at: coils, pos: [2.4, 0.95, 0.4], look: [1.51, 0.48, -zi], fov: 38 },
  ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const cut = k01(f, mag, 8);
  const glowK = 0.15 + 0.85 * k01(f, ones, 10);
  const see = k01(f, walls, 12);
  const lev = 0.12 + 0.75 * k01(f, lined, 14);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} light={0.6} bloom={1.2} dof={0} blur={0.4} shadowBox={4}>
        <Camera3D keys={keys} seed="v3021-mag" />
        <Guideway position={[-0.8, 0, 0]} length={6.72} see={see} lev={() => lev} lamps open />
        <group position={[-off, 0, 0]}>
          <MaglevTrain cars={1} lift={1} gear={0} magnets={glowK} body={false} />
        </group>
        <AirGap x0={-2.1} x1={0.9} lift={1} k={0.5} />
        {/* the train's body, cut open end-on: white shell, window band, blue stripe, the cut face outlined */}
        <group position={[-0.6, maglevBase(1) + MAGLEV.h / 2, 0]}>
          <mesh material={mat("white", "#eef1f6", { roughness: 0.3, clearcoat: 0.8 })} castShadow>
            <boxGeometry args={[3.0, MAGLEV.h, MAGLEV.w]} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[0, MAGLEV.h * 0.12, s * (MAGLEV.w / 2 + 0.004)]} material={mat("glossy")}><boxGeometry args={[2.8, MAGLEV.h * 0.2, 0.01]} /></mesh>
              {Array.from({ length: 8 }, (_, k) => (
                <mesh key={k} position={[-1.2 + k * 0.34, MAGLEV.h * 0.12, s * (MAGLEV.w / 2 + 0.008)]} material={glow("#ffe7b8", 0.9)}><boxGeometry args={[0.16, MAGLEV.h * 0.14, 0.005]} /></mesh>
              ))}
              <mesh position={[0, -MAGLEV.h * 0.2, s * (MAGLEV.w / 2 + 0.006)]} material={mat("white", MAGLEV.blue)}><boxGeometry args={[3.0, MAGLEV.h * 0.09, 0.01]} /></mesh>
            </group>
          ))}
          {/* the cut face: dark inside, seats in a row, an amber outline that draws on with "Magnets" */}
          <mesh position={[1.502, 0, 0]} rotation-y={Math.PI / 2} material={mat("blackPlastic", "#1a1f2a")}><planeGeometry args={[MAGLEV.w * 0.94, MAGLEV.h * 0.94]} /></mesh>
          {[-0.25, 0, 0.25].map((z) => (
            <mesh key={z} position={[1.45, -0.12, z]} material={mat("clay", "#3a5f9e")}><boxGeometry args={[0.1, 0.28, 0.18]} /></mesh>
          ))}
          {cut > 0.01 && (
            <mesh position={[1.51, 0, 0]} rotation-y={Math.PI / 2} material={glow(TECH.amber, q(cut))}>
              <ringGeometry args={[0.43, 0.46, 4, 1, Math.PI / 4]} />
            </mesh>
          )}
        </group>
        <directionalLight position={[5, 8, 4]} intensity={0.6} color="#cfe0ff" />
        <pointLight position={[2.5, 1.8, 0]} intensity={3} color="#9fd0ff" distance={8} />
        {/* frost: small bright flecks around both magnets, drifting up */}
        {f >= cold && Array.from({ length: 24 }, (_, i) => {
          const life = ((f * 0.02 + rnd("frost", i)) % 1);
          const s = i % 2 ? 1 : -1;
          return (
            <mesh key={i} position={[(rnd("frost", i + 40) - 0.5) * 0.6, my - 0.1 + life * 0.45, s * (MAGLEV.w / 2 + 0.17 + life * 0.06)]} material={glow("#e6f8ff", q(0.9 * (1 - life)))}>
              <sphereGeometry args={[0.008, 6, 6]} />
            </mesh>
          );
        })}
        {f >= sides && f < walls + 6 && <Label3D at={[0.2, my, MAGLEV.w / 2 + 0.15]} offset={[0.25, 0.4, 0.2]} text="super-cold magnet" start={sides} px={50} color={TECH.cyan} align="center" />}
        {f >= coils && <Label3D at={[1.51, MAGLEV.levY[1] + 0.1, -zi]} offset={[0.2, 0.35, 0.2]} text="coils of wire" start={coils + 2} px={50} color="#ffb36b" align="center" />}
      </Stage3D>
    </Freeze>
  );
};
export default Magnets;
