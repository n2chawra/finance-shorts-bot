// The flight sky for aircraft in the air (2026-12-30, Why Planes Do That; proposal planes-sky-stage). Goes inside a
// `DayStage` (daylight/stage.tsx), whose own dome is brown ground below the horizon: right on a runway, wrong at
// altitude. A pure function of the frame; no figures, no words.
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { V3 } from "../core";
import { CloudDeck } from "../disaster/Atmos3D";

export type SkyPreset = "golden" | "highAltitude" | "dusk" | "overcast";

type Layer = { y: number; cover: number; color: string; shade: string; size: number; puffs: number };
export type SkySpec = {
  zenith: string; mid: string; horizon: string; below: string; deep: string;
  /** the ground far below: "sea" (glints toward the sun) or "land" (fields) */
  ground: "sea" | "land";
  /** where the sun is (a direction) and its colour; `haze` how wide its glow spreads */
  sun: V3; sunColor: string; sunSize: number; haze: number;
  /** cloud layers, heights relative to the aircraft (`at`): below it, level with it far off, above it */
  layers: Layer[];
  /** the DayStage `fogColor` that matches this sky (pass it there) */
  fog: string;
};

/** The four skies. Use `SKY.<preset>.fog` as the DayStage's `fogColor` and its `sun` as the DayStage's `sun`. */
export const SKY: Record<SkyPreset, SkySpec> = {
  golden: {
    zenith: "#3f6fb3", mid: "#86a9d4", horizon: "#f3c98f", below: "#c99a6a", deep: "#3d5a6e", ground: "sea",
    sun: [-30, 9, -40], sunColor: "#ffd9a0", sunSize: 0.035, haze: 0.5, fog: "#e9c9a0",
    layers: [
      { y: -60, cover: 0.55, color: "#fbe3c4", shade: "#8b6f78", size: 900, puffs: 60 },
      { y: -6, cover: 0.35, color: "#ffe6c8", shade: "#9a7f86", size: 700, puffs: 30 },
      { y: 90, cover: 0.3, color: "#fff0de", shade: "#b49aa2", size: 1100, puffs: 0 },
    ],
  },
  highAltitude: {
    zenith: "#0e2f6e", mid: "#2f64ad", horizon: "#bcd6ee", below: "#e9eef2", deep: "#9fb3c6", ground: "land",
    sun: [-20, 30, -30], sunColor: "#ffffff", sunSize: 0.025, haze: 0.25, fog: "#c9dcec",
    layers: [
      { y: -40, cover: 0.85, color: "#ffffff", shade: "#9fb2c8", size: 1200, puffs: 90 },
      { y: -10, cover: 0.15, color: "#ffffff", shade: "#b7c6d6", size: 700, puffs: 0 },
    ],
  },
  dusk: {
    zenith: "#1c2550", mid: "#5a4f86", horizon: "#f08a5d", below: "#3a3550", deep: "#15182a", ground: "sea",
    sun: [-40, 2, -40], sunColor: "#ffb070", sunSize: 0.04, haze: 0.6, fog: "#b77f78",
    layers: [
      { y: -50, cover: 0.5, color: "#f4a07a", shade: "#3b2f4f", size: 900, puffs: 50 },
      { y: 70, cover: 0.35, color: "#ffb38a", shade: "#5b4767", size: 1100, puffs: 0 },
    ],
  },
  overcast: {
    zenith: "#8b96a3", mid: "#a9b3bd", horizon: "#d3d9de", below: "#8a949b", deep: "#59646c", ground: "land",
    sun: [-20, 25, -30], sunColor: "#eef1f4", sunSize: 0, haze: 0.15, fog: "#c3cbd2",
    layers: [
      { y: -30, cover: 0.7, color: "#dfe4e8", shade: "#7b858f", size: 1000, puffs: 70 },
      { y: 40, cover: 0.95, color: "#c9d0d6", shade: "#6d7781", size: 1400, puffs: 0 },
    ],
  },
};

const NOISE = /* glsl */ `
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vn(p); p *= 2.03; a *= 0.5; } return s; }`;

const c3 = (c: string) => new THREE.Color(c);

/** The dome: drawn round the camera wherever it goes (it ignores the camera's position, like a real far sky), behind
 * everything. Sky colours from the zenith to the horizon, the sun disc and its haze, and below the horizon the sea or
 * land far down, its pattern sliding back with `scroll` so the aircraft is seen to move over it. */
function domeMaterial(s: SkySpec): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false, side: THREE.BackSide, fog: false, toneMapped: false,
    uniforms: {
      uZen: { value: c3(s.zenith) }, uMid: { value: c3(s.mid) }, uHor: { value: c3(s.horizon) }, uBelow: { value: c3(s.below) }, uDeep: { value: c3(s.deep) },
      uSun: { value: new THREE.Vector3(...s.sun).normalize() }, uSunC: { value: c3(s.sunColor) }, uSunSize: { value: s.sunSize }, uHaze: { value: s.haze },
      uSea: { value: s.ground === "sea" ? 1 : 0 }, uScroll: { value: new THREE.Vector2() },
    },
    vertexShader: `varying vec3 vDir;
      void main(){ vDir = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `${NOISE}
      uniform vec3 uZen, uMid, uHor, uBelow, uDeep, uSun, uSunC; uniform float uSunSize, uHaze, uSea; uniform vec2 uScroll; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        float y = d.y;
        vec3 sky = mix(uHor, uMid, smoothstep(0.0, 0.22, y));
        sky = mix(sky, uZen, smoothstep(0.22, 0.85, y));
        // the ground far below: hazy at the horizon, its own pattern deeper down
        vec2 g = d.xz / max(-y, 0.02) * 6.0 + uScroll;
        float n = fbm(g * (uSea > 0.5 ? 0.9 : 0.35));
        vec3 land = mix(uDeep, uBelow, 0.55 + 0.45 * n);
        if (uSea < 0.5) land = mix(land, land * vec3(0.86, 0.95, 0.8), step(0.55, fbm(g * 0.12 + 3.0)));
        float far = smoothstep(0.0, 0.35, -y);
        vec3 below = mix(uHor, land, far);
        vec3 col = y >= 0.0 ? sky : mix(uHor, below, smoothstep(0.0, 0.04, -y));
        float sd = max(dot(d, uSun), 0.0);
        col += uSunC * pow(sd, mix(40.0, 6.0, uHaze)) * 0.45 * uHaze;                       // the haze round the sun
        if (uSea > 0.5 && y < 0.0) col += uSunC * pow(max(dot(reflect(d, vec3(0.0, 1.0, 0.0)), uSun), 0.0), 60.0) * 0.6 * far * (0.6 + 0.8 * n);   // glints
        if (uSunSize > 0.0) col = mix(col, vec3(1.0, 0.98, 0.94), smoothstep(1.0 - uSunSize * 0.02, 1.0 - uSunSize * 0.012, sd));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

/**
 * A flight sky for an aircraft in the air (put it inside a DayStage with `fogColor={SKY.<preset>.fog}`, a far
 * `fog` such as { near: 150, far: 900 }, and the preset's `sun`): `preset` "golden" (low warm sun over the sea),
 * "highAltitude" (deep blue above a white cloud sea), "dusk" (the sun on the horizon, violet above) or "overcast"
 * (grey, under a lid of cloud). The sky goes with the camera; the cloud layers sit round `at` (the aircraft) at
 * different depths and stream back past it: `travel` is the aircraft's own speed in world units a frame (default 0.6
 * along +x, the way the kit's aircraft point), so it reads as flying fast while the camera holds on it, and the ground below slides back with it. `clouds` false
 * leaves only the dome. Hides the DayStage's own dome, as FarSky does.
 */
export const SkyStage: React.FC<{ preset?: SkyPreset; at?: V3; travel?: V3; clouds?: boolean; f?: number }> = ({
  preset = "golden", at = [0, 0, 0], travel = [0.6, 0, 0], clouds = true, f,
}) => {
  const own = useCurrentFrame();
  const frame = f ?? own;
  const spec = SKY[preset];
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => { scene.traverse((o) => { if (o.userData?.sky) o.visible = false; }); });
  const dome = useMemo(() => domeMaterial(spec), [spec]);
  (dome.uniforms.uScroll!.value as THREE.Vector2).set(frame * travel[0] * 0.01, frame * travel[2] * 0.01);
  return (
    <group>
      <mesh material={dome} renderOrder={-10} frustumCulled={false} userData={{ noFail: true, noFade: true }}>
        <sphereGeometry args={[100, 48, 32]} />
      </mesh>
      {clouds && spec.layers.map((l, i) => {
        // CloudDeck is drawn at its own 80-unit scale (its puffs are sized for that) and scaled up to the layer; a
        // layer above the aircraft is turned over so its sheet faces down at the camera
        const sc = l.size / 80, up = l.y > 0, k = 1 - i * 0.25;
        return (
          <group key={i} position={[at[0], at[1] + l.y, at[2]]} rotation-x={up ? Math.PI : 0} scale={sc}>
            <CloudDeck frame={frame} y={0} size={80} cover={l.cover} color={l.color} shade={l.shade} puffs={l.puffs}
              wind={[(-travel[0] * k) / sc, ((up ? -1 : 1) * travel[2] * k) / sc]} seed={`sky-${preset}-${i}`} />
          </group>
        );
      })}
    </group>
  );
};
