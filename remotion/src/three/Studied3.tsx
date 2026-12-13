// Study-rule pieces for the 3D kit (2026-12-11): from the studies of "Why Train Cars Don't Just Use Chains" (green
// solution overlay) and "How a Normal Basement Becomes the President's Bunker" (measurement callouts, the ground
// cross-section built up wall by wall, the camera pushing past the cut face, threats answered by upgrades), for How
// Tech Works, Disaster Desk and Kaise Chalta Hai. Each is a pure function of the frame (`f`, default the Sequence's),
// wraps the video's own models where it can and types no figures: any words or measurements come in as props.
import { Line } from "@react-three/drei";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { add3, glowTexture, lerp3, rnd, TECH, type V3 } from "./core";
import { Cutaway } from "./Cutaway";
import { Label3D } from "./Label3D";
import { mat } from "./Proc";
import { depthZoom, dimensionState, dropY, escalation, greenK, sectionBlocks, threatPan, threatState } from "./studied3Geo";

export { depthZoom, dimensionState, dropY, escalation, greenK, sectionBlocks, threatPan, threatState };

const useF = (f?: number) => { const own = useCurrentFrame(); return f ?? own; };
const GREEN = "#39ff6a", RED = "#ff4a3d";

type Base = { color?: THREE.Color; emissive?: THREE.Color; ei: number };

/** Green solution overlay (rule solution-green-highlight): when the line names the fix or the new component, the
 * wrapped parts (the video's own model as children) take a semi-transparent bright green tint with a green glow
 * for 1.5 s from that word (`at`, `hold` frames), then return to their own colours. An optional `label` (from
 * params) points at `anchor`. Use to pull the eye to the part that solves the problem. */
export const GreenHighlight: React.FC<{
  children: React.ReactNode;
  at: number;
  hold?: number;
  color?: string;
  /** how far the surface colour moves to green at full (0..1; the part still shows through) */
  tint?: number;
  anchor?: V3;
  offset?: V3;
  label?: string;
  px?: number;
  f?: number;
}> = ({ children, at, hold = 45, color = GREEN, tint = 0.6, anchor = [0, 0, 0], offset = [0.7, 0.6, 0], label, px = 46, f }) => {
  const frame = useF(f);
  const k = greenK(frame, at, hold);
  const col = useMemo(() => new THREE.Color(color), [color]);
  const root = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    root.current?.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || o.userData.noFade) return;
      const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((m) => {
        if (m.userData.greenOwner === mesh.uuid) return m;
        const c = m.clone() as THREE.MeshStandardMaterial;
        c.userData = { ...m.userData, greenOwner: mesh.uuid, greenBase: { color: c.color?.clone(), emissive: c.emissive?.clone(), ei: c.emissiveIntensity ?? 0 } as Base };
        return c;
      });
      mesh.material = Array.isArray(mesh.material) ? mats : mats[0]!;
      for (const m of mats as THREE.MeshStandardMaterial[]) {
        const b = m.userData.greenBase as Base;
        if (m.color && b.color) m.color.copy(b.color).lerp(col, k * tint);
        if (m.emissive && b.emissive) {
          m.emissive.copy(b.emissive).lerp(col, k);
          m.emissiveIntensity = b.ei + (0.9 - b.ei) * k;
        }
      }
    });
  });
  return (
    <group>
      <group ref={root}>{children}</group>
      {label && k > 0 && <Label3D at={anchor} offset={offset} text={label} color={color} start={at} end={at + hold} px={px} />}
    </group>
  );
};

const Arrowhead: React.FC<{ at: V3; dir: V3; size: number; color: string; opacity: number }> = ({ at, dir, size, color, opacity }) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize()), [dir[0], dir[1], dir[2]]);
  if (size <= 0) return null;
  return (
    <mesh position={at} quaternion={q} scale={size} renderOrder={22} userData={{ noClip: true, noFade: true }}>
      <coneGeometry args={[0.45, 1, 16]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} depthTest={false} toneMapped={false} />
    </mesh>
  );
};

/** Measurement callout (rules callout-dimension-pop, dimension-text-callout): when the line says a measurement,
 * a dimension line with arrowheads at both ends draws out from its middle between two points on the model (`a`,
 * `b`), with short witness lines back to the surface (`lift` moves the line off it), and a bold text card pops
 * beside it with the measurement (`text`, and `sub`, from params or a figure placeholder: never typed). Drawn on
 * top of the model so it reads on any surface. `at` is the measurement's spoken word; `end` fades it. */
export const DimensionCallout: React.FC<{
  a: V3;
  b: V3;
  at: number;
  end?: number;
  text: string;
  sub?: string;
  lift?: V3;
  /** where the card sits from the line's middle */
  offset?: V3;
  color?: string;
  arrow?: number;
  px?: number;
  f?: number;
}> = ({ a, b, at, end, text, sub, lift = [0, 0, 0], offset = [0.5, 0.5, 0], color = TECH.amber, arrow = 0.12, px = 52, f }) => {
  const frame = useF(f);
  const s = dimensionState(frame, at, end);
  if (frame < at || s.alpha <= 0) return null;
  const A = add3(a, lift), B = add3(b, lift), mid = lerp3(A, B, 0.5);
  const pa = lerp3(mid, A, s.draw), pb = lerp3(mid, B, s.draw);
  const dir: V3 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
  const back: V3 = [-dir[0], -dir[1], -dir[2]];
  const tip = (p: V3, d: V3): V3 => { const l = Math.hypot(...d) || 1; return add3(p, [(-d[0] / l) * arrow * 0.5, (-d[1] / l) * arrow * 0.5, (-d[2] / l) * arrow * 0.5]); };
  const line = { color, transparent: true, opacity: s.alpha, depthTest: false, renderOrder: 21, userData: { noClip: true, noFade: true } };
  const lifted = Math.hypot(...lift) > 1e-6;
  return (
    <group userData={{ noClip: true }}>
      <Line points={[pa, pb]} lineWidth={5} {...line} />
      {lifted && <Line points={[a, A]} lineWidth={2.5} {...line} opacity={0.7 * s.alpha * s.draw} />}
      {lifted && <Line points={[b, B]} lineWidth={2.5} {...line} opacity={0.7 * s.alpha * s.draw} />}
      <Arrowhead at={tip(A, back)} dir={back} size={arrow * s.pop} color={color} opacity={s.alpha} />
      <Arrowhead at={tip(B, dir)} dir={dir} size={arrow * s.pop} color={color} opacity={s.alpha} />
      <Label3D at={mid} offset={offset} text={text} sub={sub} color={color} start={at + 4} end={end} px={px} />
    </group>
  );
};

/** Drop in: the wrapped part (a wall, a slab, a blast door) hangs `height` above its place, unseen, until its word
 * (`at`), then falls straight down onto it with one small bounce and a puff of dust where it lands. The building
 * block of CutawayAssembly and ThreatResponse; use alone for any structural addition that arrives on a word. */
export const DropIn: React.FC<{ children: React.ReactNode; at: number; height?: number; dur?: number; dust?: V3; f?: number }> = ({ children, at, height = 3, dur = 12, dust, f }) => {
  const frame = useF(f);
  const d = dropY(frame, at, height, dur);
  if (!d.shown) return null;
  return (
    <group>
      <group position={[0, d.y, 0]}>{children}</group>
      {dust && d.landed > 0 && (
        <sprite position={dust} scale={[1.6 * (1.4 - d.landed), 0.5 * (1.4 - d.landed), 1]} renderOrder={15} userData={{ noClip: true, noFade: true }}>
          <spriteMaterial map={glowTexture()} color="#d8c7a8" transparent opacity={0.55 * d.landed} depthWrite={false} />
        </sprite>
      )}
    </group>
  );
};

export type SectionPart = { pos: V3; size: V3; at: number; color?: string; height?: number };

const SOIL = ["#7a5a3a", "#8d6a45", "#6b5340", "#5a4a3e", "#4a4038"];

/** Cutaway architectural assembly (rules 3d-cutaway-building-assembly, cross-section-zoom-reveal): a block of
 * ground cut open on its front face (z = 0, ground level y = 0): grass on top, soil strata down to `layers` depths
 * and a dug-out room (`pit`, [x0, x1, yTop, yBottom]) where the structure goes. Each of `parts` (walls, slabs as
 * boxes) drops in vertically on its own word while the camera stays fixed on the section; `children` are the
 * video's own rooms and props. With `reveal` the section is sliced open from ground level downward (`at`, over
 * `dur` frames): pair it with a `depthZoom` pull back for the zoom reveal of a new underground room. */
export const CutawayAssembly: React.FC<{
  w?: number;
  d?: number;
  layers?: number[];
  pit?: [number, number, number, number];
  pitDepth?: number;
  parts?: SectionPart[];
  wall?: string;
  reveal?: { at: number; dur?: number };
  children?: React.ReactNode;
  f?: number;
}> = ({ w = 8, d = 3, layers = [0.6, 1.6, 2.8, 4], pit, pitDepth = 1.4, parts = [], wall = "#c9ccd2", reveal, children, f }) => {
  const frame = useF(f);
  const boxes = useMemo(() => sectionBlocks(w, d, layers, pit, pitDepth), [w, d, pitDepth, layers.join(","), pit?.join(",")]);
  const bottom = layers[layers.length - 1] ?? 4;
  const body = (
    <group>
      {boxes.map((b, i) => (
        <mesh key={i} position={b.pos} material={mat("clay", SOIL[b.layer % SOIL.length])} receiveShadow castShadow>
          <boxGeometry args={b.size} />
        </mesh>
      ))}
      {parts.map((p, i) => (
        <DropIn key={i} at={p.at} height={p.height ?? 3} dust={[p.pos[0], p.pos[1] - p.size[1] / 2, p.pos[2] + p.size[2] / 2 + 0.05]} f={frame}>
          <mesh position={p.pos} material={mat("clay", p.color ?? wall)} castShadow receiveShadow><boxGeometry args={p.size} /></mesh>
        </DropIn>
      ))}
      {children}
    </group>
  );
  return (
    <group>
      <mesh position={[0, 0.04, -d / 2]} material={mat("clay", "#5f9e4a")} receiveShadow><boxGeometry args={[w, 0.08, d]} /></mesh>
      {reveal ? <Cutaway normal={[0, 1, 0]} from={0.001} to={bottom + 0.01} start={reveal.at} dur={reveal.dur ?? 40} cap="#3a3029">{body}</Cutaway> : body}
    </group>
  );
};

export type Threat = "bomb" | "gas" | "drone";
export type Round = { threat: Threat; at: number; dur?: number; fix?: React.ReactNode; fixAt?: number; threatLabel?: string; fixLabel?: string };

const ThreatModel: React.FC<{ kind: Threat; target: V3; at: number; dur: number; seed: string; frame: number; size: number }> = ({ kind, target, at, dur, seed, frame, size }) => {
  const s = threatState(frame, at, dur);
  const flash = s.flash > 0 && kind !== "gas" && (
    <group position={target} userData={{ noClip: true, noFade: true }}>
      <sprite scale={size * (0.6 + 3 * (1 - s.flash))} renderOrder={16}>
        <spriteMaterial map={glowTexture()} color="#ffb347" transparent opacity={s.flash} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={size * (0.3 + 2.4 * (1 - s.flash))}>
        <ringGeometry args={[0.8, 1, 48]} />
        <meshBasicMaterial color="#ffd27a" transparent opacity={s.flash * 0.8} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
  if (kind === "gas") {
    if (frame < at || frame > at + dur + 30) return null;
    const fade = 1 - Math.max(0, (frame - at - dur) / 30);
    return (
      <group userData={{ noFade: true }}>
        {Array.from({ length: 14 }, (_, i) => {
          const u = Math.min(1, s.t * 1.1 + rnd(seed, i) * 0.1);
          const p: V3 = [target[0] - 2.5 + u * 2.5 + (rnd(seed, i + 30) - 0.5) * 1.6, target[1] + 0.3 + rnd(seed, i + 60) * 0.8, target[2] + (rnd(seed, i + 90) - 0.5) * 1.2];
          return (
            <mesh key={i} position={p} scale={size * (0.2 + 0.45 * u)}>
              <sphereGeometry args={[1, 14, 10]} />
              <meshStandardMaterial color="#c7e04a" emissive="#9cc22a" emissiveIntensity={0.5} transparent opacity={0.3 * fade} depthWrite={false} />
            </mesh>
          );
        })}
      </group>
    );
  }
  const from: V3 = kind === "bomb" ? add3(target, [0.4, 6, 0]) : add3(target, [-5, 2.6, 0.6]);
  const p = lerp3(from, target, s.t);
  const arc = kind === "drone" ? Math.sin(s.t * Math.PI) * 0.8 : 0;
  return (
    <group>
      {s.on && kind === "bomb" && (
        <group position={p} rotation={[0, 0, 0.07]} scale={size}>
          <mesh material={mat("blackPlastic", "#2c3038")} castShadow><capsuleGeometry args={[0.16, 0.5, 8, 16]} /></mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[0, 0.42, 0]} rotation={[0, (i * Math.PI) / 2, 0]} material={mat("blackPlastic", "#3a3f48")}><boxGeometry args={[0.02, 0.18, 0.34]} /></mesh>
          ))}
        </group>
      )}
      {s.on && kind === "drone" && (
        <group position={[p[0], p[1] + arc, p[2]]} rotation={[0, 0, -0.25 * (1 - s.t)]} scale={size}>
          <mesh material={mat("blackPlastic", "#30343d")} castShadow><boxGeometry args={[0.32, 0.1, 0.32]} /></mesh>
          <mesh position={[0, 0.02, 0]} material={mat("white", RED, { emissive: RED, emissiveIntensity: 1.5 })}><sphereGeometry args={[0.04, 10, 8]} /></mesh>
          {([[1, 1], [1, -1], [-1, 1], [-1, -1]] as const).map(([x, z], i) => (
            <group key={i} position={[x * 0.26, 0.06, z * 0.26]}>
              <mesh material={mat("blackPlastic", "#30343d")}><cylinderGeometry args={[0.025, 0.025, 0.06, 8]} /></mesh>
              <mesh position={[0, 0.04, 0]} rotation={[0, frame * 1.7 + i, 0]}>
                <boxGeometry args={[0.32, 0.008, 0.04]} />
                <meshStandardMaterial color="#9aa3b2" transparent opacity={0.55} />
              </mesh>
            </group>
          ))}
        </group>
      )}
      {flash}
    </group>
  );
};

/** Threat and response (rules action-reaction-cut, problem-solution-escalation): for each round a threat hits
 * `target` (the surface above the structure): a `bomb` falls from the sky and flashes, a `drone` swoops in and
 * strikes, `gas` rolls in as a yellow-green cloud; right after impact (or on `fixAt`, the upgrade's word) the
 * round's `fix` (the structural upgrade, the video's own model) drops into place. Rounds in order make the
 * escalating loop (threat, upgrade, bigger threat, bigger upgrade, about every 3 s: `escalation` gives a schedule
 * when the line has no word moments). Optional red `threatLabel` and green `fixLabel` come from params; `size`
 * scales the threat models to the scene. */
export const ThreatResponse: React.FC<{ rounds: Round[]; target: V3; size?: number; children?: React.ReactNode; px?: number; f?: number }> = ({ rounds, target, size = 1, children, px = 46, f }) => {
  const frame = useF(f);
  return (
    <group>
      {children}
      {rounds.map((r, i) => {
        const dur = r.dur ?? (r.threat === "gas" ? 30 : 24);
        const fixAt = r.fixAt ?? r.at + dur + 2;
        const next = rounds[i + 1]?.at;
        return (
          <group key={i}>
            <ThreatModel kind={r.threat} target={target} at={r.at} dur={dur} seed={`threat${i}`} frame={frame} size={size} />
            {r.threatLabel && <Label3D at={add3(target, [0, 0.4, 0])} offset={[-0.9, 1.2, 0]} text={r.threatLabel} color={RED} start={r.at} end={fixAt} px={px} />}
            {r.fix && <DropIn at={fixAt} f={frame}>{r.fix}</DropIn>}
            {r.fixLabel && <Label3D at={add3(target, [0, -0.6, 0])} offset={[0.9, -0.6, 0]} text={r.fixLabel} color={GREEN} start={fixAt + 6} end={next} px={px} />}
          </group>
        );
      })}
    </group>
  );
};

/** Cross-section depth zoom and problem → solution pan (rules cross-section-pan-zoom, problem-solution-camera-pan,
 * and the camera of cross-section-zoom-reveal): Camera3D keys from the beat's word moments. `depthZoom` pushes past
 * the cut face down to each stop (or pulls back for a reveal); `threatPan` pans up to the threat in the sky, then
 * back down to the underground response. Both glide on the word and park between, like wordCamera. */
/** Problem → solution vertical pan as a named camera piece (same keys as `threatPan`): frame the underground
 * response, pan up to the threat in the sky on its word, hold, and pan back down to the response on its word.
 * Splice the returned Camera3D keys into the shot list: `ThreatPan(up, down, under, sky, d)`. */
export const ThreatPan = threatPan;

export const SECTION_CAMERAS = { depthZoom, threatPan, escalation } as const;
