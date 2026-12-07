// Coils: "Faster now, each magnet rushing past pushes a current round another coil, and that coil
// becomes a magnet too."
// Inside the guideway, close on the far wall's figure-eight coils as the train's glowing magnet sweeps by
// (medium); "faster": the magnet blurs faster; "past": it crosses the coil; "current" (close): a spark of
// current races round the coil's loops; "round": it keeps circling; "another": the next coil lights the
// same way; "becomes" (extreme): the coil glows with its own north and south; "too" (medium): field lines
// join the coil and the magnet.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, MAGLEV, maglevBogies, Stage3D, TECH } from "../../three/index";
import { camAt, FieldLines, k01, NIGHT, Run } from "./Parts";

const XC = 0.03; // a coil's x on the 60-unit guideway centred on 0

const Spark: React.FC<{ x: number; y: number; z: number; a: number; k: number }> = ({ x, y, z, a, k }) => k <= 0.01 ? null : (
  <group>
    {[0, 0.35, 0.7].map((d, i) => (
      <mesh key={i} position={[x + 0.1 * Math.cos(a - d), y + 0.1 * Math.sin(a - d), z]} material={glow(TECH.white, Math.round(k * (1 - i * 0.3) * 10) / 10)}>
        <sphereGeometry args={[0.022 - i * 0.004, 8, 8]} />
      </mesh>
    ))}
  </group>
);

const Coils: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const speeds = m.at("faster", 2);
  const past = m.at("past", 26);
  const current = m.at("current", 34);
  const another = m.at("another", 56);
  const becomes = m.at("becomes", 70);
  const too = m.at("too", 84);
  const off = maglevBogies(3)[0]!;
  // the magnet's x: it reaches the coil on "past", then keeps going faster
  const mx = XC + (f - past) * (f < past ? 0.035 : 0.035 + 0.002 * (f - past));
  const nx = mx - off;
  const zi = -MAGLEV.inner / 2;
  const cur = k01(f, current, 6);
  const cur2 = k01(f, another, 8);
  const lev = (x: number) => (Math.abs(x - XC) < 0.1 ? 0.25 + 0.75 * cur : Math.abs(x - XC - MAGLEV.spacing) < 0.1 ? 0.25 + 0.75 * cur2 : 0.12);
  const c = camAt(f, [
    { at: 0, pos: [XC - 0.2, 1.9, 1.1], look: [XC - 0.3, 0.45, zi], fov: 42 },
    { at: current, pos: [XC - 0.7, 1.3, 0.2], look: [XC, 0.48, zi], fov: 40 },
    { at: becomes, pos: [XC - 0.4, 0.85, -0.3], look: [XC, 0.48, zi], fov: 40 },
    { at: too, pos: [XC + 0.6, 1.7, 0.9], look: [XC + 0.3, 0.45, zi], fov: 40 },
  ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const a = (f - current) * 0.45;
  const zc = zi - 0.03;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1.25} dof={0} blur={0.6} shadowBox={5}>
        <Camera3D keys={keys} seed="v3021-coils" />
        <Run nx={nx} lift={0.7} gear={0} ghost={0.3} magnets={0.9 + 0.1 * k01(f, speeds, 8)} see={1} lev={lev} length={60} gap={0.4} coils />
        {f >= current && <Spark x={XC} y={MAGLEV.levY[0]} z={zc} a={a} k={1} />}
        {f >= current && <Spark x={XC} y={MAGLEV.levY[1]} z={zc} a={-a} k={1} />}
        {f >= another && <Spark x={XC + MAGLEV.spacing} y={MAGLEV.levY[0]} z={zc} a={a * 1.1} k={cur2} />}
        {f >= current && f < becomes && <Label3D at={[XC, MAGLEV.levY[0] - 0.1, zc]} offset={[0.3, 0.35, 0.25]} text="current" start={current} px={50} color={TECH.white} align="center" />}
        {f >= becomes && <Label3D at={[XC, MAGLEV.levY[1] + 0.1, zc]} offset={[0, 0.2, 0.2]} text="N" start={becomes} px={60} color={MAGLEV.north} align="center" />}
        {f >= becomes && <Label3D at={[XC, MAGLEV.levY[0] - 0.1, zc]} offset={[0, -0.2, 0.2]} text="S" start={becomes + 3} px={60} color={MAGLEV.south} align="center" />}
        <FieldLines a={[mx, maglevBaseY(0.7), zi + 0.18]} b={[XC, 0.48, zc]} k={k01(f, too, 12)} f={f} />
      </Stage3D>
    </Freeze>
  );
};
const maglevBaseY = (lift: number) => MAGLEV.base + MAGLEV.rise * lift + MAGLEV.magnetY;
export default Coils;
