// Lake (2026-12-10, for v-20261210-41 Lake Peigneur): a shallow lake that can turn into a whirlpool and drain, its
// muddy bed, a wooded shore, a land-style drilling rig on a barge, plain cargo barges, a crew boat and a canal
// waterfall. Units: about one unit = 10 m; the lake is LAKE.R across from its centre. Illustrations, not to scale.
//   - `Whirlpool`: the lake surface (x-z plane, centre at the origin, y = `y`); `funnel` 0..1 deepens a vortex at the
//     centre, `swirl` 0..1 draws spiral foam lines turning in toward it (they speed up near the middle with `frame`);
//     `lakeSurface(r, funnel)` gives the same height in JS so floating things ride the funnel.
//   - `LakeBed`: the mud bowl under the water, with a crater round the centre (`crater` 0..1); visible as the level drops.
//   - `Shore`: a ring of low ground with cypress and live-oak trees round the lake, seeded.
//   - `DrillRig`: a barge with a lattice derrick, drawworks house and drill string (`spin` turns the pipe and rotary
//     table); `tilt` leans it (radians about x), origin at the barge's waterline.
//   - `Barge`: a flat rake-ended deck barge; `CrewBoat`: a small open boat with hard-hatted figures (`crew`).
//   - `Waterfall`: a sheet of falling water from `at` down `height`, streaks scrolling with `frame`, foam at its foot; `k` 0..1 flow.
// Pure functions of their props; seeded scatter; no figures.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { type V3 } from "../core";
import { glow } from "../Proc";
import { canvasTexture } from "../textures";

export const LAKE = { R: 16, FUNNEL_R: 5, DEPTH: 3.2 } as const;
const cl = (x: number) => Math.min(1, Math.max(0, x));

/** The lake surface's height at distance r from the centre for a funnel strength 0..1 (matches the shader). */
export function lakeSurface(r: number, funnel: number): number {
  const fr = LAKE.FUNNEL_R;
  return -LAKE.DEPTH * funnel * Math.exp(-(r * r) / (fr * fr) * 1.4) - 0.6 * funnel * Math.exp(-(r * r) / (fr * fr * 0.08));
}

export type WhirlpoolProps = { frame: number; funnel?: number; swirl?: number; y?: number; color?: string; foam?: string; radius?: number };

export const Whirlpool: React.FC<WhirlpoolProps> = ({ frame, funnel = 0, swirl = 0, y = 0, color = "#6f6a4c", foam = "#e8e4d4", radius = LAKE.R }) => {
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.22, metalness: 0.12 });
    m.userData.u = { uT: { value: 0 }, uF: { value: 0 }, uS: { value: 0 } };
    m.onBeforeCompile = (sh) => {
      const u = m.userData.u as Record<string, { value: number }>;
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uT; uniform float uF; varying vec2 vPol;")
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          float r = length(position.xy);
          float fr = ${LAKE.FUNNEL_R.toFixed(2)};
          float h = -${LAKE.DEPTH.toFixed(2)} * uF * exp(-(r*r)/(fr*fr)*1.4) - 0.6 * uF * exp(-(r*r)/(fr*fr*0.08));
          h += 0.03 * sin(position.x * 1.7 + uT * 0.09) * sin(position.y * 1.3 - uT * 0.07);
          transformed.z += h;
          vPol = vec2(r, atan(position.y, position.x));`)
        .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
          {
            float rr = length(position.xy) + 1e-4;
            float frr = ${LAKE.FUNNEL_R.toFixed(2)};
            float dh = ${LAKE.DEPTH.toFixed(2)} * uF * exp(-(rr*rr)/(frr*frr)*1.4) * 2.8 * rr / (frr*frr);
            vec2 dir = position.xy / rr;
            objectNormal = normalize(vec3(-dir * dh, 1.0));
          }`);
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uT; uniform float uF; uniform float uS; varying vec2 vPol;")
        .replace("#include <color_fragment>", `#include <color_fragment>
          {
            float r = vPol.x, a = vPol.y;
            float fr = ${LAKE.FUNNEL_R.toFixed(2)};
            float speed = 0.02 + 0.22 * exp(-r / fr);
            float sw = sin(a * 6.0 + log(r + 0.4) * 9.0 - uT * speed * 6.0);
            float mask = uS * exp(-r / (fr * 1.6));
            float f = smoothstep(0.55, 0.95, sw) * mask;
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${new THREE.Color(foam).toArray().map((v) => v.toFixed(3)).join(",")}), f * 0.75);
            float core = uF * exp(-(r * r) / (fr * fr * 0.05));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.06, 0.05, 0.04), core);
          }`);
    };
    m.customProgramCacheKey = () => `dlake-${color}-${foam}`;
    return m;
  }, [color, foam]);
  const u = mat.userData.u as Record<string, { value: number }>;
  u.uT!.value = frame; u.uF!.value = funnel; u.uS!.value = swirl;
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, y, 0]} material={mat} receiveShadow userData={{ noFail: true }}>
      <circleGeometry args={[radius, 220]} />
    </mesh>
  );
};

/** The lake's mud bed: a shallow bowl with a crater round the centre. */
export const LakeBed: React.FC<{ crater?: number; y?: number }> = ({ crater = 0, y = -0.6 }) => {
  const geo = useMemo(() => {
    const g = new THREE.CircleGeometry(LAKE.R + 1, 160, 0, Math.PI * 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    const base = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getY(i));
      base[i] = -0.4 * (1 - (r / (LAKE.R + 1)) ** 2) + (random(`lb-${i}`) - 0.5) * 0.06;
    }
    g.userData.base = base;
    return g;
  }, []);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const base = geo.userData.base as Float32Array;
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getY(i));
    p.setZ(i, base[i]! - crater * 6 * Math.exp(-(r * r) / 30));
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  return (
    <mesh geometry={geo} rotation-x={-Math.PI / 2} position={[0, y, 0]} receiveShadow userData={{ noFail: true }}>
      <meshStandardMaterial color="#5a4a36" roughness={0.95} />
    </mesh>
  );
};

/** A ring of low ground with seeded cypress and live oaks round the lake. */
export const Shore: React.FC<{ seed?: string; trees?: number }> = ({ seed = "peigneur", trees = 70 }) => {
  const list = useMemo(() => Array.from({ length: trees }, (_, i) => {
    const a = random(`${seed}-a${i}`) * Math.PI * 2, r = LAKE.R + 0.8 + random(`${seed}-r${i}`) * 9;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, h: 1.2 + random(`${seed}-h${i}`) * 1.4, oak: random(`${seed}-o${i}`) > 0.55 };
  }), [seed, trees]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.12, 0]} receiveShadow>
        <ringGeometry args={[LAKE.R - 0.2, LAKE.R + 40, 96, 1]} />
        <meshStandardMaterial color="#56663f" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.13, 0]}>
        <ringGeometry args={[LAKE.R - 0.2, LAKE.R + 0.6, 96, 1]} />
        <meshStandardMaterial color="#8a7a58" roughness={1} />
      </mesh>
      {list.map((t, i) => (
        <group key={i} position={[t.x, 0.12, t.z]}>
          <mesh position={[0, t.h * 0.35, 0]} castShadow><cylinderGeometry args={[0.05, 0.1, t.h * 0.7, 6]} /><meshStandardMaterial color="#4a3a2a" roughness={1} /></mesh>
          {t.oak
            ? <mesh position={[0, t.h * 0.8, 0]} scale={[1.2, 0.7, 1.2]} castShadow><sphereGeometry args={[t.h * 0.45, 10, 8]} /><meshStandardMaterial color="#3d5a2c" roughness={1} /></mesh>
            : <mesh position={[0, t.h * 0.85, 0]} castShadow><coneGeometry args={[t.h * 0.3, t.h * 0.9, 9]} /><meshStandardMaterial color="#4f6b34" roughness={1} /></mesh>}
        </group>
      ))}
    </group>
  );
};

const RUST = "#7c3f26", DECK = "#55585c", RED = "#b3352b", WHITE = "#e6e4dd";

/** One lattice leg of the derrick from a to b. */
const Strut: React.FC<{ a: V3; b: V3; r?: number; color?: string }> = ({ a, b, r = 0.035, color = RED }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const len = va.distanceTo(vb);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return (
    <mesh position={mid} quaternion={q} castShadow>
      <cylinderGeometry args={[r, r, len, 6]} />
      <meshStandardMaterial color={color} roughness={0.5} metalness={0.5} />
    </mesh>
  );
};

export type DrillRigProps = { frame?: number; spin?: number; tilt?: number; lights?: number };

/** A land-style drilling rig on a barge: origin at the waterline amidships, derrick on +y. */
export const DrillRig: React.FC<DrillRigProps> = ({ frame = 0, spin = 1, tilt = 0, lights = 1 }) => {
  const H = 3.4, b0 = 0.55, b1 = 0.14, top = 0.45;
  const legs: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const levels = 7;
  const at = (sx: number, sz: number, k: number): V3 => { const w = b0 + (b1 - b0) * k; return [sx * w, top + H * k, sz * w]; };
  return (
    <group rotation-x={tilt}>
      {/* the barge */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow><boxGeometry args={[3.2, 0.45, 1.9]} /><meshStandardMaterial color={RUST} roughness={0.8} metalness={0.3} /></mesh>
      <mesh position={[0, 0.29, 0]} receiveShadow><boxGeometry args={[3.15, 0.04, 1.85]} /><meshStandardMaterial color={DECK} roughness={0.9} /></mesh>
      {/* substructure and rig floor */}
      <mesh position={[0, 0.38, 0]} castShadow><boxGeometry args={[1.3, 0.16, 1.3]} /><meshStandardMaterial color="#6d6f72" roughness={0.6} metalness={0.4} /></mesh>
      {/* drawworks house and mud tanks */}
      <mesh position={[-1.05, 0.55, 0.3]} castShadow><boxGeometry args={[0.8, 0.5, 0.9]} /><meshStandardMaterial color={WHITE} roughness={0.6} /></mesh>
      <mesh position={[1.15, 0.47, -0.45]} castShadow><boxGeometry args={[0.7, 0.34, 0.7]} /><meshStandardMaterial color="#c9a23a" roughness={0.6} /></mesh>
      <mesh position={[1.15, 0.47, 0.45]} castShadow><cylinderGeometry args={[0.22, 0.22, 0.34, 14]} /><meshStandardMaterial color="#8d9196" roughness={0.4} metalness={0.6} /></mesh>
      {/* the derrick: four legs and braces */}
      {legs.map(([sx, sz], i) => <Strut key={`l${i}`} a={at(sx, sz, 0)} b={at(sx, sz, 1)} r={0.045} />)}
      {Array.from({ length: levels }, (_, j) => {
        const k0 = j / levels, k1 = (j + 1) / levels;
        return legs.map(([sx, sz], i) => {
          const [nx, nz] = legs[(i + 1) % 4]!;
          return (
            <group key={`b${j}-${i}`}>
              <Strut a={at(sx, sz, k1)} b={at(nx, nz, k1)} r={0.022} />
              <Strut a={at(sx, sz, k0)} b={at(nx, nz, k1)} r={0.018} color="#c8c4bb" />
            </group>
          );
        });
      })}
      {/* crown block and travelling block */}
      <mesh position={[0, top + H + 0.08, 0]} castShadow><boxGeometry args={[0.36, 0.16, 0.36]} /><meshStandardMaterial color="#d6b23e" roughness={0.5} metalness={0.4} /></mesh>
      <mesh position={[0, top + H * 0.62, 0]} castShadow><boxGeometry args={[0.14, 0.26, 0.12]} /><meshStandardMaterial color="#d6b23e" roughness={0.5} metalness={0.4} /></mesh>
      <mesh position={[0, top + H * 0.81, 0]}><cylinderGeometry args={[0.006, 0.006, H * 0.38, 4]} /><meshStandardMaterial color="#222" /></mesh>
      {/* the drill string turning, through the rotary table, down under the barge */}
      <group rotation-y={spin * frame * 0.25}>
        <mesh position={[0, top + 0.12, 0]}><cylinderGeometry args={[0.16, 0.16, 0.06, 12]} /><meshStandardMaterial color="#3a3c40" roughness={0.4} metalness={0.7} /></mesh>
        <mesh position={[0.11, top + 0.16, 0]}><boxGeometry args={[0.05, 0.03, 0.05]} /><meshStandardMaterial color="#d6b23e" /></mesh>
        <mesh position={[0, top + H * 0.3, 0]}><cylinderGeometry args={[0.035, 0.035, H * 0.6, 10]} /><meshStandardMaterial color="#9aa0a6" roughness={0.3} metalness={0.9} /></mesh>
        <mesh position={[0, -1.4, 0]}><cylinderGeometry args={[0.035, 0.035, 3, 10]} /><meshStandardMaterial color="#9aa0a6" roughness={0.3} metalness={0.9} /></mesh>
      </group>
      {/* work lights */}
      {[[-0.5, 1.4, 0.5], [0.5, 2.4, -0.4], [0, top + H, 0.2]].map((q, i) => (
        <mesh key={`w${i}`} position={q as V3} material={glow("#fff2c8", 0.9 * lights)}><sphereGeometry args={[0.05, 8, 6]} /></mesh>
      ))}
    </group>
  );
};

/** A flat deck barge, rake ends, origin at the waterline amidships; length along x. */
export const Barge: React.FC<{ color?: string; len?: number; load?: boolean }> = ({ color = "#6b4a32", len = 2.6, load = true }) => {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    const L = len / 2, h = 0.32, r = 0.35;
    s.moveTo(-L + r, -h); s.lineTo(L - r, -h); s.lineTo(L, 0.05); s.lineTo(L, 0.1); s.lineTo(-L, 0.1); s.lineTo(-L, 0.05); s.closePath();
    return s;
  }, [len]);
  return (
    <group>
      <mesh position={[0, 0, -0.45]} castShadow receiveShadow>
        <extrudeGeometry args={[shape, { depth: 0.9, bevelEnabled: false }]} />
        <meshStandardMaterial color={color} roughness={0.85} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.11, 0]}><boxGeometry args={[len - 0.1, 0.02, 0.86]} /><meshStandardMaterial color="#3e4044" roughness={0.9} /></mesh>
      {load ? <mesh position={[0, 0.25, 0]} castShadow scale={[len * 0.32, 0.22, 0.32]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#b9a37c" roughness={1} /></mesh> : null}
    </group>
  );
};

/** A small open crew boat with hard-hatted figures; bow +x. */
export const CrewBoat: React.FC<{ crew?: number; frame?: number }> = ({ crew = 4, frame = 0 }) => (
  <group>
    <mesh position={[0, 0.02, 0]} castShadow scale={[1, 0.35, 0.42]}><sphereGeometry args={[0.6, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#dfe3e6" roughness={0.5} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.03, 0]} rotation-x={-Math.PI / 2} scale={[1, 0.42, 1]}><circleGeometry args={[0.58, 16]} /><meshStandardMaterial color="#8a8f94" roughness={0.8} /></mesh>
    {Array.from({ length: crew }, (_, i) => {
      const x = -0.35 + (i % 4) * 0.22, z = (Math.floor(i / 4) - 0.5) * 0.12 + (i % 2 ? 0.05 : -0.05);
      const bob = 0.01 * Math.sin(frame / 7 + i);
      return (
        <group key={i} position={[x, 0.05 + bob, z]}>
          <mesh position={[0, 0.1, 0]}><capsuleGeometry args={[0.035, 0.09, 4, 8]} /><meshStandardMaterial color={i % 2 ? "#e07a2a" : "#3b5b8a"} roughness={0.8} /></mesh>
          <mesh position={[0, 0.2, 0]}><sphereGeometry args={[0.032, 8, 6]} /><meshStandardMaterial color="#c99a78" roughness={0.8} /></mesh>
          <mesh position={[0, 0.225, 0]}><sphereGeometry args={[0.036, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#f2c81e" roughness={0.5} /></mesh>
        </group>
      );
    })}
  </group>
);

function streakTexture(): THREE.Texture {
  return canvasTexture("dlake-falls", 128, 256, (g) => {
    g.fillStyle = "rgba(150,140,110,1)"; g.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 90; i++) {
      const x = random(`fs-x${i}`) * 128, y = random(`fs-y${i}`) * 256, h = 20 + random(`fs-h${i}`) * 70, w = 1 + random(`fs-w${i}`) * 3;
      g.fillStyle = `rgba(245,240,225,${0.35 + random(`fs-a${i}`) * 0.5})`;
      g.fillRect(x, y, w, h); g.fillRect(x, y - 256, w, h);
    }
  });
}

/** A sheet of water falling from `at` (top centre) down `height`, `width` across, facing +z; streaks scroll with frame. */
export const Waterfall: React.FC<{ frame: number; at: V3; height: number; width: number; k?: number; rotY?: number }> = ({ frame, at, height, width, k = 1, rotY = 0 }) => {
  const tex = useMemo(() => {
    const t = streakTexture().clone();
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, width / 1.5), Math.max(1, height / 3));
    t.needsUpdate = true;
    return t;
  }, [width, height]);
  tex.offset.y = (frame * 0.035) % 1;
  const kk = cl(k);
  const h = height * kk;
  return (
    <group position={at} rotation-y={rotY}>
      {h > 0.01 ? (
        <mesh position={[0, -h / 2, 0.25]} rotation-x={-0.12}>
          <planeGeometry args={[width, h, 1, 1]} />
          <meshStandardMaterial map={tex} transparent opacity={0.92} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
      {kk > 0.9 ? Array.from({ length: 14 }, (_, i) => {
        const life = ((frame * 0.6 + i * 7) % 40) / 40;
        const x = (random(`wf-${i}`) - 0.5) * width;
        return (
          <mesh key={i} position={[x, -height + life * 1.6, 0.3 + life * 0.8]} scale={0.4 + life * 0.9}>
            <sphereGeometry args={[0.2, 8, 6]} />
            <meshStandardMaterial color="#efeadc" transparent opacity={0.55 * (1 - life)} roughness={1} depthWrite={false} />
          </mesh>
        );
      }) : null}
    </group>
  );
};
