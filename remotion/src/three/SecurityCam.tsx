// SecurityCam (2026-12-09, for v-20261209-21): a white bullet security camera on a brick wall over a back yard, cut
// open: lens, the sliding IR-cut filter carriage (IR-cut glass and clear glass side by side on a rail), the sensor chip
// on its board, and the ring of infrared lights round the lens; its infrared beam, the yard (grass, path, fence, a
// sun that sets behind the fence), a walking cat, a sensor's colour pixel grid and a visible-light strip.
// Layout follows Axis Communications' "IR in surveillance": the IR-cut filter sits between lens and sensor and is
// moved out mechanically at night; the illuminators ring the lens. Illustrations, not to scale. No figures drawn here.
import React, { useMemo } from "react";
import * as THREE from "three";
import { TECH, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { punch } from "./Turbofan";
import { BevelGeometry } from "./Bevel";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const qz = (x: number, n = 10) => Math.round(c01(x) * n) / n;

/** Shared layout (world units). The camera body points along its local +z, tilted down by `tilt`. */
export const SCAM = {
  at: [0, 3.0, 0.45] as V3,
  tilt: 0.25,
  r: 0.32,
  back: -0.6,
  front: 0.56,
  lensR: 0.11,
  filterZ: 0.14,
  sensorZ: -0.06,
  /** how far the carriage slides to swap the IR-cut glass for the clear glass */
  slide: 0.27,
  ledN: 12,
  ledR: 0.225,
  wallZ: -0.5,
  wallTop: 4.4,
  fenceZ: 10,
  cream: "#eef0f3",
  ir: "#ff2a3a",
  irCut: "#56d8ff",
  brick: "#8a4c3c",
} as const;

/** A point in the camera's own space (z forward) → world space. */
export function camWorld(local: V3): V3 {
  const [x, y, z] = local;
  const c = Math.cos(SCAM.tilt), s = Math.sin(SCAM.tilt);
  return [SCAM.at[0] + x, SCAM.at[1] + y * c - z * s, SCAM.at[2] + y * s + z * c];
}

/** Bricks and mortar drawn once into a texture. */
function brickTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#4a3a34"; g.fillRect(0, 0, 512, 512);
  const rows = 16, bw = 64, bh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let i = -1; i < 9; i++) {
      const x = i * bw + (r % 2 ? bw / 2 : 0);
      const v = ((r * 7 + i * 13) % 5) / 5;
      g.fillStyle = `rgb(${130 + v * 30},${66 + v * 16},${52 + v * 10})`;
      g.fillRect(x + 2, r * bh + 2, bw - 4, bh - 4);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 2.5);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** The house wall behind the camera (plane at z = SCAM.wallZ), with a roof edge on top; `warm` 0..1 tints it with
 * sunset light. */
export const BrickWall: React.FC<{ warm?: number }> = ({ warm = 0 }) => {
  const tex = useMemo(() => brickTexture(), []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), [tex]);
  const w = qz(warm, 8);
  m.color.setRGB(0.55 + 0.45 * w, 0.55 + 0.25 * w, 0.62 + 0.05 * w);
  return (
    <group>
      <mesh position={[0, SCAM.wallTop / 2, SCAM.wallZ - 0.1]} material={m} receiveShadow>
        <BevelGeometry args={[16, SCAM.wallTop, 0.2]} />
      </mesh>
      <mesh position={[0, SCAM.wallTop + 0.08, SCAM.wallZ + 0.05]} material={mat("blackPlastic", "#2b2f3a")}>
        <BevelGeometry args={[16.4, 0.16, 0.5]} />
      </mesh>
    </group>
  );
};

/** The security camera. `ghost` 0..1 turns the shell see-through; `filter` 0 = IR-cut glass over the sensor, 1 = slid
 * down out of the light path (clear glass over it); `leds` 0..1 lights the ring (`ledOn(i)` overrides per light); `sensorLit` glows the
 * chip; `filterLit` glows the IR-cut glass; `push` 0..1 moves one light forward (the payoff's light). */
export const SecurityCamera: React.FC<{
  ghost?: number; filter?: number; leds?: number; ledOn?: (i: number) => number; sensorLit?: number; filterLit?: number; push?: number; jolt?: number;
  /** frame now and the word frames the camera punches on (a small squash) */
  f?: number; hit?: number | number[];
}> = ({ ghost = 0, filter = 0, leds = 0, ledOn, sensorLit = 0, filterLit = 0, push = 0, jolt = 0, f = 0, hit }) => {
  const pk = 1 + 0.035 * punch(f, hit);
  const g = qz(ghost, 10);
  const shell = useMemo(() => new THREE.MeshPhysicalMaterial({ color: SCAM.cream, roughness: 0.35, clearcoat: 0.6, transparent: true }), []);
  shell.opacity = 1 - 0.9 * g;
  shell.depthWrite = g < 0.5;
  const sx = -SCAM.slide * c01(filter) + jolt;
  const len = SCAM.front - SCAM.back;
  const mid = (SCAM.front + SCAM.back) / 2;
  const leds_ = Array.from({ length: SCAM.ledN }, (_, i) => {
    const a = (i / SCAM.ledN) * Math.PI * 2 + 0.26;
    const on = qz(ledOn ? ledOn(i) : leds, 8);
    return { x: Math.cos(a) * SCAM.ledR, y: Math.sin(a) * SCAM.ledR, on, i };
  });
  return (
    <group>
      {/* the wall bracket */}
      <mesh position={[0, SCAM.at[1] + 0.38, (SCAM.wallZ + SCAM.at[2]) / 2 - 0.15]} material={mat("white", "#d9dce2")} castShadow>
        <BevelGeometry args={[0.16, 0.12, Math.abs(SCAM.at[2] - SCAM.wallZ) + 0.2]} />
      </mesh>
      <mesh position={[0, SCAM.at[1] + 0.38, SCAM.wallZ + 0.02]} material={mat("white", "#d9dce2")}>
        <BevelGeometry args={[0.42, 0.42, 0.06]} />
      </mesh>
      <group position={SCAM.at} rotation={[SCAM.tilt, 0, 0]} scale={pk}>
        {/* the shell: a tube with a sun visor */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, mid]} material={shell} castShadow={g < 0.5}>
          <cylinderGeometry args={[SCAM.r, SCAM.r, len, 40, 1, true]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, mid + 0.12]} material={shell}>
          <cylinderGeometry args={[SCAM.r + 0.04, SCAM.r + 0.04, len + 0.24, 40, 1, true, -Math.PI / 2, Math.PI]} />
        </mesh>
        <mesh position={[0, 0, SCAM.back]} rotation={[Math.PI / 2, 0, 0]} material={shell}>
          <cylinderGeometry args={[SCAM.r, SCAM.r * 0.8, 0.12, 40]} />
        </mesh>
        {g > 0.05 && (
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, mid]} material={xray(TECH.cyan, 0.7 * g)} userData={{ noClip: true }}>
            <cylinderGeometry args={[SCAM.r + 0.005, SCAM.r + 0.005, len, 40, 1, true]} />
          </mesh>
        )}
        {/* the front face: black glass with the light ring and the lens */}
        <mesh position={[0, 0, SCAM.front]} rotation={[Math.PI / 2, 0, 0]} material={mat("glossy")}>
          <cylinderGeometry args={[SCAM.r - 0.01, SCAM.r - 0.01, 0.03, 40]} />
        </mesh>
        {leds_.map((l) => (
          <group key={l.i} position={[l.x, l.y, SCAM.front + 0.02 + (l.i === 0 ? 0.25 * push : 0)]}>
            <mesh material={l.on > 0 ? glow(SCAM.ir, 0.25 + 0.75 * l.on) : mat("ceramic", "#3a1a20")}>
              <sphereGeometry args={[0.032 + (l.i === 0 ? 0.02 * push : 0), 14, 10]} />
            </mesh>
          </group>
        ))}
        {/* the lens: a barrel of glass elements from the front glass back toward the filter */}
        <mesh position={[0, 0, (SCAM.front + SCAM.filterZ) / 2 + 0.04]} rotation={[Math.PI / 2, 0, 0]} material={mat("blackPlastic", "#20232b")}>
          <cylinderGeometry args={[SCAM.lensR + 0.02, SCAM.lensR + 0.03, SCAM.front - SCAM.filterZ - 0.08, 28, 1, true]} />
        </mesh>
        {[0.52, 0.42, 0.32].map((z, i) => (
          <mesh key={i} position={[0, 0, z]} scale={[1, 1, 0.35]} material={mat("glass", "#cfefff", { opacity: 0.45 })}>
            <sphereGeometry args={[SCAM.lensR - i * 0.01, 24, 12]} />
          </mesh>
        ))}
        {/* the filter carriage on its upright rail: IR-cut glass (cyan) with clear glass above it; it slides down */}
        <mesh position={[-0.17, 0, SCAM.filterZ]} material={mat("brushed")}>
          <BevelGeometry args={[0.025, 0.66, 0.04]} />
        </mesh>
        <group position={[0, sx, SCAM.filterZ]}>
          <mesh position={[0, SCAM.slide / 2, 0]} material={mat("blackPlastic", "#2a2e38")}>
            <BevelGeometry args={[0.29, SCAM.slide * 2 + 0.06, 0.03]} />
          </mesh>
          <mesh position={[0, 0, 0.02]} material={filterLit > 0.05 ? glow(SCAM.irCut, 0.35 + 0.4 * qz(filterLit)) : mat("glass", SCAM.irCut, { opacity: 0.75, metalness: 0.3, iridescence: 0.8 })}>
            <BevelGeometry args={[0.22, 0.22, 0.012]} />
          </mesh>
          <mesh position={[0, SCAM.slide, 0.02]} material={mat("glass", "#ffffff", { opacity: 0.22 })}>
            <BevelGeometry args={[0.22, 0.22, 0.012]} />
          </mesh>
        </group>
        {/* the sensor chip on its board */}
        <mesh position={[0, 0, SCAM.sensorZ - 0.06]} material={mat("pcb")}>
          <BevelGeometry args={[0.5, 0.5, 0.03]} />
        </mesh>
        <mesh position={[0, 0, SCAM.sensorZ - 0.03]} material={mat("ceramic")}>
          <BevelGeometry args={[0.24, 0.24, 0.03]} />
        </mesh>
        <mesh position={[0, 0, SCAM.sensorZ - 0.01]} material={sensorLit > 0.05 ? glow(TECH.violet, 0.3 + 0.6 * qz(sensorLit)) : mat("silicon")}>
          <BevelGeometry args={[0.16, 0.12, 0.012]} />
        </mesh>
        {/* the cable out of the back */}
        <mesh position={[0, -0.05, SCAM.back - 0.25]} rotation={[Math.PI / 2, 0, 0]} material={mat("rubber")}>
          <cylinderGeometry args={[0.03, 0.03, 0.5, 10]} />
        </mesh>
      </group>
    </group>
  );
};

/** The infrared cone out of the lens over the yard; `k` 0..1 pours it out (length), `opacity` its strength. */
export const IRBeam: React.FC<{ k?: number; opacity?: number; color?: string }> = ({ k = 1, opacity = 0.18, color = SCAM.ir }) => {
  const L = 11 * Math.max(0.02, qz(k, 20));
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }), [color]);
  m.opacity = Math.round(opacity * 40) / 40;
  if (opacity <= 0.005 || k <= 0.005) return null;
  return (
    <group position={SCAM.at} rotation={[SCAM.tilt + 0.18, 0, 0]}>
      <mesh position={[0, 0, SCAM.front + L / 2]} rotation={[-Math.PI / 2, 0, 0]} material={m} userData={{ noClip: true }}>
        <coneGeometry args={[L * 0.42, L, 40, 1, true]} />
      </mesh>
    </group>
  );
};

/** The back yard in front of the wall: grass, a path, a fence at SCAM.fenceZ and a sun that sets behind it (`sun`
 * 1 = above the fence, 0 = gone); `light` 0..1 how lit the ground is (dusk, night). */
export const BackYard: React.FC<{ sun?: number; light?: number }> = ({ sun = 0, light = 1 }) => {
  const l = qz(light, 10);
  const grass = mat("clay", new THREE.Color("#2f5a2c").multiplyScalar(0.25 + 0.75 * l).getStyle());
  const path = mat("clay", new THREE.Color("#8d877d").multiplyScalar(0.25 + 0.75 * l).getStyle());
  const wood = mat("clay", new THREE.Color("#6b4a32").multiplyScalar(0.25 + 0.75 * l).getStyle());
  const sy = -0.6 + 2.2 * qz(sun, 20);
  return (
    <group>
      <mesh position={[0, -0.01, 5.5]} rotation={[-Math.PI / 2, 0, 0]} material={grass} receiveShadow>
        <planeGeometry args={[22, 13]} />
      </mesh>
      <mesh position={[0, 0.005, 5.2]} rotation={[-Math.PI / 2, 0, 0.35]} material={path} receiveShadow>
        <planeGeometry args={[1.1, 12]} />
      </mesh>
      {Array.from({ length: 34 }, (_, i) => (
        <mesh key={i} position={[-8.25 + i * 0.5, 0.8, SCAM.fenceZ]} material={wood} castShadow>
          <BevelGeometry args={[0.44, 1.6 + ((i * 7) % 3) * 0.03, 0.06]} />
        </mesh>
      ))}
      <mesh position={[0, 1.2, SCAM.fenceZ - 0.06]} material={wood}>
        <BevelGeometry args={[17, 0.1, 0.05]} />
      </mesh>
      {sun > 0.01 && (
        <mesh position={[-2.5, sy, SCAM.fenceZ + 4]} material={glow("#ffb04a", 0.95)}>
          <sphereGeometry args={[0.9, 32, 16]} />
        </mesh>
      )}
    </group>
  );
};

/** A cat walking along +x; `walk` its stride phase (radians), `eyes` 0..1 eye-shine, `bright` 0..1 how lit it is. */
export const Cat3D: React.FC<Group & { walk?: number; eyes?: number; bright?: number }> = ({ walk = 0, eyes = 0, bright = 1, ...g }) => {
  const fur = mat("clay", new THREE.Color("#8a8f99").multiplyScalar(0.3 + 0.7 * qz(bright, 10)).getStyle());
  const leg = (x: number, z: number, ph: number) => (
    <mesh key={`${x}${z}`} position={[x + 0.05 * Math.sin(walk + ph), 0.13, z]} rotation={[0, 0, 0.35 * Math.sin(walk + ph)]} material={fur} castShadow>
      <cylinderGeometry args={[0.035, 0.03, 0.26, 8]} />
    </mesh>
  );
  return (
    <group {...g}>
      <mesh position={[0, 0.33, 0]} scale={[0.36, 0.15, 0.14]} material={fur} castShadow>
        <sphereGeometry args={[1, 20, 14]} />
      </mesh>
      <group position={[0.36, 0.45 + 0.01 * Math.sin(walk * 2), 0]}>
        <mesh material={fur} castShadow><sphereGeometry args={[0.11, 18, 12]} /></mesh>
        <mesh position={[0.01, 0.1, 0.05]} rotation={[0.2, 0, -0.1]} material={fur}><coneGeometry args={[0.04, 0.09, 6]} /></mesh>
        <mesh position={[0.01, 0.1, -0.05]} rotation={[-0.2, 0, -0.1]} material={fur}><coneGeometry args={[0.04, 0.09, 6]} /></mesh>
        {[0.04, -0.04].map((z) => (
          <mesh key={z} position={[0.09, 0.02, z]} material={eyes > 0.05 ? glow("#d8fff0", 0.4 + 0.6 * qz(eyes)) : mat("glossy")}>
            <sphereGeometry args={[0.022, 10, 8]} />
          </mesh>
        ))}
      </group>
      <mesh position={[-0.42, 0.48, 0]} rotation={[0, 0, 0.9 + 0.15 * Math.sin(walk * 0.5)]} material={fur}>
        <cylinderGeometry args={[0.025, 0.02, 0.38, 8]} />
      </mesh>
      {leg(0.22, 0.07, 0)}{leg(0.22, -0.07, Math.PI)}{leg(-0.22, 0.07, Math.PI)}{leg(-0.22, -0.07, 0)}
    </group>
  );
};

/** A sensor's surface: a grid of colour pixels under their red, green and blue filters (the Bayer layout: green on
 * the diagonal), seen from +y. `lit` 0..1 how much light lands; `grey` 0..1 drains every pixel to the same grey. */
export const PixelGrid: React.FC<Group & { n?: number; lit?: number; grey?: number; f?: number; hit?: number | number[] }> = ({ n = 8, lit = 0.5, grey = 0, f = 0, hit, ...g }) => {
  const pk = 1 + 0.04 * punch(f, hit);
  const s = 0.3;
  const cols = ["#ff3b3b", "#3bff6a", "#3b6aff"];
  const l = qz(lit, 10), gr = qz(grey, 10);
  const cells: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const k = (i % 2) + (j % 2);           // 0 red, 1 green, 2 blue
    const c = new THREE.Color(cols[k]).lerp(new THREE.Color("#7d828c"), gr).getStyle();
    cells.push(
      <mesh key={`${i}-${j}`} position={[(i - (n - 1) / 2) * s, 0.05, (j - (n - 1) / 2) * s]} material={l > 0.05 ? glow(c, 0.2 + 0.35 * l) : mat("glossy", c)}>
        <BevelGeometry args={[s * 0.86, 0.06, s * 0.86]} />
      </mesh>,
    );
  }
  return (
    <group {...g} scale={pk}>
      <mesh material={mat("ceramic")}><BevelGeometry args={[n * s + 0.3, 0.06, n * s + 0.3]} /></mesh>
      {cells}
    </group>
  );
};

function spectrumTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 8;
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 512, 0);
  [["#7a2cff", 0], ["#2b5bff", 0.14], ["#20d6ff", 0.27], ["#30ff6a", 0.4], ["#fff23a", 0.52], ["#ff8a1c", 0.63], ["#ff1e1e", 0.72], ["#3a0508", 0.8], ["#050102", 1]]
    .forEach(([col, s]) => gr.addColorStop(s as number, col as string));
  g.fillStyle = gr; g.fillRect(0, 0, 512, 8);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** The visible spectrum as a glowing strip along +x (violet to red, then dark where infrared begins), `len` long;
 * `k` 0..1 draws it on from the violet end. `VIS_END` is where the red ends along it (0..1). */
export const VIS_END = 0.76;
export const SpectrumStrip: React.FC<Group & { len?: number; k?: number }> = ({ len = 2, k = 1, ...g }) => {
  const tex = useMemo(() => spectrumTexture(), []);
  const m = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), [tex]);
  const kk = Math.max(0.01, qz(k, 30));
  tex.repeat.set(kk, 1);
  return (
    <group {...g}>
      <mesh position={[(len * kk) / 2, 0, 0]} material={m} userData={{ noClip: true }}>
        <planeGeometry args={[len * kk, 0.16]} />
      </mesh>
    </group>
  );
};

/** A click: a ring that pops out from a point and fades over ~12 frames from `at` (local frame `f`). */
export const ClickRing: React.FC<Group & { f: number; at: number; color?: string; r?: number }> = ({ f, at, color = TECH.white, r = 0.3, ...g }) => {
  const u = (f - at) / 12;
  if (u < 0 || u > 1) return null;
  return (
    <group {...g}>
      <mesh scale={0.3 + u * 1.4} material={glow(color, Math.round((1 - u) * 10) / 10)} userData={{ noClip: true }}>
        <torusGeometry args={[r, 0.012, 8, 48]} />
      </mesh>
    </group>
  );
};
