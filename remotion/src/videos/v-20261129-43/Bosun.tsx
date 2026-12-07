// Bosun: "The man whose job was to close them was asleep."
// The assistant bosun's small cabin below decks, the lamp off: his door's name plate ("man"); the DOORS duty tag on its
// hook by the door lights amber ("job"); push in on the bunk, a man asleep under the blanket, rising and falling
// ("close"); close on his sleeping face in the porthole's dusk light ("asleep"). The plates leave the frame before
// the push-in, so none is ever cut at an edge.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, Focus, glow, useDLook } from "../../three/index";
import { AMBER, CREAM, Shot3D } from "./World";

const Cabin: React.FC<{ f: number; duty: number; dutyAt: number; manAt: number; signs?: boolean }> = ({ f, duty, dutyAt, manAt, signs = true }) => {
  const { paint } = useDLook();
  const wall = paint("concrete", "#9fa8a6"), panel = paint("concrete", "#b7bdb6"), wood = paint("body", "#7a5a3c"), sheet = paint("body", "#e8e3d8");
  const blanket = paint("body", "#3d5a80"), steel = paint("metal", "#8f979e"), skin = paint("body", "#d8b49a");
  const breathe = 1 + 0.04 * Math.sin(f * 0.12);
  return (
    <group>
      <mesh position={[0, 1, -1]} material={wall} receiveShadow><boxGeometry args={[4.4, 2, 0.05]} /></mesh>
      {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[-2 + i * 1, 1, -0.97]} material={panel}><boxGeometry args={[0.03, 2, 0.01]} /></mesh>)}
      {Array.from({ length: 22 }, (_, i) => <mesh key={`r${i}`} position={[-2.1 + i * 0.2, 1.85, -0.97]} material={steel}><sphereGeometry args={[0.012, 6, 6]} /></mesh>)}
      <mesh position={[-2.2, 1, 0]} material={wall} receiveShadow><boxGeometry args={[0.05, 2, 2]} /></mesh>
      <mesh position={[0, 0, 0]} material={paint("ground", "#5a4a3a")} receiveShadow><boxGeometry args={[4.4, 0.04, 2]} /></mesh>
      {/* the door with his name plate, the hook with the duty tag */}
      <mesh position={[-1.0, 0.88, -0.95]} material={wood} castShadow><boxGeometry args={[0.8, 1.72, 0.05]} /></mesh>
      <mesh position={[-0.7, 0.85, -0.91]} material={steel}><sphereGeometry args={[0.035, 10, 10]} /></mesh>
      {signs ? <FigLabel3D fig="BOSUN" at={[-1.0, 1.45, -0.91]} face="front" height={0.13} start={manAt} count={0} color={CREAM} /> : null}
      <mesh visible={signs} position={[-0.35, 1.32, -0.95]} material={steel}><boxGeometry args={[0.04, 0.04, 0.06]} /></mesh>
      <mesh visible={signs} position={[-0.35, 1.18, -0.93]} material={duty > 0 ? glow(AMBER, Math.min(1, 0.45 + duty * 0.55)) : paint("body", "#c9a24a")}><boxGeometry args={[0.3, 0.2, 0.02]} /></mesh>
      {signs ? <FigLabel3D fig="DOORS" at={[-0.35, 0.98, -0.91]} face="front" height={0.11} start={dutyAt} count={0} color={AMBER} plate /> : null}
      {/* the bunk, the sleeper under the blanket */}
      <mesh position={[0.55, 0.25, -0.5]} material={wood} castShadow receiveShadow><boxGeometry args={[2, 0.3, 0.86]} /></mesh>
      <mesh position={[0.55, 0.44, -0.5]} material={sheet} castShadow><boxGeometry args={[1.9, 0.1, 0.78]} /></mesh>
      <mesh position={[-0.25, 0.53, -0.5]} material={sheet} castShadow scale={[1, 0.45, 1]}><sphereGeometry args={[0.2, 16, 12]} /></mesh>
      <mesh position={[-0.2, 0.62, -0.48]} material={skin} castShadow><sphereGeometry args={[0.11, 16, 12]} /></mesh>
      {/* his face toward us, asleep: shut eyes, brows, nose, mouth */}
      {[-1, 1].map((k) => <mesh key={`e${k}`} position={[-0.2 + k * 0.038, 0.64, -0.375]} rotation-z={k * 0.15} material={paint("dark", "#2a1a14")}><boxGeometry args={[0.035, 0.006, 0.004]} /></mesh>)}
      {[-1, 1].map((k) => <mesh key={`b${k}`} position={[-0.2 + k * 0.04, 0.665, -0.38]} material={paint("dark", "#3a2a20")}><boxGeometry args={[0.035, 0.008, 0.004]} /></mesh>)}
      <mesh position={[-0.2, 0.615, -0.37]} material={skin}><sphereGeometry args={[0.018, 8, 8]} /></mesh>
      <mesh position={[-0.2, 0.585, -0.378]} material={paint("dark", "#7a3a2a")}><boxGeometry args={[0.03, 0.006, 0.004]} /></mesh>
      <mesh position={[-0.27, 0.66, -0.5]} material={paint("dark", "#3a2a20")} castShadow scale={[1, 0.8, 1]}><sphereGeometry args={[0.1, 14, 10]} /></mesh>
      <mesh position={[0.7, 0.52, -0.5]} scale={[1.25, 0.32 * breathe, 0.5]} material={blanket} castShadow><sphereGeometry args={[0.62, 24, 16]} /></mesh>
      {/* the bedside table and a lamp, switched off */}
      <mesh position={[1.85, 0.3, -0.6]} material={wood} castShadow><boxGeometry args={[0.45, 0.6, 0.45]} /></mesh>
      <mesh position={[1.75, 0.7, -0.65]} material={steel}><cylinderGeometry args={[0.02, 0.06, 0.2, 10]} /></mesh>
      <mesh position={[1.75, 0.86, -0.65]} material={paint("body", "#d9c9a0")}><coneGeometry args={[0.12, 0.14, 16, 1, true]} /></mesh>
      {/* the porthole, dusk outside; a jacket on a hook */}
      <mesh position={[1.55, 1.4, -0.96]} material={steel}><torusGeometry args={[0.2, 0.045, 10, 28]} /></mesh>
      <mesh position={[1.55, 1.4, -0.97]} material={glow("#3a5a86", 0.6)}><circleGeometry args={[0.19, 28]} /></mesh>
      <mesh position={[1.4, 1.1, -0.92]} material={paint("body", "#1f2a3a")} scale={[0.22, 0.4, 0.06]}><sphereGeometry args={[1, 12, 10]} /></mesh>
      <pointLight position={[0.6, 1.3, -0.4]} intensity={1} distance={3} color="#7f9ccc" />
      <pointLight position={[-0.6, 1.7, 0.8]} intensity={0.8} distance={3.5} color="#ffd8a8" />
    </group>
  );
};

const Bosun: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const man = m.at("man", 2), job = m.at("job", 15), close = m.at("close", 30), asleep = m.at("asleep", 45);
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.45, 0.95, -0.7], dir: [0.2, 0.2, 1], from: 4.4, to: 4.0, dur: Math.max(10, close), fov: 44 },
    { at: close, move: "push", look: [0.15, 0.6, -0.5], dir: [0.3, 0.45, 1], from: 3.2, to: 2.6, dur: Math.max(8, asleep - close) },
    { at: asleep, move: "push", look: [-0.15, 0.62, -0.45], dir: [0.1, 0.35, 1], from: 1.6, to: 1.3, dur: Math.max(8, m.end - asleep) },
  ]);
  return (
    <Shot3D f={f} haze={0.5}>
      <Camera3D keys={keys} seed="hfe-bosun" drift={0.008} />
      <Focus at={[0.3, 0.7, -0.5]} range={2.5} />
      <Cabin f={f} duty={m.lerp([job, job + 6], [0, 1])} dutyAt={job} manAt={man} signs={f < close} />
    </Shot3D>
  );
};
export default Bosun;
