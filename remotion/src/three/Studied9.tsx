// Study-rule pieces for the 3D kit (2026-12-27), Kaise Chalta Hai: from the owner's studies of 26-27 Dec (a syringe
// needle making process, "Sholay mein 3 baar trigger daba", bridge pillars 60 feet under water, a half-full tanker
// truck). Technique only, on our own models. Each is a pure function of the frame (`f`, default the Sequence's;
// timing in studied8Geo.ts) and types no figures: words come in as props from params (Hindi text welcome).
import { Billboard, Line } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { FONT } from "../design/fonts";
import { fadeTree, TECH, type V3 } from "./core";
import { Label3D } from "./Label3D";
import { glow } from "./Proc";
import { tintTree } from "./Studied8";
import {
  barrierPhase, drillState, gridSlots, gridState, mythState, punchScale, scaleDownKeys, sloshAngle, sprocketOffset, type Barrier, type ScaleStop,
} from "./studied8Geo";

export { barrierPhase, drillState, gridSlots, gridState, mythState, punchScale, scaleDownKeys, sloshAngle, sprocketOffset };
export type { Barrier, ScaleStop };

const useF = (f?: number) => { const own = useCurrentFrame(); return f ?? own; };
const over = { noClip: true, noFade: true };
const RED = "#ff3b3b", GREEN = "#4dff7a";

/** A red cross or a green tick that draws on, facing the camera, `size` across, `k` drawn (0..1). */
const Mark: React.FC<{ at: V3; kind: "cross" | "tick"; k: number; size?: number }> = ({ at, kind, k, size = 0.7 }) => {
  if (k <= 0) return null;
  const h = size / 2;
  const strokes: V3[][] = kind === "cross"
    ? [[[-h, h, 0], [h, -h, 0]], [[h, h, 0], [-h, -h, 0]]]
    : [[[-h, 0, 0], [-h * 0.25, -h * 0.7, 0], [h, h * 0.8, 0]]];
  const color = kind === "cross" ? RED : GREEN;
  return (
    <Billboard position={at}>
      {strokes.map((s, i) => {
        const kk = kind === "cross" ? Math.min(1, Math.max(0, k * 2 - i)) : k;
        if (kk <= 0) return null;
        const pts: V3[] = s.length === 2 ? [s[0]!, [s[0]![0] + (s[1]![0] - s[0]![0]) * kk, s[0]![1] + (s[1]![1] - s[0]![1]) * kk, 0]]
          : kk < 0.4 ? [s[0]!, [s[0]![0] + (s[1]![0] - s[0]![0]) * (kk / 0.4), s[0]![1] + (s[1]![1] - s[0]![1]) * (kk / 0.4), 0]]
          : [s[0]!, s[1]!, [s[1]![0] + (s[2]![0] - s[1]![0]) * ((kk - 0.4) / 0.6), s[1]![1] + (s[2]![1] - s[1]![1]) * ((kk - 0.4) / 0.6), 0]];
        return <Line key={i} points={pts} lineWidth={14} color={color} depthTest={false} renderOrder={22} toneMapped={false} userData={over} />;
      })}
    </Billboard>
  );
};

/** Side-by-side misconception split (rule misconception-comparison-split): to disprove what most people assume
 * (that a needle's hole is drilled), stand the assumed way (`myth`, left: a solid rod, with a drill bit that spins down
 * onto it and stalls when `drill` is set) next to the real way (`fact`, right: the rolled hollow tube). On `at` the myth
 * gets a red cross and dims; on `factAt` the fact lifts with a green tick. `mythLabel` / `factLabel` from params. */
export const MythSplit: React.FC<{
  myth: React.ReactNode;
  fact: React.ReactNode;
  at: number;
  factAt: number;
  gap?: number;
  drill?: boolean;
  drillAt?: number;
  height?: number;
  mythLabel?: string;
  factLabel?: string;
  px?: number;
  f?: number;
}> = ({ myth, fact, at, factAt, gap = 1.6, drill = false, drillAt, height = 1.4, mythLabel, factLabel, px = 48, f }) => {
  const frame = useF(f);
  const s = mythState(frame, at, factAt);
  const d = drillState(frame, drillAt ?? at - 20);
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => tintTree(ref.current, "#2a2d33", s.dim));
  return (
    <group>
      <group position={[-gap, 0, 0]}>
        <group ref={ref}>{myth}</group>
        {drill && (
          <group position={[d.judder, height + 0.9 - 0.9 * d.down, 0]} rotation={[0, d.spin, 0]}>
            <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.05, 0.05, 1, 12]} /><meshStandardMaterial color="#b8bec8" metalness={0.9} roughness={0.25} /></mesh>
            <mesh position={[0, -0.05, 0]}><coneGeometry args={[0.05, 0.12, 12]} /><meshStandardMaterial color="#d9dde4" metalness={0.9} roughness={0.2} /></mesh>
          </group>
        )}
        <Mark at={[0, height * 0.55, 0.6]} kind="cross" k={s.cross} size={height * 0.7} />
        {mythLabel && <Label3D at={[0, height, 0]} offset={[-0.2, 0.7, 0]} text={mythLabel} start={at} color={RED} px={px} dot={0.03} align="center" />}
      </group>
      <group position={[gap, s.lift, 0]}>
        {fact}
        <Mark at={[0, height * 0.55, 0.6]} kind="tick" k={s.tick} size={height * 0.6} />
        {factLabel && frame >= factAt && <Label3D at={[0, height, 0]} offset={[0.2, 0.7, 0]} text={factLabel} start={factAt} color={GREEN} px={px} dot={0.03} align="center" />}
      </group>
    </group>
  );
};

/** Progressive mechanical scale reduction (rule process-scale-reduction-sequence): for micro-manufacturing (a needle,
 * a chip, a spring), open on the whole industrial line, then hard-cut on each step's word to a closer view (the press,
 * the die, the part in the die), each stop nearer than the last, with a slow push between cuts. Returns Camera3D keys:
 * `ScaleDownCuts([{ t, look, dist }, ...])`. Pair it with a ScaleBadge per stop to say how small it is now. */
export const ScaleDownCuts = scaleDownKeys;

/** Film strip framing (rule film-strip-overlay): when a line refers to a famous film scene (Sholay's revolver, a
 * classic chase), frame the picture (`children`, its own Stage3D) inside a vertical film strip: black sprocket
 * borders on both sides that creep upward, a warm projector grain, and a zoom punch into the picture on the word that
 * names the scene (`at`). `caption` (from params) sits in the lower border. Never a frame of the film: our own
 * recreation only. DOM. */
export const FilmStripFrame: React.FC<{ children: React.ReactNode; at: number; caption?: string; border?: number; px?: number; f?: number }> = ({
  children, at, caption, border = 110, px = 46, f,
}) => {
  const frame = useF(f);
  const z = punchScale(frame, at);
  const pitch = 96;
  const off = sprocketOffset(frame, pitch);
  const holes = (side: "left" | "right") => (
    <div style={{ position: "absolute", top: 0, bottom: 0, [side]: 0, width: border, background: "#0a0a0c", overflow: "hidden" }}>
      {Array.from({ length: 26 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: border * 0.3, width: border * 0.4, height: pitch * 0.42, top: i * pitch - off, borderRadius: 8, background: "#e9e2cf", opacity: 0.85 }} />
      ))}
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "#0a0a0c" }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: border, right: border, overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `scale(${z})`, filter: "sepia(0.25) contrast(1.06)" }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ boxShadow: "inset 0 0 120px rgba(0,0,0,0.65)" }} />
      </div>
      {holes("left")}
      {holes("right")}
      {caption && (
        <div style={{ position: "absolute", left: border + 40, right: border + 40, top: "70%", textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: px, color: "#f4e9c8",
          textShadow: "0 3px 12px rgba(0,0,0,0.9)", opacity: frame >= at ? 1 : 0 }}>{caption}</div>
      )}
    </AbsoluteFill>
  );
};

/** Multi-state grid array (rule probability-grid-array): to show the combinations (6 chambers of a revolver, 6 ways
 * a lock can sit), the one big asset (`children`) shrinks into `count` copies in a grid (`cols` across, `gap`
 * apart) from `start`; on `pickAt` the single winning state (`winner`, 0 from the top left) lifts toward the camera
 * with a glowing ring while the rest dim. `item(i)` may give each copy its own state (a chamber loaded or empty);
 * `label` (from params) names the winner. */
export const ChoiceGrid: React.FC<{
  children?: React.ReactNode;
  item?: (i: number) => React.ReactNode;
  count?: number;
  cols?: number;
  gap?: number;
  start: number;
  pickAt: number;
  winner: number;
  scale?: number;
  label?: string;
  color?: string;
  px?: number;
  f?: number;
}> = ({ children, item, count = 6, cols = 3, gap = 1.4, start, pickAt, winner, scale = 0.42, label, color = TECH.amber, px = 48, f }) => {
  const frame = useF(f);
  const slots = gridSlots(count, cols, gap);
  const refs = useRef<(THREE.Group | null)[]>([]);
  const states = slots.map((_, i) => gridState(frame, start, i, winner, pickAt));
  useLayoutEffect(() => states.forEach((s, i) => tintTree(refs.current[i] ?? null, "#1d2027", s.dim, s.win > 0 ? color : undefined, 0.6 * s.win)));
  return (
    <group>
      {slots.map((at, i) => {
        const s = states[i]!;
        const sc = 1 + (scale - 1) * s.k;
        const p: V3 = [at[0] * s.k, at[1] * s.k, at[2] + 0.5 * s.win];
        if (i > 0 && s.k <= 0) return null;
        return (
          <group key={i} position={p} scale={sc * (1 + 0.15 * s.win)}>
            <group ref={(r) => { refs.current[i] = r; }}>{item ? item(i) : children}</group>
            {s.win > 0 && <mesh position={[0, 0, 0.6]} material={glow(color, 0.8 * s.win)}><torusGeometry args={[gap * 0.9, 0.04, 8, 48]} /></mesh>}
          </group>
        );
      })}
      {label && frame >= pickAt + 4 && <Label3D at={[slots[winner]![0], slots[winner]![1] + gap * 0.45, 0.5]} offset={[0.3, 0.5, 0]} text={label} start={pickAt + 4} color={color} px={px} dot={0.03} />}
    </group>
  );
};

export type BarrierStage = Barrier & {
  key: string;
  /** the step being built */
  node: React.ReactNode;
  /** what goes wrong, shown on `fail` (water rushing in, the soil giving way) */
  failure?: React.ReactNode;
  /** the engineered countermeasure, built on `fix` (a steel casing, a cofferdam) */
  counter: React.ReactNode;
  /** the problem and the fix in words, from params */
  problemText?: string;
  fixText?: string;
};

/** Sequential engineering barrier escalation (rule stepwise-problem-solution): for multi-stage construction (a
 * pillar under a river, a tunnel under a city), one stage at a time: the step goes up on its word (`step`), the
 * problem hits on `fail` (the step shudders red and `failure` plays, `problemText` names it in red), and the
 * countermeasure arrives on `fix` with a green flash and `fixText`; the next stage starts on its own `step`, built on the last. Earlier
 * stages stay standing, so the structure escalates. Chain one stage per two or three lines. */
export const BarrierSteps: React.FC<{ stages: BarrierStage[]; tagAt?: V3; px?: number; f?: number }> = ({ stages, tagAt = [0.9, 1.6, 0], px = 46, f }) => {
  const frame = useF(f);
  const ph = barrierPhase(frame, stages);
  const refs = useRef<(THREE.Group | null)[]>([]);
  useLayoutEffect(() => stages.forEach((_, i) => {
    const failing = i === ph.i && ph.phase === "fail";
    const fixed = i === ph.i && ph.phase === "fix" && ph.since < 14;
    tintTree(refs.current[i] ?? null, RED, failing ? 0.35 : 0, failing ? "#ff2020" : fixed ? GREEN : undefined, failing ? 0.8 : fixed ? 0.6 * (1 - ph.since / 14) : 0);
  }));
  const cur = stages[ph.i];
  return (
    <group>
      {stages.map((s, i) => {
        if (i > ph.i || ph.i < 0) return null;
        const live = i === ph.i;
        const shake = live && ph.phase === "fail" ? Math.sin(frame * 2.9) * 0.03 : 0;
        const popIn = live && ph.phase === "step" ? Math.min(1, ph.since / 10) : 1;
        const fixK = !live || ph.phase === "fix" ? Math.min(1, live ? ph.since / 10 : 1) : 0;
        return (
          <group key={s.key} position={[shake, 0, 0]}>
            <group ref={(r) => { refs.current[i] = r; }} scale={[1, 0.3 + 0.7 * popIn, 1]}>{s.node}</group>
            {live && ph.phase === "fail" && s.failure}
            {fixK > 0 && <group scale={[1, 0.2 + 0.8 * fixK, 1]}>{s.counter}</group>}
          </group>
        );
      })}
      {cur?.problemText && ph.phase === "fail" && <Label3D at={tagAt} text={cur.problemText} start={cur.fail + 2} color={RED} px={px} dot={0.03} />}
      {cur?.fixText && ph.phase === "fix" && <Label3D at={tagAt} text={cur.fixText} start={cur.fix + 6} color={GREEN} px={px} dot={0.03} />}
    </group>
  );
};

/** 3D tank cutaway fluid mechanics (rule cutaway-fluid-visualization): for liquid moving inside a sealed tank (a
 * half-full tanker braking, a water tower in wind), a half-transparent shell (a horizontal cylinder `length` long,
 * radius `radius`, along x) with an opaque liquid inside filled to `fill` (0..1 of the height) whose surface tips on
 * the word the truck stops (`at`) and rings down (`sloshAngle`). `max` is the kick in radians (forward = +x tips the
 * liquid toward +x); `baffles` draws that many internal walls (the fix), which cut the slosh to a third. */
export const TankSlosh: React.FC<{
  at: number;
  length?: number;
  radius?: number;
  fill?: number;
  max?: number;
  baffles?: number;
  liquid?: string;
  shell?: string;
  shellOpacity?: number;
  f?: number;
}> = ({ at, length = 4, radius = 0.9, fill = 0.5, max = 0.35, baffles = 0, liquid = "#ff8a1f", shell = "#cfd6e0", shellOpacity = 0.22, f }) => {
  const frame = useF(f);
  const tilt = sloshAngle(frame, at, baffles > 0 ? max / 3 : max);
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => { gl.localClippingEnabled = true; }, [gl]);
  const group = useRef<THREE.Group>(null);
  const plane = useMemo(() => new THREE.Plane(), []);
  const level = -radius + 2 * radius * fill;
  // the surface: keep points below it. Normal points down into the liquid's kept side: n·p + d >= 0 keeps.
  const local = useMemo(() => new THREE.Plane(), []);
  local.set(new THREE.Vector3(-Math.sin(tilt), -Math.cos(tilt), 0), level);
  const liquidMat = useMemo(() => new THREE.MeshStandardMaterial({ color: liquid, roughness: 0.25, metalness: 0.05, emissive: liquid, emissiveIntensity: 0.25, side: THREE.DoubleSide, clippingPlanes: [plane] }), [liquid, plane]);
  const shellRef = useRef<THREE.Group>(null);
  useLayoutEffect(() => fadeTree(shellRef.current, 1));
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    g.updateWorldMatrix(true, false);
    plane.copy(local).applyMatrix4(g.matrixWorld);
  }, -1);
  const walls = Array.from({ length: baffles }, (_, i) => -length / 2 + (length * (i + 1)) / (baffles + 1));
  return (
    <group ref={group}>
      <mesh rotation-z={Math.PI / 2} material={liquidMat}><cylinderGeometry args={[radius * 0.97, radius * 0.97, length * 0.98, 40]} /></mesh>
      <group ref={shellRef}>
        <mesh rotation-z={Math.PI / 2} renderOrder={6}>
          <cylinderGeometry args={[radius, radius, length, 40, 1, false]} />
          <meshStandardMaterial color={shell} transparent opacity={shellOpacity} roughness={0.15} metalness={0.3} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {walls.map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation-y={Math.PI / 2} renderOrder={5}>
          <circleGeometry args={[radius * 0.97, 32]} />
          <meshStandardMaterial color="#9aa4b2" transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};
