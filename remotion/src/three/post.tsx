// The look pass, made to read like a Blender render: ambient occlusion in every contact (N8AO, no
// temporal accumulation), optional light shafts, depth of field on a focus point, bloom on bright
// (emissive) parts, a motion blur driven by the camera's own speed (a radial streak on dives, a
// directional one on pans), a faint lens fringe at the edges, AgX tone mapping, a colour grade made in
// code (grade.ts), a vignette and film grain seeded by the frame. All effects are shader passes on the
// rendered frame: deterministic, no history between frames.
//
// Per-frame values (focus point, blur) go through a small store keyed by the frame number, so a
// value written by a scene that has since unmounted is ignored rather than left stale.
import { Bloom, ChromaticAberration, DepthOfField, EffectComposer, N8AO, ToneMapping, Vignette } from "@react-three/postprocessing";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, Effect, GodRaysEffect, KernelSize, ToneMappingMode, type DepthOfFieldEffect } from "postprocessing";
import React, { createContext, useContext, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "./core";
import { GradeEffect, GrainEffect, resolveGrade, type GradeSpec } from "./grade";

type Stamp<T> = { frame: number; value: T };

export type StageStore = {
  focus: Stamp<{ at: V3; range: number }> | null;
  radial: Map<string, Stamp<number>>;
  pan: Map<string, Stamp<[number, number]>>;
};

// the store plus the stage's absolute frame: scenes live in Sequences (their useCurrentFrame is
// local), so contributions are stamped with the stage's frame, which the effect pass reads
const Ctx = createContext<{ store: StageStore; frame: number } | null>(null);
export const StageStoreProvider: React.FC<{ store: StageStore; frame: number; children: React.ReactNode }> = ({ store, frame, children }) => {
  const value = useMemo(() => ({ store, frame }), [store, frame]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};
export const newStageStore = (): StageStore => ({ focus: null, radial: new Map(), pan: new Map() });
export const useStageStore = () => useContext(Ctx)?.store ?? null;
const useStageFrame = () => useContext(Ctx)?.frame ?? -1;

/** Add a motion-blur contribution for this frame: `radial` (0..~0.3, a dive) and `pan` (screen
 * fraction per frame). Camera3D and ScaleZoom call it; a beat may too (a whip, a slam). */
export function useMotionBlur(id: string, radial: number, pan: [number, number] = [0, 0]): void {
  const store = useStageStore();
  const frame = useStageFrame();
  useLayoutEffect(() => {
    if (!store) return;
    store.radial.set(id, { frame, value: radial });
    store.pan.set(id, { frame, value: pan });
  });
}

/** Put the depth-of-field focus on a world point (sharp within `range` units of it). */
export const Focus: React.FC<{ at: V3; range?: number }> = ({ at, range = 1.5 }) => {
  const store = useStageStore();
  const frame = useStageFrame();
  useLayoutEffect(() => {
    if (store) store.focus = { frame, value: { at, range } };
  });
  return null;
};

const BLUR_FRAG = /* glsl */ `
uniform float radial;
uniform vec2 pan;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  if (radial < 0.0008 && length(pan) < 0.0008) { outputColor = inputColor; return; }
  vec4 acc = vec4(0.0);
  float wsum = 0.0;
  for (int i = 0; i < 16; i++) {
    float t = float(i) / 15.0 - 0.5;
    vec2 off = (uv - vec2(0.5)) * radial * t + pan * t;
    float w = 1.0 - abs(t) * 1.2;
    acc += texture2D(inputBuffer, uv - off) * w;
    wsum += w;
  }
  outputColor = acc / wsum;
}`;

class MotionBlurEffect extends Effect {
  constructor() {
    super("MotionBlurEffect", BLUR_FRAG, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, THREE.Uniform>([["radial", new THREE.Uniform(0)], ["pan", new THREE.Uniform(new THREE.Vector2())]]),
    });
  }
}

export type PostProps = {
  /** bloom strength (0 = off); only parts brighter than `threshold` (emissive > ~1) glow */
  bloom?: number;
  threshold?: number;
  /** depth of field: bokeh size (0 = off); focus from <Focus/>; with no focus set everything stays sharp */
  dof?: number;
  /** motion blur strength multiplier (0 = off) */
  blur?: number;
  vignette?: number;
  /** "fast" drops the costliest work: AO at half resolution, no light shafts (the stage also drops contact shadows) */
  quality?: Quality;
  /** ambient occlusion strength multiplier (N8AO; 0 = off) */
  ao?: number;
  /** tone mapping curve: AgX (default, Blender's) or the old ACES */
  toneMap?: "agx" | "aces";
  /** the colour grade after tone mapping: a preset name or values over one (grade.ts) */
  grade?: GradeSpec;
  /** lens chromatic aberration toward the edges (offset; 0 = off) */
  chroma?: number;
  /** film grain, seeded by the frame (0 = off) */
  grain?: number;
  /** light shafts from a small glowing sun at `from` (off unless set) */
  shafts?: Shafts;
};

export type Quality = "high" | "fast";
export type Shafts = { from: V3; color?: string; size?: number; strength?: number };

/** the defaults the stages share */
export const LOOK_DEFAULTS = { ao: 1, chroma: 0.0008, grain: 0.025, dof: 2.5 } as const;

/** The sun mesh and the god-rays effect it drives (made here, not with <GodRays>, which rebuilds its
 * effect on every render). */
function useShafts(shafts: Shafts | undefined, camera: THREE.Camera) {
  const color = shafts?.color ?? "#fff1d6";
  const size = shafts?.size ?? 0.6;
  const strength = shafts?.strength ?? 1;
  const mesh = useMemo(() => {
    if (!shafts) return null;
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 16),
      new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, fog: false, toneMapped: false }),
    );
    m.userData = { noClip: true, noFade: true, sun: true };
    return m;
  }, [!!shafts, color]);
  if (mesh && shafts) {
    mesh.position.set(...shafts.from);
    mesh.scale.setScalar(size);
  }
  const effect = useMemo(
    () => (mesh ? new GodRaysEffect(camera, mesh, { samples: 48, density: 0.94, decay: 0.92, weight: 0.32 * strength, exposure: 0.55, clampMax: 1, blur: true, kernelSize: KernelSize.SMALL }) : null),
    [mesh, camera, strength],
  );
  return { mesh, effect };
}

/** The composer: render → AO → shafts → DOF → bloom → motion blur → chromatic aberration → tone mapping
 * (AgX) → grade → vignette → grain. Every pass reads only this frame: no history between frames. */
export const Post: React.FC<PostProps & { store: StageStore }> = ({
  store, bloom = 0.9, threshold = 0.85, dof = 0, blur = 1, vignette = 0.45, quality = "high", ao = LOOK_DEFAULTS.ao,
  toneMap = "agx", grade, chroma = LOOK_DEFAULTS.chroma, grain = LOOK_DEFAULTS.grain, shafts,
}) => {
  const frame = useStageFrame();
  const camera = useThree((s) => s.camera);
  const fast = quality === "fast";
  const mb = useMemo(() => new MotionBlurEffect(), []);
  const gradeFx = useMemo(() => new GradeEffect(), []);
  const grainFx = useMemo(() => new GrainEffect(), []);
  const g = resolveGrade(grade);
  gradeFx.set(g);
  grainFx.set(grain, frame);
  const caOffset = useMemo(() => new THREE.Vector2(chroma, chroma), [chroma]);
  const { mesh: sunMesh, effect: rays } = useShafts(fast ? undefined : shafts, camera);
  const dofRef = useRef<DepthOfFieldEffect>(null);
  const focusAt = useMemo(() => new THREE.Vector3(), []);
  // priority 0: runs before the composer (priority 1) draws the frame
  useFrame(() => {
    let radial = 0, px = 0, py = 0;
    for (const s of store.radial.values()) if (s.frame === frame) radial += s.value;
    for (const s of store.pan.values()) if (s.frame === frame) { px += s.value[0]; py += s.value[1]; }
    mb.uniforms.get("radial")!.value = Math.min(0.35, radial * blur);
    (mb.uniforms.get("pan")!.value as THREE.Vector2).set(Math.max(-0.06, Math.min(0.06, px * blur)), Math.max(-0.06, Math.min(0.06, py * blur)));
    grainFx.set(grain, frame);
    const d = dofRef.current;
    const f = store.focus && store.focus.frame === frame ? store.focus.value : null;
    if (d) {
      if (f) {
        d.target = focusAt;
        focusAt.set(...f.at);
        d.cocMaterial.focusRange = f.range;
      } else {
        // no focus this frame: everything sharp (never a stale point from another scene)
        d.target = null;
        d.cocMaterial.focusDistance = 5;
        d.cocMaterial.focusRange = 1e4;
      }
    }
  });
  return (
    <>
      {sunMesh ? <primitive object={sunMesh} /> : null}
      <EffectComposer multisampling={4} frameBufferType={THREE.HalfFloatType}>
        {ao > 0 ? <N8AO aoRadius={0.8} distanceFalloff={1} intensity={2.5 * ao} quality={fast ? "medium" : "high"} halfRes={fast} color="#000000" /> : <></>}
        {rays ? <primitive object={rays} /> : <></>}
        {dof > 0 ? <DepthOfField ref={dofRef} focusRange={1.5} bokehScale={dof} /> : <></>}
        {bloom > 0 ? <Bloom mipmapBlur intensity={bloom} luminanceThreshold={threshold} luminanceSmoothing={0.25} radius={0.7} /> : <></>}
        <primitive object={mb} />
        {chroma > 0 ? <ChromaticAberration offset={caOffset} radialModulation modulationOffset={0.35} /> : <></>}
        <ToneMapping mode={toneMap === "aces" ? ToneMappingMode.ACES_FILMIC : ToneMappingMode.AGX} />
        <primitive object={gradeFx} />
        {vignette > 0 ? <Vignette eskil={false} offset={0.3} darkness={vignette} /> : <></>}
        {grain > 0 ? <primitive object={grainFx} /> : <></>}
      </EffectComposer>
    </>
  );
};
