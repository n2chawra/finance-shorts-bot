// Valkyrie (2027-01-01, for v-20270101-21, why the XB-70 folded its wingtips down at Mach 3): an XB-70-shaped
// six-engine bomber, laid out from NASA Armstrong's XB-70 fact sheet and its three-view: a long slender fuselage with
// the canopy and a pair of canards behind it, the big cranked delta wing set high, its outer panels hinged along a line
// parallel to the fuselage (`droop` swings them down, 0 level → 1 fully down at 65 deg), the wide two-duct intake box
// under the wing with the sharp splitter wedge out front, six nozzles side by side at the back between the twin
// all-moving fins, elevons along the trailing edge. Plain white, no markings. Nose toward +x, the wing's upper surface
// on y = 0, span along z (+z the right wing). Model units ~4 m.
//   `Valkyrie`      the plane (props below)
//   `VAL`           shared layout (hinge line, tips, wedge, nozzles, points for labels and cameras)
//   `valPoint`      named points on the plane for a given droop (tipR/tipL, hingeR, wedge, belly, nozzles, tail, nose, cockpit)
//   `ShockAir`      the air round the plane as round dots: streaming back, squeezed amber behind the shock, leaking out
//                   past flat tips (`leak`) or held between lowered ones (`trap`); thin it with `thin`
//   `MachMeter3D`   a cockpit-style dial whose needle sweeps on `k` (no numbers: the figure comes from params)
// Pure functions of their props (`f` frames): no clocks, no Math.random. Figures never live here. Illustrations, not to scale.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./core";
import { rnd } from "./core";
import { glow, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { glass, paintedMetal, steel } from "./materials";
import { punch } from "./Turbofan";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 12) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;

export const VAL = {
  nose: 7.0,
  tail: -6.6,
  /** the wing's apex on the fuselage, the trailing edge, the leading edge's sweep (x lost per unit of span) */
  apex: 2.1, te: -6.5, sweep: 2.14,
  /** the hinge line's span station, the tip's span station and the tip's own leading-edge x */
  hingeZ: 2.5, tipZ: 4.0, tipLE: -5.55,
  /** the fold at droop = 1 (radians; 65 deg) */
  maxDroop: (65 * Math.PI) / 180,
  r: 0.27,
  /** the intake box under the wing: mouth x, back x, half width, bottom y */
  boxX0: 0.6, boxX1: -6.55, boxW: 0.95, boxY: -0.62,
  /** the splitter wedge's sharp front point */
  wedgeX: 1.75,
  colors: { shock: "#d7ecff", squeeze: "#ffb340", air: "#bfe4ff", wall: "#38c8ff", lift: "#38c8ff", lost: "#ff4a4a", fin: "#ffb340" },
} as const;

const WHITE = "#eef0f2";
const leX = (z: number) => VAL.apex - VAL.sweep * z;

/** Named points on the plane at a droop (0..1). */
export function valPoint(name: "tipR" | "tipL" | "hingeR" | "hingeL" | "wedge" | "belly" | "nozzles" | "tail" | "nose" | "cockpit" | "finR" | "under" | "centre", droop = 0): V3 {
  const a = VAL.maxDroop * c01(droop);
  const span = VAL.tipZ - VAL.hingeZ;
  const tip = (sd: number): V3 => [-6.0, -Math.sin(a) * span, sd * (VAL.hingeZ + Math.cos(a) * span)];
  switch (name) {
    case "tipR": return tip(1);
    case "tipL": return tip(-1);
    case "hingeR": return [-4.9, 0, VAL.hingeZ];
    case "hingeL": return [-4.9, 0, -VAL.hingeZ];
    case "wedge": return [VAL.wedgeX, -0.32, 0];
    case "belly": return [-2.0, VAL.boxY, 0];
    case "nozzles": return [VAL.boxX1, -0.33, 0];
    case "tail": return [-6.0, 0.8, 0];
    case "nose": return [VAL.nose, 0.15, 0];
    case "cockpit": return [5.3, 0.45, 0];
    case "finR": return [-5.9, 0.9, 1.25];
    case "under": return [-3.5, -0.9, 0];
    default: return [-1.5, 0, 0];
  }
}

function innerWing() {
  // planform in (x, z) drawn as Shape (x, y=z)
  const s = new THREE.Shape();
  s.moveTo(VAL.apex, 0.2);
  s.lineTo(leX(VAL.hingeZ), VAL.hingeZ);
  s.lineTo(VAL.te, VAL.hingeZ);
  s.lineTo(VAL.te, 0.2);
  s.closePath();
  return s;
}
function outerPanel() {
  // the outer panel in its own frame: hinge on y = 0 (span measured from the hinge)
  const s = new THREE.Shape();
  s.moveTo(leX(VAL.hingeZ), 0);
  s.lineTo(VAL.tipLE, VAL.tipZ - VAL.hingeZ);
  s.lineTo(VAL.te, VAL.tipZ - VAL.hingeZ);
  s.lineTo(VAL.te, 0);
  s.closePath();
  return s;
}
function finShape() {
  const s = new THREE.Shape();
  s.moveTo(-4.6, 0); s.lineTo(-5.7, 1.35); s.lineTo(-6.35, 1.35); s.lineTo(-6.5, 0); s.closePath();
  return s;
}
function canardShape() {
  const s = new THREE.Shape();
  s.moveTo(4.9, 0.15); s.lineTo(4.25, 1.15); s.lineTo(3.95, 1.15); s.lineTo(3.9, 0.15); s.closePath();
  return s;
}

export type ValkyrieProps = {
  f?: number; hit?: number | number[];
  /** both outer panels 0 level → 1 fully down; `droopL` / `droopR` override one side */
  droop?: number; droopL?: number; droopR?: number;
  /** the outer panels' edges lit (0..1), their inner faces lit blue as walls (0..1) */
  tipLit?: number; wallLit?: number;
  /** a red outline where the level panels would be (seen from above: the wing it gave up), 0..1 */
  lost?: number;
  /** how solid the red fill of `lost` is (0 the faint default, 1 a strong red you can read on a phone) */
  lostFill?: number;
  /** the shock cone from the splitter wedge (0..1 grows it back under the wing), its edge flare 0..1 */
  shock?: number; shockFlare?: number;
  /** the intake box lit along its length, the wedge lit, the six nozzles glowing (`burnN` how many, 0..6) */
  intakeLit?: number; wedgeLit?: number; burn?: number; burnN?: number;
  /** the twin fins lit amber, the hinge joints lit */
  finLit?: number; hingeLit?: number;
  /** a lift arrow pushing up under the wing (0..1) */
  lift?: number;
  /** 0 solid skin, 1 see-through (x-ray) */
  ghost?: number;
  /** the shock drawn to read on a bright day sky (0..1): a tinted cyan sheet with a bright rim at its back edge and a
   *  glowing lower edge line, instead of the additive x-ray that vanishes against a pale sky */
  shockGlow?: number;
  /** a white contrail behind each nozzle row (0..1) */
  trail?: number;
};

/** The bomber. */
export const Valkyrie: React.FC<ValkyrieProps> = ({
  f = 0, hit, droop = 0, droopL, droopR, tipLit = 0, wallLit = 0, lost = 0, shock = 0, shockFlare = 0, intakeLit = 0, wedgeLit = 0,
  burn = 0.6, burnN = 6, finLit = 0, hingeLit = 0, lift = 0, ghost = 0, trail = 0, shockGlow = 0, lostFill = 0,
}) => {
  const k = 1 + 0.02 * punch(f, hit);
  const inner = useMemo(() => new THREE.ExtrudeGeometry(innerWing(), { depth: 0.08, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }), []);
  const outer = useMemo(() => new THREE.ExtrudeGeometry(outerPanel(), { depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }), []);
  const outerEdge = useMemo(() => new THREE.EdgesGeometry(new THREE.ShapeGeometry(outerPanel())), []);
  const fin = useMemo(() => new THREE.ExtrudeGeometry(finShape(), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1 }), []);
  const canard = useMemo(() => new THREE.ExtrudeGeometry(canardShape(), { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1 }), []);
  // the fuselage: a lathe from the needle nose back to where it melts into the wing
  const body = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const L0 = VAL.nose, L1 = -2.6;
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, x = L0 + (L1 - L0) * u;
      const r = u < 0.32 ? VAL.r * Math.pow(u / 0.32, 0.6) : VAL.r * (1 - 0.15 * Math.max(0, (u - 0.8) / 0.2));
      pts.push(new THREE.Vector2(Math.max(0.004, r), x));
    }
    return new THREE.LatheGeometry(pts, 36);
  }, []);
  const skin = ghost > 0.05 ? xray("#bcd4ec", 0.5 + 0.5 * (1 - q(ghost))) : paintedMetal(WHITE);
  const under = ghost > 0.05 ? xray("#bcd4ec", 0.4) : paintedMetal("#e3e6ea");
  const panelM = tipLit > 0.03 ? glow(VAL.colors.wall, 0.25 + 0.5 * q(tipLit)) : skin;
  const wallM = glow(VAL.colors.wall, 0.15 + 0.6 * q(wallLit));
  const dR = VAL.maxDroop * c01(droopR ?? droop), dL = VAL.maxDroop * c01(droopL ?? droop);
  const hingeM = hingeLit > 0.03 ? glow("#ffe08a", 0.5 + 0.5 * q(hingeLit)) : steel("#8d949c");
  const finM = finLit > 0.03 ? glow(VAL.colors.fin, 0.35 + 0.55 * q(finLit)) : skin;
  const boxM = intakeLit > 0.03 ? glow("#7fe6ff", 0.25 + 0.5 * q(intakeLit)) : under;
  const wedgeM = wedgeLit > 0.03 ? glow("#ffe08a", 0.5 + 0.5 * q(wedgeLit)) : steel("#c9ced5");
  const boxLen = VAL.boxX0 - VAL.boxX1, boxH = -VAL.boxY;
  const flare = 1 + 0.25 * c01(shockFlare);
  const shockLen = 8.6 * c01(shock);
  const shockR = shockLen * Math.tan(0.36) * flare;
  return (
    <group scale={k}>
      {/* fuselage, canopy (a glazed ramp on the neck), pitot boom and canards */}
      <mesh geometry={body} rotation-z={-Math.PI / 2} position={[0, 0.2, 0]} material={skin} {...sh} />
      <mesh position={[5.35, 0.42, 0]} rotation-z={-0.2} material={glass("#1c2a38", { opacity: 0.85 })}><BevelGeometry args={[0.75, 0.12, 0.34]} radius={0.04} /></mesh>
      <mesh position={[5.1, 0.43, 0]} material={paintedMetal("#2a3440")}><boxGeometry args={[0.04, 0.1, 0.36]} /></mesh>
      <mesh position={[VAL.nose + 0.45, 0.2, 0]} rotation-z={Math.PI / 2} material={steel("#aab0b8")}><cylinderGeometry args={[0.012, 0.02, 0.9, 8]} /></mesh>
      {[-1, 1].map((sd) => (
        <mesh key={`c${sd}`} geometry={canard} position={[0, 0.28, 0]} rotation-x={sd > 0 ? Math.PI / 2 : -Math.PI / 2} scale={[1, 1, sd > 0 ? 1 : -1]} material={skin} {...sh} />
      ))}
      {/* the spine over the wing's middle, melting back into the engine deck */}
      <mesh position={[-3.6, 0.16, 0]} material={skin} {...sh}><BevelGeometry args={[5.8, 0.26, 0.9]} radius={0.1} /></mesh>
      {/* the inner wing, both halves */}
      {[-1, 1].map((sd) => (
        <mesh key={`w${sd}`} geometry={inner} position={[0, 0, 0]} rotation-x={sd > 0 ? Math.PI / 2 : -Math.PI / 2} scale={[1, 1, sd > 0 ? 1 : -1]} material={skin} {...sh} />
      ))}
      {/* panel lines on the upper wing */}
      {ghost < 0.5 && [-1, 1].map((sd) => [0.9, 1.6, 2.2].map((z) => (
        <mesh key={`pl${sd}${z}`} position={[(leX(z) + VAL.te) / 2, 0.012, sd * z]} material={paintedMetal("#cfd3d8")}><boxGeometry args={[leX(z) - VAL.te - 0.1, 0.004, 0.012]} /></mesh>
      )))}
      {/* elevons along the inner trailing edge */}
      {[-1, 1].map((sd) => [0, 1, 2].map((i) => (
        <mesh key={`e${sd}${i}`} position={[VAL.te + 0.18, -0.01, sd * (1.05 + i * 0.5)]} material={paintedMetal("#d6dade")}><boxGeometry args={[0.36, 0.05, 0.46]} /></mesh>
      )))}
      {/* the hinge joints along each hinge line */}
      {[-1, 1].map((sd) => [0, 1, 2, 3, 4].map((i) => (
        <mesh key={`h${sd}${i}`} position={[leX(VAL.hingeZ) - 0.35 - i * 0.62, -0.03, sd * VAL.hingeZ]} rotation-z={Math.PI / 2} material={hingeM}><cylinderGeometry args={[0.05, 0.05, 0.28, 12]} /></mesh>
      )))}
      {/* the outer panels: hinged on x-parallel lines, swinging down */}
      {[-1, 1].map((sd) => {
        const a = sd > 0 ? dR : dL;
        return (
          <group key={`o${sd}`} position={[0, 0, sd * VAL.hingeZ]} rotation-x={sd * a}>
            <mesh geometry={outer} rotation-x={sd > 0 ? Math.PI / 2 : -Math.PI / 2} scale={[1, 1, sd > 0 ? 1 : -1]} material={panelM} {...sh} />
            {wallLit > 0.03 && (<>
              <mesh rotation-x={sd > 0 ? Math.PI / 2 : -Math.PI / 2} scale={[1, 1, sd > 0 ? 1 : -1]} position={[0, -0.05, 0]} material={wallM}>
                <shapeGeometry args={[outerPanel()]} />
              </mesh>
              {/* the same glow seen from either side (the shape alone shows only one face) */}
              <mesh rotation-x={sd > 0 ? Math.PI / 2 : -Math.PI / 2} scale={[1, 1, sd > 0 ? 1 : -1]} position={[0, -0.07, 0]}>
                <shapeGeometry args={[outerPanel()]} />
                <meshBasicMaterial color={VAL.colors.wall} transparent opacity={0.25 + 0.55 * q(wallLit)} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
              </mesh>
            </>)}
          </group>
        );
      })}
      {/* where the level panels used to be: a red outline of the wing it gave up */}
      {lost > 0.03 && [-1, 1].map((sd) => (
        <group key={`l${sd}`} position={[0, 0.04, sd * VAL.hingeZ]} rotation-x={sd > 0 ? Math.PI / 2 : -Math.PI / 2} scale={[1, 1, sd > 0 ? 1 : -1]}>
          <lineSegments geometry={outerEdge}><lineBasicMaterial color={VAL.colors.lost} transparent opacity={q(lost)} toneMapped={false} /></lineSegments>
          <mesh><shapeGeometry args={[outerPanel()]} /><meshBasicMaterial color={VAL.colors.lost} transparent opacity={(0.18 + 0.5 * q(lostFill)) * q(lost)} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} /></mesh>
        </group>
      ))}
      {/* twin all-moving fins over the engine deck */}
      {[-1, 1].map((sd) => (
        <mesh key={`f${sd}`} geometry={fin} position={[0, 0.02, sd * 1.25 - 0.025]} material={finM} {...sh} />
      ))}
      {/* the intake box under the wing, the two dark mouths, the splitter wedge and the bypass-door strip */}
      <mesh position={[(VAL.boxX0 + VAL.boxX1) / 2, VAL.boxY / 2, 0]} material={boxM} {...sh}><BevelGeometry args={[boxLen, boxH, VAL.boxW * 2]} radius={0.06} /></mesh>
      {[-1, 1].map((sd) => (
        <mesh key={`m${sd}`} position={[VAL.boxX0 + 0.02, VAL.boxY / 2, sd * VAL.boxW * 0.5]} material={paintedMetal("#0e1218")}><boxGeometry args={[0.04, boxH * 0.82, VAL.boxW * 0.9]} /></mesh>
      ))}
      <mesh position={[(VAL.boxX0 + VAL.wedgeX) / 2 - 0.1, VAL.boxY / 2, 0]} rotation-y={0} material={wedgeM} {...sh}>
        <cylinderGeometry args={[0.001, 0.07, VAL.wedgeX - VAL.boxX0 + 0.2, 4, 1]} />
      </mesh>
      <mesh position={[(VAL.boxX0 + VAL.wedgeX) / 2 - 0.1, VAL.boxY / 2, 0]} rotation-z={-Math.PI / 2} scale={[1, 1, 0.35]} material={wedgeM}>
        <coneGeometry args={[boxH * 0.5, VAL.wedgeX - VAL.boxX0 + 0.2, 4]} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={`bd${i}`} position={[-1.2 - i * 0.42, VAL.boxY - 0.005, 0]} material={paintedMetal("#c4c9cf")}><boxGeometry args={[0.3, 0.01, VAL.boxW * 1.4]} /></mesh>
      ))}
      {/* surface detail: panel bands round the neck, an anti-glare panel and canopy frame, a grey leading-edge strip,
          access panels along the intake box sides and petal rings round the nozzles */}
      {ghost < 0.5 && (
        <group>
          {[6.2, 5.8, 4.5, 3.7, 2.9, 2.1, 1.3, 0.5, -0.3].map((x) => (
            <mesh key={`band${x}`} position={[x, 0.2, 0]} rotation-z={Math.PI / 2}>
              <torusGeometry args={[VAL.r * (x > 5 ? 0.75 : 1.005), 0.006, 6, 36]} />
              <meshStandardMaterial color="#b8bec6" roughness={0.6} metalness={0.2} />
            </mesh>
          ))}
          <mesh position={[5.95, 0.4, 0]} rotation-z={-0.12} material={paintedMetal("#1f252d")}><boxGeometry args={[0.55, 0.02, 0.2]} /></mesh>
          {[-0.12, 0, 0.12].map((z) => (
            <mesh key={`cf${z}`} position={[5.35, 0.49, z]} rotation-z={-0.2} material={paintedMetal("#8d949c")}><boxGeometry args={[0.72, 0.02, 0.018]} /></mesh>
          ))}
          {[-1, 1].map((sd) => {
            const z0 = 0.2, z1 = VAL.hingeZ, x0 = leX(z0), x1 = leX(z1);
            const len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x0 - x1);
            return (
              <mesh key={`le${sd}`} position={[(x0 + x1) / 2, 0.03, sd * (z0 + z1) / 2]} rotation-y={sd * ang} material={steel("#a8aeb6")}>
                <boxGeometry args={[len, 0.03, 0.06]} />
              </mesh>
            );
          })}
          {[-1, 1].map((sd) => Array.from({ length: 7 }, (_, i) => (
            <mesh key={`ap${sd}${i}`} position={[-0.2 - i * 0.9, VAL.boxY * 0.5, sd * (VAL.boxW + 0.003)]} material={paintedMetal("#cdd2d8")}>
              <boxGeometry args={[0.62, -VAL.boxY * 0.55, 0.006]} />
            </mesh>
          )))}
          {[-1, 1].map((sd) => (
            <mesh key={`ramp${sd}`} position={[(VAL.boxX0 + VAL.boxX1) / 2, VAL.boxY * 0.82, sd * (VAL.boxW + 0.004)]} material={paintedMetal("#9aa1a9")}>
              <boxGeometry args={[VAL.boxX0 - VAL.boxX1 - 0.3, 0.015, 0.006]} />
            </mesh>
          ))}
          {Array.from({ length: 6 }, (_, i) => Array.from({ length: 10 }, (_, j) => {
            const a = (j / 10) * Math.PI * 2;
            return (
              <mesh key={`pt${i}${j}`} position={[VAL.boxX1 - 0.15, VAL.boxY / 2 + Math.sin(a) * 0.14, -0.78 + i * 0.312 + Math.cos(a) * 0.14]} rotation-x={-a} material={steel("#5c626a")}>
                <boxGeometry args={[0.1, 0.02, 0.07]} />
              </mesh>
            );
          }))}
        </group>
      )}
      {/* six nozzles side by side at the back */}
      {Array.from({ length: 6 }, (_, i) => {
        const z = -0.78 + i * 0.312, on = i < burnN;
        return (
          <group key={`n${i}`} position={[VAL.boxX1 - 0.06, VAL.boxY / 2, z]} rotation-z={Math.PI / 2}>
            <mesh material={steel("#6c727a")}><cylinderGeometry args={[0.13, 0.15, 0.16, 18, 1, true]} /></mesh>
            <mesh position={[0, -0.05, 0]} material={on && burn > 0.05 ? glow("#ff9a40", 0.35 + 0.6 * q(burn)) : paintedMetal("#1a1d22")}><cylinderGeometry args={[0.11, 0.11, 0.04, 16]} /></mesh>
            {on && burn > 0.2 && <mesh position={[0, -0.4 - 0.3 * q(burn), 0]} material={glow("#ffb070", 0.25 * q(burn))}><coneGeometry args={[0.1, 0.7 + 0.6 * q(burn), 12, 1, true]} /></mesh>}
          </group>
        );
      })}
      {/* contrails */}
      {trail > 0.03 && [-1, 1].map((sd) => (
        <mesh key={`t${sd}`} position={[VAL.boxX1 - 6, VAL.boxY / 2, sd * 0.5]} rotation-z={Math.PI / 2} material={xray("#ffffff", 0.3 * q(trail))}><cylinderGeometry args={[0.35, 0.12, 11, 14, 1, true]} /></mesh>
      ))}
      {/* the shock wave: half a cone from the wedge's tip, back and out under the wing */}
      {shock > 0.02 && (
        <group position={[VAL.wedgeX, VAL.boxY / 2, 0]}>
          {/* apex at the wedge's tip (rotated so the cone's point is at x = 0), opening back; the lower half only */}
          <mesh position={[-shockLen / 2, 0, 0]} rotation-z={-Math.PI / 2} material={xray(VAL.colors.shock, 0.45 + 0.4 * c01(shockFlare))}>
            <coneGeometry args={[shockR, shockLen, 48, 1, true, 0, Math.PI]} />
          </mesh>
          {shockGlow > 0.03 && (
            <>
              <mesh position={[-shockLen / 2, 0, 0]} rotation-z={-Math.PI / 2}>
                <coneGeometry args={[shockR * 0.995, shockLen, 48, 1, true, 0, Math.PI]} />
                <meshStandardMaterial color="#38c8ff" emissive="#38c8ff" emissiveIntensity={0.5 + 0.8 * c01(shockFlare)} transparent opacity={0.16 + 0.2 * q(shockGlow) + 0.12 * c01(shockFlare)} side={THREE.DoubleSide} depthWrite={false} />
              </mesh>
              {/* the wave's back edge: a bright half ring where it sweeps past the wing */}
              <mesh position={[-shockLen, 0, 0]} rotation-y={Math.PI / 2} rotation-z={Math.PI} material={glow("#bff0ff", 0.55 + 0.45 * q(shockGlow))}>
                <torusGeometry args={[shockR, 0.035 + 0.03 * c01(shockFlare), 8, 48, Math.PI]} />
              </mesh>
              {/* its lowest line, from the wedge's tip down and back */}
              <mesh position={[-shockLen / 2, -shockR / 2, 0]} rotation-z={-Math.atan2(shockLen, shockR)} material={glow("#bff0ff", 0.5 + 0.5 * q(shockGlow))}>
                <cylinderGeometry args={[0.03, 0.03, Math.hypot(shockLen, shockR), 8]} />
              </mesh>
            </>
          )}
        </group>
      )}
      {/* lift: an arrow pushing up under the wing */}
      {lift > 0.02 && (
        <group position={[-3.6, VAL.boxY - 0.4 - 1.4 * (1 - q(lift)), 1.7]}>
          <mesh position={[0, -0.55, 0]} material={glow(VAL.colors.lift, 0.9)}><cylinderGeometry args={[0.08, 0.08, 1.1, 12]} /></mesh>
          <mesh position={[0, 0.1, 0]} material={glow(VAL.colors.lift, 0.95)}><coneGeometry args={[0.22, 0.4, 18]} /></mesh>
        </group>
      )}
    </group>
  );
};

export type ShockAirProps = {
  f: number;
  /** how many dots, their size, the stream's speed (units a frame) */
  n?: number; size?: number; speed?: number;
  /** behind the shock the dots bunch, slow and turn amber (0..1) */
  squeeze?: number;
  /** squeezed air escaping sideways past the tips (0..1); `trap` holds it between lowered tips (0..1) */
  leak?: number; trap?: number;
  /** thin the air out (0..1: 1 leaves a tenth) */
  thin?: number;
  /** keep the dots within this far of the centre line sideways (|z|), so a close camera beside the plane isn't in them */
  zMax?: number;
  /** colour the dots that are escaping past the tips (0 the default amber, 1 a warm red that reads as air lost) */
  leakTint?: number;
  /** drop the dots ahead of this x (the free stream far in front of the nose), so a camera ahead of the plane isn't in them */
  xMax?: number;
  seed?: string;
};

/** The air round the bomber as round dots, in the plane's frame (stream toward -x). */
export const ShockAir: React.FC<ShockAirProps> = ({ f, n = 260, size = 0.07, speed = 0.18, squeeze = 0, leak = 0, trap = 0, thin = 0, zMax, xMax, leakTint = 0, seed = "val-air" }) => {
  const cold = useMemo(() => glow(VAL.colors.air, 0.75), []);
  const hot = useMemo(() => glow(VAL.colors.squeeze, 0.95), []);
  const gone = useMemo(() => glow(VAL.colors.lost, 0.95), []);
  const geo = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  const span = 17, x0 = VAL.nose + 2;
  const keep = Math.max(1, Math.round(n * (1 - 0.9 * c01(thin))));
  const dots: { p: V3; hot: boolean; gone?: boolean }[] = [];
  for (let i = 0; i < keep; i++) {
    const u = rnd(seed, i), v = rnd(seed, i + 7000), w = rnd(seed, i + 13000);
    const z0 = (v - 0.5) * 2 * Math.min(VAL.tipZ + 0.6, zMax ?? 99);
    const y0 = VAL.boxY - 0.05 - w * 1.9;
    const x = x0 - ((((u * span + f * speed) % span) + span) % span);
    // behind the shock (the cone from the wedge), under the wing: squeezed
    const back = VAL.wedgeX - x;
    const rad = Math.hypot(z0, y0 - VAL.boxY / 2);
    const inside = back > 0 && rad < back * Math.tan(0.36) && Math.abs(z0) < VAL.tipZ + 0.3;
    const sq = inside ? c01(squeeze) : 0;
    let y = y0 + sq * (VAL.boxY - 0.08 - y0) * 0.55;
    let z = z0 * (1 - 0.12 * sq);
    // leaking out past flat tips, unless the lowered tips hold it
    const esc = sq * c01(leak) * (1 - c01(trap)) * c01(back / 7);
    if (esc > 0) { z = z + Math.sign(z0 || 1) * esc * 3.2; y = y - esc * 0.6; }
    if (sq > 0 && trap > 0) z = Math.sign(z) * Math.min(Math.abs(z), VAL.hingeZ + 0.5 + (1 - c01(trap)) * 1.5);
    if (xMax !== undefined && x > xMax) continue;
    dots.push({ p: [x, y, z], hot: sq > 0.4, gone: leakTint > 0.3 && esc > 0.15 });
  }
  return (
    <group>
      {dots.map((d, i) => <mesh key={i} geometry={geo} position={d.p} scale={d.hot ? size * 1.2 : size} material={d.gone ? gone : d.hot ? hot : cold} />)}
    </group>
  );
};

/** Air drawn into the two intake mouths: dots that come from ahead and below, converge and vanish into each mouth, in
 *  the plane's frame. `k` 0..1 how strong the draw is (0 none); `split` 0..1 lights the wedge's parting (the dots near the
 *  middle swerve to one side or the other). */
export const IntakeFlow: React.FC<{ f: number; k?: number; n?: number; size?: number; split?: number; seed?: string }> = ({ f, k = 1, n = 90, size = 0.055, split = 0, seed = "val-in" }) => {
  const m = useMemo(() => glow(VAL.colors.air, 0.9), []);
  const hotM = useMemo(() => glow("#ffe08a", 0.95), []);
  const geo = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  if (k < 0.02) return null;
  const my = VAL.boxY / 2, L = 6.5;
  const keep = Math.max(1, Math.round(n * c01(k)));
  return (
    <group>
      {Array.from({ length: keep }, (_, i) => {
        const u = rnd(seed, i), v = rnd(seed, i + 500), w = rnd(seed, i + 900);
        const t = (((u + f * 0.022) % 1) + 1) % 1; // 0 far ahead → 1 at the mouth
        const sd = v < 0.5 ? -1 : 1;
        const zEnd = sd * VAL.boxW * (0.2 + 0.6 * w);
        const z0 = (v - 0.5) * 2 * 2.4, y0 = my - 0.4 - w * 1.2;
        const e = t * t * (3 - 2 * t);
        const x = VAL.boxX0 + L * (1 - t);
        let z = z0 + (zEnd - z0) * e;
        // near the wedge the middle dots swerve apart, one stream each side of it
        if (split > 0 && x < VAL.wedgeX + 0.6 && x > VAL.boxX0) z = z + sd * c01(split) * 0.25 * (1 - Math.abs(z) / VAL.boxW);
        const y = y0 + (my - y0) * e;
        const s = size * (0.6 + 0.6 * (1 - t)) * (t > 0.94 ? (1 - t) / 0.06 : 1);
        return <mesh key={i} geometry={geo} position={[x, y, z]} scale={s} material={split > 0.3 && Math.abs(z0) < 0.6 ? hotM : m} />;
      })}
    </group>
  );
};

/** A cockpit-style dial, face toward +z, radius 0.8: the needle sweeps from 7 o'clock (k 0) to 5 o'clock (k 1). */
export const MachMeter3D: React.FC<{ k?: number; lit?: number }> = ({ k = 0, lit = 0 }) => (
  <group>
    <mesh rotation-x={Math.PI / 2} material={paintedMetal("#0d1016")}><cylinderGeometry args={[0.92, 0.92, 0.12, 48]} /></mesh>
    <mesh position={[0, 0, 0.065]}><circleGeometry args={[0.8, 48]} /><meshStandardMaterial color="#151a22" roughness={0.6} /></mesh>
    {Array.from({ length: 13 }, (_, i) => {
      const a = -2.4 + (i / 12) * 4.8;
      return <mesh key={i} position={[Math.sin(a) * 0.66, Math.cos(a) * 0.66, 0.07]} rotation-z={-a} material={glow(i > 9 ? "#ffb340" : "#e8f0ff", 0.9)}><boxGeometry args={[0.04, i % 3 === 0 ? 0.18 : 0.1, 0.01]} /></mesh>;
    })}
    <group position={[0, 0, 0.09]} rotation-z={2.4 - 4.8 * c01(k)}>
      <mesh position={[0, 0.3, 0]} material={glow(lit > 0.3 ? "#ffb340" : "#f4f7ff", 1)}><boxGeometry args={[0.05, 0.6, 0.01]} /></mesh>
    </group>
    <mesh position={[0, 0, 0.1]} rotation-x={Math.PI / 2} material={steel("#9aa2ac")}><cylinderGeometry args={[0.06, 0.06, 0.03, 16]} /></mesh>
  </group>
);
