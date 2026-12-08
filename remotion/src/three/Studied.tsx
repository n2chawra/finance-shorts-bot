// Study-rule pieces for the 3D kit (owner-approved build, 2026-12-08): the How Tech Works studies of
// "AMD Graphics card explained" (exploded layer stack, internal fluid cutaway), "How a Plank Becomes an
// Airliner Wing" (problem → fix progression) and "How NVIDIA Built the RTX 5090?" (micro-macro zoom: that
// one is ScaleZoom, already in the kit). Each wraps the video's own models (made per video and passed in as
// nodes), is a pure function of the frame (`f`, default the Sequence's) and draws no figures: words only on
// a Label3D the beat names, and those come from params.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Easing, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { clamp01, cue, fadeTree, lerp, rnd, TECH, type V3 } from "./core";
import { Label3D } from "./Label3D";
import { chamberParticles, problemFixState, stackOffset } from "./studiedGeo";

export { chamberParticles, problemFixState, stackOffset };
import { glow, mat } from "./Proc";

const useF = (f?: number) => { const own = useCurrentFrame(); return f ?? own; };

// Instanced spheres at points (one draw call); `o` < 1 makes them see-through (vapour).
const Beads: React.FC<{ pts: { p: V3; s: number }[]; max: number; color: string; o?: number; ei?: number }> = ({ pts, max, color, o = 1, ei = 0.6 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const n = Math.min(max, pts.length);
    for (let i = 0; i < n; i++) im.setMatrixAt(i, m4.makeScale(pts[i]!.s, pts[i]!.s, pts[i]!.s).setPosition(...pts[i]!.p));
    im.count = n;
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, max]} frustumCulled={false} userData={{ noFade: true }}>
      <sphereGeometry args={[1, 12, 10]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={ei} roughness={0.3} transparent={o < 1} opacity={o} depthWrite={o >= 1} />
    </instancedMesh>
  );
};

// ---------------------------------------------------------------------- ExplodedStack3D

export type StackLayer = {
  key: string;
  node: React.ReactNode;
  /** how high the layer sits when assembled (its base, local y) */
  y: number;
  /** the frame it drops into place (its spoken word); before it the layer hovers exploded */
  at: number;
  /** a name tag on the layer while it hovers (from params, never a figure) */
  label?: string;
};


/** Exploded 3D assembly of a multi-layered component: its CAD layers (backplate, board, chip, cooler,
 * shroud…) hang separated along the vertical axis, each named, then drop into position one after another on
 * their own spoken words while the whole stack slowly pushes in toward the camera. Use when describing what a
 * layered piece of tech is built from, layer by layer (`layers[i].at` = the word that names it). */
export const ExplodedStack3D: React.FC<{
  layers: StackLayer[];
  /** gap between hovering layers (local units) */
  spread?: number;
  /** slow push-in: the stack grows by this much (0.2 = 20%) and comes this far toward the camera */
  push?: number;
  pushFrom?: number;
  pushTo?: number;
  labelColor?: string;
  f?: number;
}> = ({ layers, spread = 0.7, push = 0.18, pushFrom = 0, pushTo, labelColor = TECH.cyan, f }) => {
  const frame = useF(f);
  const last = pushTo ?? Math.max(pushFrom + 60, ...layers.map((l) => l.at + 24));
  const k = clamp01((frame - pushFrom) / Math.max(1, last - pushFrom));
  const s = 1 + push * Easing.inOut(Easing.sin)(k);
  return (
    <group scale={s} position={[0, 0, push * 2 * k]}>
      {layers.map((l, i) => {
        const dy = stackOffset(i, frame, l.at, spread);
        const landed = frame > l.at + 12 && frame < l.at + 20;
        return (
          <group key={l.key} position={[0, l.y + dy, 0]}>
            {l.node}
            {landed && <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, 0]} material={glow(TECH.white, 0.35 * (1 - (frame - l.at - 12) / 8))}><ringGeometry args={[0.9, 1.05, 48]} /></mesh>}
            {l.label && frame <= l.at + 6 && <Label3D at={[0, 0, 0]} offset={[1.3, 0.15, 0]} text={l.label} color={labelColor} start={0} />}
          </group>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------------- InternalFluidCutaway


/** Internal cutaway animation for hidden fluid or thermal mechanics: slice the outer metal mesh of a sealed
 * chamber (a vapor chamber, heat pipe, cold plate or radiator block) open on its word (the front half lifts away
 * with a glowing cut edge), revealing the cavity, where fluid particle emitters run in sync with vapor and steam
 * particles: liquid creeps along the wick to the hot spot, boils into vapor that rises, streams across to the cool
 * end and condenses back. Use when the line explains how heat or fluid moves inside a closed part. */
export const InternalFluidCutaway: React.FC<{
  size?: V3;
  /** the frame the shell slices open; the flow starts at `flowAt` */
  openAt: number;
  flowAt?: number;
  /** x of the hot spot (the chip under it) */
  hotX?: number;
  particles?: number;
  metal?: string;
  liquid?: string;
  vapour?: string;
  f?: number;
}> = ({ size = [3, 0.5, 2], openAt, flowAt, hotX = 0.6, particles = 140, metal = "#b8bec8", liquid = TECH.cyan, vapour = "#e8f3ff", f }) => {
  const frame = useF(f);
  const [w, h, d] = size;
  const open = cue(frame, openAt, 22, Easing.inOut(Easing.cubic));
  const run = cue(frame, flowAt ?? openAt + 18, 20);
  const { liquid: lp, vapour: vp } = chamberParticles(frame, particles, size, hotX);
  const t = 0.05;   // wall thickness
  const shell = mat("aluminium", metal, { roughness: 0.55, metalness: 0.55 });   // half-metal: full metal mirrors the stage's blue
  return (
    <group>
      {/* the back half: floor, ceiling, back and side walls */}
      <mesh material={shell} position={[0, -h / 2 - t / 2, 0]}><boxGeometry args={[w + 2 * t, t, d + 2 * t]} /></mesh>
      <mesh material={shell} position={[0, h / 2 + t / 2, -d / 4]}><boxGeometry args={[w + 2 * t, t, d / 2 + t]} /></mesh>
      <mesh material={shell} position={[0, 0, -d / 2 - t / 2]}><boxGeometry args={[w + 2 * t, h, t]} /></mesh>
      {[-1, 1].map((sx) => <mesh key={sx} material={shell} position={[sx * (w / 2 + t / 2), 0, 0]}><boxGeometry args={[t, h, d]} /></mesh>)}
      {/* the wick on the floor */}
      <mesh material={mat("clay", "#6b5a43", { roughness: 0.9 })} position={[0, -h / 2 + 0.02, 0]}><boxGeometry args={[w, 0.04, d]} /></mesh>
      {/* the heat source under the hot spot */}
      <mesh material={glow(TECH.amber, 0.4 + 0.5 * run)} position={[hotX, -h / 2 - t - 0.06, 0]}><boxGeometry args={[0.7, 0.08, 0.7]} /></mesh>
      {/* the front half of the lid and the front wall: sliced, lifting up and away */}
      <group position={[0, open * 1.4, open * (d * 0.7)]} rotation-x={-open * 0.5}>
        <mesh material={shell} position={[0, h / 2 + t / 2, d / 4]}><boxGeometry args={[w + 2 * t, t, d / 2 + t]} /></mesh>
        <mesh material={shell} position={[0, 0, d / 2 + t / 2]}><boxGeometry args={[w + 2 * t, h, t]} /></mesh>
        {open > 0.02 && open < 0.98 && <mesh material={glow("#ff9a3c", 0.9)} position={[0, h / 2 + t / 2, 0]}><boxGeometry args={[w + 2 * t, t * 1.2, 0.02]} /></mesh>}
      </group>
      {run > 0 && <Beads pts={lp.map((p) => ({ p, s: 0.035 * run }))} max={particles} color={liquid} ei={0.3} />}
      {run > 0 && <Beads pts={vp.map((p) => ({ p, s: 0.05 * run }))} max={particles} color={vapour} o={0.55} ei={0.35} />}
    </group>
  );
};

// ---------------------------------------------------------------------- ProblemSolutionMorph


/** Iterative problem-solution progression, for introducing each new mechanical component as the answer to a
 * problem: show the simple state fail on its word (the simple model shakes and glows red), articulate the problem
 * (a red text label names it), then morph the model to fix the problem (the old shape squashes away as the fixed
 * design grows in its place with a flash) and a text label naming the fix appears. Chain one beat per step for a
 * part that improves step by step (plank → beam → wing). */
export const ProblemSolutionMorph: React.FC<{
  simple: React.ReactNode;
  fixed: React.ReactNode;
  failAt: number;
  fixAt: number;
  /** the problem and the fix in words (from params; never a figure) */
  problem?: string;
  fix?: string;
  /** where the tags pin (local) */
  tagAt?: V3;
  f?: number;
}> = ({ simple, fixed, failAt, fixAt, problem, fix, tagAt = [0.6, 0.8, 0], f }) => {
  const frame = useF(f);
  const s = problemFixState(frame, failAt, fixAt);
  const oldRef = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    fadeTree(oldRef.current, 1 - s.morph);   // gives each mesh its own material copy, which the warning tint then paints
    oldRef.current?.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[] | undefined;
      for (const x of m ? (Array.isArray(m) ? m : [m]) : []) {
        if (!x.emissive) continue;
        if (!x.userData.baseEmissive) x.userData.baseEmissive = { c: x.emissive.clone(), i: x.emissiveIntensity };
        const b = x.userData.baseEmissive as { c: THREE.Color; i: number };
        if (s.red > 0.01) { x.emissive.set("#ff2020"); x.emissiveIntensity = 1.5 * s.red; } else { x.emissive.copy(b.c); x.emissiveIntensity = b.i; }
      }
    });
  });
  return (
    <group>
      {s.morph < 1 && (
        <group ref={oldRef} position={[s.shake, 0, 0]} rotation-z={s.shake * 0.6} scale={[1 + 0.1 * s.morph, 1 - 0.85 * s.morph, 1 + 0.1 * s.morph]}>
          {simple}
        </group>
      )}
      {s.morph > 0 && <group scale={0.4 + 0.6 * s.morph + 0.06 * s.pop}>{fixed}</group>}
      {s.pop > 0 && <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0]} material={glow(TECH.white, 0.5 * s.pop)}><ringGeometry args={[0.8 + 0.5 * s.pop, 1 + 0.5 * s.pop, 48]} /></mesh>}
      {problem && frame >= failAt + 4 && frame < fixAt + 6 && <Label3D at={tagAt} text={problem} color="#ff4d4d" start={failAt + 4} end={fixAt + 6} />}
      {fix && frame >= fixAt + 12 && <Label3D at={tagAt} text={fix} color={TECH.lime} start={fixAt + 12} />}
    </group>
  );
};
