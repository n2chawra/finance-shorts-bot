// A daylight stage for the realistic 3D sample (labs only; no channel uses it). A physical sky, a
// warm sun with soft shadows, image lighting baked from that same sky, ambient occlusion in every
// corner (N8AO), contact-hardening soft shadows (../pcss.ts), AgX tone mapping with a code-made day grade,
// a faint lens fringe, film grain seeded by the frame, a light vignette. No neon rims, no bloom, no black void.
import { Environment, Lightformer } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { ChromaticAberration, DepthOfField, EffectComposer, N8AO, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ThreeCanvas } from "@remotion/three";
import { ToneMappingMode } from "postprocessing";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { KitThemeContext, useKitTheme } from "../../design/channelTheme";
import { GradeEffect, GrainEffect, resolveGrade, type GradeSpec } from "../grade";
import { pcssRadius } from "../pcss";

export type V3 = [number, number, number];

// the sun low-ish from behind-left of the usual camera side: shadows fall toward the viewer and every
// form gets a lit edge and a shaded side
const SUN: V3 = [-22, 21, -8];

/** a painted sky: deep blue overhead to a hazy pale blue at the horizon, a soft warm glow toward the
 * sun; no fog, no tone-mapping tricks (drei's Sky needs renderer tone mapping the effect pass skips) */
const skyTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas");
    c.width = 16; c.height = 512;
    const g = c.getContext("2d")!;
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, "#1f63b4");
    grd.addColorStop(0.32, "#4a8dd2");
    grd.addColorStop(0.46, "#93c0e8");
    grd.addColorStop(0.5, "#dfe9ef");
    grd.addColorStop(0.53, "#c9b89a");
    grd.addColorStop(1, "#8a7458");
    g.fillStyle = grd; g.fillRect(0, 0, 16, 512);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();
export const SkyDome: React.FC = () => (
  <mesh scale={300} userData={{ sky: true }}>
    <sphereGeometry args={[1, 48, 32]} />
    <meshBasicMaterial map={skyTex()} side={THREE.BackSide} fog={false} toneMapped={false} />
  </mesh>
);

const FogSetup: React.FC<{ color: string; near: number; far: number }> = ({ color, near, far }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.fog = new THREE.Fog(color, near, far);
  }, [scene, color, near, far]);
  return null;
};

/** the exposure into the tone curve (the effect pass reads the renderer's) */
const DayExposure: React.FC<{ value: number }> = ({ value }) => {
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    gl.toneMappingExposure = value;
  }, [gl, value]);
  return null;
};

/** aims the sun (and its shadow box) at a point: a light's target has to be in the scene */
const Sun: React.FC<{ at: V3 }> = ({ at }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const sun = scene.getObjectByName("sun") as THREE.DirectionalLight | undefined;
    if (!sun) return;
    sun.target.position.set(...at);
    if (!sun.target.parent) scene.add(sun.target);
    sun.target.updateMatrixWorld();
  });
  return null;
};

export const DayStage: React.FC<{
  children: React.ReactNode;
  overlay?: React.ReactNode;
  /** half-size of the sun's shadow box around `shadowAt` */
  shadowBox?: number;
  shadowAt?: V3;
  fog?: { near: number; far: number };
  /** underground: no sky, a dim cool fill (the cut face lit like a museum section) */
  under?: boolean;
  ao?: number;
  /** fog colour (default the hazy sky); a dark one makes a deep shaft fall to black */
  fogColor?: string;
  /** a lens focus point: close shots soften what is in front of and behind it */
  focus?: V3 | null;
  bokeh?: number;
  /** canvas size (an inset); default the composition's */
  size?: [number, number];
  /** the sun's direction for this video (each video its own light); default low behind-left */
  sun?: V3;
  /** "fast": AO at half resolution and fewer samples */
  quality?: "high" | "fast";
  /** contact-hardening soft shadows: penumbra size (0 = the old soft filter) */
  softShadows?: number;
  /** tone mapping curve and exposure into it */
  toneMap?: "agx" | "aces";
  exposure?: number;
  /** colour grade (grade.ts); default "day" */
  grade?: GradeSpec;
  /** lens chromatic aberration at the edges (0 = off) */
  chroma?: number;
  /** film grain seeded by the frame (0 = off) */
  grain?: number;
  /** darkened corners (0 = off); light since 2026-12-27, a strong one greyed the sky on a phone */
  vignette?: number;
}> = ({ children, overlay, shadowBox = 6, shadowAt = [0, 0, 0], fog = { near: 25, far: 90 }, under = false, ao = 1, fogColor, focus = null, bokeh = 3, size, sun = SUN,
  quality = "high", softShadows = 18, toneMap = "agx", exposure, grade = "day", chroma = 0.0007, grain = 0.03, vignette = 0.24 }) => {
  const cfg = useVideoConfig();
  const [width, height] = size ?? [cfg.width, cfg.height];
  const frame = useCurrentFrame();
  const theme = useKitTheme();   // carried into the canvas for the labels (design/channelTheme.ts)
  const fast = quality === "fast";
  // AgX is flatter and darker than ACES (three's ACES scales by 1/0.6): more light in, the grade lifts contrast
  const exp = exposure ?? (toneMap === "aces" ? 1 : 1.35);
  const gradeFx = useMemo(() => new GradeEffect(), []);
  const grainFx = useMemo(() => new GrainEffect(), []);
  gradeFx.set(resolveGrade(grade, "day"));
  grainFx.set(grain, frame);
  const caOffset = useMemo(() => new THREE.Vector2(chroma, chroma), [chroma]);
  const sunPos: V3 = [shadowAt[0] + sun[0] * 0.4, shadowAt[1] + sun[1] * 0.4, shadowAt[2] + sun[2] * 0.4];
  return (
    <AbsoluteFill style={{ background: "#9cc3e6" }}>
      <ThreeCanvas
        width={width} height={height} dpr={1} shadows="soft"
        gl={{ antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance", stencil: false }}
        camera={{ position: [0, 2, 8], fov: 35, near: 0.05, far: 600 }}
        onCreated={({ gl }) => {
          gl.localClippingEnabled = true;
          gl.toneMapping = THREE.NoToneMapping;
          gl.toneMappingExposure = exp;
        }}
      >
        <DayExposure value={exp} />
        <FogSetup color={fogColor ?? (under ? "#2a2520" : "#d3dde3")} near={fog.near} far={fog.far} />
        {!under && <SkyDome />}
        {under && <color attach="background" args={["#1d1a17"]} />}
        <hemisphereLight args={[under ? "#d9e4f2" : "#cfe3ff", under ? "#3b2e22" : "#8a6f4e", under ? 0.9 : 0.42]} />
        <Sun at={shadowAt} />
        <directionalLight
          name="sun" position={sunPos} intensity={under ? 1.6 : 3.9} color={under ? "#fff3e2" : "#fff1d8"} castShadow
          shadow-mapSize={[4096, 4096]} shadow-bias={-0.0003} shadow-normalBias={0.025} shadow-radius={pcssRadius(softShadows, 4)}
          shadow-camera-left={-shadowBox} shadow-camera-right={shadowBox} shadow-camera-top={shadowBox} shadow-camera-bottom={-shadowBox}
          shadow-camera-near={0.5} shadow-camera-far={120}
        />
        {/* a soft bounce from the sunlit ground */}
        <directionalLight position={[14, 6, 12]} intensity={under ? 0.2 : 0.55} color="#cfdcf0" />
        <Environment resolution={512} frames={1}>
          {!under && <SkyDome />}
          <Lightformer form="rect" intensity={under ? 1.2 : 0.45} color="#fff6e8" position={[0, 8, 4]} rotation-x={Math.PI / 2} scale={[14, 6, 1]} />
          <Lightformer form="rect" intensity={0.5} color="#b89870" position={[0, -4, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} />
          {under && <Lightformer form="rect" intensity={1} color="#dde8f5" position={[0, 2, 10]} scale={[16, 10, 1]} />}
        </Environment>
        <KitThemeContext.Provider value={theme}>{children}</KitThemeContext.Provider>
        <EffectComposer multisampling={4} frameBufferType={THREE.HalfFloatType}>
          {ao > 0 ? <N8AO aoRadius={0.6} distanceFalloff={0.8} intensity={2.4 * ao} quality={fast ? "medium" : "high"} halfRes={fast} color="#1a120a" /> : <></>}
          {focus ? <DepthOfField target={focus} focalLength={0.02} bokehScale={bokeh} height={720} /> : <></>}
          {chroma > 0 ? <ChromaticAberration offset={caOffset} radialModulation modulationOffset={0.35} /> : <></>}
          <ToneMapping mode={toneMap === "aces" ? ToneMappingMode.ACES_FILMIC : ToneMappingMode.AGX} />
          <primitive object={gradeFx} />
          <Vignette offset={0.22} darkness={vignette} />
          {grain > 0 ? <primitive object={grainFx} /> : <></>}
        </EffectComposer>
      </ThreeCanvas>
      {overlay}
    </AbsoluteFill>
  );
};

// ---- the camera: eased keys, always moving -------------------------------------------------------

export type Shot = { from: number; to: number; pos: [V3, V3]; look: [V3, V3]; fov?: [number, number]; /** a lens focus on the look point */ dof?: boolean };

/** the focus point for this frame, when its shot asks for one */
export function lensFocus(shots: Shot[], f: number, flow = false): V3 | null {
  const s = shots.find((x) => f >= x.from && f < x.to);
  return s?.dof ? (flow ? flowPose(shots, f) : shotPose(shots, f)).look : null;
}

const cr = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);

/** The flowing camera (owner, 2026-11-29: "whooshes every 3 seconds make the viewer lose concentration"): a
 * scene's shots as ONE continuous path. Each shot makes its own move for the first 70% of its length, then
 * glides into the next shot's opening framing, so the view never jumps inside a place. Cut between scenes
 * (Sequences) only when the story changes place or scale. */
export function flowPose(shots: Shot[], f: number): { pos: V3; look: V3; fov: number } {
  type K = { f: number; pos: V3; look: V3; fov: number };
  const keys: K[] = [];
  shots.forEach((s, i) => {
    const fov = s.fov ?? [38, 38];
    keys.push({ f: s.from, pos: s.pos[0], look: s.look[0], fov: fov[0] });
    const last = i === shots.length - 1;
    keys.push({ f: last ? s.to : s.from + (s.to - s.from) * 0.7, pos: s.pos[1], look: s.look[1], fov: fov[1] });
  });
  let i = keys.findIndex((k, j) => j < keys.length - 1 && f >= k.f && f < keys[j + 1]!.f);
  if (i < 0) i = f < keys[0]!.f ? 0 : keys.length - 2;
  const k0 = keys[Math.max(0, i - 1)]!, k1 = keys[i]!, k2 = keys[i + 1]!, k3 = keys[Math.min(keys.length - 1, i + 2)]!;
  const t = Math.min(1, Math.max(0, (f - k1.f) / Math.max(1, k2.f - k1.f)));
  const v = (sel: (k: K) => V3): V3 => [0, 1, 2].map((c) => cr(sel(k0)[c]!, sel(k1)[c]!, sel(k2)[c]!, sel(k3)[c]!, t)) as V3;
  const sway = (j: number) => Math.sin(f * 0.045 + j * 1.7) * 0.012 + Math.sin(f * 0.11 + j) * 0.005;
  const p = v((k) => k.pos);
  return { pos: [p[0] + sway(1), p[1] + sway(2), p[2] + sway(3)], look: v((k) => k.look), fov: k1.fov + (k2.fov - k1.fov) * ease(t) };
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 2.2);
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** The pose at a frame: each shot glides from its first pose to its second for its whole length (a
 * shot never holds still), with a gentle handheld sway. Shots cut on their `from` frame. */
export function shotPose(shots: Shot[], f: number): { pos: V3; look: V3; fov: number } {
  const s = shots.find((x) => f >= x.from && f < x.to) ?? shots[shots.length - 1]!;
  const t = Math.min(1, Math.max(0, (f - s.from) / Math.max(1, s.to - s.from)));
  const k = 0.25 * t + 0.75 * easeOut(t);
  const sway = (i: number) => Math.sin(f * 0.045 + i * 1.7) * 0.012 + Math.sin(f * 0.11 + i) * 0.005;
  const p = mix(s.pos[0], s.pos[1], k);
  const l = mix(s.look[0], s.look[1], ease(t) * 0.6 + k * 0.4);
  const fov = s.fov ? s.fov[0] + (s.fov[1] - s.fov[0]) * k : 38;
  return { pos: [p[0] + sway(1), p[1] + sway(2), p[2] + sway(3)], look: l, fov };
}

/** `frame`: the choreography frame (a scene stretched to its line passes its own); default the Sequence's */
export const ShotCamera: React.FC<{ shots: Shot[]; frame?: number; flow?: boolean }> = ({ shots, frame, flow = false }) => {
  const own = useCurrentFrame();
  const f = frame ?? own;
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const pose = flow ? flowPose(shots, f) : shotPose(shots, f);
  useLayoutEffect(() => {
    camera.position.set(...pose.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(...pose.look);
    if (camera.fov !== pose.fov) {
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
  });
  return null;
};
