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

/** A lit part that keeps its colour: a saturated emissive (glow() at full strength blows amber out to cream in daylight). */
const lamp = (color: string, k: number) => mat("glossy", color, { emissive: color, emissiveIntensity: q(0.35 + 0.65 * c01(k)) * 1.2, roughness: 0.3 });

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

/** The overlap lens: where the front and the rear tip-path circles intersect (in the rotor plane, x along the body). */
function lensShape(): THREE.Shape {
  const cx = CHK.front[0], R = CHK.R;
  const h = Math.sqrt(Math.max(0.01, R * R - cx * cx));
  const a = Math.atan2(h, cx);
  const s = new THREE.Shape();
  s.moveTo(0, h);
  s.absarc(cx, 0, R, Math.PI - a, Math.PI + a, false);
  s.absarc(-cx, 0, R, -a, a, false);
  return s;
}
let lensGeo: THREE.ShapeGeometry | null = null;
const lens = () => (lensGeo ??= new THREE.ShapeGeometry(lensShape(), 48));

/** One rotor: a mast and hub with three blade cuffs, pitch links down to the swashplate, three constant-chord blades
 * (dark composite, a steel leading-edge strip, a yellow tip band), a coloured stripe along each blade and a thin
 * tip-path ring when `lit`, and a faint disc when `blur`. */
const Rotor: React.FC<{ at: V3; angles: number[]; R: number; blur: number; lit: number; color: string; mark?: number; tilt?: number; markColor?: string; trail?: number; spin?: 1 | -1 }> = ({ at, angles, R, blur, lit, color, mark = -1, tilt = 0, markColor = "#ffc21a", trail = 0, spin = 1 }) => {
  const bladeM = mat("blackPlastic", "#262a30", { roughness: 0.42, emissive: color, emissiveIntensity: q(lit * 0.12) });
  const markM = mat("glossy", markColor, { emissive: markColor, emissiveIntensity: 0.55 });
  const edgeM = steel("#aeb5bf");
  const stripeM = glow(color, 0.25 + 0.7 * q(lit));
  const bo = 1 - 0.75 * q(blur);
  const chord = 0.3, root = 0.62;
  return (
    <group position={at} rotation-z={tilt}>
      {/* mast, hub, swashplate */}
      <mesh position={[0, -0.22, 0]} material={steel("#7d848e")} {...sh}><cylinderGeometry args={[0.1, 0.12, 0.45, 16]} /></mesh>
      <mesh position={[0, -0.36, 0]} material={steel("#9aa1ab")} {...sh}><cylinderGeometry args={[0.3, 0.3, 0.05, 28]} /></mesh>
      <mesh position={[0, -0.3, 0]} material={mat("brushed", "#6f7680")} {...sh}><cylinderGeometry args={[0.26, 0.26, 0.04, 28]} /></mesh>
      <mesh material={steel("#8b929c")} {...sh}><cylinderGeometry args={[0.22, 0.26, 0.24, 24]} /></mesh>
      <mesh position={[0, 0.16, 0]} material={steel("#5f666f")} {...sh}><sphereGeometry args={[0.16, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {angles.map((a, i) => (
        <group key={i} rotation-y={a}>
          {/* the blade cuff (root fitting) and its pitch horn, with a pitch link down to the swashplate */}
          <mesh position={[0.4, 0.05, 0]} rotation-z={Math.PI / 2} material={steel("#9aa1ab")} {...sh}><cylinderGeometry args={[0.07, 0.09, 0.42, 12]} /></mesh>
          <mesh position={[0.3, -0.12, 0.12]} material={steel("#c3c9d1")}><cylinderGeometry args={[0.018, 0.018, 0.34, 6]} /></mesh>
          {/* the blade, twisted a little */}
          <mesh position={[root + (R - root) / 2, 0.06, 0]} rotation-x={0.05} material={i === mark ? markM : bladeM} {...sh}>
            <BevelGeometry args={[R - root, 0.045, chord]} />
          </mesh>
          <mesh position={[root + (R - root) / 2, 0.065, chord / 2 + 0.008]} material={edgeM}><boxGeometry args={[R - root, 0.03, 0.03]} /></mesh>
          {lit > 0.04 && i !== mark && <mesh position={[root + (R - root) / 2 + 0.1, 0.09, -0.04]} material={stripeM}><boxGeometry args={[R - root - 0.5, 0.012, 0.07]} /></mesh>}
          {/* the tip band */}
          <mesh position={[R - 0.16, 0.088, 0]} material={glow("#ffd54a", 0.8 * bo + 0.2)}><boxGeometry args={[0.26, 0.012, chord + 0.01]} /></mesh>
        </group>
      ))}
      {/* the marked blade's tip path just behind it: a fading arc, so its sweep through the sky reads in a still */}
      {trail > 0.04 && mark >= 0 && angles[mark] !== undefined && [0, 1, 2, 3].map((j) => {
        const seg = 0.28, a = angles[mark]!, s0 = spin > 0 ? a - seg * (j + 1) : a + seg * j;
        return (
          <mesh key={`tr${j}`} position={[0, 0.07, 0]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[R * 0.78, R + 0.02, 24, 1, s0, seg]} />
            <meshBasicMaterial color={markColor} transparent opacity={q(trail) * (0.34 - 0.08 * j)} depthWrite={false} side={2} toneMapped={false} />
          </mesh>
        );
      })}
      {blur > 0.05 && (
        <mesh position={[0, 0.06, 0]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.6, R, 64]} />
          <meshBasicMaterial color={lit > 0.04 ? color : "#1c2128"} transparent opacity={0.05 + 0.08 * q(blur)} depthWrite={false} side={2} toneMapped={false} />
        </mesh>
      )}
      {lit > 0.04 && (
        <mesh position={[0, 0.07, 0]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[R - 0.06, R + 0.03, 96]} />
          <meshBasicMaterial color={color} transparent opacity={0.85 * q(lit)} depthWrite={false} side={2} toneMapped={false} />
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
  /** x-ray as dark smoked glass (normal blending, so it reads on a bright daylight scene) instead of the additive glow */
  darkXray?: boolean;
  /** the side sponsons (the fuel tanks) lit amber 0..1 */
  fuelLit?: number;
  /** 0..1: the overlap patch takes the colour of the rotor whose blade is passing through it (cyan front, red rear), so the
   * turn-taking reads with the sound off (2026-12-22, v-20261222-23) */
  turns?: number;
  /** 0..1: a fading tip-path arc behind each marked blade */
  trail?: number;
  /** radians added to the rear rotor only: the rotors falling out of step (a failed synchronising shaft) */
  rearLag?: number;
  /** scale of the combining transmission (1 = as drawn); a close shot on it may draw it a little larger */
  combSize?: number;
};

/** How far a blade of each rotor is into the overlap (0..1): a front blade points at the rear hub (angle π), a rear blade at the front hub (0). */
export function overlapOwner(psi: number, w = 0.5): { front: number; rear: number } {
  const wrap = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));
  const { front, rear } = rotorAngles(psi);
  const near = (as: number[], c: number) => Math.max(...as.map((a) => c01(1 - Math.abs(wrap(a - c)) / w)));
  return { front: near(front, Math.PI), rear: near(rear, 0) };
}

/** The helicopter. */
export const Chinook: React.FC<ChinookProps> = ({
  f = 0, hit, psi = 0, blur = 0, see = 0, frontLit = 0, rearLit = 0, overlap = 0, markFront = -1, markRear = -1,
  engLit = 0, engOff = 0, combLit = 0, shaftLit = 0, shaftSpin = 0, fwdLit = 0, cut = 0, gearDown = true, darkXray = false, fuelLit = 0, turns = 0, trail = 0, rearLag = 0, combSize = 1,
}) => {
  const k = 1 + 0.02 * punch(f, hit);
  const { front } = rotorAngles(psi);
  const rear = rotorAngles(psi).rear.map((a) => a - rearLag);
  const body = see > 0.05
    ? (darkXray ? mat("glass", "#26323a", { opacity: 0.85 - 0.6 * q(see), transmission: 0, roughness: 0.25 }) : xray("#b8c8a8", 0.4 + 0.6 * (1 - q(see))))
    : paintedMetal(CHK.colors.body);
  const edge = darkXray && see > 0.05 ? xray("#cfe8ff", 0.5 + 0.4 * q(see)) : null;
  const glassM = mat("glass", "#1a2636", { opacity: 0.85, roughness: 0.08 });
  const spons = fuelLit > 0.04 ? lamp("#ff9a1a", fuelLit) : body;
  const dark = paintedMetal("#3f4636");
  const [x0, x1] = CHK.bodyX;
  const L = x1 - x0;
  const engM = (i: number) => (i === 1 && engOff > 0.5 ? mat("blackPlastic", "#2a1c1c", { emissive: "#ff2a2a", emissiveIntensity: 0.3 }) : engLit > 0.04 ? lamp("#ff9a1a", engLit) : steel("#7b828c"));
  const shaftM = shaftLit > 0.04 ? glow(CHK.colors.shaft, 0.5 + 0.5 * q(shaftLit)) : steel("#aab2bc");
  const sx0 = CHK.comb[0] + 0.25, sx1 = CHK.fwd[0] - 0.25;
  const showDrive = see > 0.3;
  return (
    <group scale={k}>
      {/* fuselage: the long box, the rounded nose and cockpit glass, the tail and its ramp */}
      <mesh position={[(x0 + x1) / 2, CHK.h / 2 + 0.2, 0]} material={body} {...sh}><BevelGeometry args={[L, CHK.h, CHK.w]} radius={0.3} /></mesh>
      <mesh position={[x1 + 0.25, CHK.h / 2 + 0.15, 0]} scale={[0.75, 0.9, 1]} material={body} {...sh}><sphereGeometry args={[CHK.w / 2, 24, 16]} /></mesh>
      <mesh position={[x1 + 0.45, CHK.h * 0.75, 0]} scale={[0.5, 0.35, 0.72]} material={mat("glass", "#2a3a52")}><sphereGeometry args={[CHK.w / 2, 24, 16]} /></mesh>
      {/* x-ray silhouette edge, so the dark-glass body still reads as a fuselage */}
      {edge && <mesh position={[(x0 + x1) / 2, CHK.h / 2 + 0.2, 0]} scale={1.01} material={edge}><BevelGeometry args={[L, CHK.h, CHK.w]} radius={0.3} /></mesh>}
      {/* panel seams around the hull, a door on each side and the dark anti-glare panel on the nose (solid skin only) */}
      {see <= 0.05 && Array.from({ length: 7 }, (_, i) => (
        <mesh key={`seam${i}`} position={[x0 + 0.5 + i * 0.85, CHK.h / 2 + 0.2, 0]} material={dark}><BevelGeometry args={[0.03, CHK.h + 0.015, CHK.w + 0.015]} radius={0.3} /></mesh>
      ))}
      {see <= 0.05 && [1, -1].map((side) => <mesh key={`door${side}`} position={[x1 - 0.7, CHK.h * 0.5 + 0.12, side * (CHK.w / 2 + 0.006)]} material={dark}><boxGeometry args={[0.5, 0.85, 0.02]} /></mesh>)}
      {see <= 0.05 && <mesh position={[x1 + 0.2, CHK.h + 0.13, 0]} material={mat("blackPlastic", "#20251c")}><BevelGeometry args={[0.5, 0.06, 0.9]} radius={0.03} /></mesh>}
      {/* cockpit windscreen panes and the cabin's row of windows on both sides */}
      {[-0.32, 0, 0.32].map((z, i) => <mesh key={`w${i}`} position={[x1 + 0.55, CHK.h * 0.82, z]} rotation-z={-0.55} material={glassM}><boxGeometry args={[0.36, 0.3, 0.26]} /></mesh>)}
      {[1, -1].map((side) => Array.from({ length: 6 }, (_, i) => (
        <mesh key={`cw${side}${i}`} position={[x1 - 1.0 - i * 0.78, CHK.h * 0.72, side * (CHK.w / 2 + 0.004)]} material={glassM}><boxGeometry args={[0.32, 0.26, 0.02]} /></mesh>
      )))}
      {/* the sponsons along the lower sides (the fuel tanks) */}
      {[1, -1].map((side) => (
        <mesh key={`sp${side}`} position={[-0.1, 0.48, side * (CHK.w / 2 + 0.1)]} material={spons} {...sh}><BevelGeometry args={[3.9, 0.6, 0.32]} radius={0.15} /></mesh>
      ))}
      {/* the rear loading ramp, angled up under the tail */}
      <mesh position={[x0 - 0.15, 0.62, 0]} rotation-z={-0.5} material={body} {...sh}><BevelGeometry args={[0.7, 0.12, CHK.w - 0.1]} radius={0.05} /></mesh>
      {/* the dorsal tunnel: the raised fairing along the spine that covers the synchronising shaft, and the aft pylon's sloped front */}
      <mesh position={[(CHK.rear[0] + CHK.front[0]) / 2 + 0.1, CHK.h + 0.27, 0]} material={body} {...sh}><BevelGeometry args={[CHK.front[0] - CHK.rear[0] - 1.1, 0.2, 0.46]} radius={0.08} /></mesh>
      <mesh position={[CHK.rear[0] + 0.85, CHK.h + 0.55, 0]} rotation-z={0.6} material={body} {...sh}><BevelGeometry args={[0.9, 0.22, 0.62]} radius={0.08} /></mesh>
      {/* the low forward pylon over the cockpit and the tall aft pylon */}
      <mesh position={[CHK.front[0], CHK.h + 0.35, 0]} material={body} {...sh}><BevelGeometry args={[1.0, 0.5, 0.7]} radius={0.15} /></mesh>
      <mesh position={[CHK.rear[0] - 0.1, CHK.h + 0.6, 0]} material={body} {...sh}><BevelGeometry args={[1.5, 1.05, 0.75]} radius={0.15} /></mesh>
      {/* the engine pods on the aft pylon's sides */}
      {CHK.engines.map((e, i) => (
        <group key={i} position={e}>
          <mesh rotation-z={Math.PI / 2} material={see > 0.3 ? engM(i) : dark} {...sh}><cylinderGeometry args={[0.24, 0.27, 1.5, 24]} /></mesh>
          <mesh position={[0.78, 0, 0]} rotation-z={Math.PI / 2} material={steel("#2a2e34")}><cylinderGeometry args={[0.2, 0.2, 0.06, 20]} /></mesh>
          <mesh position={[0.8, 0, 0]} rotation-z={Math.PI / 2} material={steel("#9aa1ab")}><coneGeometry args={[0.09, 0.2, 16]} /></mesh>
          <mesh position={[-0.86, 0, 0]} rotation-z={Math.PI / 2} material={steel("#3a3f46")}><cylinderGeometry args={[0.2, 0.25, 0.22, 20]} /></mesh>
          {[-0.4, 0.1, 0.5].map((x, j) => <mesh key={j} position={[x, 0, 0]} rotation-z={Math.PI / 2} material={steel("#5b626b")}><cylinderGeometry args={[0.285, 0.285, 0.05, 24]} /></mesh>)}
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
            <mesh key={i} position={[e[0] - 0.05, (e[1] + CHK.comb[1]) / 2, e[2] / 2]} rotation-x={e[2] > 0 ? -1.2 : 1.2} material={i === 1 && engOff > 0.5 ? steel("#4a4f56") : engLit > 0.04 ? lamp("#ff9a1a", engLit) : steel("#9aa2ac")}>
              <cylinderGeometry args={[0.05, 0.05, Math.abs(e[2]) * 1.05, 10]} />
            </mesh>
          ))}
          <mesh position={CHK.comb} scale={combSize} material={combLit > 0.04 ? lamp("#ff9a1a", combLit) : mat("brushed", "#8a929c")}><BevelGeometry args={[0.6, 0.45, 0.6]} radius={0.08} /></mesh>
          {/* the aft transmission up to the rear hub */}
          <mesh position={[CHK.rear[0], (CHK.comb[1] + CHK.rear[1]) / 2, 0]} material={combLit > 0.04 ? lamp("#ff9a1a", combLit * 0.8) : steel("#9aa2ac")}><cylinderGeometry args={[0.09, 0.09, CHK.rear[1] - CHK.comb[1], 12]} /></mesh>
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
          <mesh position={CHK.fwd} material={fwdLit > 0.04 ? lamp("#18c8f0", fwdLit) : mat("brushed", "#8a929c")}><BevelGeometry args={[0.5, 0.4, 0.5]} radius={0.08} /></mesh>
          <mesh position={[CHK.front[0], (CHK.fwd[1] + CHK.front[1]) / 2, 0]} material={fwdLit > 0.04 ? glow(CHK.colors.shaft, 0.6) : steel("#9aa2ac")}><cylinderGeometry args={[0.09, 0.09, CHK.front[1] - CHK.fwd[1], 12]} /></mesh>
        </group>
      )}
      {/* the rotors and the overlap patch between them */}
      <Rotor at={CHK.front} angles={front} R={CHK.R} blur={blur} lit={frontLit} color={CHK.colors.front} mark={markFront} trail={trail} spin={1} />
      <Rotor at={CHK.rear} angles={rear} R={CHK.R} blur={blur} lit={rearLit} color={CHK.colors.rear} mark={markRear} markColor="#ff4a2a" trail={trail} spin={-1} />
      {turns > 0.03 && (() => {
        const o0 = overlapOwner(psi), o1 = overlapOwner(psi + rearLag), o = { front: o0.front, rear: o1.rear };
        return (
          <group position={[0, (CHK.front[1] + CHK.rear[1]) / 2 + 0.01, 0]} rotation-x={-Math.PI / 2}>
            {o.front > 0.03 && <mesh geometry={lens()}><meshBasicMaterial color={CHK.colors.front} transparent opacity={q(turns) * q(o.front, 20) * 0.55} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>}
            {o.rear > 0.03 && <mesh geometry={lens()}><meshBasicMaterial color={CHK.colors.rear} transparent opacity={q(turns) * q(o.rear, 20) * 0.55} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>}
          </group>
        );
      })()}
      {overlap > 0.03 && (
        <group position={[0, (CHK.front[1] + CHK.rear[1]) / 2, 0]} rotation-x={-Math.PI / 2} scale={[0.4 + 0.6 * q(overlap, 20), 0.4 + 0.6 * q(overlap, 20), 1]}>
          <mesh geometry={lens()}>
            <meshBasicMaterial color={CHK.colors.overlap} transparent opacity={0.1 + 0.12 * q(overlap)} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        </group>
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

/** DriveFlow (2026-12-22, v-20261222-23): power running along a drive shaft from `from` to `to` (model units): a lit tube
 * that grows to `k` (0..1) of its length, with bright bands travelling along it toward `to` so the direction reads in a
 * still. `f` frames; `speed` bands a second-ish; nothing random. */
export const DriveFlow: React.FC<{ from: V3; to: V3; k: number; f: number; color?: string; r?: number; bands?: number; speed?: number; o?: number }> = ({ from, to, k, f, color = "#ffb340", r = 0.08, bands = 4, speed = 0.05, o = 1 }) => {
  if (k < 0.01 || o < 0.02) return null;
  const d = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const len = d.length();
  if (len < 1e-3) return null;
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const kk = c01(k), L = len * kk;
  return (
    <group position={from} quaternion={quat}>
      <mesh position={[0, L / 2, 0]} material={glow(color, 0.55 * o)}><cylinderGeometry args={[r, r, Math.max(0.01, L), 14]} /></mesh>
      {Array.from({ length: bands }, (_, j) => {
        const u = (((f * speed) + j / bands) % 1 + 1) % 1;
        if (u * len > L) return null;
        return <mesh key={j} position={[0, u * len, 0]} material={glow("#fff4d6", 0.95 * o)}><cylinderGeometry args={[r * 1.7, r * 1.7, Math.min(0.22, len / 8), 14]} /></mesh>;
      })}
      {kk < 0.999 && <mesh position={[0, L, 0]} material={glow("#fff4d6", 0.95 * o)}><sphereGeometry args={[r * 2.2, 14, 10]} /></mesh>}
    </group>
  );
};
