// Flood: "Then one April, rain on melting snow sent the creek into flood."
// The Schoharie valley upstream: snowy wooded hills, the creek winding toward the bridge far off. APRIL types on
// ("April"); heavy rain sweeps in ("rain"); the snow darkens and melt streams run downhill ("snow"); the creek swells
// brown ("creek"); the flood rolls down to the bridge, the bank gauge's water column climbing ("flood").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Focus, glow, Hills, mat } from "../../three/index";
import { Bridge, DECK, RainFall, Shot3D, Tag, k01 } from "./World";

const Flood: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const april = m.at("april", 5), rain = m.at("rain", 20), snow = m.at("snow", 35), creek = m.at("creek", 55), flood = m.at("flood", 75);
  const melt = m.lerp([snow, creek + 10], [0, 1]);
  const swell = m.lerp([creek, m.end], [0, 1]);
  const snowCol = melt < 0.33 ? "#e9edf0" : melt < 0.66 ? "#b9bfb8" : "#8c9279";
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 0.5, -4], dir: [0.1, 0.55, 1], from: 24, to: 21, dur: Math.max(10, snow), fov: 44 },
    { at: snow, move: "push", look: [-2.5, 1.2, -6], dir: [0.3, 0.45, 1], from: 13, to: 11.5, dur: Math.max(10, flood - snow) },
    { at: flood, move: "pullback", look: [0, 0.2, -10], dir: [0.05, 0.6, 1], from: 20, to: 25, dur: Math.max(10, m.end - flood) },
  ]);
  // the creek: a winding ribbon from far upstream (-z) to the bridge, widening as it swells
  const pts = Array.from({ length: 26 }, (_, i) => ({ z: 8 - i * 1.4, x: Math.sin(i * 0.45) * 2.2 }));
  const gauge = k01(swell);
  return (
    <Shot3D f={f} overlay={<Tag t={f} at={april} text="APRIL · SCHOHARIE VALLEY" x={500} y={300} size={50} />}>
      <Camera3D keys={keys} seed="sch-flood" drift={0.012} />
      <Focus at={[0, 0.5, -6]} range={14} />
      <Hills size={70} height={3.2} scale={0.1} ridge={0} seed="schoharie" bushes={420} position={[0, -0.6, -10]}
        colors={{ low: "#3f4a35", high: snowCol, scrub: "#1f2a1c" }} />
      {/* melt streams running down the slopes */}
      {melt > 0 ? Array.from({ length: 12 }, (_, i) => {
        const side = i % 2 ? 1 : -1, z = -2 - i * 1.6;
        const run = k01(melt * 1.4 - i * 0.03);
        return (
          <mesh key={i} position={[side * (3.5 + 2.5 * (1 - run) * 0.5), 0.4 + 1.2 * (1 - run), z]} rotation-z={side * 0.5} material={glow("#a8c4d8", 0.5)}>
            <boxGeometry args={[2.4 * run, 0.05, 0.08]} />
          </mesh>
        );
      }) : null}
      {pts.slice(1).map((pt, i) => {
        const a = pts[i]!;
        const dx = pt.x - a.x, dz = pt.z - a.z, len = Math.hypot(dx, dz);
        return (
          <mesh key={i} position={[(a.x + pt.x) / 2, 0.05 + 0.25 * swell, (a.z + pt.z) / 2]} rotation-y={Math.atan2(dx, dz)}
            material={mat("glossy", "#5b4630", { roughness: 0.3 })}>
            <boxGeometry args={[0.8 + 1.6 * swell, 0.1, len + 0.2]} />
          </mesh>
        );
      })}
      {/* the flood front rolling downstream */}
      {f >= flood ? <mesh position={[pts[0]!.x, 0.35, 8 - 30 * (1 - m.lerp([flood, m.end], [0, 0.6]))]} material={glow("#e8dcc6", 0.55)}><boxGeometry args={[3, 0.12, 0.3]} /></mesh> : null}
      {/* the bridge far downstream */}
      <group position={[0, -DECK * 0.35 + 0.1, 9]} scale={0.35}><Bridge /></group>
      {/* the bank gauge: a striped post whose water column climbs */}
      <group position={[2.2, 0.1, 1.5]}>
        <mesh position={[0, 1.2, 0]} material={mat("white", "#e9e4d6")}><boxGeometry args={[0.16, 2.4, 0.05]} /></mesh>
        {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[0, 0.15 + i * 0.3, 0.03]} material={mat("white", "#1d2226")}><boxGeometry args={[0.16, 0.04, 0.01]} /></mesh>)}
        <mesh position={[0, 0.05 + 1.1 * gauge, 0.04]} material={glow("#ff9d2e", 0.85)}><boxGeometry args={[0.18, 0.1 + 2.2 * gauge, 0.01]} /></mesh>
      </group>
      {f >= rain - 6 ? <RainFall f={f} center={[0, 4, -4]} size={[26, 10, 26]} /> : null}
    </Shot3D>
  );
};
export default Flood;
