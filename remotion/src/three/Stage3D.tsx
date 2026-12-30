// Stage3D: the lit studio every 3D beat stands in. A gradient backdrop drawn in the scene, key / fill
// / rim lights, soft shadows, studio reflections made in code (Lightformers, no downloaded HDRI), a
// shadow-catching, reflective or gridded floor, fog, and the look pass (post.tsx). Made to read like a
// Blender render: contact-hardening soft shadows (pcss.ts) and contact shadows under every object,
// softbox reflections, ambient occlusion, AgX tone mapping, a code-made grade, lens fringe and grain.
import { ContactShadows, Environment, Grid, Lightformer, MeshReflectorMaterial } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { KitThemeContext, useKitTheme } from "../design/channelTheme";
import { TECH, type V3 } from "./core";
import type { GradeSpec } from "./grade";
import { pcssRadius } from "./pcss";
import { LOOK_DEFAULTS, newStageStore, Post, StageStoreProvider, type Quality, type Shafts } from "./post";
import { backdropTexture } from "./textures";

export type Backdrop = "dark" | "light" | "void" | { top: string; bottom: string; glow?: string };

export type FloorSpec = boolean | "reflect" | { y?: number; size?: number; opacity?: number; reflect?: boolean; grid?: boolean; color?: string };

export type Stage3DProps = {
  children: React.ReactNode;
  /** canvas size; defaults to the composition (1080×1920 Short or 1920×1080 long) */
  width?: number;
  height?: number;
  backdrop?: Backdrop;
  /** initial camera; drive it per frame with <Camera3D> */
  camera?: { position?: V3; fov?: number };
  /** light rig strength 0..2 and its key direction */
  light?: number;
  keyFrom?: V3;
  rim?: string;
  /** the floor at y=0: true = shadows only, "reflect" = a dark glossy floor that mirrors the scene
   * (blurred), or an object; `grid` adds the faint perspective grid */
  floor?: FloorSpec;
  /** the half-size of the area that casts shadows (world units) */
  shadowBox?: number;
  /** the look pass (default on): bloom strength, depth-of-field bokeh (0 = off; focus with <Focus/>),
   * motion blur strength, vignette darkness */
  post?: boolean;
  bloom?: number;
  dof?: number;
  blur?: number;
  vignette?: number;
  /** fog: colour and the near/far distances (places use it for depth) */
  fog?: { color?: string; near: number; far: number };
  /** DOM drawn over the 3D (tags, lower thirds, top pills: see overlays in Figures.tsx) */
  overlay?: React.ReactNode;
  /** bloom threshold: parts brighter than this glow (default 0.85) */
  threshold?: number;
  /** "thumb": the thumbnail look (THUMB_LOOK, gap #2 of the tech thumbnail playbook): a warm key, a strong
   * cool rim plus a warm kicker from behind (the warm/cool split), no fill so the shadow side falls off to
   * black, a dim environment, the void backdrop, a hotter bloom, a shallow depth of field and a heavy
   * vignette. Explicit props still win. Pair it with <ThumbCamera> (a close 3/4 view that sets the focus). */
  look?: "default" | "thumb";
  /** the thumb look's warm colour (key and kicker; the rim is `rim`) */
  warm?: string;
  /** "fast" drops the costliest work: AO at half resolution, no contact shadows, no light shafts */
  quality?: Quality;
  /** ambient occlusion strength multiplier (0 = off) */
  ao?: number;
  /** contact-hardening soft shadows: penumbra size (0 = three's plain soft filter) */
  softShadows?: number;
  /** contact shadows under objects on the floor: opacity (0 = off; only with a floor) */
  contactShadows?: number;
  /** studio reflections: environment map size */
  envResolution?: number;
  /** tone mapping curve and the exposure into it */
  toneMap?: "agx" | "aces";
  exposure?: number;
  /** colour grade: "studio" | "doc" | "night" | "day" | "none" or values over one (grade.ts) */
  grade?: GradeSpec;
  /** lens chromatic aberration at the edges (0 = off) */
  chroma?: number;
  /** film grain seeded by the frame (0 = off) */
  grain?: number;
  /** light shafts from a small glowing sun (off unless set) */
  shafts?: Shafts;
};

/** exposure into the tone curve: AgX is flatter and darker than ACES (three's ACES also scales by 1/0.6),
 * so it needs more light in to land the same mid-tones; the grade's contrast restores the punch */
const EXPOSURE = { agx: 1.4, aces: 1.05 } as const;

/** The thumbnail look's settings (Stage3D look="thumb"); explicit props on the stage override them. */
export const THUMB_LOOK = {
  backdrop: { top: "#0a0d16", bottom: "#020306", glow: "rgba(255,170,90,0.07)" },
  rim: "#5fd4ff",
  warm: "#ffb35c",
  bloom: 1.35,
  threshold: 0.62,
  dof: 5,
  blur: 0,
  vignette: 0.72,
  floor: true,
} as const;

const BACKDROPS: Record<"dark" | "light" | "void", { top: string; bottom: string; glow: string }> = {
  dark: { top: TECH.bgTop, bottom: TECH.bgBottom, glow: "rgba(56,225,255,0.10)" },
  void: { top: "#0d1018", bottom: "#05060a", glow: "rgba(120,140,190,0.10)" },
  light: { top: "#eef2fb", bottom: "#c9d2e6", glow: "rgba(255,255,255,0.55)" },
};

const SceneSetup: React.FC<{ bg: THREE.Texture; fog?: Stage3DProps["fog"]; bgColor: string }> = ({ bg, fog, bgColor }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.background = bg;
    scene.fog = fog ? new THREE.Fog(fog.color ?? bgColor, fog.near, fog.far) : null;
  }, [scene, bg, fog?.color, fog?.near, fog?.far, bgColor]);
  return null;
};

/** keeps the renderer's exposure and curve in step with the props (onCreated runs once) */
const Exposure: React.FC<{ value: number; mode: "agx" | "aces" }> = ({ value, mode }) => {
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    gl.toneMapping = mode === "aces" ? THREE.ACESFilmicToneMapping : THREE.AgXToneMapping;
    gl.toneMappingExposure = value;
  }, [gl, value, mode]);
  return null;
};

export const Stage3D: React.FC<Stage3DProps> = (props) => {
  const thumb = props.look === "thumb";
  const T = thumb ? THUMB_LOOK : null;
  const theme = useKitTheme();
  // a channel with its own stage (design/channelTheme.ts) never falls back to the dark studio: sky, warm rim, no mirror
  const own = thumb ? null : theme.stage;
  const {
    children, width, height, backdrop = T ? T.backdrop : own ? own.sky : "dark", camera, light = 1, keyFrom = T ? [-3.2, 4.2, 4.2] : [4, 7, 5],
    rim = T ? T.rim : own ? own.rim : TECH.cyan, floor = T ? T.floor : !own, shadowBox = 6, post = true, bloom = T ? T.bloom : 0.8, dof = T ? T.dof : LOOK_DEFAULTS.dof,
    blur = T ? T.blur : 1, vignette = T ? T.vignette : 0.45, fog, overlay, threshold = T ? T.threshold : 0.85, warm = THUMB_LOOK.warm,
    quality = "high", ao = LOOK_DEFAULTS.ao, softShadows = 25, contactShadows = 0.55, envResolution = 512, toneMap = "agx",
    exposure = EXPOSURE[toneMap], grade = own?.grade, chroma = LOOK_DEFAULTS.chroma, grain = LOOK_DEFAULTS.grain, shafts,
  } = props;
  const fast = quality === "fast";
  const cfg = useVideoConfig();
  const stageFrame = useCurrentFrame();
  const w = width ?? cfg.width;
  const h = height ?? cfg.height;
  const bd = typeof backdrop === "string" ? (own && backdrop !== "light" ? own[backdrop] : BACKDROPS[backdrop]) : { glow: "rgba(255,255,255,0.08)", ...backdrop };
  const fl = floor === false ? null
    : { y: 0, size: 80, opacity: backdrop === "light" ? 0.22 : 0.45, reflect: !own && floor === "reflect", grid: !own && floor === "reflect", color: own ? own.floor : "#0b0e14",
      ...(typeof floor === "object" ? floor : {}) };
  const contact = fl && !fast && contactShadows > 0 ? contactShadows : 0;
  // the contact pass darkens the ground right under each object; the key's shadow map then only has to
  // carry the cast shadow, so it is lighter (no double darkness where the two overlap)
  const shadowOpacity = fl ? fl.opacity * (contact > 0 ? 0.72 : 1) : 0;
  const bg = useMemo(() => backdropTexture(bd.top, bd.bottom, bd.glow), [bd.top, bd.bottom, bd.glow]);
  const store = useMemo(() => newStageStore(), []);
  return (
    <AbsoluteFill style={{ background: bd.bottom }}>
      <ThreeCanvas
        width={w} height={h} dpr={1} shadows="soft"
        gl={{ antialias: !post, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance", stencil: false }}
        camera={{ position: camera?.position ?? [0, 2, 8], fov: camera?.fov ?? 35, near: 0.05, far: 400 }}
        onCreated={({ gl }) => {
          gl.localClippingEnabled = true;
          gl.toneMapping = toneMap === "aces" ? THREE.ACESFilmicToneMapping : THREE.AgXToneMapping;
          gl.toneMappingExposure = exposure;
        }}
      >
        <KitThemeContext.Provider value={theme}>
        <StageStoreProvider store={store} frame={stageFrame}>
          <Exposure value={exposure} mode={toneMap} />
          <SceneSetup bg={bg} fog={fog} bgColor={bd.bottom} />
          <hemisphereLight args={["#cfe0ff", "#1a1f33", (thumb ? 0.12 : 0.55) * light]} />
          <directionalLight position={keyFrom} intensity={(thumb ? 2.1 : 2.4) * light} color={thumb ? "#ffe2bf" : "#ffffff"} castShadow
            shadow-mapSize={[4096, 4096]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={pcssRadius(softShadows)}
            shadow-camera-left={-shadowBox} shadow-camera-right={shadowBox}
            shadow-camera-top={shadowBox} shadow-camera-bottom={-shadowBox}
            shadow-camera-near={0.5} shadow-camera-far={60} />
          {thumb ? (
            <>
              {/* the warm/cool split: a strong cool rim from behind right, a warm kicker from behind left, no fill */}
              <directionalLight position={[4.5, 3, -4.5]} intensity={4.2 * light} color={rim} />
              <directionalLight position={[-5, 1.6, -3.5]} intensity={2.6 * light} color={warm} />
              <spotLight position={[0, 5, 1.5]} angle={0.5} penumbra={1} intensity={18 * light} distance={14} color="#fff1dc" />
            </>
          ) : (
            <>
              <directionalLight position={[-6, 3, 4]} intensity={0.7 * light} color="#bcd0ff" />
              <directionalLight position={[0, 4, -8]} intensity={1.8 * light} color={rim} />
              <directionalLight position={[6, 2.5, -4]} intensity={1.1 * light} color="#ffffff" />
            </>
          )}
          <Environment resolution={envResolution} frames={1}>
            <Lightformer form="rect" intensity={thumb ? 0.9 : 2.2} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} />
            {/* softboxes: a big overhead box (the long soft highlight on tops), a warm one low-left, a cool
                strip right (crisp edge lines on metal and glass); dimmer in the thumb look, which keeps its fall-off */}
            <Lightformer form="rect" intensity={thumb ? 0.6 : 3} color="#ffffff" position={[0, 9, -1.5]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
            <Lightformer form="rect" intensity={thumb ? 0.9 : 1.6} color={thumb ? warm : "#ffd9a8"} position={[-5, 0.6, 4]} rotation-y={Math.PI / 3} scale={[3, 2.2, 1]} />
            <Lightformer form="rect" intensity={thumb ? 2.2 : 2.4} color={thumb ? rim : "#cfe6ff"} position={[5.5, 2, 2.5]} rotation-y={-Math.PI / 2.6} scale={[0.5, 7, 1]} />
            {/* side panels near-white with a hint of the rim colours, so metals keep their own colour */}
            <Lightformer form="rect" intensity={thumb ? 1.6 : 1.4} color={thumb ? warm : "#e6f6ff"} position={[-6, 1, 0]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
            <Lightformer form="rect" intensity={thumb ? 1.6 : 1.1} color={thumb ? rim : "#f1ebff"} position={[6, 1, 0]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
            <Lightformer form="rect" intensity={thumb ? 0.1 : 0.6} color="#fff4e0" position={[0, -3, 3]} rotation-x={-Math.PI / 2} scale={[10, 3, 1]} />
            <Lightformer form="ring" intensity={thumb ? 0.5 : 1.5} position={[0, 2, 7]} scale={3} />
          </Environment>
          {fl && !fl.reflect && (
            <mesh rotation-x={-Math.PI / 2} position={[0, fl.y, 0]} receiveShadow userData={{ noClip: true, noFade: true }}>
              <planeGeometry args={[fl.size, fl.size]} />
              <shadowMaterial transparent opacity={shadowOpacity} />
            </mesh>
          )}
          {contact > 0 && fl && (
            // a hair above the floor (and the grid): the pass looks up from here, so the floor itself is never in it
            <ContactShadows position={[0, fl.y + 0.01, 0]} scale={shadowBox * 2.5} resolution={256} blur={2.5} far={3}
              opacity={fl.reflect ? contact * 0.8 : contact} color="#000000" frames={Infinity} userData={{ noClip: true, noFade: true }} />
          )}
          {fl && fl.reflect && (
            <mesh rotation-x={-Math.PI / 2} position={[0, fl.y, 0]} receiveShadow userData={{ noClip: true, noFade: true }}>
              <planeGeometry args={[fl.size, fl.size]} />
              <MeshReflectorMaterial resolution={512} blur={[400, 120]} mixBlur={1} mixStrength={0.9} mixContrast={1.1}
                roughness={0.75} depthScale={1} minDepthThreshold={0.4} maxDepthThreshold={1.3} color={fl.color} metalness={0.6} mirror={0.6} />
            </mesh>
          )}
          {fl && fl.grid && (
            <Grid position={[0, fl.y + 0.003, 0]} args={[fl.size, fl.size]} cellSize={0.5} cellThickness={0.6} cellColor="#1b2740"
              sectionSize={2.5} sectionThickness={1} sectionColor="#2a3c62" fadeDistance={28} fadeStrength={1.6} followCamera={false} infiniteGrid
              userData={{ noClip: true, noFade: true }} />
          )}
          {children}
          {post && <Post store={store} bloom={bloom} threshold={threshold} dof={dof} blur={blur} vignette={vignette} quality={quality} ao={ao}
            toneMap={toneMap} grade={grade} chroma={chroma} grain={grain} shafts={shafts} />}
        </StageStoreProvider>
        </KitThemeContext.Provider>
      </ThreeCanvas>
      {!post && vignette > 0 && (
        <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse 80% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,${vignette}) 100%)` }} />
      )}
      {overlay}
    </AbsoluteFill>
  );
};
