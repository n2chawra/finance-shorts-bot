// Study-rule pieces for the 3D kit (2026-12-09): from the How Tech Works studies of "Yamaha Patented An Engine
// That Makes Zero Power" (accent colour callout, linear glide pan) and "What's Inside the Xbox Series X?" (a
// thermal particle stream along the ducts). Each wraps the video's own models, is a pure function of the frame
// (`f`, default the Sequence's) and draws no figures: words only on a Label3D, from params.
import { Line } from "@react-three/drei";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Easing, useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { CamKey } from "./Camera3D";
import { TECH, type V3 } from "./core";
import { Label3D } from "./Label3D";
import { accentK, ductPoints, glideY, xrayOpacity } from "./studied2Geo";

export { accentK, ductPoints, glideY, xrayOpacity };

const useF = (f?: number) => { const own = useCurrentFrame(); return f ?? own; };

type Base = { emissive?: THREE.Color; ei: number };

/** Accent colour callout: when the line names one key component, its mesh fades in an emissive blue or yellow
 * glow over 0.3 s from that word (`at`) while a pointer line draws out to a name label (`label`, from params).
 * Wrap the part's own model as children; `end` lets the glow fade back. Use for "this part here does X". */
export const AccentCallout: React.FC<{
  children: React.ReactNode;
  at: number;
  end?: number;
  color?: "blue" | "yellow" | string;
  /** glow strength at full */
  glow?: number;
  /** a point on the part for the pointer, and the label's offset from it */
  anchor?: V3;
  offset?: V3;
  label?: string;
  px?: number;
  f?: number;
}> = ({ children, at, end, color = "blue", glow = 1.4, anchor = [0, 0, 0], offset = [0.8, 0.6, 0], label, px = 46, f }) => {
  const frame = useF(f);
  const hue = color === "blue" ? TECH.cyan : color === "yellow" ? TECH.amber : color;
  const col = useMemo(() => new THREE.Color(hue), [hue]);
  const k = accentK(frame, at, 9, end);
  const root = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    root.current?.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || o.userData.noFade) return;
      const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((m) => {
        if (m.userData.accentOwner === mesh.uuid) return m;
        const c = m.clone() as THREE.MeshStandardMaterial;
        c.userData = { ...m.userData, accentOwner: mesh.uuid, accentBase: { emissive: c.emissive?.clone(), ei: c.emissiveIntensity ?? 0 } as Base };
        return c;
      });
      mesh.material = Array.isArray(mesh.material) ? mats : mats[0]!;
      for (const m of mats as THREE.MeshStandardMaterial[]) {
        const b = m.userData.accentBase as Base;
        if (!m.emissive || !b.emissive) continue;
        m.emissive.copy(b.emissive).lerp(col, k);
        m.emissiveIntensity = b.ei + (glow - b.ei) * k;
      }
    });
  });
  return (
    <group>
      <group ref={root}>{children}</group>
      {label && k > 0 && <Label3D at={anchor} offset={offset} text={label} color={hue} start={at} end={end} px={px} />}
    </group>
  );
};

/** Linear smooth pan: the camera and its look point glide together along the vertical (y) axis by `dy` over
 * 1.5 s (`dur` frames) from frame `f0`, at an even speed with no ease, to carry the eye along a long assembly
 * (a crankshaft, a rack, a tower). Returns Camera3D keys to splice into a shot list. */
export function glidePan(f0: number, pos: V3, look: V3, dy: number, dur = 45, fov = 35): CamKey[] {
  return [
    { f: f0, pos, look, fov },
    { f: f0 + dur, pos: [pos[0], pos[1] + dy, pos[2]], look: [look[0], look[1] + dy, look[2]], fov, ease: Easing.linear },
  ];
}

/** Linear smooth pan as a named camera piece (same keys as `glidePan`): glide the camera and its look point along
 * the vertical (y) axis at an even speed over 1.5 s to carry the eye along a long assembly. Splice the returned
 * Camera3D keys into the shot list: `GlidePan(f0, pos, look, dy)`. */
export const GlidePan = glidePan;

/** Thermal flow particle stream: small coloured point particles travel along a duct (`path`, [x, y, z] points
 * through the casing's own vents and channels) at `speed` units a second, warming from `cold` to `hot` along the
 * way, from frame `start` (the word that says air or coolant moves). Use when the line describes cooling or air
 * moving through a machine; `duct` also draws the channel as a faint tube. */
export const DuctFlow: React.FC<{
  path: V3[];
  start: number;
  end?: number;
  n?: number;
  speed?: number;
  size?: number;
  cold?: string;
  hot?: string;
  duct?: boolean;
  f?: number;
}> = ({ path, start, end, n = 60, speed = 0.8, size = 0.03, cold = "#5ad1ff", hot = "#ff8a3c", duct = true, f }) => {
  const frame = useF(f);
  const on = accentK(frame, start, 12, end);
  const pts = on > 0 ? ductPoints(frame, path, n, speed, 30, start, 0.02) : [];
  const ref = useRef<THREE.InstancedMesh>(null);
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const c0 = useMemo(() => new THREE.Color(cold), [cold]), c1 = useMemo(() => new THREE.Color(hot), [hot]);
  const tmp = useMemo(() => new THREE.Color(), []);
  const y0 = Math.min(...path.map((p) => p[1])), y1 = Math.max(...path.map((p) => p[1]));
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    pts.forEach((p, i) => {
      im.setMatrixAt(i, m4.makeScale(size * on, size * on, size * on).setPosition(...p));
      im.setColorAt(i, tmp.copy(c0).lerp(c1, y1 > y0 ? (p[1] - y0) / (y1 - y0) : 0));
    });
    im.count = pts.length;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });
  return (
    <group>
      {duct && <Line points={path} color={cold} lineWidth={6} transparent opacity={0.18 * Math.max(on, 0.4)} />}
      <instancedMesh ref={ref} args={[undefined, undefined, n]} frustumCulled={false} userData={{ noFade: true }}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
};

type ShellBase = { opacity: number; transparent: boolean; depthWrite: boolean };

/** X-ray material dissolve: on its word (`at`) the outer shell or casing (`shell`, the part's own model) fades from
 * fully solid to 15% opacity over 0.5 s, like an x-ray, while the interior (`children`, or `inside(t)` given the
 * frames since the dissolve began, 0 before) starts moving behind it. Use when the line says "inside it" or
 * "under the cover" and the hidden mechanism should be seen through the casing without cutting it open;
 * `end` brings the shell back. */
export const XRayShell: React.FC<{
  shell: React.ReactNode;
  children?: React.ReactNode;
  inside?: (t: number) => React.ReactNode;
  at: number;
  end?: number;
  dur?: number;
  floor?: number;
  f?: number;
}> = ({ shell, children, inside, at, end, dur = 15, floor = 0.15, f }) => {
  const frame = useF(f);
  const op = xrayOpacity(frame, at, dur, floor, end);
  const root = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    root.current?.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || o.userData.noFade) return;
      const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((m) => {
        if (m.userData.xrayOwner === mesh.uuid) return m;
        const c = m.clone();
        c.userData = { ...m.userData, xrayOwner: mesh.uuid, xrayBase: { opacity: c.opacity, transparent: c.transparent, depthWrite: c.depthWrite } as ShellBase };
        return c;
      });
      mesh.material = Array.isArray(mesh.material) ? mats : mats[0]!;
      for (const m of mats) {
        const b = m.userData.xrayBase as ShellBase;
        const see = op < 0.999;
        m.transparent = see || b.transparent;
        m.opacity = b.opacity * op;
        m.depthWrite = see ? false : b.depthWrite;
      }
    });
  });
  const t = Math.max(0, frame - at);
  return (
    <group>
      <group ref={root}>{shell}</group>
      {children}
      {inside?.(frame >= at ? t : 0)}
    </group>
  );
};
