// Laser: "On shore, a laser blinks each call into a glass fibre as thin as a hair: on, off, on."
// The shore station's bench: a laser transmitter and a bare glass fibre leading off to the right (medium). "shore":
// the panel lights; "laser" (close): the laser head, labelled; "blinks": first flash; "call": a handset's call turns
// into a row of flashes; "fibre" (medium): flashes run along the fibre; "hair": a thin label; "on"/"off": the laser
// fires, then goes dark, a gap in the row.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, GlassFibre, glow, Label3D, LaserBox, mat, Stage3D, SUBSEA, TECH } from "../../three/index";
import { DARK_BACK, Flecks, k01 } from "./props";

const SPEED = 0.09; // world units a frame along the fibre
const BEAT = 9; // frames between flashes

const Laser: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shore = m.at("shore", 2);
  const laser = m.at("laser", 14);
  const blinks = m.at("blinks", 24);
  const call = m.at("call", 34);
  const fibre = m.at("fibre", 54);
  const hair = m.at("hair", 70);
  const off = m.at("off", 96);
  const end = Math.max(m.end, off + 30);
  // the laser's on/off pattern: on every BEAT frames from "blinks", one gap (a zero) after "off"
  const fired = (n: number) => {
    const t = blinks + n * BEAT;
    return !(t >= off - 2 && t < off + BEAT);
  };
  const flashes = Array.from({ length: 24 }, (_, n) => {
    const t0 = blinks + n * BEAT;
    if (f < t0 || !fired(n)) return { x: -99, k: 0 };
    return { x: 1.15 + (f - t0) * SPEED, k: 1 };
  });
  const onNow = f >= blinks && fired(Math.floor((f - blinks) / BEAT)) && (f - blinks) % BEAT < 4 ? 1 : 0.15;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.6, 1.0, 0], dir: [0.3, 0.12, 0.95], from: 5.0, to: 4.6, dur: Math.max(8, laser), fov: 40 },
    { at: laser, move: "push", look: [1.1, 0.8, 0], dir: [0.3, 0.12, 0.95], to: 2.4, dur: Math.max(10, fibre - laser) },
    { at: fibre, move: "pullback", look: [2.6, 1.0, 0], dir: [0.2, 0.15, 0.97], to: 5.4, dur: Math.max(12, end - fibre) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DARK_BACK} floor={false} bloom={1.2} dof={0} blur={1} shadowBox={6} fog={{ color: "#05070f", near: 9, far: 26 }}>
        <Flecks f={f} seed="Laser.tsx" color="#6f8fb8" box={[16, 4, 8]} at={[2, 1.6, -1]} />
        <Camera3D keys={keys} seed="v120122-laser" />
        <Block size={[9, 0.2, 3]} preset="clay" color="#2a211b" position={[2.5, -0.1, 0]} />
        <LaserBox on={f >= blinks ? onNow : 0} />
        {/* the station's racks behind the bench */}
        {[-1.6, 0, 1.6, 3.2, 4.8].map((x, i) => (
          <group key={x} position={[x, 0, -1.8]}>
            <mesh position={[0, 1.6, 0]} material={mat("glossy", "#1d222d")}><boxGeometry args={[1.4, 3.2, 0.6]} /></mesh>
            {Array.from({ length: 6 }, (_, j) => (
              <mesh key={j} position={[-0.4 + (j % 3) * 0.4, 0.8 + Math.floor(j / 3) * 1.2 + 0.4, 0.31]} material={glow((i + j) % 3 === 0 ? TECH.lime : TECH.cyan, (f + i * 7 + j * 5) % 40 < 30 ? 0.8 : 0.3)}><boxGeometry args={[0.18, 0.06, 0.02]} /></mesh>
            ))}
          </group>
        ))}
        <GlassFibre x0={1.06} x1={12} y={0.5} flashes={flashes} />
        {/* the desk phone whose call is sent */}
        <group position={[-0.2, 1.0, 0.15]}>
          <mesh position={[0, 0.12, 0]} material={mat("glossy", "#c7b89a")}><boxGeometry args={[0.7, 0.24, 0.5]} /></mesh>
          <mesh position={[0, 0.32, 0]} material={f >= call && f < fibre ? glow(SUBSEA.light, 0.6) : mat("glossy", "#c7b89a")}>
            <boxGeometry args={[0.8, 0.12, 0.18]} />
          </mesh>
        </group>
        {f >= shore && <Label3D at={[0, 1.0, 0]} offset={[-0.3, 0.7, 0.3]} text="laser transmitter" start={-20} end={laser + 4} px={56} color={TECH.white} align="center" />}
        <Label3D at={[1.05, 0.5, 0]} offset={[0.1, 0.7, 0.3]} text="laser" start={laser + 2} end={fibre} px={60} color={TECH.pink} align="center" />
        <Label3D at={[3.4, 0.5, 0]} offset={[0.2, 0.7, 0.3]} text="glass fibre" sub={f >= hair ? "as thin as a hair" : undefined} start={fibre} px={58} color={TECH.cyan} align="center" />
        <Label3D at={[-0.2, 1.4, 0.15]} offset={[-0.3, 0.6, 0.3]} text="a call" start={call} end={fibre + 6} px={56} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Laser;
