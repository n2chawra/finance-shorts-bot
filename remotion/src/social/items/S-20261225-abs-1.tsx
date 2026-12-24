/**
 * S-20261225-abs-1 (post, part_for; a quiz, the answer is in the caption only): a low, close view of the end of a
 * diesel locomotive's bogie in daylight. The 1.02 m steel wheel stands on the shiny rail head; outside it the cast
 * bogie frame with its axlebox, pedestal legs, coil springs, the tread brake shoe on its hanger and the brake
 * cylinder; above, the body's sill and the box the pipe is fed from. One small bent steel pipe with a rubber end
 * comes down from the frame's end and points at the spot where wheel meets rail: ringed. Nothing comes out of it.
 * Real layout: the pipe's mouth sits a few centimetres over the rail head, some 30 cm ahead of the contact
 * (US patent 3140887A; RSSB). Units are metres; rail top is y = 0, the track runs along z, this rail is at x = +0.755.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, SAFE, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { BBox, Rod, Spring } from "./art-20261219-abs";
import { canvasTex, mat, speckle, StillCam, toScreen, type Pose } from "./art-20261225-abs-1";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const { w: W, h: H } = SIZE.post;

const XR = 0.755; // this rail's centre line
const RW = 0.511; // wheel radius on the tread
const AXLES = [0, -1.9, -3.8]; // a three-axle bogie; ours is the end axle
const POSE: Pose = { pos: [2.6, 0.7, 3.4], look: [1.0, 0.66, -0.3], fov: 42 };
const at = (p: V3) => toScreen(p, POSE, W, H);

// the pipe's centre line: down from the frame's end, then bent in under the brake shoe toward the contact
const PIPE: V3[] = [[0.8, 0.98, 0.99], [0.775, 0.7, 0.98], [0.762, 0.46, 0.96], [0.757, 0.3, 0.88], [XR, 0.17, 0.68], [XR, 0.105, 0.5]];
const NOZZLE: [V3, V3] = [[XR, 0.118, 0.535], [XR, 0.072, 0.4]];

const phys = (key: string, p: THREE.MeshPhysicalMaterialParameters) => mat(`abs25-${key}`, () => new THREE.MeshPhysicalMaterial(p));
const grime = (key: string, base: string, repeat: [number, number] = [2, 2]) => canvasTex(`abs25-grime-${key}`, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  speckle(g, `gr${key}`, 512, 512, 90, ["#6b5a48", "#2a2420", "#8a7660"], 30, 90, 0.05);
  speckle(g, `gd${key}`, 512, 512, 1400, ["#93806a", "#14120f"], 0.6, 1.6, 0.14);
}, repeat);
const M = {
  frame: () => phys("frame", { map: grime("frame", "#3a3b3d"), roughness: 0.74, metalness: 0.35 }),
  cast: () => phys("cast", { map: grime("cast", "#4a4743"), roughness: 0.8, metalness: 0.3 }),
  wheel: () => phys("wheel", { map: grime("wheel", "#57483b", [3, 1]), roughness: 0.7, metalness: 0.5 }),
  bright: () => phys("bright", { color: "#d9dde2", roughness: 0.16, metalness: 1 }),
  railSide: () => phys("railSide", { map: grime("rail", "#6a4a36", [1, 40]), roughness: 0.85, metalness: 0.3 }),
  pipe: () => phys("pipe", { color: "#c4c9cf", roughness: 0.36, metalness: 0.9 }),
  rubber: () => phys("rubber", { color: "#17181a", roughness: 0.82, metalness: 0, sheen: 0.3 }),
  spring: () => phys("spring", { color: "#2c2d30", roughness: 0.5, metalness: 0.6 }),
  shoe: () => phys("shoe", { color: "#4a3a30", roughness: 0.9, metalness: 0.2 }),
  body: () => phys("body", { color: "#1c4f3c", roughness: 0.42, metalness: 0.15, clearcoat: 0.5, clearcoatRoughness: 0.4 }),
  under: () => phys("under", { color: "#232425", roughness: 0.85, metalness: 0.2 }),
  tank: () => phys("tank", { map: grime("tank", "#2f3134", [3, 1]), roughness: 0.6, metalness: 0.4 }),
  concrete: () => phys("concrete", { map: canvasTex("abs25-conc", 256, 256, (g) => {
    g.fillStyle = "#aaa59b"; g.fillRect(0, 0, 256, 256);
    speckle(g, "cc", 256, 256, 700, ["#8f897e", "#c4bfb4", "#75695a"], 0.8, 3, 0.35);
    speckle(g, "cr", 256, 256, 30, ["#7b5a3e"], 8, 30, 0.12);
  }, [4, 1]), roughness: 0.95, metalness: 0 }),
  clip: () => phys("clip", { color: "#3b2f27", roughness: 0.7, metalness: 0.5 }),
};

/** one wheel: hub, dished web, rim, tread and flange turned from a profile; its axis is local y, outboard is +y */
const Wheel: React.FC = () => {
  const geo = useMemo(() => {
    const p: [number, number][] = [
      [0.1, -0.09], [0.1, 0.1], [0.17, 0.1], [0.19, 0.05], [0.4, 0.032], [0.435, 0.075], [0.504, 0.075], [RW - 0.001, 0.066],
      [RW + 0.001, -0.02], [RW + 0.007, -0.043], [RW + 0.029, -0.06], [RW + 0.027, -0.075], [0.5, -0.086], [0.435, -0.086], [0.4, -0.02], [0.19, -0.04], [0.17, -0.09], [0.1, -0.09],
    ];
    const g = new THREE.LatheGeometry(p.map(([r, a]) => new THREE.Vector2(r, a)), 96);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group rotation-z={-Math.PI / 2}>
      <mesh geometry={geo} material={M.wheel()} castShadow receiveShadow />
      {/* the running band, polished by the rail */}
      <mesh position={[0, 0.012, 0]} material={M.bright()} receiveShadow>
        <cylinderGeometry args={[RW + 0.0012, RW + 0.0006, 0.085, 96, 1, true]} />
      </mesh>
      {/* the rim's outer face, worn half bright */}
      <mesh position={[0, 0.0756, 0]} rotation-x={-Math.PI / 2} material={phys("rimface", { color: "#8f8a84", roughness: 0.45, metalness: 0.8 })}>
        <ringGeometry args={[0.44, 0.503, 96]} />
      </mesh>
    </group>
  );
};

/** an axle with both wheels, the axleboxes outside them, the springs on top and the pedestal legs of the frame */
const Wheelset: React.FC<{ z: number }> = ({ z }) => (
  <group position={[0, RW, z]}>
    <mesh rotation-z={Math.PI / 2} material={M.cast()} castShadow receiveShadow><cylinderGeometry args={[0.095, 0.095, 2.2, 32]} /></mesh>
    {/* the traction motor hung on the axle, between the wheels */}
    <mesh position={[0, 0.02, -0.42]} rotation-z={Math.PI / 2} material={M.frame()} castShadow receiveShadow><cylinderGeometry args={[0.36, 0.36, 0.95, 36]} /></mesh>
    <mesh position={[0.52, 0, -0.16]} material={M.frame()} castShadow receiveShadow><boxGeometry args={[0.16, 0.86, 0.95]} /></mesh>
    {[1, -1].map((s) => (
      <group key={s} scale={[s, 1, 1]}>
        <group position={[XR, 0, 0]}><Wheel /></group>
        {/* axlebox with its round bearing cover and three bolts */}
        <BBox args={[0.22, 0.3, 0.32]} position={[1.03, 0, 0]} material={M.cast()} castShadow receiveShadow />
        <mesh position={[1.155, 0, 0]} rotation-z={Math.PI / 2} material={M.cast()} castShadow><cylinderGeometry args={[0.118, 0.125, 0.05, 36]} /></mesh>
        <mesh position={[1.185, 0, 0]} rotation-z={Math.PI / 2} material={phys("cap", { color: "#6d6f73", roughness: 0.5, metalness: 0.7 })} castShadow><cylinderGeometry args={[0.085, 0.1, 0.02, 36]} /></mesh>
        {[0, 1, 2].map((k) => {
          const a = (k / 3) * Math.PI * 2 + 0.5;
          return <mesh key={k} position={[1.2, Math.sin(a) * 0.058, Math.cos(a) * 0.058]} rotation-z={Math.PI / 2} material={M.bright()}><cylinderGeometry args={[0.016, 0.016, 0.018, 6]} /></mesh>;
        })}
        {/* coil springs between the axlebox and the frame */}
        {[-0.085, 0.085].map((dz) => (
          <group key={dz} position={[1.03, 0.15, dz]} rotation-z={Math.PI / 2}>
            <Spring len={0.18} r={0.058} wire={0.013} turns={3.6} material={M.spring()} />
          </group>
        ))}
        {/* pedestal legs either side of the axlebox and the keeper bar under it */}
        {[-0.225, 0.225].map((dz) => <BBox key={dz} args={[0.15, 0.52, 0.1]} position={[1.03, 0.07, dz]} material={M.frame()} castShadow receiveShadow />)}
        <BBox args={[0.11, 0.035, 0.6]} position={[1.03, -0.205, 0]} material={M.frame()} castShadow receiveShadow />
        {[-0.225, 0.225].map((dz) => <mesh key={dz} position={[1.03, -0.235, dz]} material={M.bright()}><cylinderGeometry args={[0.02, 0.02, 0.03, 6]} /></mesh>)}
      </group>
    ))}
  </group>
);

/** the tread brake at the front of our wheel: cast shoe on the tread, its head, the hanger up to the frame, the cylinder */
const Brake: React.FC<{ z: number; side?: 1 | -1 }> = ({ z, side = 1 }) => {
  const geo = useMemo(() => {
    const a0 = (-22 * Math.PI) / 180, a1 = (8 * Math.PI) / 180, r0 = RW + 0.004, r1 = RW + 0.058;
    const s = new THREE.Shape();
    s.moveTo(Math.cos(a0) * r0, Math.sin(a0) * r0);
    s.absarc(0, 0, r0, a0, a1, false);
    s.lineTo(Math.cos(a1) * r1, Math.sin(a1) * r1);
    s.absarc(0, 0, r1, a1, a0, true);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.085, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 16 });
  }, []);
  const a = (-7 * Math.PI) / 180, hz = Math.cos(a) * (RW + 0.085), hy = RW + Math.sin(a) * (RW + 0.085);
  return (
    <group position={[0, 0, z]} scale={[1, 1, side]}>
      <mesh geometry={geo} position={[XR + 0.06, RW, 0]} rotation-y={-Math.PI / 2} material={M.shoe()} castShadow receiveShadow />
      <BBox args={[0.1, 0.2, 0.07]} position={[XR + 0.015, hy, hz]} rotation-x={-a} material={M.frame()} castShadow receiveShadow />
      <mesh position={[XR + 0.015, hy, hz]} rotation-z={Math.PI / 2} material={M.bright()}><cylinderGeometry args={[0.018, 0.018, 0.13, 12]} /></mesh>
      {/* hanger links either side of the head, up to a bracket under the frame */}
      {[-0.06, 0.06].map((dx) => <Rod key={dx} a={[XR + 0.015 + dx, hy, hz]} b={[XR + 0.015 + dx, 0.84, hz + 0.05]} r={0.014} material={M.frame()} />)}
      <BBox args={[0.2, 0.08, 0.1]} position={[XR + 0.03, 0.86, hz + 0.05]} material={M.frame()} castShadow />
      {/* the brake cylinder on the frame's side with its push rod and lever */}
      <mesh position={[1.19, 0.93, 0.42]} rotation-x={Math.PI / 2} material={M.cast()} castShadow receiveShadow><cylinderGeometry args={[0.085, 0.085, 0.24, 28]} /></mesh>
      <mesh position={[1.19, 0.93, 0.29]} rotation-x={Math.PI / 2} material={M.frame()} castShadow><cylinderGeometry args={[0.1, 0.1, 0.025, 28]} /></mesh>
      <Rod a={[1.19, 0.93, 0.54]} b={[1.19, 0.93, 0.7]} r={0.016} material={M.bright()} />
      <Rod a={[1.19, 0.97, 0.7]} b={[1.17, 0.72, 0.68]} r={0.02} material={M.frame()} />
    </group>
  );
};

/** the bogie's cast frame: two side beams outside the wheels and the end and middle cross beams */
const BogieFrame: React.FC = () => (
  <group>
    {[1, -1].map((s) => (
      <group key={s} scale={[s, 1, 1]}>
        <BBox args={[0.17, 0.22, 5.5]} position={[1.03, 0.92, -1.9]} material={M.frame()} castShadow receiveShadow />
        {/* the swelling over each axle */}
        {AXLES.map((z) => <BBox key={z} args={[0.19, 0.1, 0.72]} position={[1.03, 1.05, z]} material={M.frame()} castShadow receiveShadow />)}
        {/* a damper between the first two axles */}
        <Rod a={[1.14, 0.98, -0.62]} b={[1.14, 0.5, -0.5]} r={0.034} material={M.cast()} />
        <Rod a={[1.14, 0.98, -0.62]} b={[1.14, 0.76, -0.565]} r={0.046} material={phys("damper", { color: "#b23a1e", roughness: 0.55, metalness: 0.3 })} />
        <BBox args={[0.08, 0.08, 0.34]} position={[1.09, 0.46, -0.37]} material={M.cast()} castShadow />
      </group>
    ))}
    {[0.82, -0.95, -2.85, -4.6].map((z) => <BBox key={z} args={[2.1, 0.2, 0.14]} position={[0, 0.92, z]} material={M.frame()} castShadow receiveShadow />)}
  </group>
);

/** the little pipe: a rubber hose from the box above, the bent steel pipe clamped to the frame's end, a rubber mouth */
const LittlePipe: React.FC = () => {
  const steel = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(PIPE.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.35), 80, 0.021, 16, false), []);
  const hose = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[1.02, 1.3, 1.02], [0.95, 1.16, 1.01], [0.84, 1.06, 1.0], [0.8, 0.95, 0.99]].map((p) => new THREE.Vector3(...(p as V3)))), 40, 0.027, 14, false), []);
  return (
    <group>
      <mesh geometry={steel} material={M.pipe()} castShadow receiveShadow />
      <mesh geometry={hose} material={M.rubber()} castShadow receiveShadow />
      <Rod a={[0.8, 0.99, 0.99]} b={[0.8, 0.95, 0.99]} r={0.031} material={M.cast()} />
      {/* the rubber mouth with its clip */}
      <Rod a={NOZZLE[0]} b={NOZZLE[1]} r={0.027} material={M.rubber()} />
      <Rod a={[XR, 0.115, 0.527]} b={[XR, 0.109, 0.509]} r={0.031} material={M.bright()} />
      {/* the bracket from the frame's end beam down to a clamp on the pipe */}
      <BBox args={[0.05, 0.36, 0.012]} position={[0.83, 0.68, 0.895]} material={M.frame()} castShadow receiveShadow />
      <BBox args={[0.012, 0.05, 0.1]} position={[0.83, 0.52, 0.94]} material={M.frame()} castShadow />
      <BBox args={[0.085, 0.05, 0.075]} position={[0.775, 0.52, 0.965]} material={M.frame()} castShadow />
      <BBox args={[0.085, 0.05, 0.075]} position={[0.785, 0.78, 0.975]} material={M.frame()} castShadow />
      <BBox args={[0.012, 0.05, 0.1]} position={[0.83, 0.78, 0.94]} material={M.frame()} castShadow />
    </group>
  );
};

/** the locomotive over the bogie: floor, sill, the painted side, the feed box, the fuel tank between the bogies */
const LocoBody: React.FC = () => (
  <group>
    <mesh position={[0, 1.47, 2]} material={M.under()} castShadow receiveShadow><boxGeometry args={[2.9, 0.1, 22]} /></mesh>
    {/* the bogie's centre bearer under the floor */}
    <BBox args={[1.6, 0.34, 1.2]} position={[0, 1.24, -1.9]} material={M.under()} castShadow />
    {[1, -1].map((s) => (
      <group key={s} scale={[s, 1, 1]}>
        <BBox args={[0.14, 0.3, 22]} position={[1.4, 1.38, 2]} material={M.under()} castShadow receiveShadow />
        <mesh position={[1.47, 3.1, 2]} material={M.body()} castShadow receiveShadow><boxGeometry args={[0.06, 2.9, 22]} /></mesh>
      </group>
    ))}
    {/* panel joints, a grille and a door on the side we see */}
    {[-3.2, -0.6, 1.9, 4.4].map((z) => <mesh key={z} position={[1.502, 3.0, z]} material={phys("seam", { color: "#123527", roughness: 0.6 })}><boxGeometry args={[0.006, 2.7, 0.025]} /></mesh>)}
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[1.505, 1.95 + i * 0.07, 0.6]} rotation-z={0.5} material={phys("louvre", { color: "#143c2d", roughness: 0.5, metalness: 0.3 })} castShadow><boxGeometry args={[0.012, 0.05, 1.6]} /></mesh>)}
    {/* the box that feeds the pipe, hung under the sill, with its filler lid */}
    <BBox args={[0.42, 0.36, 0.5]} position={[1.13, 1.42, 1.06]} material={M.frame()} castShadow receiveShadow />
    <mesh position={[1.345, 1.46, 1.06]} rotation-z={Math.PI / 2} material={phys("lid", { color: "#e8b91a", roughness: 0.5, metalness: 0.2 })} castShadow><cylinderGeometry args={[0.085, 0.085, 0.03, 24]} /></mesh>
    <mesh position={[1.365, 1.46, 1.06]} material={M.frame()}><boxGeometry args={[0.02, 0.03, 0.13]} /></mesh>
    {/* the fuel tank between the bogies */}
    <BBox args={[2.6, 0.95, 5.4]} position={[0, 0.82, 4.75]} material={M.tank()} castShadow receiveShadow />
    {[2.5, 4.6, 6.6].map((z) => <mesh key={z} position={[0, 0.82, z]} material={M.under()} castShadow><boxGeometry args={[2.64, 0.99, 0.07]} /></mesh>)}
    <mesh position={[1.31, 1.12, 2.9]} rotation-z={Math.PI / 2} material={phys("fill", { color: "#b3261e", roughness: 0.5 })} castShadow><cylinderGeometry args={[0.06, 0.06, 0.08, 20]} /></mesh>
    {/* air pipes along the sill */}
    <Rod a={[1.31, 1.2, -5]} b={[1.31, 1.2, 2.0]} r={0.016} material={M.pipe()} />
    <Rod a={[1.31, 1.15, -5]} b={[1.31, 1.15, 2.0]} r={0.012} material={M.cast()} />
  </group>
);

/** the track: two flat-bottom rails with a bright running band, concrete sleepers with clips, the ballast bed */
const Track: React.FC = () => {
  const rail = useMemo(() => {
    const s = new THREE.Shape();
    const pts: [number, number][] = [[-0.07, -0.159], [0.07, -0.159], [0.07, -0.148], [0.012, -0.128], [0.009, -0.05], [0.036, -0.036], [0.036, -0.006], [0.028, 0], [-0.028, 0], [-0.036, -0.006], [-0.036, -0.036], [-0.009, -0.05], [-0.012, -0.128], [-0.07, -0.148]];
    pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 110, bevelEnabled: false });
    g.translate(0, 0, -95);
    return g;
  }, []);
  const ballastTex = useMemo(() => canvasTex("abs25-ballast", 1024, 1024, (g) => {
    g.fillStyle = "#5f5a54"; g.fillRect(0, 0, 1024, 1024);
    speckle(g, "b1", 1024, 1024, 9000, ["#8d877e", "#a39d93", "#6f6a63", "#7c6f62", "#b3ada2", "#4a4641"], 3, 8, 0.95);
    speckle(g, "b2", 1024, 1024, 1600, ["#2b2826"], 2, 5, 0.6);
  }, [5, 60]), []);
  const ballast = phys("ballast", { map: ballastTex, roughness: 1, metalness: 0 });
  const stones = useMemo(() => {
    const n = 16000, geo = new THREE.DodecahedronGeometry(1, 0);
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 }), n);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
    const cols = ["#8d877e", "#a39d93", "#6f6a63", "#7c6f62", "#b0aa9f", "#5a554f"];
    for (let i = 0; i < n; i++) {
      const x = -0.4 + random(`sx${i}`) * 3.6, z = -4 + random(`sz${i}`) * 8.5;
      const r = 0.012 + random(`sr${i}`) * 0.013;
      const y = x > 2.3 ? -0.2 - (x - 2.3) * 0.5 : -0.2;
      e.set(random(`sa${i}`) * 6, random(`sb${i}`) * 6, random(`sc${i}`) * 6); q.setFromEuler(e);
      m.compose(new THREE.Vector3(x, y + r * 0.3, z), q, new THREE.Vector3(r * 1.25, r * 0.8, r));
      im.setMatrixAt(i, m);
      im.setColorAt(i, c.set(cols[Math.floor(random(`sk${i}`) * cols.length)]!).multiplyScalar(0.8 + random(`sl${i}`) * 0.4));
    }
    im.castShadow = true; im.receiveShadow = true;
    im.instanceMatrix.needsUpdate = true;
    return im;
  }, []);
  const sleepers = Array.from({ length: 150 }, (_, i) => 6.3 - i * 0.65);
  return (
    <group>
      {[XR, -XR].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh geometry={rail} material={M.railSide()} castShadow receiveShadow />
          <mesh position={[0, 0.0006, -40]} material={M.bright()} receiveShadow><boxGeometry args={[0.05, 0.0012, 110]} /></mesh>
        </group>
      ))}
      {sleepers.map((z) => (
        <group key={z} position={[0, 0, z]}>
          <BBox args={[2.5, 0.2, 0.27]} position={[0, -0.262, 0]} material={M.concrete()} castShadow={z > -12} receiveShadow />
          {z > -9 ? [XR, -XR].map((x) => [-1, 1].map((k) => (
            <group key={`${x}${k}`} position={[x + k * 0.1, -0.15, 0]}>
              <mesh material={M.clip()} castShadow><boxGeometry args={[0.07, 0.022, 0.1]} /></mesh>
              <mesh position={[-k * 0.025, 0.014, 0]} rotation-x={Math.PI / 2} material={M.clip()} castShadow><torusGeometry args={[0.03, 0.008, 6, 14, Math.PI]} /></mesh>
            </group>
          ))) : null}
        </group>
      ))}
      {/* ballast: the bed, its shoulder down to the path, and loose stones near us */}
      <mesh position={[0, -0.2, -40]} rotation-x={-Math.PI / 2} material={ballast} receiveShadow><planeGeometry args={[4.6, 110]} /></mesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[s * 2.9, -0.5, -40]} rotation={[-Math.PI / 2, s * 0.46, 0]} material={ballast} receiveShadow><planeGeometry args={[1.36, 110]} /></mesh>
      ))}
      <primitive object={stones} />
    </group>
  );
};

/** the line side: the path, grass, a second track, fences and trees (seen under the locomotive and in the steel) */
const LineSide: React.FC = () => {
  const grass = useMemo(() => phys("grass", { map: canvasTex("abs25-grass", 512, 512, (g) => {
    g.fillStyle = "#5d6e3a"; g.fillRect(0, 0, 512, 512);
    speckle(g, "g1", 512, 512, 2600, ["#6f8244", "#4c5c2f", "#86934f", "#756b45"], 2, 9, 0.7);
  }, [40, 60]), roughness: 1 }), []);
  const path = phys("path", { color: "#8d8478", roughness: 1 });
  const leaf = [phys("leaf0", { color: "#3f5f2e", roughness: 1 }), phys("leaf1", { color: "#4d6d33", roughness: 1 }), phys("leaf2", { color: "#35522b", roughness: 1 })];
  const bark = phys("bark", { color: "#4b3a2b", roughness: 1 });
  const post = phys("post", { color: "#9a9ca0", roughness: 0.6, metalness: 0.5 });
  return (
    <group>
      <mesh position={[0, -0.82, -60]} rotation-x={-Math.PI / 2} material={grass} receiveShadow><planeGeometry args={[400, 400]} /></mesh>
      {[1, -1].map((s) => <mesh key={s} position={[s * 4.6, -0.8, -40]} rotation-x={-Math.PI / 2} material={path} receiveShadow><planeGeometry args={[2.4, 110]} /></mesh>)}
      {/* a second track's rails beyond the path on our side */}
      {[5.9, 7.33].map((x) => <mesh key={x} position={[x, -0.1, -40]} material={M.railSide()} castShadow><boxGeometry args={[0.07, 0.16, 110]} /></mesh>)}
      <mesh position={[6.6, -0.5, -40]} material={phys("ballast2", { color: "#77726a", roughness: 1 })} receiveShadow><boxGeometry args={[3.6, 0.6, 110]} /></mesh>
      {/* palisade fences and tree lines on both sides */}
      {[1, -1].map((s) => (
        <group key={s}>
          {Array.from({ length: 70 }, (_, i) => <mesh key={i} position={[s * (s > 0 ? 10.4 : 7.5), 0.1, 8 - i * 1.2]} material={post} castShadow><boxGeometry args={[0.07, 1.9, 0.9]} /></mesh>)}
          {Array.from({ length: 34 }, (_, i) => {
            const x = s * ((s > 0 ? 13 : 10) + random(`tx${s}${i}`) * 5), z = 10 - i * 2.6 + random(`tz${s}${i}`) * 1.5, h = 5 + random(`th${s}${i}`) * 5;
            return (
              <group key={i} position={[x, -0.8, z]}>
                <mesh position={[0, h * 0.25, 0]} material={bark} castShadow><cylinderGeometry args={[0.14, 0.22, h * 0.5, 8]} /></mesh>
                <mesh position={[0, h * 0.68, 0]} scale={[1, 1.25, 1]} material={leaf[i % 3]!} castShadow><icosahedronGeometry args={[h * 0.33, 1]} /></mesh>
                <mesh position={[h * 0.14, h * 0.5, h * 0.12]} material={leaf[(i + 1) % 3]!} castShadow><icosahedronGeometry args={[h * 0.22, 1]} /></mesh>
              </group>
            );
          })}
        </group>
      ))}
    </group>
  );
};

const Art: React.FC = () => (
  <DayStage sun={[20, 9.5, 12]} shadowAt={[1, 0.4, -1]} shadowBox={8} softShadows={7} fog={{ near: 40, far: 240 }} fogColor="#d9e2e6" exposure={1.42}
    grade={{ base: "day", warmth: 0.12, saturation: 1.06 }}>
    <StillCam pose={POSE} far={500} />
    <LineSide />
    <Track />
    {AXLES.map((z) => <Wheelset key={z} z={z} />)}
    <BogieFrame />
    <Brake z={0} />
    <LittlePipe />
    <LocoBody />
  </DayStage>
);

const Picture: React.FC = () => {
  const n0 = at(PIPE[3]!), n1 = at(NOZZLE[1]);
  const cx = (n0[0] + n1[0]) / 2, cy = (n0[1] + n1[1]) / 2;
  const rx = Math.hypot(n1[0] - n0[0], n1[1] - n0[1]) / 2 + 56, ry = 78;
  const ang = (Math.atan2(n1[1] - n0[1], n1[0] - n0[0]) * 180) / Math.PI;
  const wheel = at([XR + 0.08, 0.36, 0.1]);
  const mouth = at([XR, 0.06, 0.365]), spot = at([XR, 0.004, 0.03]);
  const ringEdge: [number, number] = [cx - rx * 0.72, cy + ry * 0.75];
  return (
    <Slide kind="post" art={<Art />}>
      <Scrim top={400} bottom={230} color="8,14,18" />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`rotate(${ang} ${cx} ${cy})`} fill="none">
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} stroke={brand.ink} strokeWidth={16} opacity={0.55} />
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} stroke={brand.accent} strokeWidth={8} />
        </g>
        {/* where the pipe points: the spot where wheel meets rail */}
        <line x1={mouth[0]} y1={mouth[1]} x2={spot[0]} y2={spot[1]} stroke={brand.ink} strokeWidth={12} strokeLinecap="round" opacity={0.5} />
        <line x1={mouth[0]} y1={mouth[1]} x2={spot[0]} y2={spot[1]} stroke={brand.accent} strokeWidth={6} strokeLinecap="round" strokeDasharray="4 16" />
        <circle cx={spot[0]} cy={spot[1]} r={15} fill="none" stroke={brand.ink} strokeWidth={12} opacity={0.5} />
        <circle cx={spot[0]} cy={spot[1]} r={15} fill="none" stroke={brand.accent} strokeWidth={6} />
      </svg>
      <Headline kind="post" y={SAFE.post.top + 6} size={92} accent={brand.accent} w={900}>What is this <b>little pipe</b> for?</Headline>
      <Callout kind="post" brand={brand} at={ringEdge} x={Math.max(190, ringEdge[0] - 150)} y={ringEdge[1] + 150} text="this pipe" size={44} />
      <Callout kind="post" brand={brand} at={wheel} x={Math.min(W - 150, wheel[0] + 190)} y={wheel[1] - 210} text="wheel" />
      <Foot kind="post" brand={brand} source="Illustration · Source: RSSB" />
    </Slide>
  );
};

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "post", slides: [Picture] };
export default item;
