// Study-rule pieces for the 3D kit (2026-12-27), How Tech Works: from the owner's studies of 26-27 Dec ("What Makes
// an Airplane Fly | 3D Animation", "This $8 Billion Cable Makes Your Internet Work", "How a Manual Gearbox Works",
// "How You Accidentally Invented the Mechanical Typewriter"). Technique only, on our own models. Each wraps the
// video's own models, is a pure function of the frame (`f`, default the Sequence's; timing in studied8Geo.ts) and
// types no figures: words come in as props from params. Sound stays synthesized in Python: the beat's `sfx` entries go
// on the words these pieces move on.
import { Line } from "@react-three/drei";
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { FONT } from "../design/fonts";
import { add3, fadeTree, glowTexture, lerp3, TECH, type V3 } from "./core";
import { Label3D } from "./Label3D";
import { glow } from "./Proc";
import {
  accentMix, buildStep, chainAt, chainOrbitKeys, cloneState, failFlipState, housingAlpha, insetState, radialSlots, slowTime, topDownKeys,
} from "./studied8Geo";

export { accentMix, buildStep, chainAt, chainOrbitKeys, cloneState, failFlipState, housingAlpha, insetState, radialSlots, slowTime, topDownKeys };

const useF = (f?: number) => { const own = useCurrentFrame(); return f ?? own; };
const over = { noClip: true, noFade: true };

/** Tints every mesh under `root` toward `color` by `k` (0 = its own colour, 1 = all `color`), and lights it with
 * `emissive` at `glowK`. Each mesh gets its own material copy the first time, so shared materials stay untouched. */
export function tintTree(root: THREE.Object3D | null, color: string, k: number, emissive?: string, glowK = 0): void {
  if (!root) return;
  const c = new THREE.Color(color);
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.material || o.userData.noFade) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    const own = mats.map((mm) => {
      if (mm.userData.tintOwner === m.uuid) return mm;
      const x = mm.clone();
      const s = x as THREE.MeshStandardMaterial;
      x.userData = { ...mm.userData, tintOwner: m.uuid, baseColor: s.color?.clone(), baseEmissive: s.emissive?.clone(), baseEI: s.emissiveIntensity };
      return x;
    });
    m.material = Array.isArray(m.material) ? own : own[0]!;
    for (const mm of own) {
      const s = mm as THREE.MeshStandardMaterial;
      const b = mm.userData.baseColor as THREE.Color | undefined;
      if (s.color && b) s.color.copy(b).lerp(c, k);
      const be = mm.userData.baseEmissive as THREE.Color | undefined;
      if (s.emissive && be) {
        if (emissive && glowK > 0) { s.emissive.set(emissive); s.emissiveIntensity = glowK; } else { s.emissive.copy(be); s.emissiveIntensity = mm.userData.baseEI as number; }
      }
    }
  });
}

/** Physics-based fail, exaggerated (rule failure-mode-demonstration): when the line says why a part exists, show the
 * vehicle without it (`children`) and, on the word that names the missing part (`at`), it pitches up and flips over
 * (`kind` "flip"; "roll" tumbles it sideways), lifting and crashing onto the floor with a red warning glow, a shake
 * on landing and a red tag (`label`, from params, e.g. "NO TAIL"). `pivot` is where it turns; put a crash sfx at
 * `at + dur`. Follow it with the same vehicle with the part fitted (ModularBuild or a plain cut) flying fine. */
export const FailFlip: React.FC<{
  children: React.ReactNode;
  at: number;
  dur?: number;
  kind?: "flip" | "roll";
  pivot?: V3;
  label?: string;
  labelAt?: V3;
  px?: number;
  f?: number;
}> = ({ children, at, dur = 24, kind = "flip", pivot = [0, 0.4, 0], label, labelAt, px = 52, f }) => {
  const frame = useF(f);
  const s = failFlipState(frame, at, dur, kind);
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => tintTree(ref.current, "#ff2a2a", 0.25 * s.red, "#ff2020", 0.9 * s.red));
  return (
    <group>
      <group position={[pivot[0] - s.slide + s.shake, pivot[1] + s.lift, pivot[2]]} rotation={[0, 0, s.pitch]}>
        <group rotation={[s.roll, 0, 0]}>
          <group ref={ref} position={[-pivot[0], -pivot[1], -pivot[2]]}>{children}</group>
        </group>
      </group>
      {label && frame >= at + 2 && <Label3D at={labelAt ?? add3(pivot, [0, 1.2, 0])} offset={[0.5, 0.5, 0]} text={label} start={at + 2} color="#ff4d4d" px={px} dot={0.04} />}
    </group>
  );
};

export type BuildPart = {
  key: string;
  node: React.ReactNode;
  /** the word it drops in on */
  at: number;
  /** the word the build so far fails on, before this part comes to fix it */
  failAt?: number;
  /** where it lands, and where it drops from (relative to the landing) */
  to?: V3;
  from?: V3;
  /** its name, from params */
  label?: string;
};

/** Progressive modular 3D assembly (rule step-by-step-assembly): for how a machine works step by step. The base
 * (`base`, the chassis) stands alone; each part (`parts`) drops into place on its own spoken word, one part per line.
 * A part with `failAt` first shows the build failing without it (the build so far shudders red from that word), then
 * it lands and a green flash says it works; its `label` names it. Pair each `failAt` with a FailFlip or a stall in
 * the line before when the failure is a motion. */
export const ModularBuild: React.FC<{ base: React.ReactNode; parts: BuildPart[]; px?: number; f?: number }> = ({ base, parts, px = 46, f }) => {
  const frame = useF(f);
  const states = parts.map((p) => buildStep(frame, p.at, p.failAt));
  const failing = states.some((s) => s.fail > 0);
  const ok = Math.max(0, ...states.map((s) => s.ok));
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => tintTree(ref.current, "#ff2a2a", failing ? 0.3 : 0, failing ? "#ff2020" : ok > 0 ? TECH.lime : undefined, failing ? 0.8 : 0.7 * ok));
  const shake = failing ? Math.sin(frame * 2.7) * 0.03 : 0;
  return (
    <group position={[shake, 0, 0]}>
      <group ref={ref}>
        {base}
        {parts.map((p, i) => {
          const s = states[i]!;
          if (!s.seen) return null;
          const to = p.to ?? [0, 0, 0];
          const from = p.from ?? [0, 2.2, 0];
          return <group key={p.key} position={add3(to, lerp3(from, [0, 0, 0], s.k))}>{p.node}</group>;
        })}
      </group>
      {parts.map((p, i) => p.label && states[i]!.k >= 1 && frame < (parts[i + 1]?.at ?? Infinity) + 10
        ? <Label3D key={`l-${p.key}`} at={p.to ?? [0, 0, 0]} text={p.label} start={p.at + 12} color={TECH.lime} px={px} dot={0.04} /> : null)}
    </group>
  );
};

/** 3D render cutaway (rule 3d-explanation-cutaway): for a process no camera can film (trenching a cable on the
 * sea floor, a drill deep underground), cut from the scene to a clean studio render of the machine doing it: a white,
 * evenly lit inset (`children`, its own Stage3D, ideally `backdrop="light"`) that scales in on the word (`at`) over the
 * whole frame or as a card (`card`), with a thin frame and a small tag (`tag`, from params, e.g. "HOW IT DIGS"). Out on
 * `end`. DOM; put it over the beat's own Stage3D. */
export const RenderInset: React.FC<{ children: React.ReactNode; at: number; end?: number; card?: boolean; tag?: string; color?: string; px?: number; f?: number }> = ({
  children, at, end, card = false, tag, color = TECH.cyan, px = 46, f,
}) => {
  const frame = useF(f);
  const k = insetState(frame, at, end);
  if (k <= 0) return null;
  // WebGL canvases go blank under a rounded overflow clip in the headless renderer: the frame is drawn on top instead
  const box: React.CSSProperties = card ? { left: "8%", right: "8%", top: "22%", height: "46%" } : { inset: 0 };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", ...box, transform: k < 1 ? `scale(${0.86 + 0.14 * k})` : undefined, opacity: k < 0.66 ? k * 1.5 : undefined }}>
        {card && <div style={{ position: "absolute", inset: -5, borderRadius: 28, boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }} />}
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#f3f5f8" }}>{children}</div>
        {card && <div style={{ position: "absolute", inset: -5, borderRadius: 28, border: `5px solid ${color}` }} />}
        {tag && <div style={{ position: "absolute", left: 36, top: 36, fontFamily: FONT, fontWeight: 800, fontSize: px, color: "#0b0f1c", letterSpacing: 2,
          background: "rgba(255,255,255,0.85)", borderLeft: `8px solid ${color}`, padding: "6px 20px" }}>{tag}</div>}
      </div>
    </AbsoluteFill>
  );
};

/** Transparent housing mechanical showcase (rule transparent-cutaway-demo): to show what moves inside a closed case
 * (a gearbox, a clutch, a lock), the case (`housing`) turns to clear plastic from the word `at` while the moving parts
 * (`children`) stay solid and bright; film it from straight above on a dark backdrop with `TopDownCam(f0, center)`
 * keys so the parts read like a diagram. `clear` is how much of the case stays (default 0.18). */
export const ClearHousing: React.FC<{ housing: React.ReactNode; children: React.ReactNode; at: number; clear?: number; f?: number }> = ({ housing, children, at, clear = 0.18, f }) => {
  const frame = useF(f);
  const ref = useRef<THREE.Group>(null);
  const a = housingAlpha(frame, at, clear);
  useLayoutEffect(() => fadeTree(ref.current, a));
  return (
    <group>
      <group ref={ref} renderOrder={4}>{housing}</group>
      {children}
    </group>
  );
};

/** The top-down camera of a transparent-housing demo (see ClearHousing): Camera3D keys straight above `center`,
 * `height` up, with a slow push over `span` frames. */
export const TopDownCam = topDownKeys;

/** Red accent component isolation (rule accent-color-isolated-addition): when a new sub-mechanism joins a machine
 * (a spring, a linkage, a gear), the machine so far (`existing`) goes monochrome (`mono`: dark matte or chrome) and
 * the new part (`added`) arrives on its word (`at`) in saturated red, holds `hold` frames so the eye finds it, then
 * blends back into its own metal over `blend` frames while the rest regains colour. `label` (from params) names it. */
export const AccentAdd: React.FC<{
  existing: React.ReactNode;
  added: React.ReactNode;
  at: number;
  hold?: number;
  blend?: number;
  mono?: string;
  accent?: string;
  label?: string;
  labelAt?: V3;
  px?: number;
  f?: number;
}> = ({ existing, added, at, hold = 45, blend = 20, mono = "#3a3d44", accent = "#ff1f2d", label, labelAt, px = 46, f }) => {
  const frame = useF(f);
  const m = accentMix(frame, at, hold, blend);
  const oldRef = useRef<THREE.Group>(null);
  const newRef = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    tintTree(oldRef.current, mono, m < 0 ? 0 : 0.85 * m);
    tintTree(newRef.current, accent, Math.max(0, m), accent, 0.6 * Math.max(0, m));
  });
  return (
    <group>
      <group ref={oldRef}>{existing}</group>
      {m >= 0 && <group ref={newRef} scale={1 + 0.06 * Math.max(0, 1 - (frame - at) / 8)}>{added}</group>}
      {label && m > 0 && labelAt && <Label3D at={labelAt} text={label} start={at + 4} end={at + hold + blend} color={accent} px={px} dot={0.03} />}
    </group>
  );
};

/** Causal chain slow orbit (rule functional-slow-motion-inspection): when one press sets off a chain of linkages (a
 * key → lever → pull wire → bar → striker), slow the mechanism to 0.4x from `from` (pass `slowTime(frame, from)` as
 * the mechanism's frame) while `ChainOrbit(f0, f1, look)` keys swing the camera 45° round it, and this glow travels
 * the chain (`points`, one per linkage, moved with the parts) so the eye follows the energy. `per` is frames a link
 * in slowed time; `labels` (from params) name the links as the glow reaches them. */
export const ChainPulse: React.FC<{ points: V3[]; start: number; from?: number; rate?: number; per?: number; labels?: string[]; color?: string; px?: number; f?: number }> = ({
  points, start, from, rate = 0.4, per = 8, labels, color = TECH.amber, px = 44, f,
}) => {
  const frame = useF(f);
  const t = slowTime(frame, from ?? start, rate);
  const c = chainAt(t, start, points.length, per);
  if (c.seg < 0) return null;
  const a = points[c.seg]!, b = points[c.seg + 1] ?? a;
  const head = lerp3(a, b, c.k);
  const done = [...points.slice(0, c.seg + 1), head];
  return (
    <group userData={{ noClip: true }}>
      {done.length > 1 && <Line points={done} lineWidth={6} color={color} transparent opacity={0.85} depthTest={false} renderOrder={21} toneMapped={false} userData={over} />}
      <sprite position={head} scale={[0.5, 0.5, 1]} renderOrder={22} userData={over}>
        <spriteMaterial map={glowTexture()} color={color} transparent opacity={c.done ? 0.6 : 1} depthWrite={false} depthTest={false} toneMapped={false} />
      </sprite>
      {labels?.map((l, i) => (i <= c.seg + (c.k > 0.9 ? 1 : 0) && points[i] && l
        ? <Label3D key={`${i}-${l}`} at={points[i]!} offset={[0.35, 0.45, 0]} text={l} start={reachFrame(start + i * per, from ?? start, rate)} color={color} px={px} dot={0.03} /> : null))}
    </group>
  );
};

// the real frame the slowed clock reaches `t` on
const reachFrame = (t: number, from: number, rate: number) => Math.round(t <= from ? t : from + (t - from) / rate);

/** Camera keys for the slow orbit of a chain reaction (see ChainPulse): 45° round `look` from `f0` to `f1`. */
export const ChainOrbit = chainOrbitKeys;

/** Radial array duplication (rule mechanical-assembly-cascading-clones): when one working assembly (a typebar, a
 * blade, a piston) becomes the full set, copies of it (`children`) leave the original one after another (0.05 s apart
 * from the word `start`) and fan out along an arc (`radius`, from `a0` to `a1` degrees) into the full radial fan of
 * `count`. Each copy flashes as it lands. The arc lies flat; tilt or turn the group to aim it. */
export const RadialArray: React.FC<{ children: React.ReactNode; count: number; radius: number; start: number; a0?: number; a1?: number; stagger?: number; face?: boolean; color?: string; f?: number }> = ({
  children, count, radius, start, a0 = -70, a1 = 70, stagger = 1.5, face = true, color = TECH.cyan, f,
}) => {
  const frame = useF(f);
  const slots = radialSlots(count, radius, a0, a1);
  const mid = Math.floor(count / 2);
  const order = slots.map((_, i) => Math.abs(i - mid));   // the original sits in the middle; copies leave it outward
  return (
    <group>
      {slots.map((s, i) => {
        const c = cloneState(frame, start, order[i]! === 0 ? 0 : order[i]! * 2 - (i < mid ? 1 : 0), stagger);
        if (!c.seen) return null;
        const home = slots[mid]!;
        const at = lerp3(home.at, s.at, c.k);
        const yaw = home.yaw + (s.yaw - home.yaw) * c.k;
        const flash = c.k > 0.92 && c.k < 1 ? 1 : 0;
        return (
          <group key={i} position={at} rotation={[0, face ? yaw : 0, 0]}>
            {children}
            {flash > 0 && <mesh material={glow(color, 0.5)}><sphereGeometry args={[0.12, 12, 8]} /></mesh>}
          </group>
        );
      })}
    </group>
  );
};
