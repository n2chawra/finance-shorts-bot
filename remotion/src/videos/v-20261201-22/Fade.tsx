// Fade: "But glass soaks up a little light every kilometre, so over a long run the flashes fade to almost nothing."
// The bare fibre stretching away in the dark with kilometre posts beside it (close on a flash). "glass": a bright flash
// enters; "soaks": a faint glow leaks out of the glass around it; "kilometre": it passes a post, dimmer; "long"
// (wide): the camera pulls back along the posts; "flashes": each flash dims post by post; "fade": far flashes are
// smudges; "nothing" (medium): the last one dies before the end.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, GlassFibre, glow, Label3D, mat, Stage3D, SUBSEA, TECH } from "../../three/index";
import { DARK_BACK, Flecks, k01 } from "./props";

const SPEED = 0.12;
const POSTS = 9;
const STEP = 2.2; // world units between posts
const LEN = POSTS * STEP;

const Fade: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const glass = m.at("glass", 6);
  const soaks = m.at("soaks", 14);
  const km = m.at("kilometre", 32);
  const long = m.at("long", 50);
  const nothing = m.at("nothing", 100);
  const end = Math.max(m.end, nothing + 24);
  const loss = (x: number) => Math.max(0, 1 - x / (LEN * 0.92));
  const flashes = Array.from({ length: 14 }, (_, n) => {
    const t0 = glass - 30 + n * 12;
    const x = (f - t0) * SPEED;
    return { x, k: f >= t0 ? loss(x) : 0 };
  });
  const lead = flashes.find((q) => q.x > 0 && q.x < 4) ?? { x: 1, k: 1 };
  const keys = direct({}, [
    { at: 0, move: "push", look: [4.5, 0.9, 0], dir: [-0.45, 0.3, 0.84], from: 6.4, to: 5.8, dur: Math.max(8, long), fov: 40 },
    { at: long, move: "pullback", look: [LEN * 0.45, 0.5, 0], dir: [-0.55, 0.35, 0.76], to: 13, dur: Math.max(14, nothing - long) },
    { at: nothing, move: "push", look: [LEN * 0.8, 0.5, 0], dir: [-0.4, 0.3, 0.87], to: 6.5, dur: Math.max(10, end - nothing) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DARK_BACK} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={10} fog={{ color: "#05070f", near: 10, far: 34 }}>
        <Flecks f={f} seed="Fade.tsx" color="#6f8fb8" box={[16, 4, 8]} at={[8, 1.6, -1]} />
        <Camera3D keys={keys} seed="v120122-fade" />
        {/* a long rack of glowing marker panels behind the fibre, like a test bench */}
        {Array.from({ length: 16 }, (_, i) => (
          <mesh key={`w${i}`} position={[i * 1.4, 1.6, -2.4]} material={mat("glossy", i % 2 ? "#141a28" : "#1b2234")}><boxGeometry args={[1.3, 3.2, 0.1]} /></mesh>
        ))}
        <GlassFibre x0={0} x1={LEN} y={0.5} r={0.09} flashes={flashes} />
        {/* the light leaking out of the glass around the lead flash */}
        {f >= soaks && lead.k > 0.1 && (
          <mesh position={[lead.x, 0.5, 0]} material={glow(SUBSEA.light, Number((0.2 * lead.k * k01(f, soaks, 8)).toFixed(1)))}>
            <sphereGeometry args={[0.16, 16, 12]} />
          </mesh>
        )}
        {/* a brightness bar on each post: full at the start, shorter at every post */}
        {f >= km && Array.from({ length: POSTS }, (_, i) => {
          const k = loss((i + 1) * STEP);
          return (
            <mesh key={`b${i}`} position={[(i + 1) * STEP, 1.15 + 0.6 * k * k01(f, km, 10), -0.42]} material={glow(SUBSEA.light, Math.max(0.2, Number(k.toFixed(1))))}>
              <boxGeometry args={[0.22, Math.max(0.02, 1.2 * k * k01(f, km, 10)), 0.04]} />
            </mesh>
          );
        })}
        {Array.from({ length: POSTS }, (_, i) => (
          <group key={i} position={[(i + 1) * STEP, 0, -0.5]}>
            <mesh position={[0, 0.35, 0]} material={mat("brushed", "#59606c")}><boxGeometry args={[0.14, 0.7, 0.14]} /></mesh>
            <mesh position={[0, 1.45, 0]} material={mat("glossy", "#2b2f39")}><boxGeometry args={[0.6, 1.5, 0.06]} /></mesh>
          </group>
        ))}
        <Label3D at={[STEP, 1.0, -0.5]} offset={[0.2, 0.6, 0.3]} text="light left, post by post" start={km} end={nothing} px={56} color={TECH.cyan} align="center" />
        <Label3D at={[LEN * 0.85, 0.5, 0]} offset={[0, 0.9, 0.3]} text="almost nothing left" start={nothing} px={56} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Fade;
