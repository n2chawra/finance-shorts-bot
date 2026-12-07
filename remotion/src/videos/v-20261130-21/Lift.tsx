// Lift: "So why tyres at all? The coils only lift it once it's fast. Then it rises, and the tyres fold away."
// The guideway cut away side-on, the train on its tyres (medium), a speed dial beside it; "why": the dial's
// needle starts to climb; "only": the wall coils glow faintly; "lift": lift arrows pulse up under the
// train; "fast" (wide): the needle swings round and the coils blaze; "rises" (medium): the train lifts off
// the floor, its tyres spinning free; "fold" (close): the bogie, the tyres fold up into the body;
// "away": it floats on its glowing gap.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, maglevBogies, Stage3D, TECH } from "../../three/index";
import { camAt, k01, NIGHT, q, Run } from "./Parts";

const Lift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const why = m.at("why", 2);
  const only = m.at("only", 30);
  const liftW = m.at("lift", 40);
  const fast = m.at("fast", 52);
  const rises = m.at("rises", 76);
  const fold = m.at("fold", 100);
  const wheels = fold;
  const away = m.at("away", 120);
  const nx = 0.06 * f + 0.0008 * f * f;
  const spin = -nx / 0.12;
  const bx = nx + maglevBogies(3)[0]!;
  const speed = k01(f, why, Math.max(10, fast - why), (t) => t * t) ;
  const lift = k01(f, rises, 18);
  const gear = 1 - k01(f, fold, 16);
  const lev = 0.08 + 0.12 * k01(f, only, 8) + 0.8 * k01(f, fast, 10);
  const c = camAt(f, [
    { at: 0, pos: [nx - 2.4, 1.3, 4.6], look: [nx - 3.0, 0.5, 0], fov: 40 },
    { at: fast, pos: [nx - 2.6, 2.4, 8.0], look: [nx - 4.6, 0.6, 0], fov: 40 },
    { at: rises, pos: [nx - 2.3, 1.2, 4.6], look: [nx - 3.0, 0.45, 0], fov: 40 },
    { at: wheels, pos: [bx + 0.3, 0.4, 1.7], look: [bx, 0.3, 0.2], fov: 40 },
  ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const needle = -2.2 + 3.0 * speed;
  const dial = [nx - 1.2, 1.95, 1.0] as const;
  const arrows = k01(f, liftW, 8) * (1 - k01(f, away, 10) * 0.6);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1.2} dof={0} blur={0.6} shadowBox={6}>
        <Camera3D keys={keys} seed="v3021-lift" />
        <Run nx={nx} lift={lift} gear={gear} spin={spin} magnets={0.4 + 0.6 * k01(f, fast, 10)} lev={() => lev} length={60} gap={lift} open />
        {/* the speed dial: a ring with ticks and a needle (no figures) */}
        {f < wheels && (
          <group position={[dial[0], dial[1], dial[2]]}>
            <mesh material={glow("#0b1222", 1)}><circleGeometry args={[0.32, 40]} /></mesh>
            <mesh material={glow(TECH.cyan, 0.9)}><ringGeometry args={[0.3, 0.33, 40]} /></mesh>
            {Array.from({ length: 11 }, (_, i) => {
              const a = -2.2 + (3.0 * i) / 10;
              return (
                <mesh key={i} position={[0.25 * Math.sin(a), 0.25 * Math.cos(a), 0.01]} rotation-z={-a} material={glow(i > 7 ? TECH.amber : TECH.white, 0.9)}>
                  <planeGeometry args={[0.015, 0.06]} />
                </mesh>
              );
            })}
            <mesh position={[0.11 * Math.sin(needle), 0.11 * Math.cos(needle), 0.02]} rotation-z={-needle} material={glow(TECH.amber, 1)}>
              <planeGeometry args={[0.025, 0.24]} />
            </mesh>
          </group>
        )}
        {f < wheels && <Label3D at={[dial[0], dial[1] - 0.32, dial[2]]} offset={[0, -0.25, 0]} text="speed" start={why} px={48} color={TECH.white} align="center" />}
        {arrows > 0.01 && maglevBogies(3).map((x, i) => (
          <mesh key={i} position={[nx + x, 0.12 + 0.05 * Math.sin(f * 0.3 + i), 0.55]} material={glow(TECH.cyan, q(arrows))}>
            <coneGeometry args={[0.07, 0.18, 12]} />
          </mesh>
        ))}
        {f >= fold && <Label3D at={[bx, 0.25, 0.3]} offset={[0.3, -0.25, 0.4]} text="tyres fold away" start={fold} px={50} color={TECH.amber} align="center" />}
      </Stage3D>
    </Freeze>
  );
};
export default Lift;
