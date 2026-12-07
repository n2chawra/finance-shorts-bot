// Squeeze: "The car's weight on the rope keeps that spring squeezed, its two ends pulled in, clear of the teeth."
// The brake in x-ray on a dark studio stage (medium): "weight": a crate drops onto the deck and the car sinks a little,
// a weight arrow below; "rope": the rope pulls tight and glows; "keeps": a pulse runs down the rope into the spring;
// "squeezed": the spring bows higher; "ends" (close): both iron ends light; "pulled": they slide in; "clear": a gap
// opens to the teeth and glows; "teeth" (medium): the teeth stay untouched.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, ELEV, ElevatorCar, glow, HoistRope, Label3D, mat, ropeTie, springShape, Stage3D, TECH, ToothRail } from "../../three/index";
import { STUDIO, k01 } from "./props";

const Squeeze: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const weight = m.at("weight", 4);
  const rope = m.at("rope", 14);
  const keeps = m.at("kept", 22);
  const squeezed = m.at("squeezed", 34);
  const ends = m.at("ends", 46);
  const pulled = m.at("pulled", 54);
  const clear = m.at("clear", 64);
  const teeth = m.at("teeth", 76);
  const end = Math.max(m.end, teeth + 16);
  const carY = 0.4 - 0.08 * k01(f, weight + 6, 8);
  const sq = 0.15 + 0.85 * k01(f, squeezed, Math.max(10, pulled + 8 - squeezed));
  const tie = ropeTie(sq);
  const top = carY + ELEV.h + 0.2;
  const { span } = springShape(sq);
  const crateY = carY + 0.3 + 2.2 * (1 - k01(f, weight, 8, (t) => t * t));
  const pulse = f >= keeps ? ((f - keeps) % 24) / 24 : -1;
  const keys = direct({}, [
    { at: 0, move: "orbit", center: [0, 2.2, 0], radius: 7, height: 2.6, from: 0.03, to: 0.06, dur: Math.max(10, ends), fov: 38 },
    { at: ends, move: "push", look: [span + 0.1, top, 0], dir: [0.35, 0.3, 0.89], from: 3.2, to: 2.8, dur: Math.max(10, teeth - ends) },
    { at: teeth, move: "pullback", look: [0, top - 0.3, 0], dir: [0.2, 0.3, 0.93], to: 4.6, dur: Math.max(10, end - teeth) },
  ]);
  const gap = k01(f, clear, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={STUDIO} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={5} fog={{ color: "#03050b", near: 8, far: 24 }}>
        <Camera3D keys={keys} seed="v120321-squeeze" />
        <ToothRail side={-1} y0={-0.2} height={5.5} lit={0.5 * gap} litAt={top} />
        <ToothRail side={1} y0={-0.2} height={5.5} lit={0.5 * gap} litAt={top} />
        <ElevatorCar squeeze={sq} lit={k01(f, squeezed, 8) * 0.6} ghost={1} crate={false} position={[0, carY, 0]} />
        <mesh position={[-0.3, crateY, -0.1]} material={mat("clay", "#a7783f")} castShadow><boxGeometry args={[0.6, 0.55, 0.55]} /></mesh>
        <HoistRope top={[0, 6.5, 0]} bottom={[0, carY + tie[1], 0]} taut={f >= rope ? k01(f, rope, 6) : 0} />
        {pulse >= 0 && <mesh position={[0, 6.5 - (6.5 - carY - tie[1]) * pulse, 0.05]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.07, 10, 8]} /></mesh>}
        {/* the weight arrow under the deck */}
        {f >= weight && (
          <group position={[0, carY - 0.35, 0.8]}>
            <mesh position={[0, -0.25, 0]} material={glow(TECH.amber, k01(f, weight, 8))}><boxGeometry args={[0.06, 0.5, 0.06]} /></mesh>
            <mesh position={[0, -0.58, 0]} rotation-z={Math.PI} material={glow(TECH.amber, k01(f, weight, 8))}><coneGeometry args={[0.13, 0.22, 12]} /></mesh>
          </group>
        )}
        {/* the gaps between each end and its teeth */}
        {gap > 0 && [-1, 1].map((s) => (
          <mesh key={s} position={[s * (span + 0.19 + (ELEV.railX - 0.09 - span - 0.19) / 2 + 0.02), top, 0.1]} material={glow(TECH.cyan, 0.8 * gap)}>
            <boxGeometry args={[Math.max(0.01, ELEV.railX - 0.09 - span - 0.19), 0.03, 0.03]} />
          </mesh>
        ))}
        {f >= ends && [-1, 1].map((s) => (
          <mesh key={`e${s}`} position={[s * (span + 0.12), top, 0]} material={glow(TECH.amber, 0.55 * k01(f, ends, 6))}><sphereGeometry args={[0.11, 12, 10]} /></mesh>
        ))}
        <Label3D at={[0, carY - 0.9, 0.8]} offset={[0.8, -0.1, 0]} text="weight" start={weight + 4} end={ends} px={58} color={TECH.amber} align="center" />
        <Label3D at={[span + 0.2, top, 0]} offset={[0.1, 0.6, 0.2]} text="held in" start={pulled + 2} end={end + 10} px={58} color={TECH.amber} align="center" />
        <Label3D at={[ELEV.railX - 0.05, top - 0.5, 0]} offset={[0.3, -0.5, 0.2]} text="clear" start={clear + 2} end={end + 10} px={58} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Squeeze;
