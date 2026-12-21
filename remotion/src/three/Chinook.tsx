// Chinook (2026-12-21, for v-20261222-21, how a Chinook's two overlapping rotors never hit each other): a Boeing
// CH-47-shaped tandem-rotor helicopter (a long boxy fuselage with a rounded nose, the low forward pylon over the cockpit,
// the tall aft pylon, two engine pods on the aft pylon's sides, a rear ramp, four landing gear legs; olive-grey, no
// markings) and its drive train in x-ray: both engines' shafts into the combining transmission at the back, the long
// synchronising shaft along the spine to the forward transmission, and the aft transmission. Two three-bladed rotors
// turn opposite ways, phased so their blades interleave in the overlap over the middle of the body (`psi` turns both;
// the rear rotor is the front one mirrored and offset by 240°, so a rear blade is always 60° away from a front blade
// that points into the overlap).
//   `Chinook`       the helicopter (props below); nose toward +x, the fuselage floor at y = 0, span along z
//   `CHK`           shared layout (hub positions, rotor radius, the shaft's ends, the engines)
//   `rotorAngles`   the front and rear blade angles for a given `psi`
//   `CargoBox`      an underslung cargo container on four slings (hang it from CHK.hook)
// Pure functions of their props (`f` frames): no clocks, no Math.random. Figures never live here. Illustrations, not to scale.
import React from "react";
import * as THREE from "three";
import type { V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { paintedMetal, rubber, steel } from "./materials";
import { punch } from "./Turbofan";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;

/** Layout in model units (~2.5 m): rotor radius 3.66 (a 60 ft disc), hubs 4.76 apart, so the discs overlap by ~2.6. */
export const CHK = {
  bodyX: [-3.2, 3.0] as [number, number], w: 1.5, h: 1.45,
  front: [2.38, 2.05, 0] as V3,
  rear: [-2.38, 2.75, 0] as V3,
  R: 3.66,
  /** the combining transmission (aft), the forward transmission, the shaft between them along the spine */
  comb: [-2.38, 1.75, 0] as V3,
  fwd: [2.38, 1.62, 0] as V3,
  shaftY: 1.62,
  engines: [[-2.2, 1.45, 0.95], [-2.2, 1.45, -0.95]] as V3[],
  hook: [0, -0.05, 0] as V3,
  colors: { body: "#5d6650", shaft: "#38e1ff", comb: "#ffb340", eng: "#ffb340", front: "#38e1ff", rear: "#ff7a5a", overlap: "#ffe08a" },
} as const;

/** The blade angles (radians about +y, 0 = pointing toward +x) of the front and the rear rotor. */
export function rotorAngles(psi: number): { front: number[]; rear: number[] } {
  const front = [0, 1, 2].map((i) => psi + (i * 2 * Math.PI) / 3);
  const rear = [0, 1, 2].map((i) => -psi + (4 * Math.PI) / 3 + (i * 2 * Math.PI) / 3);
  return { front, rear };
}

const Rotor: React.FC<{ at: V3; angles: number[]; R: number; blur: number; lit: number; color: string; mark?: number; tilt?: number }> = ({ at, angles, R, blur, lit, color, mark = -1, tilt = 0 }) => {
  const bladeM = lit > 0.04 ? mat("blackPlastic", "#2c3138", { emissive: color, emissiveIntensity: q(lit * 0.7) }) : mat("blackPlastic", "#24282e", { roughness: 0.5 });
  const markM = glow(CHK.colors.overlap, 0.95);
  const bo = 1 - 0.75 * q(blur);
  return (
    <group position={at} rotation-z={tilt}>
      <mesh material={steel("#8b929c")} {...sh}><cylinderGeometry args={[0.2, 0.26, 0.28, 20]} /></mesh>
      {angles.map((a, i) => (
        <group key={i} rotation-y={a}>
          <mesh position={[R / 2 + 0.15, 0.06, 0]} rotation-x={0.06} material={i === mark ? markM : bladeM} {...sh}>
            <BevelGeometry args={[R - 0.3, 0.04, 0.26]} />
          </mesh>
          {/* the tip stripe */}
          <mesh position={[R - 0.12, 0.085, 0]} material={glow("#ffd54a", 0.8 * bo + 0.2)}><boxGeometry args={[0.22, 0.012, 0.27]} /></mesh>
        </group>
      ))}
      {blur > 0.05 && (
        <mesh position={[0, 0.06, 0]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.3, R, 64]} />
          <meshBasicMaterial color={lit > 0.04 ? color : "#c8d2de"} transparent opacity={0.12 + 0.12 * q(blur) + 0.15 * q(lit)} depthWrite={false} side={2} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};

export type ChinookProps = {
  f?: number; hit?: number | number[];
  /** rotor angle (radians): the front rotor turns +psi, the rear -psi */
  psi?: number;
  /** blades blurred to discs 0..1 */
  blur?: number;
  /** 0 solid skin, 1 x-ray so the drive train reads */
  see?: number;
  /** lights: the front rotor (cyan), the rear (red), the overlap patch (yellow) */
  frontLit?: number; rearLit?: number; overlap?: number;
  /** a blade painted yellow on the front rotor / the rear rotor (index or -1) */
  markFront?: number; markRear?: number;
  /** engines lit amber [starboard, port]; engOff dims the port engine (one engine out) */
  engLit?: number; engOff?: number;
  /** the combining transmission lit; the shaft lit and turning by `shaftSpin`; the forward / aft transmissions lit */
  combLit?: number; shaftLit?: number; shaftSpin?: number; fwdLit?: number;
  /** cut the shaft in the middle (a ghost break), 0..1 */
  cut?: number;
  /** ground under it (landing gear on the ground) or flying */
  gearDown?: boolean;
};

/** The helicopter. */
export const Chinook: React.FC<ChinookProps> = ({
  f = 0, hit, psi = 0, blur = 0, see = 0, frontLit = 0, rearLit = 0, overlap = 0, markFront = -1, markRear = -1,
  engLit = 0, engOff = 0, combLit = 0, shaftLit = 0, shaftSpin = 0, fwdLit = 0, cut = 0, gearDown = true,
}) => {
  const k = 1 + 0.02 * punch(f, hit);
  const { front, rear } = rotorAngles(psi);
  const body = see > 0.05 ? xray("#b8c8a8", 0.4 + 0.6 * (1 - q(see))) : paintedMetal(CHK.colors.body);
  const dark = paintedMetal("#3f4636");
  const [x0, x1] = CHK.bodyX;
  const L = x1 - x0;
  const engM = (i: number) => (i === 1 && engOff > 0.5 ? mat("brushed", "#3a3f48") : engLit > 0.04 ? glow(CHK.colors.eng, 0.4 + 0.5 * q(engLit)) : steel("#7b828c"));
  const shaftM = shaftLit > 0.04 ? glow(CHK.colors.shaft, 0.5 + 0.5 * q(shaftLit)) : steel("#aab2bc");
  const sx0 = CHK.comb[0] + 0.25, sx1 = CHK.fwd[0] - 0.25;
  const showDrive = see > 0.3;
  return (
    <group scale={k}>
      {/* fuselage: the long box, the rounded nose and cockpit glass, the tail and its ramp */}
      <mesh position={[(x0 + x1) / 2, CHK.h / 2 + 0.2, 0]} material={body} {...sh}><BevelGeometry args={[L, CHK.h, CHK.w]} radius={0.3} /></mesh>
      <mesh position={[x1 + 0.25, CHK.h / 2 + 0.15, 0]} scale={[0.75, 0.9, 1]} material={body} {...sh}><sphereGeometry args={[CHK.w / 2, 24, 16]} /></mesh>
      <mesh position={[x1 + 0.45, CHK.h * 0.75, 0]} scale={[0.5, 0.35, 0.72]} material={mat("glass", "#2a3a52")}><sphereGeometry args={[CHK.w / 2, 24, 16]} /></mesh>
      {/* the low forward pylon over the cockpit and the tall aft pylon */}
      <mesh position={[CHK.front[0], CHK.h + 0.35, 0]} material={body} {...sh}><BevelGeometry args={[1.0, 0.5, 0.7]} radius={0.15} /></mesh>
      <mesh position={[CHK.rear[0] - 0.1, CHK.h + 0.6, 0]} material={body} {...sh}><BevelGeometry args={[1.5, 1.05, 0.75]} radius={0.15} /></mesh>
      {/* the engine pods on the aft pylon's sides */}
      {CHK.engines.map((e, i) => (
        <group key={i} position={e}>
          <mesh rotation-z={Math.PI / 2} material={see > 0.3 ? engM(i) : dark} {...sh}><cylinderGeometry args={[0.24, 0.27, 1.5, 24]} /></mesh>
          <mesh position={[0.78, 0, 0]} rotation-z={Math.PI / 2} material={steel("#2a2e34")}><cylinderGeometry args={[0.2, 0.2, 0.06, 20]} /></mesh>
        </group>
      ))}
      {/* the landing gear */}
      {[[2.2, 0.62], [2.2, -0.62], [-2.0, 0.7], [-2.0, -0.7]].map(([x, z], i) => (
        <group key={i} position={[x!, 0.12, z!]}>
          <mesh position={[0, 0.15, 0]} material={steel("#6a7078")}><cylinderGeometry args={[0.05, 0.05, 0.3, 8]} /></mesh>
          <mesh rotation-x={Math.PI / 2} material={rubber()}><cylinderGeometry args={[0.13, 0.13, 0.12, 16]} /></mesh>
        </group>
      ))}
      {!gearDown && null}
      {/* the drive train, seen through the skin */}
      {showDrive && (
        <group>
          {/* each engine's shaft into the combining transmission */}
          {CHK.engines.map((e, i) => (
            <mesh key={i} position={[e[0] - 0.05, (e[1] + CHK.comb[1]) / 2, e[2] / 2]} rotation-x={e[2] > 0 ? -1.2 : 1.2} material={i === 1 && engOff > 0.5 ? steel("#4a4f56") : engLit > 0.04 ? glow(CHK.colors.eng, 0.7) : steel("#9aa2ac")}>
              <cylinderGeometry args={[0.05, 0.05, Math.abs(e[2]) * 1.05, 10]} />
            </mesh>
          ))}
          <mesh position={CHK.comb} material={combLit > 0.04 ? glow(CHK.colors.comb, 0.5 + 0.5 * q(combLit)) : mat("brushed", "#8a929c")}><BevelGeometry args={[0.6, 0.45, 0.6]} radius={0.08} /></mesh>
          {/* the aft transmission up to the rear hub */}
          <mesh position={[CHK.rear[0], (CHK.comb[1] + CHK.rear[1]) / 2, 0]} material={combLit > 0.04 ? glow(CHK.colors.comb, 0.4 + 0.4 * q(combLit)) : steel("#9aa2ac")}><cylinderGeometry args={[0.09, 0.09, CHK.rear[1] - CHK.comb[1], 12]} /></mesh>
          {/* the synchronising shaft along the spine, in two halves so it can be shown cut; collars turn with it */}
          {[0, 1].map((h) => {
            const a = h === 0 ? sx0 : (sx0 + sx1) / 2 + 0.2 * q(cut), b = h === 0 ? (sx0 + sx1) / 2 - 0.2 * q(cut) : sx1;
            return (
              <mesh key={h} position={[(a + b) / 2, CHK.shaftY, 0]} rotation-z={Math.PI / 2} material={shaftM}><cylinderGeometry args={[0.07, 0.07, b - a, 14]} /></mesh>
            );
          })}
          {Array.from({ length: 9 }, (_, i) => {
            const x = sx0 + ((i + 0.5) / 9) * (sx1 - sx0);
            return (
              <group key={i} position={[x, CHK.shaftY, 0]} rotation-x={shaftSpin + i * 0.7}>
                <mesh position={[0, 0.085, 0]} material={glow(shaftLit > 0.04 ? "#e9fbff" : "#cfd6de", 0.9)}><boxGeometry args={[0.1, 0.03, 0.05]} /></mesh>
                <mesh rotation-z={Math.PI / 2} material={steel("#c0c6ce")}><cylinderGeometry args={[0.1, 0.1, 0.05, 14]} /></mesh>
              </group>
            );
          })}
          {/* the forward transmission up to the front hub */}
          <mesh position={CHK.fwd} material={fwdLit > 0.04 ? glow(CHK.colors.shaft, 0.5 + 0.5 * q(fwdLit)) : mat("brushed", "#8a929c")}><BevelGeometry args={[0.5, 0.4, 0.5]} radius={0.08} /></mesh>
          <mesh position={[CHK.front[0], (CHK.fwd[1] + CHK.front[1]) / 2, 0]} material={fwdLit > 0.04 ? glow(CHK.colors.shaft, 0.6) : steel("#9aa2ac")}><cylinderGeometry args={[0.09, 0.09, CHK.front[1] - CHK.fwd[1], 12]} /></mesh>
        </group>
      )}
      {/* the rotors and the overlap patch between them */}
      <Rotor at={CHK.front} angles={front} R={CHK.R} blur={blur} lit={frontLit} color={CHK.colors.front} mark={markFront} />
      <Rotor at={CHK.rear} angles={rear} R={CHK.R} blur={blur} lit={rearLit} color={CHK.colors.rear} mark={markRear} />
      {overlap > 0.03 && (
        <mesh position={[0, (CHK.front[1] + CHK.rear[1]) / 2, 0]} rotation-x={-Math.PI / 2} scale={[1, 1.6, 1]}>
          <circleGeometry args={[1.25 * q(overlap, 20), 48]} />
          <meshBasicMaterial color={CHK.colors.overlap} transparent opacity={0.22 + 0.18 * q(overlap)} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};

/** An underslung cargo container on four slings from the hook (top of the slings at y = 0, the box `drop` below). */
export const CargoBox: React.FC<{ drop?: number; lit?: number }> = ({ drop = 2.2, lit = 0 }) => (
  <group>
    {[[0.7, 0.45], [0.7, -0.45], [-0.7, 0.45], [-0.7, -0.45]].map(([x, z], i) => {
      const a: V3 = [0, 0, 0], b: V3 = [x!, -drop, z!];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      return <mesh key={i} position={mid} quaternion={quat} material={steel("#9aa2ac")}><cylinderGeometry args={[0.02, 0.02, len, 6]} /></mesh>;
    })}
    <mesh position={[0, -drop - 0.45, 0]} material={lit > 0.04 ? mat("glossy", "#c8742e", { emissive: "#ffb340", emissiveIntensity: q(lit * 0.4) }) : paintedMetal("#b5652a")} {...sh}><BevelGeometry args={[1.8, 0.9, 1.1]} radius={0.05} /></mesh>
  </group>
);
