// Study-rule pieces for the 3D kit (2026-12-27), Body Opened Up: from the owner's studies of 26-27 Dec ("Kidneys work
// explained in 3D", "Why Do We Get Fever", "Why Your Knuckles Crack", "What Happens If You Never Sleep"). Technique
// only, on our own models. Each is a pure function of the frame (`f`, default the Sequence's; timing in
// studied8Geo.ts) and types no figures: words and figures come in as props from params.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { FONT } from "../design/fonts";
import { fadeTree, glowTexture, TECH, type V3 } from "./core";
import { arrowDraw, blackoutState, dayAlpha, flowParam, sketchMix, xrayState } from "./studied8Geo";

export { arrowDraw, blackoutState, dayAlpha, flowParam, sketchMix, xrayState };

const useF = (f?: number) => { const own = useCurrentFrame(); return f ?? own; };
const over = { noClip: true, noFade: true };

/** Particle fluid pathway (rule fluid-pathway-simulation): to show a body fluid flowing (blood through the
 * kidney's filters, urine down the ureter, lymph along its vessels), `count` self-lit particles stream along the
 * pathway (`path`, points on the model's own tracks) from the word `start`, taking `dur` frames (3 s) end to end and
 * cycling after, each with a short glowing tail; `tube` draws the faint channel they run in. */
export const FluidPath: React.FC<{ path: V3[]; start: number; count?: number; dur?: number; size?: number; tail?: number; color?: string; tube?: boolean; f?: number }> = ({
  path, start, count = 24, dur = 90, size = 0.12, tail = 3, color = "#ffd84a", tube = true, f,
}) => {
  const frame = useF(f);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)), false, "centripetal"), [JSON.stringify(path)]);
  const tubeGeo = useMemo(() => new THREE.TubeGeometry(curve, Math.max(16, path.length * 12), size * 0.35, 8, false), [curve, size, path.length]);
  if (frame < start) return null;
  return (
    <group userData={{ noClip: true }}>
      {tube && (
        <mesh geometry={tubeGeo} renderOrder={19} userData={over}>
          <meshBasicMaterial color={color} transparent opacity={0.18} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      {Array.from({ length: count }, (_, i) => Array.from({ length: tail + 1 }, (_, j) => {
        const u = flowParam(frame - j * 1.2, start, i, count, dur);
        if (u < 0) return null;
        const p = curve.getPointAt(u);
        const s = size * (1 - j / (tail + 1.5));
        return (
          <sprite key={`${i}-${j}`} position={p} scale={[s * 2.2, s * 2.2, 1]} renderOrder={21} userData={over}>
            <spriteMaterial map={glowTexture()} color={color} transparent opacity={j === 0 ? 1 : 0.45 * (1 - j / (tail + 1))} depthWrite={false} toneMapped={false} />
          </sprite>
        );
      }))}
    </group>
  );
};

/** Hand-drawn sketch contrast (rule doodle-diagram-shift): when the line drops to cell-level action (a white blood
 * cell catching a germ, a fever's signal in the brain), snap the picture (`children`, its own Stage3D) from full colour
 * to black-and-white line art on the word (`at`), in 3 frames: its edges are traced into ink lines on paper, with a
 * slight hand wobble; back to colour on `end`. Put a quick pencil-scratch sfx on `at`. DOM; `id` must be unique in
 * the frame if two are on screen. */
export const SketchShift: React.FC<{ children: React.ReactNode; at: number; end?: number; id?: string; ink?: number; f?: number }> = ({ children, at, end, id = "sketch", ink = 3.6, f }) => {
  const frame = useF(f);
  const k = sketchMix(frame, at, end);
  const fid = `${id}-ink`;
  const seed = Math.floor(frame / 4);   // the wobble re-draws four times a second, like boiling line art
  return (
    <AbsoluteFill>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id={fid} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feGaussianBlur stdDeviation="2.2" />
          <feConvolveMatrix order="3" kernelMatrix={`-1 -1 -1 -1 8 -1 -1 -1 -1`} divisor="1" preserveAlpha="true" />
          <feComponentTransfer>
            <feFuncR type="linear" slope={-ink} intercept="1" />
            <feFuncG type="linear" slope={-ink} intercept="1" />
            <feFuncB type="linear" slope={-ink} intercept="1" />
          </feComponentTransfer>
        </filter>
      </svg>
      <AbsoluteFill style={{ opacity: 1 - k }}>{children}</AbsoluteFill>
      {k > 0 && (
        <AbsoluteFill style={{ background: "#f7f3ea", opacity: k }}>
          <AbsoluteFill style={{ filter: `url(#${fid})`, transform: `translate(${(seed % 3) - 1}px, ${((seed + 1) % 3) - 1}px)` }}>{children}</AbsoluteFill>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** Anatomical cutaway reveal (rule skin-xray-reveal): to show the mechanism under the skin (the knuckle joint under
 * a finger, the ribs under the chest), the skin (`skin`) fades to nothing from the word `at` over `dur` frames while
 * what's beneath (`inner`: bone, joint, organ) scales up into place and gains a cool x-ray glow. `inner` stays a
 * little visible before `at` so the eye already knows where to look. */
export const XrayReveal: React.FC<{ skin: React.ReactNode; inner: React.ReactNode; at: number; dur?: number; color?: string; f?: number }> = ({
  skin, inner, at, dur = 24, color = TECH.cyan, f,
}) => {
  const frame = useF(f);
  const s = xrayState(frame, at, dur);
  const skinRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    fadeTree(skinRef.current, s.skin);
    fadeTree(innerRef.current, s.inner);
    innerRef.current?.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (!m || Array.isArray(m) || !m.emissive) return;
      if (!m.userData.xrayBase) m.userData.xrayBase = { c: m.emissive.clone(), i: m.emissiveIntensity };
      const b = m.userData.xrayBase as { c: THREE.Color; i: number };
      if (s.glow > 0.01) { m.emissive.set(color); m.emissiveIntensity = 0.45 * s.glow; } else { m.emissive.copy(b.c); m.emissiveIntensity = b.i; }
    });
  });
  return (
    <group>
      <group ref={innerRef} scale={s.scale}>{inner}</group>
      <group ref={skinRef} renderOrder={6}>{skin}</group>
    </group>
  );
};

/** Chronological day counter (rule day-marker-interval): when the story jumps ahead in time (day 1, day 2, day 3
 * without sleep), the marker (`text`, from params with its number filled by Python, e.g. "DAY {day}") is there in full
 * the instant the beat cuts (`at`), bold and centred at 80% opacity, holds 1.2 s and is gone. One per cut. DOM. */
export const DayCounter: React.FC<{ text: string; at: number; hold?: number; y?: string; px?: number; color?: string; f?: number }> = ({
  text, at, hold = 36, y = "38%", px = 150, color = "#ffffff", f,
}) => {
  const frame = useF(f);
  const a = dayAlpha(frame, at, hold);
  if (a <= 0) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: y, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: px, letterSpacing: 6, color, opacity: a,
        textShadow: "0 6px 30px rgba(0,0,0,0.75)" }}>{text}</div>
    </AbsoluteFill>
  );
};

/** Split diagnostic comparison (rule split-before-after-arrow): to set a healthy baseline against a severe decline
 * (rested vs after days awake, a healthy lung vs a smoker's), the frame divides 50/50 down the middle: `before` on the
 * left and `after` on the right (each its own Stage3D, or a freely licensed photo from Commons through
 * studio/photo.tsx), both in monochrome like old case photos, and on `at` a red arrow draws from left to right across
 * the split and pulses. `beforeLabel` / `afterLabel` (from params) caption each half. DOM. */
export const SplitCompare: React.FC<{
  before: React.ReactNode;
  after: React.ReactNode;
  at: number;
  beforeLabel?: string;
  afterLabel?: string;
  mono?: boolean;
  y?: string;
  color?: string;
  px?: number;
  f?: number;
}> = ({ before, after, at, beforeLabel, afterLabel, mono = true, y = "46%", color = "#ff2b2b", px = 52, f }) => {
  const frame = useF(f);
  const a = arrowDraw(frame, at);
  const filter = mono ? "grayscale(1) contrast(1.15)" : undefined;
  const half = (node: React.ReactNode, side: "left" | "right", label?: string) => (
    <div style={{ position: "absolute", top: 0, bottom: 0, [side]: 0, width: "50%", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter }}>{node}</AbsoluteFill>
      {label && <div style={{ position: "absolute", left: 0, right: 0, top: "16%", textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: px, color: "#fff",
        textShadow: "0 3px 14px rgba(0,0,0,0.9)" }}>{label}</div>}
    </div>
  );
  const W = 300, sw = W * 0.8 * a.shaft;
  return (
    <AbsoluteFill style={{ background: "#111" }}>
      {half(before, "left", beforeLabel)}
      {half(after, "right", afterLabel)}
      <div style={{ position: "absolute", top: 0, bottom: 0, left: "calc(50% - 3px)", width: 6, background: "#f4f4f4" }} />
      {a.shaft > 0 && (
        <svg width={W} height={120} viewBox={`0 0 ${W} 120`} style={{ position: "absolute", left: `calc(50% - ${W / 2}px)`, top: `calc(${y} - 60px)`, overflow: "visible",
          filter: `drop-shadow(0 0 ${8 + 10 * a.pulse}px ${color})` }}>
          <rect x={0} y={48} width={sw} height={24} rx={6} fill={color} />
          {a.head > 0 && <polygon points={`${W * 0.78},${60 - 50 * a.head} ${W * 0.78 + 70 * a.head},60 ${W * 0.78},${60 + 50 * a.head}`} fill={color} />}
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** Microsleep vignette blur (rule vignette-blackout-drift): when the line describes losing focus for a moment (a
 * microsleep at the wheel, fainting, a blackout), a circular black mask feathers in from the borders over 15 frames
 * from `at` while the picture (`children`) slips out of focus, leaving a small blurred hole; on `wake` it snaps open
 * again in 4 frames. Put a low muffled sfx on `at` and a sharp one on `wake`. DOM. */
export const VignetteBlackout: React.FC<{ children: React.ReactNode; at: number; wake?: number; dur?: number; f?: number }> = ({ children, at, wake, dur = 15, f }) => {
  const frame = useF(f);
  const s = blackoutState(frame, at, dur, wake);
  const hole = Math.max(1, s.hole);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: s.blur > 0.05 ? `blur(${s.blur}px)` : undefined }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(0,0,0,0) ${hole * 0.55}%, rgba(0,0,0,0.92) ${hole}%, #000 ${hole * 1.25 + 4}%)` }} />
    </AbsoluteFill>
  );
};
