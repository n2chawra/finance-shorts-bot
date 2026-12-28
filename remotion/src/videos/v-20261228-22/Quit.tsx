// Quit: "But its two rotors sit far apart, at the wingtips. So if one engine quits, with a full cabin, does its rotor stop?"
// Head-on to the Osprey cruising over the desert, the two rotors at the far ends of the long wing. "two": both tip-path
// rings light; "apart": a span line stretches from hub to hub across the whole wing; "wingtips": rings glow round both
// wingtip engines; "engine": the camera swings round to the left engine with the cabin beside it; "quits": its exhaust
// glow dies and a red warning ring flashes round it (the failure plays out before any answer); "cabin": the cabin shows
// through the skin, every seat filled; "rotor": the left rotor's blur thins as it slows; "stop": a "?" lands on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, GlowLine, TECH, type V3 } from "../../three/index";
import { anchors, Ask, Dusk3D, k01, onPod, pulse, rotorAngle, shot, travelled } from "./props";

/** A ring round a nacelle (its axis along x in plane mode). */
const PodRing: React.FC<{ at: V3; k: number; color: string; r?: number }> = ({ at, k, color, r = 1.25 }) => {
  if (k < 0.03) return null;
  return (
    <mesh position={at} rotation-y={Math.PI / 2} scale={0.85 + 0.15 * k} material={glow(color, Math.round(k * 10) / 10)} userData={{ noClip: true }}>
      <torusGeometry args={[r, 0.07, 10, 40]} />
    </mesh>
  );
};

/** The left rotor's speed factor through the beat (1 flight rpm, slowing after "rotor"). */
export const slowL = (g: number, rotor: number) => 1 - 0.55 * k01(g, rotor - 2, 26);

const Quit: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const two = m.at("two", 4);
  const apart = m.at("apart", 22);
  const tips = m.at("wingtips", 34);
  const engine = m.at("engine", 66);
  const quits = m.at("quits", 74);
  const cabin = m.at("cabin", 96);
  const rotor = m.at("rotor", 112);
  const stop = m.at("stop", 120);
  const travel = travelled(f, () => 2.2);
  const psiL = -rotorAngle(f, (g) => slowL(g, rotor));
  const A = anchors(0);
  const hubR = onPod(1, 0, 3.55), hubL = onPod(-1, 0, 3.55);
  const span: V3[] = Array.from({ length: 16 }, (_, i) => [hubR[0] + 0.3, hubR[1] - 0.2, hubR[2] - (2 * hubR[2] * i) / 15]);
  const ringK = k01(f, two - 2, 8);
  const eL = 1 - k01(f, quits, 8);
  const warn = k01(f, quits, 4) * (0.6 + 0.4 * Math.sin((f - quits) * 0.6));
  return (
    <Dusk3D f={f} ground={{ kind: "run", y: -40, travel }} bob={0.03}
      jet={{ tilt: 0, gear: 0, ringR: ringK * (1 - 0.6 * k01(f, engine, 10)), ringL: ringK, ringColor: f >= quits ? "#ff4a3a" : TECH.cyan, engL: eL,
        psiL, blurL: 0.85 - 0.45 * k01(f, rotor - 2, 26), see: k01(f, cabin - 4, 10), riders: 1, cabinLit: k01(f, cabin - 2, 10) }} hit={[two, quits]}>
      {/* head-on, closer, the span across the frame, then on "engine" one slow orbit round to the left engine */}
      <Camera3D keys={[shot(A.front!, 0, 1.75), shot(A.front!, engine - 2, 1.72), { ...shot(A.left!, engine + 40, 1.15), orbit: true }]} seed="v2822-quit" />
      <Focus at={f < engine ? A.front!.look : A.left!.look} range={f < engine ? 22 : 9} />
      <GlowLine points={span} color={TECH.amber} width={8} k={k01(f, apart - 2, 14)} />
      <PodRing at={onPod(1, 0, 0.6)} k={k01(f, tips - 2, 8) * (1 - k01(f, engine, 10))} color={TECH.amber} />
      <PodRing at={onPod(-1, 0, 0.6)} k={f < quits ? k01(f, tips - 2, 8) : warn} color={f < quits ? TECH.amber : "#ff3a2a"} r={1.25 + 0.15 * pulse(f, quits + 2, 5)} />
      <Ask at={[hubL[0] + 0.6, hubL[1] + 1.8, hubL[2] - 0.4]} start={stop} px={150} color="#ff8a5a" />
    </Dusk3D>
  );
};
export default Quit;
