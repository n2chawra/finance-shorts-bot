// Study-rule pieces for the 3D kit (2026-12-21): from How Tech Works' studies of "AMD Graphics card explained",
// "What's Inside the Xbox Series X?" and "Why Train Cars Don't Just Use Chains" (rules exploded-3d-assembly,
// mechanical-flaw-demonstration, internal-cutaway-reveal). Pure functions of the frame (`f`, default the
// Sequence's; timing in studied5Geo.ts); they type no figures: labels come in as props from params.
import React from "react";
import { useCurrentFrame } from "remotion";
import { add3, TECH, type V3 } from "./core";
import { Label3D } from "./Label3D";
import { explodeK, explodeSlot, failureState, fragmentAt, insideParticles, lidAngle, type Axis } from "./studied5Geo";

export type ExplodedPart = {
  key: string;
  node: React.ReactNode;
  /** the spoken word (frame) this part slides out on: the noun that names it */
  at: number;
  /** the label beside it once it is out (from params) */
  label?: string;
  labelOffset?: V3;
};

/** Synchronized exploded assembly (rule exploded-3d-assembly): when the line names a device's inner parts one by
 * one (a graphics card's cooler, board and chip; a console's fan, heatsink and motherboard), each part slides out
 * of the assembled stack along one main axis (`axis`, default up) over half a second on the word that names it,
 * to its own slot on an evenly spaced axial grid; a thin grid line with a tick per slot draws in with the first
 * part, so the parts read as one ordered exploded view, and each part's label lands as it arrives (sides alternate so neighbours never stack). `back` folds
 * them all home again. */
export const ExplodedAssembly: React.FC<{
  parts: ExplodedPart[];
  axis?: Axis;
  /** distance between neighbouring slots, in scene units */
  gap?: number;
  dur?: number;
  back?: number;
  grid?: boolean;
  color?: string;
  px?: number;
  f?: number;
}> = ({ parts, axis = "y", gap = 1.1, dur = 15, back, grid = true, color = TECH.cyan, px = 46, f }) => {
  const own = useCurrentFrame();
  const frame = f ?? own;
  const n = parts.length;
  const first = Math.min(...parts.map((p) => p.at));
  const g = explodeK(frame, first, dur, back);
  const span = Math.max(gap, (n - 1) * gap) + gap;
  const rot: V3 = axis === "y" ? [0, 0, 0] : axis === "x" ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0];
  return (
    <group>
      {grid && g > 0 && (
        <group rotation={rot} userData={{ noClip: true }}>
          <mesh scale={[1, g, 1]}>
            <cylinderGeometry args={[0.012, 0.012, span, 6]} />
            <meshBasicMaterial color={color} transparent opacity={0.55 * g} toneMapped={false} />
          </mesh>
          {parts.map((_, i) => {
            const s = explodeSlot(i, n, gap, "y")[1];
            return (
              <mesh key={i} position={[0, s * g, 0]}>
                <boxGeometry args={[0.28, 0.012, 0.012]} />
                <meshBasicMaterial color={color} transparent opacity={0.7 * g} toneMapped={false} />
              </mesh>
            );
          })}
        </group>
      )}
      {parts.map((p, i) => {
        const k = explodeK(frame, p.at, dur, back);
        const slot = explodeSlot(i, n, gap, axis);
        const pos: V3 = [slot[0] * k, slot[1] * k, slot[2] * k];
        return (
          <group key={p.key}>
            <group position={pos}>{p.node}</group>
            {p.label && (
              <Label3D at={slot} offset={p.labelOffset ?? [i % 2 ? -0.9 : 0.9, 0.2, 0]} align={!p.labelOffset && i % 2 ? "right" : "left"} text={p.label} start={p.at + Math.round(dur * 0.8)} end={back} px={px} color={color} />
            )}
          </group>
        );
      })}
    </group>
  );
};

export type Fragment = {
  node: React.ReactNode;
  /** where it sits on the intact part */
  at?: V3;
  /** its throw on the hit, in units a frame (exaggerated: 0.03-0.08 reads well) */
  vel: V3;
  spin?: number;
};

/** Exaggerated mechanical failure (rule mechanical-flaw-demonstration): when the line names a physical limit or a
 * hazard (why a chain would snap, why a weld cracks, what an overload does), a striker (`striker`: a weight, a
 * jolt, a wheel) travels from `from` and hits the part exactly on the word `at`; the intact part (`whole`) is
 * swapped for its broken `fragments`, which fly apart with gravity and land on the floor, the piece shakes, a white
 * flash and a dust cloud burst at the hit point (`hit`) and thin out, and the callout (`label`, from params)
 * names the failure. Pair it with an impact or crack SFX on the same word in the beat's sound events. */
export const MechanicalFailureImpact: React.FC<{
  whole: React.ReactNode;
  fragments: Fragment[];
  at: number;
  striker?: React.ReactNode;
  from?: V3;
  hit?: V3;
  approach?: number;
  floorY?: number;
  label?: string;
  labelOffset?: V3;
  dust?: string;
  px?: number;
  f?: number;
}> = ({ whole, fragments, at, striker, from = [0, 3, 0], hit = [0, 0, 0], approach = 10, floorY = -1.2, label, labelOffset = [0.9, 0.8, 0], dust = "#c9b8a0", px = 46, f }) => {
  const own = useCurrentFrame();
  const frame = f ?? own;
  const s = failureState(frame, at, approach);
  const sp: V3 = [from[0] + (hit[0] - from[0]) * s.strike, from[1] + (hit[1] - from[1]) * s.strike, from[2] + (hit[2] - from[2]) * s.strike];
  return (
    <group position={s.shake}>
      {s.since < 0 ? whole : fragments.map((fr, i) => {
        const p = fragmentAt(s.since, fr.vel, 0.012, floorY - (fr.at?.[1] ?? 0), fr.spin ?? 0.12);
        return <group key={i} position={add3(fr.at ?? [0, 0, 0], p.pos)} rotation={[p.rot * 0.6, p.rot * 0.3, p.rot]}>{fr.node}</group>;
      })}
      {striker && <group position={sp}>{striker}</group>}
      {s.dust.alpha > 0 && [0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh key={i} position={add3(hit, [Math.cos(a) * 0.35 * s.dust.r, 0.1 * s.dust.r * (i % 2), Math.sin(a) * 0.35 * s.dust.r])} scale={s.dust.r} userData={{ noClip: true }}>
            <sphereGeometry args={[0.35, 14, 10]} />
            <meshStandardMaterial color={dust} transparent opacity={s.dust.alpha} roughness={1} depthWrite={false} />
          </mesh>
        );
      })}
      {s.flash > 0 && (
        <mesh position={hit} scale={0.4 + 1.4 * (1 - s.flash)} userData={{ noClip: true, noFade: true }}>
          <sphereGeometry args={[0.5, 16, 12]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={s.flash} toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {label && <Label3D at={hit} offset={labelOffset} text={label} color="#ff4a3d" start={at + 3} px={px} />}
    </group>
  );
};

/** Component cutaway reveal (rule internal-cutaway-reveal): when the line explains a mechanism hidden inside a box
 * (the coolant in a pump, the air in a console, the charge in a cell), the top face (`lid`) hinges open on the
 * word `at` in about 0.4 s around its back edge (`hinge`, `axis`), snapping a touch past open, and the inside
 * comes alive: glowing particles (`particles`, `color`) circle the volume `size` like a liquid or an air flow,
 * around whatever model sits inside (`children`). `label` (from params) names what moves inside. */
export const CutawayLidReveal: React.FC<{
  lid: React.ReactNode;
  at: number;
  size?: V3;
  hinge?: V3;
  axis?: "x" | "z";
  open?: number;
  dur?: number;
  particles?: number;
  speed?: number;
  color?: string;
  label?: string;
  px?: number;
  children?: React.ReactNode;
  f?: number;
}> = ({ lid, at, size = [2, 1, 1.4], hinge = [0, 0.5, -0.7], axis = "x", open = 1.9, dur = 12, particles = 28, speed = 1, color = TECH.cyan, label, px = 46, children, f }) => {
  const own = useCurrentFrame();
  const frame = f ?? own;
  const ang = lidAngle(frame, at, open, dur);
  const shown = frame >= at;
  const pts = shown ? insideParticles(frame - at, particles, size, speed) : [];
  const grow = Math.min(1, Math.max(0, (frame - at) / dur));
  return (
    <group>
      {children}
      <group position={hinge} rotation={axis === "x" ? [-ang, 0, 0] : [0, 0, ang]}>
        <group position={[-hinge[0], -hinge[1], -hinge[2]]}>{lid}</group>
      </group>
      {pts.map((p, i) => (
        <mesh key={i} position={p} scale={grow} userData={{ noClip: true }}>
          <sphereGeometry args={[0.045, 10, 8]} />
          <meshBasicMaterial color={color} transparent opacity={0.85} toneMapped={false} />
        </mesh>
      ))}
      {label && <Label3D at={[0, size[1] / 2, 0]} offset={[0.9, 0.9, 0]} text={label} color={color} start={at + dur} px={px} />}
    </group>
  );
};
