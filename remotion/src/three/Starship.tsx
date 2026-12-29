// Starship (2026-12-29, for v-20261229-22, the SN15 belly flop): SpaceX's Starship prototype SN15 as SpaceX's photos
// of May 2021 lay it out, in metres. `Starship` stands along +y, Raptor nozzle exits at y = 0, the nose tip at SN.h
// (about 49 m, the sourced 160 ft), 9 m across: a stainless-steel barrel with weld rings every ~1.8 m and a few long
// seams, an ogive nose, the black hexagonal heat tiles over the windward half (+z, the belly), a pair of forward flaps
// on the nose and a pair of aft flaps on the tail on hinges along the hull at x = ±r (between the tiles and the bare
// steel, with hinge fairings), the skirt with its dark thrust dome, three sea-level Raptor engines in a triangle under
// it (each gimbals about its mount: `gimbal`; lights: `lit`, plume `plume`; `hot` glows the bell after shutdown, `spark`
// flashes its igniter), six short landing legs that drop out of the skirt (`legs`), and `see` turning the hull to glass
// over the two propellant tanks with their common dome and the liquid (`fuel` 0..1, lying on the belly when `level` is
// "belly", or at the bottom when "base"). `fore` / `aft` fold the flaps: 0 straight out (full drag), 1 tucked back
// against the leeward side; a number or [right, left]. `wrapFlaps` lets a caller wrap the flaps (a highlight).
// `StarshipPose` holds a ship at its centre of mass: `up` 0 lying flat, belly down, nose toward +x; 1 upright, belly
// toward +x. Also `Skydiver` (a belly-down jumpsuit figure, arms and legs that pull in or push out), `Plank` (a long
// wooden board), `Pickup` (a pickup truck with brake lights), `TestPad` (the Boca Chica landing pad: a concrete pad with
// its ring, sand, a road, the sea, tank farm and the high bay), `AltPole` (a ruled altitude pole with a marker that
// slides), `Fireball` (a burst of flame and smoke on `k`). Geometry only: no figure is typed here; labels come from the
// caller's params. Pure functions of their props. Illustrations, not to scale.
import React, { useMemo } from "react";
import type { Camera } from "three";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "./core";
import { glow } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { canvasTexture } from "./textures";
import { concrete, finish, glass, paintedMetal, rubber, steel } from "./materials";
import { RaptorEngine, RocketPlume, raptorRadius, RAPTOR } from "./Raptor";
import { punch } from "./Turbofan";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;
const pair = (v: number | [number, number] | undefined): [number, number] => (v === undefined ? [0, 0] : typeof v === "number" ? [v, v] : v);
const at3 = (v: number | number[] | undefined, i: number, d = 0) => (v === undefined ? d : typeof v === "number" ? v : v[i] ?? d);

/** SN15's layout in metres. */
export const SN = {
  r: 4.5,
  h: 48.8,
  /** where the barrel ends and the ogive nose begins */
  barrel: 33.5,
  /** the skirt's bottom edge and the thrust dome over the engines */
  skirt: 0.9,
  dome: 3.3,
  /** aft flaps' hinge, bottom and top */
  aft: [3.6, 15.5] as [number, number],
  /** forward flaps' hinge, bottom and top */
  fore: [36.2, 44.2] as [number, number],
  /** the engines' circle radius and their angles (radians round +y, 0 = +z belly side) */
  engR: 1.35,
  engA: [Math.PI, Math.PI / 3, -Math.PI / 3],
  /** tanks (inside): the lower and the upper, split by the common dome */
  tank: [4.6, 18.6, 31.4] as [number, number, number],
  /** the centre of mass the ship swings round */
  cg: 17,
};

/** The hull radius at height y (barrel, then the ogive nose). */
export function snRadius(y: number): number {
  if (y <= SN.barrel) return SN.r;
  const L = SN.h - SN.barrel, u = Math.min(1, (y - SN.barrel) / L);
  return Math.max(0.15, SN.r * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.08 * u));
}

/** Engine i's (x, z) under the skirt. */
export function snEngineAt(i: number): [number, number] {
  const a = SN.engA[i] ?? 0;
  return [SN.engR * Math.sin(a), SN.engR * Math.cos(a)];
}

/** A point on the ship by name (ship space). */
export function snPoint(name: "nose" | "tail" | "engines" | "belly" | "foreFlap" | "aftFlap" | "tanks" | "cg" | "skirt" | "legs"): V3 {
  switch (name) {
    case "nose": return [0, SN.h - 3, 0];
    case "tail": return [0, 4, 0];
    case "engines": return [0, 1.4, 0];
    case "belly": return [0, 18, SN.r];
    case "foreFlap": return [SN.r * 0.75 + 1.5, (SN.fore[0] + SN.fore[1]) / 2, 0];
    case "aftFlap": return [SN.r + 2, (SN.aft[0] + SN.aft[1]) / 2, 0];
    case "tanks": return [0, 17, 0];
    case "cg": return [0, SN.cg, 0];
    case "skirt": return [0, 2.2, 0];
    case "legs": return [0, -0.6, 0];
  }
}

// ------------------------------------------------------------------------------------------------ textures

const tileTex = () => canvasTexture("sn15-tiles", 512, 512, (g) => {
  g.fillStyle = "#3a3d42"; g.fillRect(0, 0, 512, 512);
  const R = 18, w = Math.sqrt(3) * R;
  for (let row = -1; row < 512 / (R * 1.5) + 1; row++) {
    for (let col = -1; col < 512 / w + 1; col++) {
      const cx = col * w + (row % 2 ? w / 2 : 0), cy = row * R * 1.5;
      const v = random(`snt${row}:${col}`);
      g.fillStyle = v > 0.93 ? "#2a2c30" : v > 0.75 ? "#16171a" : "#111214";
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
        const x = cx + (R - 1.6) * Math.cos(a), y = cy + (R - 1.6) * Math.sin(a);
        if (k) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.closePath(); g.fill();
    }
  }
});

const woodTex = () => canvasTexture("sn15-wood", 512, 64, (g) => {
  g.fillStyle = "#a8743f"; g.fillRect(0, 0, 512, 64);
  for (let i = 0; i < 70; i++) {
    g.globalAlpha = 0.18 + random(`wd${i}`) * 0.3;
    g.strokeStyle = random(`wc${i}`) > 0.5 ? "#6d4420" : "#c99560";
    g.lineWidth = 1 + random(`ww${i}`) * 2;
    const y = random(`wy${i}`) * 64;
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + 3 * Math.sin(x / 40 + i));
    g.stroke();
  }
  g.globalAlpha = 1;
});

const sandTex = () => canvasTexture("sn15-sand", 512, 512, (g) => {
  g.fillStyle = "#d8c59a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const v = random(`sd${i}`);
    g.fillStyle = v > 0.8 ? "rgba(120,128,84,0.45)" : v > 0.45 ? "rgba(245,232,200,0.5)" : "rgba(165,140,98,0.4)";
    const x = random(`sdx${i}`) * 512, y = random(`sdy${i}`) * 512, w = 4 + random(`sdw${i}`) * 26;
    g.beginPath(); g.ellipse(x, y, w, w * (0.4 + 0.5 * random(`sdh${i}`)), random(`sda${i}`) * 3, 0, Math.PI * 2); g.fill();
  }
});

const seaTex = () => canvasTexture("sn15-sea", 512, 512, (g) => {
  g.fillStyle = "#3f7f98"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    g.globalAlpha = 0.1 + random(`sw${i}`) * 0.25;
    g.fillStyle = random(`sc${i}`) > 0.5 ? "#bfe2ea" : "#245c74";
    g.fillRect(random(`sx${i}`) * 512, random(`sy${i}`) * 512, 6 + random(`sl${i}`) * 26, 2);
  }
  g.globalAlpha = 1;
});

// ------------------------------------------------------------------------------------------------ the ship

const profile = (y0: number, y1: number, n: number, rOff = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const y = y0 + ((y1 - y0) * i) / n;
    return new THREE.Vector2(snRadius(y) + rOff, y);
  });

/** One flap's outline in its own plane: hinge along y from 0 to `h`, span outward along +x. */
function flapGeometry(h: number, w0: number, w1: number, t: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(w0, 0.4);
  s.lineTo(w0 * 0.98, h * 0.55);
  s.quadraticCurveTo(w1 * 1.05, h * 0.92, w1 * 0.6, h);
  s.lineTo(0, h);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: t * 0.25, bevelSize: t * 0.25, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -t / 2);
  return g;
}

/** A Raptor drawn light: the bell, chamber, mount and gimbal block (for far shots). */
const SimpleRaptor: React.FC = () => {
  const bell = useMemo(() => {
    const pts = Array.from({ length: 21 }, (_, i) => { const y = (RAPTOR.chamberY1 * i) / 20; return new THREE.Vector2(raptorRadius(y) + 0.02, y); });
    return new THREE.LatheGeometry(pts, 36);
  }, []);
  const dark = paintedMetal("#3b3631");
  const metal = steel("#8d9097");
  return (
    <group>
      <mesh geometry={bell} material={dark} {...sh} />
      <mesh position={[0, RAPTOR.chamberY1 + 0.3, 0]} material={metal} {...sh}><cylinderGeometry args={[0.36, 0.3, 0.6, 20]} /></mesh>
      <mesh position={[0, RAPTOR.mountY, 0]} material={metal} {...sh}><cylinderGeometry args={[RAPTOR.mountR, 0.34, 0.2, 20]} /></mesh>
      <mesh position={[0.42, 2.6, 0]} material={metal}><cylinderGeometry args={[0.16, 0.16, 0.7, 14]} /></mesh>
      <mesh position={[-0.42, 2.6, 0]} material={metal}><cylinderGeometry args={[0.16, 0.16, 0.7, 14]} /></mesh>
    </group>
  );
};

export type StarshipProps = {
  f?: number;
  /** flap fold 0 out .. 1 tucked; a number or [right (+x), left (-x)] */
  fore?: number | [number, number];
  aft?: number | [number, number];
  /** per engine (0..2) or all: 0..1 lit */
  lit?: number | number[];
  /** plume length in metres at full (default 16) */
  plume?: number;
  /** gimbal tilt about the ship's x axis (radians), per engine or all; + swings the exits toward -z (the leeward side) */
  gimbal?: number | number[];
  /** 0..1 the bell's afterglow (hot metal after a burn) */
  hot?: number | number[];
  /** 0..1 a flash at the igniter inside the bell */
  spark?: number | number[];
  /** 0..1 the six landing legs dropping out of the skirt */
  legs?: number;
  /** 0..1 the hull turns to glass over the tanks */
  see?: number;
  /** 0..1 how full the tanks are and which way the liquid lies */
  fuel?: number;
  level?: "belly" | "base";
  /** "full": the kit's RaptorEngine; "simple": a light bell (far shots) */
  detail?: "full" | "simple";
  /** soot and scorch on the skirt after a landing burn 0..1 */
  scorch?: number;
  wrapFlaps?: (flaps: React.ReactNode) => React.ReactNode;
  /** the spoken words' frames the hull punches on (a small swell and settle) */
  hit?: number | number[];
};

/** SpaceX's Starship SN15 prototype, engine exits at y = 0, standing along +y, belly (tiles) toward +z. */
export const Starship: React.FC<StarshipProps> = ({
  f = 0, fore, aft, lit, plume = 16, gimbal, hot, spark, legs = 0, see = 0, fuel = 0.6, level = "base", detail = "simple", scorch = 0, wrapFlaps, hit,
}) => {
  const pk = 1 + 0.015 * punch(f, hit);
  const R = SN.r;
  const seeK = q(see);
  const skin = steel("#c9ccd1");
  const seam = steel("#8f949b");
  const dark = paintedMetal("#202226");
  const tilesMat = useMemo(() => {
    const t = tileTex().clone();
    t.needsUpdate = true;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(18, 42);
    return finish(new THREE.MeshStandardMaterial({ map: t, roughness: 0.82, metalness: 0.05 }), "paint");
  }, []);
  const glassSkin = useMemo(() => {
    const m = (steel("#c9ccd1") as THREE.MeshStandardMaterial).clone();
    m.transparent = true; m.depthWrite = false;
    return m;
  }, []);
  glassSkin.opacity = 1 - 0.78 * seeK;
  const hull = useMemo(() => new THREE.LatheGeometry([new THREE.Vector2(R, SN.skirt), ...profile(SN.skirt + 0.01, SN.h, 60)], 72), [R]);
  const inner = useMemo(() => new THREE.CylinderGeometry(R - 0.06, R - 0.06, SN.dome - SN.skirt, 48, 1, true), [R]);
  const tilesBarrel = useMemo(() => new THREE.CylinderGeometry(R + 0.05, R + 0.05, SN.barrel - SN.skirt - 0.6, 64, 1, true, -1.45, 2.9), [R]);
  const tilesNose = useMemo(() => new THREE.LatheGeometry(profile(SN.barrel - 0.3, SN.h - 1.2, 24, 0.05), 40, -1.45, 2.9), []);
  const ring = useMemo(() => new THREE.TorusGeometry(1, 0.035, 6, 72), []);
  const aftGeo = useMemo(() => flapGeometry(SN.aft[1] - SN.aft[0], 4.2, 3.0, 0.4), []);
  const foreGeo = useMemo(() => flapGeometry(SN.fore[1] - SN.fore[0], 3.0, 2.0, 0.32), []);
  const [aR, aL] = pair(aft), [fR, fL] = pair(fore);
  const rings = useMemo(() => {
    const out: number[] = [];
    for (let y = SN.skirt + 1.83; y < SN.h - 2; y += 1.83) out.push(y);
    return out;
  }, []);

  const flap = (side: 1 | -1, which: "aft" | "fore", fold: number) => {
    const [y0, y1] = which === "aft" ? SN.aft : SN.fore;
    const r0 = snRadius(y0), r1 = snRadius(y1);
    const lean = Math.atan2(r0 - r1, y1 - y0);
    const ang = side * c01(fold) * 1.25;
    return (
      <group key={`${which}${side}`} position={[side * (r0 + 0.08), y0, -0.6]} rotation-z={side * lean}>
        {/* the hinge fairing along the hull */}
        <mesh position={[-side * 0.2, (y1 - y0) / 2, 0]} material={seam} {...sh}><cylinderGeometry args={[0.38, 0.38, y1 - y0, 14]} /></mesh>
        <group rotation-y={ang}>
          <group scale={[side, 1, 1]}>
            <mesh geometry={which === "aft" ? aftGeo : foreGeo} material={skin} {...sh} />
            {/* tiles on the windward face */}
            <mesh position={[0, 0, 0.27]} scale={[0.96, 0.97, 0.12]} geometry={which === "aft" ? aftGeo : foreGeo} material={tilesMat} />
            {/* actuator housing at the root */}
            <mesh position={[0.5, (y1 - y0) * 0.5, -0.32]} material={dark}><BevelGeometry args={[0.7, 2.2, 0.3]} /></mesh>
          </group>
        </group>
      </group>
    );
  };

  const flaps = (
    <group>
      {flap(1, "aft", aR)}{flap(-1, "aft", aL)}{flap(1, "fore", fR)}{flap(-1, "fore", fL)}
    </group>
  );

  const fuelK = q(fuel, 12);
  const liquid = useMemo(() => {
    // the propellant lying along the belly side: a circular segment of the tank's cross-section, extruded along y
    const rr = R - 0.4;
    const h = Math.max(0.05, 2 * rr * fuelK);
    const s = new THREE.Shape();
    const a = Math.acos(Math.max(-1, Math.min(1, (rr - h) / rr)));
    s.absarc(0, 0, rr, -Math.PI / 2 - a, -Math.PI / 2 + a, false);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 24 });
    return g;
  }, [R, fuelK]);
  const liqMat = glow("#7fd0ff", 0.55);

  return (
    <group scale={[pk, 1, pk]}>
      {/* hull: the barrel and the ogive nose */}
      <mesh geometry={hull} material={seeK > 0.05 ? glassSkin : skin} {...sh} />
      <mesh geometry={inner} position={[0, (SN.dome + SN.skirt) / 2, 0]}>
        <meshStandardMaterial attach="material" color="#15161a" side={THREE.BackSide} roughness={0.9} />
      </mesh>
      <mesh position={[0, SN.dome, 0]} rotation-x={Math.PI / 2} material={dark}><circleGeometry args={[R - 0.05, 48]} /></mesh>
      {/* the skirt's lower edge */}
      <mesh position={[0, SN.skirt, 0]} rotation-x={Math.PI / 2} scale={R} material={seam}><torusGeometry args={[1, 0.02, 6, 72]} /></mesh>
      {scorch > 0.02 && (
        <mesh position={[0, SN.skirt + 1.4, 0]}><cylinderGeometry args={[R + 0.07, R + 0.07, 2.8, 48, 1, true]} /><meshBasicMaterial color="#2b2118" transparent opacity={0.55 * q(scorch)} depthWrite={false} /></mesh>
      )}
      {/* weld rings and long seams */}
      {seeK < 0.6 && rings.map((y) => (
        <mesh key={y} geometry={ring} position={[0, y, 0]} rotation-x={Math.PI / 2} scale={[snRadius(y) + 0.01, snRadius(y) + 0.01, 1]} material={seam} />
      ))}
      {seeK < 0.6 && [-2.3, -0.9, 0.7, 2.2, 3.0].map((a, i) => (
        <mesh key={i} position={[(R + 0.01) * Math.sin(a + Math.PI), (SN.barrel + SN.skirt) / 2, (R + 0.01) * Math.cos(a + Math.PI)]} rotation-y={a + Math.PI} material={seam}>
          <planeGeometry args={[0.05, SN.barrel - SN.skirt]} />
        </mesh>
      ))}
      {/* the heat tiles on the belly */}
      <mesh geometry={tilesBarrel} position={[0, (SN.barrel + SN.skirt + 0.6) / 2, 0]} material={tilesMat} receiveShadow />
      <mesh geometry={tilesNose} material={tilesMat} receiveShadow />
      {/* nose tip cap */}
      <mesh position={[0, SN.h - 0.35, 0]} material={seam}><sphereGeometry args={[0.42, 16, 12]} /></mesh>
      {/* header-tank and vent ports, the raceway along the leeward side */}
      <mesh position={[0, SN.barrel * 0.55, -R - 0.12]} material={seam} {...sh}><BevelGeometry args={[0.7, SN.barrel - 6, 0.3]} /></mesh>
      <mesh position={[R * 0.7, SN.barrel - 1, -R * 0.7]} rotation-y={Math.PI / 4} material={dark}><cylinderGeometry args={[0.25, 0.25, 0.3, 12]} /></mesh>

      {/* flaps */}
      {wrapFlaps ? wrapFlaps(flaps) : flaps}

      {/* tanks seen through the glass */}
      {seeK > 0.05 && (
        <group>
          <mesh position={[0, SN.tank[1], 0]} material={glow("#d8f2ff", 0.35 * seeK)}><sphereGeometry args={[R - 0.3, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          <mesh position={[0, SN.tank[0], 0]} material={glow("#d8f2ff", 0.25 * seeK)}><sphereGeometry args={[R - 0.3, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          <mesh position={[0, SN.tank[2], 0]} material={glow("#d8f2ff", 0.25 * seeK)}><sphereGeometry args={[R - 0.3, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          {fuelK > 0.02 && (level === "belly"
            ? [[SN.tank[0] + 1.6, SN.tank[1] - 0.3], [SN.tank[1] + 1.6, SN.tank[2] - 0.6]].map(([a, b], i) => (
                <mesh key={i} geometry={liquid} material={liqMat} position={[0, a!, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} scale={[1, 1, b! - a!]} />
              ))
            : [[SN.tank[0] + 1.6, SN.tank[1] - 0.3], [SN.tank[1] + 1.6, SN.tank[2] - 0.6]].map(([a, b], i) => {
                const hh = (b! - a!) * fuelK;
                return <mesh key={i} position={[0, a! + hh / 2, 0]} material={liqMat}><cylinderGeometry args={[R - 0.4, R - 0.4, hh, 36]} /></mesh>;
              }))}
        </group>
      )}

      {/* landing legs */}
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        const drop = 2.3 * c01(legs);
        return (
          <group key={i} position={[(R - 0.45) * Math.sin(a), SN.skirt + 0.6 - drop, (R - 0.45) * Math.cos(a)]} rotation-y={a}>
            <mesh position={[0, 0.9, 0]} material={seam} {...sh}><BevelGeometry args={[0.32, 2.2, 0.32]} /></mesh>
            <mesh position={[0, -0.2, 0]} material={dark} {...sh}><cylinderGeometry args={[0.42, 0.5, 0.18, 14]} /></mesh>
          </group>
        );
      })}

      {/* the three Raptors */}
      {[0, 1, 2].map((i) => {
        const [x, z] = snEngineAt(i);
        const L = q(at3(lit, i), 20);
        const g = at3(gimbal, i);
        const h = q(at3(hot, i));
        const sp = c01(at3(spark, i));
        return (
          <group key={i} position={[x, RAPTOR.mountY, z]} rotation-x={g}>
            <group position={[0, -RAPTOR.mountY, 0]}>
              {detail === "full"
                ? <RaptorEngine f={f} mainFire={L} plume={false} seed={`sn15e${i}`} />
                : <SimpleRaptor />}
              {h > 0.02 && (
                <mesh material={glow("#ff7a2a", 0.55 * h)}>
                  <cylinderGeometry args={[RAPTOR.exitR + 0.03, RAPTOR.throatR + 0.1, RAPTOR.throatY, 28, 1, true]} />
                </mesh>
              )}
              {sp > 0.02 && (
                <mesh position={[0, RAPTOR.throatY - 0.2, 0]} scale={0.2 + 0.35 * sp} material={glow("#fff3c0", sp)}><sphereGeometry args={[1, 12, 8]} /></mesh>
              )}
              {L > 0.02 && <RocketPlume f={f} k={L} r={RAPTOR.exitR} len={plume} seed={`sn15p${i}`} />}
            </group>
          </group>
        );
      })}
    </group>
  );
};

/** A ship held at its centre of mass at the group's origin: `up` 0 flat, belly down, nose toward +x; 1 upright. */
export const StarshipPose: React.FC<{ up?: number; yaw?: number; children: React.ReactNode }> = ({ up = 0, yaw = 0, children }) => (
  <group rotation-y={yaw}>
    <group rotation-z={-(Math.PI / 2) * (1 - up)}>
      <group rotation-y={Math.PI / 2}>
        <group position={[0, -SN.cg, 0]}>{children}</group>
      </group>
    </group>
  </group>
);

/** A ship-space point in the world, for a pose (`up`, `yaw`) round the centre of mass at `origin`. */
export function snWorld(p: V3, up = 0, origin: V3 = [0, 0, 0], yaw = 0): V3 {
  const v = new THREE.Vector3(p[0], p[1] - SN.cg, p[2]);
  v.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  v.applyAxisAngle(new THREE.Vector3(0, 0, 1), -(Math.PI / 2) * (1 - up));
  v.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  return [v.x + origin[0], v.y + origin[1], v.z + origin[2]];
}

// ------------------------------------------------------------------------------------------------ small pieces

/** A belly-down skydiver in a jumpsuit, head toward +x, about 1.8 m (scale it up for an illustration). `armIn` /
 * `legOut` 0..1 per side ([right (+z), left]): an arm pulled in toward the body, a leg pushed out. */
export const Skydiver: React.FC<{ armIn?: [number, number]; legOut?: [number, number]; suit?: string; f?: number }> = ({ armIn = [0, 0], legOut = [0, 0], suit = "#e8542f", f = 0 }) => {
  const cloth = paintedMetal(suit);
  const dark = paintedMetal("#26282e");
  const helm = paintedMetal("#f2f2f0");
  const visor = glass("#2a3e5a");
  const limb = (a: V3, b: V3, r: number, m: THREE.Material, key: string) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const mid = va.clone().add(vb).multiplyScalar(0.5);
    const len = va.distanceTo(vb);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
    return <mesh key={key} position={mid} quaternion={quat} material={m} castShadow><capsuleGeometry args={[r, len, 6, 12]} /></mesh>;
  };
  const flutter = 0.02 * Math.sin(f / 3);
  return (
    <group>
      {/* torso along x, chest down */}
      <mesh position={[0, 0, 0]} rotation-z={Math.PI / 2} material={cloth} castShadow><capsuleGeometry args={[0.2, 0.55, 8, 16]} /></mesh>
      <mesh position={[0.05, 0.16, 0]} material={dark}><BevelGeometry args={[0.45, 0.14, 0.32]} /></mesh>
      <mesh position={[0.62, 0.05, 0]} material={helm} castShadow><sphereGeometry args={[0.15, 16, 12]} /></mesh>
      <mesh position={[0.71, 0.02, 0]} rotation-y={Math.PI / 2} material={visor}><circleGeometry args={[0.09, 16]} /></mesh>
      {([1, -1] as const).map((s, i) => {
        const inK = c01(armIn[i]!), outK = c01(legOut[i]!);
        const sh0: V3 = [0.3, 0.05, s * 0.2];
        const elbow: V3 = [0.42 - 0.25 * inK, 0.12, s * (0.55 - 0.3 * inK)];
        const hand: V3 = [0.68 - 0.55 * inK, 0.18 + flutter, s * (0.62 - 0.4 * inK)];
        const hip: V3 = [-0.32, 0, s * 0.12];
        const knee: V3 = [-0.68, 0.08, s * (0.3 + 0.18 * outK)];
        const foot: V3 = [-1.0, 0.25 - flutter, s * (0.36 + 0.3 * outK)];
        return (
          <group key={s}>
            {limb(sh0, elbow, 0.065, cloth, `ua${s}`)}{limb(elbow, hand, 0.055, cloth, `la${s}`)}
            {limb(hip, knee, 0.085, cloth, `ul${s}`)}{limb(knee, foot, 0.07, cloth, `ll${s}`)}
            <mesh position={foot} material={dark}><sphereGeometry args={[0.07, 10, 8]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** A long wooden plank along x, centred, `L` long. */
export const Plank: React.FC<{ L?: number; w?: number; t?: number }> = ({ L = 6, w = 1, t = 0.25 }) => {
  const mat = useMemo(() => {
    const tx = woodTex().clone(); tx.needsUpdate = true;
    return finish(new THREE.MeshStandardMaterial({ map: tx, roughness: 0.75 }), "plastic");
  }, []);
  return <mesh material={mat} {...sh}><BevelGeometry args={[L, t, w]} /></mesh>;
};

/** A pickup truck, nose toward +x, wheels on y = 0, about 5.8 m long; `brake` lights its brake lights. */
export const Pickup: React.FC<{ color?: string; brake?: number; spin?: number }> = ({ color = "#e8e8e4", brake = 0, spin = 0 }) => {
  const paint = paintedMetal(color);
  const dark = paintedMetal("#222428");
  const tyre = rubber();
  const win = glass("#2d3b4a");
  return (
    <group>
      <mesh position={[0.2, 0.95, 0]} material={paint} {...sh}><BevelGeometry args={[5.6, 0.75, 1.95]} /></mesh>
      <mesh position={[0.55, 1.75, 0]} material={paint} {...sh}><BevelGeometry args={[2.2, 0.9, 1.85]} /></mesh>
      <mesh position={[0.6, 1.8, 0.94]} material={win}><planeGeometry args={[1.8, 0.6]} /></mesh>
      <mesh position={[0.6, 1.8, -0.94]} rotation-y={Math.PI} material={win}><planeGeometry args={[1.8, 0.6]} /></mesh>
      <mesh position={[1.67, 1.78, 0]} rotation-y={Math.PI / 2} rotation-x={-0.25} material={win}><planeGeometry args={[1.7, 0.7]} /></mesh>
      {/* the bed walls */}
      <mesh position={[-1.75, 1.45, 0.92]} material={paint}><BevelGeometry args={[2.1, 0.3, 0.1]} /></mesh>
      <mesh position={[-1.75, 1.45, -0.92]} material={paint}><BevelGeometry args={[2.1, 0.3, 0.1]} /></mesh>
      <mesh position={[-2.75, 1.45, 0]} material={paint}><BevelGeometry args={[0.1, 0.3, 1.9]} /></mesh>
      <mesh position={[3.02, 0.9, 0]} material={dark}><BevelGeometry args={[0.12, 0.5, 1.7]} /></mesh>
      {([[-2.81, 0.9], [-2.81, -0.9]] as [number, number][]).map(([x, z], i) => (
        <mesh key={i} position={[x, 1.15, z * 0.95]} material={glow("#ff2a1a", 0.35 + 0.65 * c01(brake))}><planeGeometry args={[0.05, 0.3]} /></mesh>
      ))}
      {[[1.8, 0.95], [1.8, -0.95], [-1.6, 0.95], [-1.6, -0.95]].map(([x, z], i) => (
        <group key={i} position={[x!, 0.42, z!]} rotation-z={-spin}>
          <mesh rotation-x={Math.PI / 2} material={tyre} {...sh}><cylinderGeometry args={[0.42, 0.42, 0.3, 20]} /></mesh>
          <mesh position={[0, 0, z! > 0 ? 0.16 : -0.16]} material={steel("#b5b8bd")}><boxGeometry args={[0.35, 0.08, 0.02]} /></mesh>
        </group>
      ))}
      {brake > 0.05 && <pointLight position={[-3.2, 1.1, 0]} intensity={8 * brake} distance={6} color="#ff3a2a" />}
    </group>
  );
};

/** The Boca Chica landing pad on y = 0: a concrete pad of radius `r` with its ring and centre mark, sand round it, a
 * road along the -z side, the sea far beyond it (-z, rippling with `f`), a tank farm and the tall high bay in the distance. */
export const TestPad: React.FC<{ f?: number; r?: number; glow?: number }> = ({ f = 0, r = 18, glow: padGlow = 0 }) => {
  const pad = concrete("#c4bfb4", [3, 3]);
  const sand = useMemo(() => {
    const t = sandTex().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 16);
    return finish(new THREE.MeshStandardMaterial({ map: t, roughness: 1 }), "rubber");
  }, []);
  const sea = useMemo(() => {
    const t = seaTex().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 6);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.3, metalness: 0.15 });
  }, []);
  sea.map!.offset.set((f * 0.0015) % 1, (f * 0.0008) % 1);
  const road = paintedMetal("#4a4a4c");
  const tank = steel("#d7d9dc");
  const bay = paintedMetal("#e9e9e6");
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} material={sand} receiveShadow><planeGeometry args={[1200, 1200]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} material={pad} receiveShadow><circleGeometry args={[r, 64]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, 0]}><ringGeometry args={[r * 0.55, r * 0.6, 64]} /><meshStandardMaterial color="#f0f0ea" roughness={0.8} /></mesh>
      {padGlow > 0.02 && (
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.08, 0]} material={glow("#7dffa8", q(padGlow))}><ringGeometry args={[r * 0.95, r * 1.03, 64]} /></mesh>
      )}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, -r - 14]} material={road}><planeGeometry args={[500, 7]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.06, -r - 14]}><planeGeometry args={[500, 0.15]} /><meshBasicMaterial color="#e8d36a" /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, -380]} material={sea}><planeGeometry args={[1200, 300]} /></mesh>
      {/* tank farm and the high bay far off along -x */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[-150 - i * 12, 14, -60]} material={tank} {...sh}><cylinderGeometry args={[4.5, 4.5, 28, 28]} /></mesh>
      ))}
      <mesh position={[-210, 40, -110]} material={bay} {...sh}><BevelGeometry args={[40, 80, 30]} /></mesh>
      <mesh position={[-210, 70, -94.9]}><planeGeometry args={[30, 4]} /><meshStandardMaterial color="#3a4a5e" roughness={0.6} /></mesh>
    </group>
  );
};

/** A ruled pole standing on y = 0, `h` high: ticks every h/20, a glowing marker at `mark` (0..1 of h) that slides. */
export const AltPole: React.FC<{ h: number; mark: number; k?: number; color?: string; w?: number }> = ({ h, mark, k = 1, color = "#ffb340", w = 1 }) => {
  if (k < 0.02) return null;
  const pole = paintedMetal("#e6e8ec");
  const kk = q(k);
  return (
    <group scale={[1, kk, 1]}>
      <mesh position={[0, h / 2, 0]} material={pole}><cylinderGeometry args={[0.6 * w, 0.6 * w, h, 12]} /></mesh>
      {Array.from({ length: 21 }, (_, i) => (
        <mesh key={i} position={[1.6 * w, (h * i) / 20, 0]} material={glow("#dfe8f5", i % 5 === 0 ? 0.9 : 0.5)}>
          <boxGeometry args={[(i % 5 === 0 ? 3.2 : 1.8) * w, 0.35 * w, 0.2 * w]} />
        </mesh>
      ))}
      <group position={[0, h * c01(mark), 0]}>
        <mesh material={glow(color, 1)}><coneGeometry args={[1.8 * w, 3.2 * w, 4]} /></mesh>
        <mesh position={[0, 0, 0]} rotation-z={Math.PI / 2} material={glow(color, 0.9)}><cylinderGeometry args={[0.35 * w, 0.35 * w, 6 * w, 8]} /></mesh>
      </group>
    </group>
  );
};

/** A burst of flame and smoke at the origin, `k` 0..1 through its life, `s` its size. */
export const Fireball: React.FC<{ k: number; s?: number; seed?: string }> = ({ k, s = 10, seed = "fb" }) => {
  if (k <= 0.01 || k >= 0.999) return null;
  const grow = Math.sqrt(k);
  const fade = 1 - k;
  return (
    <group>
      {Array.from({ length: 9 }, (_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2, e = random(`${seed}e${i}`) * 0.9;
        const d = s * 0.6 * grow * (0.4 + random(`${seed}d${i}`));
        const p: V3 = [Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d * 0.8 + s * 0.3 * grow, Math.sin(a) * Math.cos(e) * d];
        const hot = Math.max(0, 1 - k * 1.8);
        return (
          <group key={i}>
            <mesh position={p} scale={s * 0.35 * (0.5 + grow)} material={glow(i % 2 ? "#ffb347" : "#ff6a1a", q(hot * 0.9))}><sphereGeometry args={[1, 14, 10]} /></mesh>
            <mesh position={[p[0], p[1] + s * 0.5 * k, p[2]]} scale={s * 0.45 * (0.4 + grow)}>
              <sphereGeometry args={[1, 14, 10]} />
              <meshStandardMaterial color="#3b3833" transparent opacity={q(0.75 * fade * Math.min(1, k * 4))} depthWrite={false} roughness={1} />
            </mesh>
          </group>
        );
      })}
      {k < 0.5 && <pointLight position={[0, s * 0.4, 0]} intensity={400 * (1 - k * 2)} distance={s * 8} color="#ffa04a" />}
    </group>
  );
};

// ------------------------------------------------------------------------------------------------ sky ball

const skyTex = (kind: "above" | "ground") => canvasTexture(`sn15-sky-${kind}`, 2048, 1024, (g) => {
  const H = 1024, W = 2048, hz = H / 2;
  const grd = g.createLinearGradient(0, 0, 0, hz);
  grd.addColorStop(0, "#1b55a3"); grd.addColorStop(0.55, "#4f8fd2"); grd.addColorStop(0.92, "#a9cdee"); grd.addColorStop(1, "#d9e8f4");
  g.fillStyle = grd; g.fillRect(0, 0, W, hz);
  if (kind === "above") {
    const low = g.createLinearGradient(0, hz, 0, H);
    low.addColorStop(0, "#e6edf4"); low.addColorStop(1, "#f6f8fa");
    g.fillStyle = low; g.fillRect(0, hz, W, hz);
  } else {
    const low = g.createLinearGradient(0, hz, 0, H);
    low.addColorStop(0, "#cfd6d4"); low.addColorStop(0.08, "#d6c79f"); low.addColorStop(1, "#cbb98d");
    g.fillStyle = low; g.fillRect(0, hz, W, hz);
  }
  // clouds: soft streaks and puffs over the whole sky, thicker toward the horizon
  for (let i = 0; i < 2600; i++) {
    const u = random(`sky${kind}y${i}`);
    const y = hz * (1 - Math.pow(u, 0.55)) * 0.98;
    const x = random(`sky${kind}x${i}`) * W;
    const w = 8 + random(`sky${kind}w${i}`) * (40 + 120 * (y / hz));
    const h = w * (0.18 + 0.3 * random(`sky${kind}h${i}`));
    const a = 0.12 + 0.4 * random(`sky${kind}a${i}`);
    const rg = g.createRadialGradient(x, y, 0, x, y, w);
    rg.addColorStop(0, `rgba(255,255,255,${a})`); rg.addColorStop(1, "rgba(255,255,255,0)");
    g.save(); g.translate(x, y); g.scale(1, h / w); g.translate(-x, -y);
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, w, 0, Math.PI * 2); g.fill(); g.restore();
  }
  // below the horizon: a sea of cloud tops (above) or the coastal flats (ground), in patches
  for (let i = 0; i < 9000; i++) {
    const y = hz + 2 + random(`skyb${kind}y${i}`) * (hz - 2);
    const x = random(`skyb${kind}x${i}`) * W;
    const w = (kind === "above" ? 5 + random(`skyb${kind}w${i}`) * 30 : 1.5 + random(`skyb${kind}w${i}`) * 6) * (0.3 + (y - hz) / hz);
    const shade = random(`skyb${kind}c${i}`);
    const col = kind === "above"
      ? (shade > 0.5 ? `rgba(255,255,255,0.7)` : `rgba(150,170,195,0.35)`)
      : (shade > 0.6 ? `rgba(120,130,90,0.22)` : shade > 0.3 ? `rgba(235,222,190,0.3)` : `rgba(160,140,100,0.22)`);
    g.fillStyle = col;
    g.beginPath(); g.ellipse(x, y, w, w * 0.35, 0, 0, Math.PI * 2); g.fill();
  }
});

/** A sky all round the camera (it follows the camera, drawn behind everything): a blue sky full of soft cloud, and
 * below the horizon a sea of cloud tops (`kind` "above") or the coastal flats ("ground"). Keeps a daylight frame from
 * reading as flat background. */
export const SkyBall: React.FC<{ kind?: "above" | "ground"; r?: number }> = ({ kind = "ground", r = 360 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: skyTex(kind), side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }), [kind]);
  const geo = useMemo(() => new THREE.SphereGeometry(r, 64, 32), [r]);
  const follow = useMemo(() => {
    const v = new THREE.Vector3();
    return function (this: THREE.Mesh, _r: unknown, _s: unknown, cam: Camera) {
      v.setFromMatrixPosition(cam.matrixWorld);
      this.matrixWorld.makeTranslation(v.x, v.y, v.z);
    };
  }, []);
  return <mesh geometry={geo} material={mat} renderOrder={-10} frustumCulled={false} onBeforeRender={follow as unknown as THREE.Mesh["onBeforeRender"]} />;
};

export default Starship;
