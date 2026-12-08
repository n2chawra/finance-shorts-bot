// Tray: one compute tray pulled out on a dark bench, lid off, seen from above: two boards, each one CPU and two GPUs
// under nickel cold plates, coolant tubes to the quick-disconnects at the front. Actions: coolant, boards, cpu, gpus,
// work (packets from the CPU into the GPUs), lift (a GPU's cold plate lifts away), reveal, pulse, tile, seam.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, mat, type V3 } from "../../three/index";
import { FloorGrid, NIGHT, Shot, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { Tray as TrayModel, trayCPU, trayGPU } from "./chip";

const Tray: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, has } = b;
  const lift = Math.max(k("lift", 30), has("reveal") || has("tile") || has("seam") ? (has("lift") ? 0 : 1) : 0);
  const G = trayGPU(0, 0);
  const pulse = has("pulse") ? Math.abs(Math.sin((f - b.at("pulse", 0)) * 0.15)) * k("pulse", 8) : 0;
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 0.2, -0.1], dir: [0.05, 1.35, 0.95], d: 6.6 },
    cpu: { look: trayCPU(0), dir: [0.25, 1.2, 0.9], d: 3.6 },
    gpu: { look: [G[0], 0.15, G[2]], dir: [0.3, 1.25, 0.85], d: 2.3 },
  };
  const pos = (on: string): V3 => on === "cpu" ? [trayCPU(0)[0], 0.55, trayCPU(0)[2]] : on === "gpu" ? [trayGPU(0, 1)[0], 0.55, trayGPU(0, 1)[2] + 0.3] : [G[0], 0.5, G[2]];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="tray" backdrop={NIGHT} floor={false} bloom={1.15} light={1.0}
      dust={{ c: [0, 1, 0], r0: 4, r1: 14, size: 0.06, color: "#9fd0ff" }} fog={{ color: "#03050c", near: 10, far: 30 }}>
      <mesh material={mat("clay", "#14181f", { roughness: 0.6 })} position={[0, -0.15, 0]}><boxGeometry args={[9, 0.3, 7]} /></mesh>
      <FloorGrid x0={-4.4} x1={4.4} z0={-3.3} z1={3.3} y={0.002} step={0.4} color="#1e2a40" o={0.5} />
      <Hit f={f} hit={hitFrames(b)}><TrayModel f={f} cool={Math.max(k("coolant", 12), 0.35)} edge={k("boards", 12)} cpu={k("cpu", 12)} gpus={k("gpus", 12)} work={k("work", 12)} lift={lift}
        pkg={{ lit: 0.4 + 0.5 * Math.max(k("reveal", 12) * 0.6, pulse), one: k("tile", 14) * (1 - k("seam", 10) * 0.3), seam: k("seam", 12), part: k("seam", 14) * 0.3, f }} /></Hit>
      <Words b={b} pos={pos} px={44} />
    </Shot>
  );
};
export default Tray;
