// Metaphors on hardware (study rules, 2026-12-04): a metal data plaque that snaps onto a model, a string
// that ties one part to another and bounces, and a process (boiling, current) simulated on a surface.
// Every text is a prop (figures come from params.fig, formatted by Python); every pose a pure function of
// the frame, randomness seeded.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Easing, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { clamp01, cue, glowTexture, lerp, rnd, TECH, useFontReady, type V3 } from "./core";

// ---------------------------------------------------------------------- DataPlaque

// Poppins is loaded by ../design/fonts (imported by Root); importing it here would load fonts in tests
const FONT = "Poppins";
const METALS = { steel: ["#9aa2ad", "#23272e"], gold: ["#c9a24a", "#3a2a08"], copper: ["#c27a48", "#3a1c0c"] } as const;

function plaqueCanvas(lines: { text: string; px: number }[], base: string, ink: string, bump: boolean): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = Math.ceil(lines.reduce((h, l) => h + l.px * 1.2, 90));
  const g = c.getContext("2d")!;
  g.fillStyle = bump ? "#000" : base;
  g.fillRect(0, 0, c.width, c.height);
  if (!bump) for (let i = 0; i < 260; i++) { // brushed streaks
    g.fillStyle = `rgba(${rnd("brush", i) < 0.5 ? "255,255,255" : "0,0,0"},${0.04 + rnd("brush", i + 999) * 0.06})`;
    g.fillRect(0, rnd("brushy", i) * c.height, c.width, 1 + rnd("brushw", i) * 2);
  }
  g.strokeStyle = bump ? "#fff" : "rgba(255,255,255,0.35)";
  g.lineWidth = 10;
  g.strokeRect(18, 18, c.width - 36, c.height - 36);
  g.textAlign = "center";
  g.textBaseline = "top";
  let y = 45;
  for (const l of lines) {
    g.font = `800 ${l.px}px ${FONT}`;
    const fit = Math.min(1, (c.width - 120) / g.measureText(l.text).width);
    g.font = `800 ${Math.floor(l.px * fit)}px ${FONT}`;
    if (bump) { g.filter = "blur(4px)"; g.fillStyle = "#fff"; g.fillText(l.text, 512, y); g.filter = "none"; }
    else {
      g.fillStyle = "rgba(0,0,0,0.6)"; g.fillText(l.text, 515, y + 4);       // the raised letters' shadow
      g.fillStyle = "rgba(255,255,255,0.75)"; g.fillText(l.text, 510, y - 2); // their lit top edge
      g.fillStyle = ink; g.fillText(l.text, 512, y);
    }
    y += l.px * 1.2;
  }
  return c;
}

/** Hardware data plaque: an embossed metallic label (raised letters on brushed metal) that snaps onto the
 * 3D model, e.g. a drive bay, on the word that names it, with a click and a sheen sweeping across. Use when
 * presenting monetary statistics or lawsuit fines on the hardware. `text` is the figure from params.fig. */
export const DataPlaque: React.FC<{
  // where it sits on the model, and its turn (its face looks along local +z)
  at: V3;
  rotation?: V3;
  text: string;
  caption?: string;
  // width in world units
  width?: number;
  start: number;
  end?: number;
  metal?: keyof typeof METALS;
}> = ({ at, rotation = [0, 0, 0], text, caption, width = 1.4, start, end, metal = "steel" }) => {
  const frame = useCurrentFrame();
  const ready = useFontReady(800);
  const [base, ink] = METALS[metal];
  const lines = caption ? [{ text, px: 150 }, { text: caption, px: 64 }] : [{ text, px: 160 }];
  const key = `${text}|${caption ?? ""}|${metal}|${ready}`;
  const tex = useMemo(() => {
    const map = new THREE.CanvasTexture(plaqueCanvas(lines, base, ink, false));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return { map, bump: new THREE.CanvasTexture(plaqueCanvas(lines, base, ink, true)), aspect: map.image.height / map.image.width };
  }, [key]);
  const material = useMemo(() => new THREE.MeshPhysicalMaterial({ map: tex.map, bumpMap: tex.bump, bumpScale: 6, metalness: 0.85, roughness: 0.34, clearcoat: 0.4 }), [tex]);
  if (frame < start) return null;
  const k = cue(frame, start, 9, Easing.out(Easing.back(2.2)));
  const out = end === undefined ? 0 : cue(frame, end - 8, 8);
  const h = width * tex.aspect, sweep = clamp01((frame - start - 9) / 12);
  return (
    <group position={at} rotation={rotation}>
      <group position={[0, 0, (1 - k) * 0.9 + out * 0.4]} rotation-z={(1 - k) * 0.35} scale={(0.6 + 0.4 * k) * (1 - out)} visible={out < 1}>
        <mesh castShadow>
          <boxGeometry args={[width + 0.06, h + 0.06, 0.04]} />
          <meshPhysicalMaterial color={base} metalness={0.9} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.021]} material={material}><planeGeometry args={[width, h]} /></mesh>
        {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => (
          <mesh key={`${sx}${sy}`} position={[sx * (width / 2 - 0.05), sy * (h / 2 - 0.05), 0.03]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.025, 0.025, 0.02, 12]} /><meshStandardMaterial color="#d8dde4" metalness={1} roughness={0.25} />
          </mesh>)))}
        {sweep > 0 && sweep < 1 && (
          <mesh position={[lerp(-width / 2, width / 2, sweep), 0, 0.03]} rotation-z={0.35} userData={{ noClip: true }}>
            <planeGeometry args={[width * 0.08, h * 1.05]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.5 * Math.sin(sweep * Math.PI)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </mesh>
        )}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------- StringTie

// A damped spring wobble that starts at `at` (1 → 0 with a few swings); 0 before it.
export function elastic(frame: number, at: number, fps: number, freq = 2.2, damp = 3): number {
  const t = (frame - at) / fps;
  return t < 0 ? 0 : Math.exp(-damp * t) * Math.cos(2 * Math.PI * freq * t);
}

let fibreTex: THREE.CanvasTexture | null = null;
function fibre(): THREE.CanvasTexture {
  if (fibreTex) return fibreTex;
  const c = document.createElement("canvas");
  c.width = 64; c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#bbb"; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = "#ffffff"; g.lineWidth = 7;
  for (let i = -64; i < 128; i += 21) { g.beginPath(); g.moveTo(i, 64); g.lineTo(i + 64, 0); g.stroke(); } // twisted plies
  fibreTex = new THREE.CanvasTexture(c);
  fibreTex.wrapS = fibreTex.wrapT = THREE.RepeatWrapping;
  return fibreTex;
}

/** Physical string metaphor: a realistic twisted 3D string that ties one component (e.g. a CPU) to another
 * (the PC chassis), drawing out from `from` to `to`, then settling with an elastic bounce; each `tugs` frame
 * yanks it taut and it springs back. Use when describing exclusivity payments or deals that bind companies. */
export const StringTie: React.FC<{
  from: V3;
  to: V3;
  start: number;
  // frames it takes to reach the far part
  draw?: number;
  // resting sag as a share of its length
  slack?: number;
  bounce?: number;
  tugs?: number[];
  radius?: number;
  color?: string;
}> = ({ from, to, start, draw = 14, slack = 0.12, bounce = 1, tugs = [], radius = 0.025, color = "#d8303a" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), L = a.distanceTo(b);
  const k = cue(frame, start, draw, Easing.out(Easing.cubic));
  const attached = start + draw;
  const wobble = 1 + bounce * elastic(frame, attached, fps) - tugs.reduce((s, t) => s + 0.9 * elastic(frame, t, fps, 2.6, 2.5), 0);
  const sag = Math.max(0.01, slack * L * (frame < attached ? 1.6 : wobble));
  const geo = useMemo(() => {
    if (k <= 0) return null;
    const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -2 * sag, 0));
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const pts = Array.from({ length: 41 }, (_, i) => curve.getPoint((i / 40) * k));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, radius, 8);
  }, [k, Math.round(sag * 2000), from.join(), to.join(), radius]);
  useLayoutEffect(() => () => geo?.dispose(), [geo]);
  const tex = useMemo(() => { const t = fibre().clone(); t.repeat.set(Math.max(1, L * 18), 1); t.needsUpdate = true; return t; }, [L]);
  if (!geo) return null;
  return (
    <group>
      <mesh geometry={geo} castShadow><meshStandardMaterial color={color} map={tex} roughness={0.85} /></mesh>
      <mesh position={from}><sphereGeometry args={[radius * 2.2, 12, 10]} /><meshStandardMaterial color={color} roughness={0.85} /></mesh>
      {k >= 1 && <mesh position={to}><sphereGeometry args={[radius * 2.2, 12, 10]} /><meshStandardMaterial color={color} roughness={0.85} /></mesh>}
    </group>
  );
};

// ---------------------------------------------------------------------- ProcessSim

export type LevelCue = { f: number; k: number };
// The level at `frame` from word cues: each cue eases the level to its `k` over `ease` frames.
export function cueLevel(cues: LevelCue[], frame: number, ease = 8): number {
  return [...cues].sort((x, y) => x.f - y.f).reduce((v, c) => lerp(v, c.k, cue(frame, c.f, ease)), 0);
}

/** Literal process simulation: a functional state drawn as it happens. `kind="boil"`: a liquid surface
 * displaced by bursting bubbles, bubbles rising from below, steam above. `kind="current"`: voltage
 * transmission along a wire `path`, charge particles streaming and the wire's surface bulging where they
 * pass. The particle emitters and the surface displacement follow `cues` (level 0..1 on spoken words). */
export const ProcessSim: React.FC<{
  kind: "boil" | "current";
  cues: LevelCue[];
  // boil: the surface's radius and the liquid's depth below it
  radius?: number;
  depth?: number;
  // current: the wire's path and thickness
  path?: V3[];
  wire?: number;
  color?: string;
  count?: number;
  seed?: string;
}> = ({ kind, cues, radius = 1, depth = 0.8, path = [[-2, 0, 0], [2, 0, 0]], wire = 0.06, color, count = 28, seed = "process" }) => {
  const frame = useCurrentFrame();
  const k = cueLevel(cues, frame);
  const mesh = useRef<THREE.Mesh>(null);
  const boil = kind === "boil";
  const curve = useMemo(() => new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p))), [JSON.stringify(path)]);
  const geo = useMemo(() => (boil ? new THREE.RingGeometry(0.0001, radius, 72, 22) : new THREE.TubeGeometry(curve, 160, wire, 12)), [boil, radius, curve, wire]);
  const base = useMemo(() => ({ p: Float32Array.from(geo.attributes.position!.array), n: Float32Array.from(geo.attributes.normal!.array) }), [geo]);
  // the travelled phase of the current: the sum of the level over the frames so far (pure in the frame)
  let phase = 0;
  if (!boil) for (let f = 0; f <= frame; f++) phase += cueLevel(cues, f) * 0.012;
  const bub = Array.from({ length: count }, (_, j) => {
    const P = 18 + rnd(seed, j) * 26, u = ((frame + rnd(seed, j + 100) * P) % P) / P;
    const r = Math.sqrt(rnd(seed, j + 200)) * radius * 0.85, a = rnd(seed, j + 300) * Math.PI * 2;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, u, on: rnd(seed, j + 400) < k };
  });
  useLayoutEffect(() => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let v = 0; v < pos.count; v++) {
      let h = 0;
      if (boil) {
        const x = base.p[v * 3]!, y = base.p[v * 3 + 1]!;
        h = k * 0.012 * Math.sin(x * 9 + frame * 0.3) * Math.cos(y * 8 - frame * 0.25);
        for (const b of bub) if (b.on && b.u > 0.78) h += 0.06 * radius * Math.sin(((b.u - 0.78) / 0.22) * Math.PI) * Math.exp(-((x - b.x) ** 2 + (y - b.y) ** 2) / (0.012 * radius * radius));
        pos.setXYZ(v, x, y, h);
      } else {
        const u = Math.floor(v / 13) / 160;
        for (let j = 0; j < 4; j++) h += Math.exp(-((((((u - phase - j / 4) % 1) + 1.5) % 1 - 0.5) / 0.03) ** 2));
        h *= wire * 0.6 * k;
        pos.setXYZ(v, base.p[v * 3]! + base.n[v * 3]! * h, base.p[v * 3 + 1]! + base.n[v * 3 + 1]! * h, base.p[v * 3 + 2]! + base.n[v * 3 + 2]! * h);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });
  const hot = color ?? (boil ? "#ff7a2e" : TECH.cyan);
  if (boil) return (
    <group>
      <mesh ref={mesh} geometry={geo} rotation-x={-Math.PI / 2}>
        <meshPhysicalMaterial color="#3d8fd6" roughness={0.08} clearcoat={1} emissive={hot} emissiveIntensity={k * 0.25} />
      </mesh>
      {bub.map((b, j) => b.on && b.u < 0.8 && (
        <mesh key={j} position={[b.x + Math.sin(frame * 0.4 + j) * 0.02, -depth + (b.u / 0.8) * depth, -b.y]} scale={0.02 + b.u * 0.05}>
          <sphereGeometry args={[1, 10, 8]} /><meshPhysicalMaterial color="#e6f6ff" transparent opacity={0.55} roughness={0.05} />
        </mesh>
      ))}
      {bub.slice(0, 12).map((b, j) => {
        const s = ((frame * 0.6 + j * 11) % 60) / 60;
        return b.on && (
          <sprite key={`s${j}`} position={[b.x * 0.8, 0.1 + s * radius * 1.4, -b.y * 0.8]} scale={0.3 + s * 0.9}>
            <spriteMaterial map={glowTexture()} color="#ffffff" transparent opacity={0.22 * k * Math.sin(s * Math.PI)} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
  return (
    <group>
      <mesh ref={mesh} geometry={geo} castShadow><meshStandardMaterial color="#d07a45" metalness={1} roughness={0.32} emissive={hot} emissiveIntensity={k * 0.15} /></mesh>
      {Array.from({ length: Math.round(count * k) }, (_, j) => {
        const p = curve.getPointAt((((phase * 1.4 + j / Math.max(1, count)) % 1) + 1) % 1);
        return (
          <sprite key={j} position={p} scale={wire * 6}>
            <spriteMaterial map={glowTexture()} color={hot} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </sprite>
        );
      })}
    </group>
  );
};
