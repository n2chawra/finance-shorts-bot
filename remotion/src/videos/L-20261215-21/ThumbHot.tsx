// Thumbnail B (3D, P2 hero plus verdict, after BBC's 2.09M "How thirsty is AI?" and the 1.02M demand video's lit chip):
// one AI rack glowing hot on a dark stage, red heat rising off it, water drops falling past it and vapour above.
import React from "react";
import type { ThumbProps } from "../../studio/thumb";
import { glow, rnd, TECH, ThumbCamera, type V3 } from "../../three/index";
import { Dots, Dust, FloorGrid, SkyDome } from "./kit";
import { Rack, RACK_H } from "./chip";

export default function ThumbHot(_: ThumbProps) {
  const heat = Array.from({ length: 24 }, (_, i): V3 => [(rnd("th", i) - 0.5) * 1.8, RACK_H + 0.2 + rnd("th", i + 30) * 2.4, (rnd("th", i + 60) - 0.5) * 1.6]);
  const drops = Array.from({ length: 18 }, (_, i): V3 => [1.6 + rnd("td", i) * 1.2, 0.5 + rnd("td", i + 20) * 4.5, 1.2 + rnd("td", i + 40) * 0.6]);
  return (
    <group>
      <SkyDome tint="#1a0c0c" key2="ThumbHot" specks={2200} />
      <ThumbCamera target={[0.4, RACK_H / 2, 0.5]} dist={7.0} yaw={0.4} pitch={0.1} fov={38} shift={0.32} range={6} />
      <Dust f={0} spec={{ c: [0, 2, 0], r0: 4, r1: 12, size: 0.2, n: 600, color: "#ffc0a0" }} />
      <Rack f={0} trays={1} gpus={1} switches={0.6} lanes={0.6} whole={1} coolant={1} trayCool={1} red={1} />
      <Dots pts={heat} color="#ff6a4a" size={0.9} o={0.55} />
      <Dots pts={drops} color="#7fd0ff" size={0.22} o={1} />
      <FloorGrid x0={-12} x1={12} z0={-10} z1={10} y={-0.01} step={0.5} color="#6a3a30" o={0.6} />
      <pointLight position={[0, 3, 2.5]} intensity={6} distance={7} color="#ff7a4a" />
      <pointLight position={[2.5, 3, 2]} intensity={4} distance={8} color={TECH.cyan} />
      <mesh position={[0, RACK_H + 0.1, 0]} material={glow("#ff6a4a", 0.25)}><sphereGeometry args={[1.6, 24, 16]} /></mesh>
    </group>
  );
}
