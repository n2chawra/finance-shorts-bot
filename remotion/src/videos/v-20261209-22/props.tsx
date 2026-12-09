// Shared bits for v-20261209-22 (how a steering wheel fires an airbag): the cabin (driver, hands, dash), camera
// anchors and the word camera helper. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { BAG, Bust3D, cue, glow, mat, wordCamera, type CamAnchor, type V3, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const BACK = { top: "#36405f", bottom: "#121520", glow: "rgba(255,190,120,0.22)" };
export const NIGHT = { top: "#2a3557", bottom: "#0e121e", glow: "rgba(120,170,255,0.2)" };

export const ANCH: Record<string, CamAnchor> = {
  wheel: { look: [0, 2.5, 1.1], dir: [0.9, 0.2, 0.45], d: 10 },
  hub: { look: [0, 2.25, 0.1], dir: [0.45, 0.25, 1], d: 5.4 },
  hubside: { look: [0, 2.2, 0.05], dir: [1, 0.35, 0.6], d: 4.2 },
  cabin: { look: [0, 2.6, 1.15], dir: [1, 0.15, 0.15], d: 10 },
  cabinside: { look: [0, 2.6, 1.05], dir: [1, 0.12, 0.4], d: 9 },
  face: { look: [0, 2.55, 1.6], dir: [0.8, 0.2, 0.6], d: 5 },
  bagback: { look: [0, 2.3, 0.6], dir: [0.9, 0.4, -0.5], d: 6 },
  vent: { look: [0.5, 2.3, 0.4], dir: [0.9, 0.3, -0.35], d: 4 },
  dash: { look: [0.8, 2.85, -0.5], dir: [0.45, 0.25, 1], d: 4.6 },
  screen: { look: [1.1, 2.95, -0.6], dir: [0.25, 0.12, 1], d: 3.4 },
  sensor: { look: [0.3, 1.9, -0.5], dir: [0.9, 0.35, 0.7], d: 4.4 },
  shoulder: { look: [0, 2.45, 1.3], dir: [0.55, 0.35, 1], d: 7.5 },
  car: { look: [0.4, 1.1, 0], dir: [0.25, 0.18, 1], d: 4.6 },
  front: { look: [1.8, 0.8, 0], dir: [0.4, 0.3, 1], d: 4.4 },
};

/** params.camera → Camera3D keys, the word frames read from the beat's spoken words. */
export function camKeys(p: SceneProps, at: (w: string, fb: number) => number) {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ev: Record<string, number> = {};
  cams.forEach((c, i) => { if (c.at) ev[c.at] = at(c.at, 20 + i * 30); });
  return wordCamera(ev, cams, ANCH);
}

/** A point on the rim at angle a (radians, in the wheel's plane), in world space. */
export const rimAt = (a: number): V3 => {
  const t = BAG.tilt, x = Math.cos(a) * BAG.rimR, y = Math.sin(a) * BAG.rimR;
  return [BAG.wheel[0] + x, BAG.wheel[1] + y * Math.cos(t), BAG.wheel[2] + y * Math.sin(t) + 0.06];
};

/** The driver: head and shoulders facing the wheel (−z), `lean` 0..1 thrown forward into the bag, `eyes` open 0..1,
 * `grip` 0..1 hands from the lap onto the rim. */
export const Driver: React.FC<{ lean?: number; eyes?: number; grip?: number; back?: number }> = ({ lean = 0, eyes = 1, grip = 1, back = 0 }) => {
  const h = BAG.head;
  const z = h[2] - 0.75 * lean + 0.35 * back;
  const hands = [rimAt(Math.PI * 0.85), rimAt(Math.PI * 0.15)];
  const lap: V3[] = [[hands[0]![0] - 0.1, hands[0]![1] - 0.25, hands[0]![2] + 0.35], [hands[1]![0] + 0.1, hands[1]![1] - 0.25, hands[1]![2] + 0.35]];
  return (
    <group>
      <Bust3D position={[h[0], h[1] - 0.1 * lean, z]} rotation={[0.15 * lean, Math.PI, 0]} scale={0.62} eyes={eyes} blink={eyes > 0.9 ? "drv" : false} shirt="#2f4a6b" />
      {hands.map((p, i) => {
        const q = lap[i]!;
        const g = Math.min(1, Math.max(0, grip));
        return (
          <mesh key={i} position={[q[0] + (p[0] - q[0]) * g, q[1] + (p[1] - q[1]) * g, q[2] + (p[2] - q[2]) * g - 0.3 * lean]} scale={[0.14, 0.17, 0.12]} material={mat("clay", "#d2ad92")}>
            <sphereGeometry args={[1, 14, 10]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** The dashboard behind the wheel, the driver's seat, the floor and the windscreen pillars. */
export const Dash: React.FC<{ drive?: number; f?: number }> = ({ drive = 0, f = 0 }) => (
  <group>
    <mesh position={[0, 0.9, 1.5]} material={mat("clay", "#26262c")} receiveShadow>
      <boxGeometry args={[4, 0.1, 6]} />
    </mesh>
    <mesh position={[0, 1.55, 3.3]} material={mat("clay", "#4a4f5c")} castShadow>
      <boxGeometry args={[1.5, 0.35, 1.4]} />
    </mesh>
    <mesh position={[0, 2.8, 3.85]} rotation={[-0.15, 0, 0]} material={mat("clay", "#4a4f5c")} castShadow>
      <boxGeometry args={[1.5, 2.3, 0.35]} />
    </mesh>
    {/* the far door with its window onto a street at night */}
    <mesh position={[-1.9, 2.0, 1.2]} material={mat("clay", "#3c4150")}>
      <boxGeometry args={[0.1, 2.2, 6]} />
    </mesh>
    <mesh position={[-1.84, 3.6, 1.2]} material={mat("glass", "#2b4a7a", { opacity: 0.85 })}>
      <boxGeometry args={[0.04, 1.2, 4.6]} />
    </mesh>
    {Array.from({ length: 26 }, (_, i) => (
      <mesh key={i} position={[-1.8, 3.15 + ((i * 7) % 9) * 0.1, -0.9 + ((((i * 37) % 26) * 0.17 + drive) % 4.42 + 4.42) % 4.42]} material={glow(i % 3 ? "#ffcf7a" : "#9fd0ff", 0.85)}>
        <boxGeometry args={[0.02, 0.05 + (i % 4) * 0.03, 0.08]} />
      </mesh>
    ))}
    {/* rain running down the side window */}
    {Array.from({ length: 36 }, (_, i) => {
      const y = 4.15 - ((((i * 0.37 + f * 0.035) % 1.1) + 1.1) % 1.1);
      return (
        <mesh key={`r${i}`} position={[-1.79, y, -0.9 + ((i * 53) % 36) * 0.125]} material={glow("#bcd8ff", 0.55)}>
          <boxGeometry args={[0.01, 0.12, 0.012]} />
        </mesh>
      );
    })}
    <mesh position={[0, 4.35, 1.2]} material={mat("clay", "#4a4f5c")}>
      <boxGeometry args={[4, 0.1, 6]} />
    </mesh>
    {[-1.7, 1.7].map((x) => (
      <mesh key={x} position={[x, 3.6, -1.0]} rotation={[0.55, 0, 0]} material={mat("blackPlastic", "#262a33")}>
        <boxGeometry args={[0.12, 1.9, 0.12]} />
      </mesh>
    ))}
    <mesh position={[0, 2.45, -1.25]} material={mat("blackPlastic", "#1d2028")} receiveShadow>
      <boxGeometry args={[3.4, 0.9, 1.2]} />
    </mesh>
    <mesh position={[0, 2.95, -1.05]} rotation={[0.5, 0, 0]} material={mat("blackPlastic", "#2a2d36")}>
      <boxGeometry args={[3.4, 0.08, 0.9]} />
    </mesh>
  </group>
);
export default Driver;
