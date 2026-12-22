// Loop: "न बैटरी, न चाबी, बस सूरज और यही सीढ़ी।"
// "बैटरी": the camera pulls back off the carved figure, up and out until the whole yantra stands in the sun; a ghost
// battery floats over it and shrinks away to nothing; "चाबी": a ghost winding key turns and dissolves the same way: only
// stone and its shadow; "सूरज": the sun flares over the pavilion and the camera sinks to the foot of the
// staircase, ending on the view the hook opens on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, k01, motion, SamratYantra, World } from "./props";
import { box, D1M, D2S, Facing, rulerView, STEPS_VIEW, SunDisc, TH_M, haFor } from "./shots";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const battery = m.at("बैटरी", 14);
  const chabi = m.at("चाबी", 35);
  const suraj = m.at("सूरज", 54);
  const thF = TH_M + 15 * D2S;
  const figTh = TH_M + D1M + 0.016;
  const a = rulerView((thF + figTh) / 2, 1.2, 42, -0.42);
  const wide = { pos: [9, 16, 44] as [number, number, number], look: [-2, 9, 0] as [number, number, number], fov: 52 };
  const pose = camPath(f, [
    { at: 0, pos: a.pos, look: a.look, fov: a.fov },
    { at: 2, pos: wide.pos, look: wide.look, fov: wide.fov, glide: 28 },
    { at: suraj - 10, ...STEPS_VIEW, glide: Math.max(24, end - suraj + 8) },
  ], 22, 0, end);
  // the sun eases to the hook's morning hour while the camera sinks, so the last frame is the hook's first
  const ha = thF - Math.PI / 2 + (-1.12 - (thF - Math.PI / 2)) * k01(f, suraj - 10, Math.max(14, end - suraj + 8));
  const gp: [number, number, number] = [wide.pos[0] + (wide.look[0] - wide.pos[0]) * 0.45, wide.pos[1] + (wide.look[1] - wide.pos[1]) * 0.45, wide.pos[2] + (wide.look[2] - wide.pos[2]) * 0.45];
  const clock = k01(f, battery - 6, 8) * (1 - k01(f, battery + 14, 10));
  const gear = k01(f, chabi - 4, 8) * (1 - k01(f, chabi + 12, 10));
  const sc = (k: number) => 0.5 + 0.5 * k;
  return (
    <World f={f} look={pose.look} ha={haFor(Math.PI / 2 - Math.abs(ha))} shadowBox={Math.max(5, box(pose))} shadowAt={pose.look}>
      <CamNow pose={pose} />
      <SamratYantra />
      {/* a ghost battery: a cell with its cap and a plus mark, standing over the yantra; it shrinks away on its word */}
      {clock > 0.01 && (
        <Facing at={[gp[0] - 1.0, gp[1] + 1.2, gp[2]]} from={pose.pos}>
          <group scale={1.8 * sc(clock)} rotation-z={0.25}>
            <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[0.55, 0.55, 2.0, 32]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.5 * clock} depthWrite={false} /></mesh>
            <mesh position={[0, 0, -1.12]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.2, 0.2, 0.25, 20]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.6 * clock} depthWrite={false} /></mesh>
            <mesh position={[0, 0.56, -0.5]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.36, 0.08]} /><meshBasicMaterial color="#9a6b1a" transparent opacity={0.8 * clock} depthWrite={false} side={2} /></mesh>
            <mesh position={[0, 0.56, -0.5]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.08, 0.36]} /><meshBasicMaterial color="#9a6b1a" transparent opacity={0.8 * clock} depthWrite={false} side={2} /></mesh>
          </group>
        </Facing>
      )}
      {/* a ghost winding key: the bow of two lobes and its shaft, turning, then gone the same way */}
      {gear > 0.01 && (
        <Facing at={[gp[0] + 0.9, gp[1] + 0.3, gp[2]]} from={pose.pos}>
          <group scale={1.7 * sc(gear)} rotation-y={f * 0.12}>
            {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.5, 0, -0.5]} scale={[0.5, 0.12, 0.42]}><sphereGeometry args={[1, 24, 12]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.55 * gear} depthWrite={false} /></mesh>)}
            <mesh position={[0, 0, 0.45]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.1, 0.1, 1.5, 16]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.6 * gear} depthWrite={false} /></mesh>
            <mesh position={[0, 0, 1.2]}><boxGeometry args={[0.3, 0.1, 0.12]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.6 * gear} depthWrite={false} /></mesh>
          </group>
        </Facing>
      )}
      <SunDisc ha={-0.9} from={pose.pos} k={k01(f, suraj - 6, 12)} f={f} hit={suraj} />
    </World>
  );
};
export default Loop;
