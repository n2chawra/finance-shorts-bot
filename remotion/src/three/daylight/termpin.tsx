// Study-rule piece for the daylight kit (2026-12-09, Kaise Chalta Hai's study of "Behati Nadi Ke Beech Bridge Ka
// Pillar Kaise Banta Hai?"): a callout label pin for a technical term. Pure function of the frame; the term comes
// from params (never a figure typed here).
import { Billboard } from "@react-three/drei";
import React from "react";
import { useCurrentFrame } from "remotion";
import { Label3D } from "../Label3D";
import { accentK } from "../studied2Geo";
import type { V3 } from "./stage";

/** Callout label pin: when the line defines a technical term (a caisson, a pier cap, a cofferdam), a green badge
 * with a white check pops onto the part at `at` (the point on the model), a pointer line draws out from it and the
 * term's label writes on beside it on the spoken word (`start`), staying until `end`. `term` and `sub` come from
 * params. Use once per term, on the part the term names. */
export const TermPin: React.FC<{ at: V3; term: string; sub?: string; start: number; end?: number; offset?: V3; color?: string; px?: number; badge?: number; f?: number }> = ({
  at, term, sub, start, end, offset = [0.7, 0.7, 0], color = "#22b35e", px = 46, badge = 0.09, f,
}) => {
  const own = useCurrentFrame();
  const frame = f ?? own;
  const k = accentK(frame, start, 6, end);
  if (k <= 0) return null;
  const pop = k < 1 ? 1.25 * k : 1;
  const r = badge * pop;
  return (
    <group>
      <Billboard position={at} scale={r}>
        <mesh renderOrder={30}><circleGeometry args={[1, 32]} /><meshBasicMaterial color={color} depthTest={false} transparent opacity={k} toneMapped={false} /></mesh>
        {/* the check: two white bars */}
        <mesh renderOrder={31} position={[-0.22, -0.08, 0.01]} rotation-z={-Math.PI / 4}><planeGeometry args={[0.5, 0.16]} /><meshBasicMaterial color="#ffffff" depthTest={false} transparent opacity={k} /></mesh>
        <mesh renderOrder={31} position={[0.16, 0.08, 0.01]} rotation-z={Math.PI / 4}><planeGeometry args={[0.85, 0.16]} /><meshBasicMaterial color="#ffffff" depthTest={false} transparent opacity={k} /></mesh>
      </Billboard>
      <Label3D at={at} offset={offset} text={term} sub={sub} start={start} end={end} color={color} px={px} />
    </group>
  );
};
