// The Air Midwest world (8 Jan 2003, Charlotte) as one lit 3D set in the clay-studio look. One unit ≈ 4.5 m.
// The airliner: a 19-seat twin turboprop of the Beech 1900D's shape: a slim fuselage with a row of small cabin
// windows, a low wing with two engine nacelles and four-blade propellers, a T-tail whose horizontal tail carries the
// elevator (the moving back edge that pitches the nose), the two pilots seen through the cockpit glass. White with a
// blue cheat line; generic markings, no airline livery or logo. `see` fades the cabin wall to show the seated
// passengers and the bags in the rear hold. The places: the runway and grass at Charlotte on a grey morning, a
// maintenance hangar, fire engines (people are shown, never hurt; the aftermath is lights, smoke and a glow).
import React from "react";
import { clayMat, glow, rnd, type V3 } from "../../three/index";

const sh = { castShadow: true, receiveShadow: true } as const;
const k01 = (x: number) => Math.max(0, Math.min(1, x));
const q10 = (x: number) => Math.round(k01(x) * 10) / 10;
const clay = (c: string, o: { emissive?: string; emissiveIntensity?: number; opacity?: number } = {}) => clayMat(c, { ao: 0.25, ...o });

export const M = {
  white: (op = 1) => clay("#eef1f4", op < 1 ? { opacity: q10(op) } : {}),
  grey: () => clay("#8b939b"),
  dark: () => clay("#1b2026"),
  stripe: () => clay("#2f5f9a"),
  glass: () => clay("#1a2633"),
  rubber: () => clay("#151515"),
  seat: () => clay("#3c4f6b"),
  skin: () => clay("#c99a74"),
  shirt: (i: number) => clay(["#5b6b82", "#8a7a68", "#4f6b5c", "#a3927d", "#6e5b7a", "#7d8a93"][i % 6]!),
  bag: () => clay("#6b5640"),
  grass: () => clay("#6f7f5e"),
  tarmac: () => clay("#4b5157"),
  paint: () => clay("#e9ecef"),
  hangar: () => clay("#9aa3ab"),
  roof: () => clay("#6d767e"),
  red: () => clay("#b3261e"),
  hot: (k: number) => {
    const q = q10(k);
    return clay(q < 0.5 ? "#9a5a14" : "#8e1a14", { emissive: q < 0.5 ? "#c46a10" : "#c8231a", emissiveIntensity: 0.3 + 0.7 * q });
  },
  window: (on: number) => clay("#ffd58a", { emissive: "#ffc46b", emissiveIntensity: 0.3 + 1.0 * k01(on) }),
};

export type BeechProps = {
  position?: V3;
  /** pitch (nose up +, radians), roll (right wing down +, radians) */
  pitch?: number; roll?: number; yaw?: number;
  scale?: number;
  frame?: number;
  /** propeller speed (radians a frame) */
  prop?: number;
  /** landing gear down 0..1 */
  gear?: number;
  /** the elevator's angle (radians; + = trailing edge down = nose down) */
  elev?: number;
  /** the T-tail glows amber → red 0..1 */
  tailHot?: number;
  /** the wing glows amber → red (the stall) 0..1 */
  stall?: number;
  /** the cabin wall fades to show passengers and bags 0..1 */
  see?: number;
  /** the rear hold's bags glow amber 0..1 (each bag in turn) */
  bags?: number;
};

export const FUS = { R: 0.22, L: 3.4 };
/** where the T-tail's elevator hinge is, in the airliner's own space */
export const TAIL: V3 = [-FUS.L / 2 - 0.95, FUS.R * 0.6 + 1.0, 0];

/** The airliner. Nose toward +x, wings along ±z, origin at the wing's middle. */
export const Beech: React.FC<BeechProps> = ({ position = [0, 0, 0], pitch = 0, roll = 0, yaw = 0, scale = 1, frame = 0, prop = 0.9, gear = 1, elev = 0, tailHot = 0, stall = 0, see = 0, bags = 0 }) => {
  const { R, L } = FUS;
  const wingY = -R * 0.62, chord = 0.42, span = 4.6;
  const skin = M.white(1 - 0.78 * k01(see));
  const wing = stall > 0.02 ? M.hot(stall) : null;
  const tail = tailHot > 0.02 ? M.hot(tailHot) : M.white();
  const blink = Math.floor(frame / 18) % 3 === 0 ? 1 : 0.15;
  return (
    <group position={position} rotation-y={yaw} scale={scale}><group rotation-z={pitch}><group rotation-x={roll}>
      {/* fuselage, nose and upswept tail cone */}
      <mesh rotation-z={Math.PI / 2} material={skin} {...sh}><cylinderGeometry args={[R, R, L, 32]} /></mesh>
      <mesh position={[L / 2, -0.02, 0]} scale={[1.7, 0.9, 1]} material={M.white()} {...sh}><sphereGeometry args={[R, 28, 18, 0, Math.PI * 2, 0, Math.PI]} /></mesh>
      <mesh position={[-L / 2 - 0.55, 0.08, 0]} rotation-z={Math.PI / 2 - 0.14} material={M.white()} {...sh}><cylinderGeometry args={[R * 0.3, R, 1.1, 28]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[0, -0.03, s * (R + 0.002)]} material={M.stripe()}><boxGeometry args={[L * 0.96, 0.04, 0.005]} /></mesh>)}
      {/* cockpit glass with the two pilots behind it, cabin windows */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[L / 2 + 0.16, 0.09, s * 0.12]} rotation-y={s * 0.5} material={M.glass()}><boxGeometry args={[0.16, 0.08, 0.12]} /></mesh>
          {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-1.25 + i * 0.29, 0.05, s * (R + 0.003)]} material={M.window(0.6)}><boxGeometry args={[0.08, 0.08, 0.006]} /></mesh>)}
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={`pl${s}`} position={[L / 2 - 0.02, 0.03, s * 0.08]}>
          <mesh position={[0, 0.07, 0]} material={M.skin()}><sphereGeometry args={[0.045, 12, 10]} /></mesh>
          <mesh position={[0, 0.0, 0]} material={M.shirt(s > 0 ? 0 : 3)}><boxGeometry args={[0.06, 0.08, 0.07]} /></mesh>
        </group>
      ))}
      {/* the cabin: seated passengers and, behind them, the bags in the rear hold */}
      {see > 0.02 && (
        <group>
          <mesh position={[0, -0.12, 0]} material={M.grey()}><boxGeometry args={[L * 0.95, 0.02, R * 1.7]} /></mesh>
          {Array.from({ length: 9 }, (_, i) => [-1, 1].map((s) => (
            <group key={`${i}${s}`} position={[0.95 - i * 0.24, -0.1, s * 0.1]}>
              <mesh position={[-0.03, 0.06, 0]} material={M.seat()}><boxGeometry args={[0.04, 0.14, 0.08]} /></mesh>
              <mesh position={[0.01, 0.1, 0]} material={M.shirt(i + (s > 0 ? 2 : 0))}><boxGeometry args={[0.05, 0.07, 0.07]} /></mesh>
              <mesh position={[0.01, 0.17, 0]} material={M.skin()}><sphereGeometry args={[0.032, 10, 8]} /></mesh>
            </group>
          )))}
          {Array.from({ length: 8 }, (_, i) => {
            const lit = k01(bags * 8 - i);
            return (
              <mesh key={`b${i}`} position={[-1.35 - (i % 4) * 0.11, -0.08 + Math.floor(i / 4) * 0.09, ((i % 2) - 0.5) * 0.14]} material={lit > 0 ? M.hot(0.3 * lit) : M.bag()}>
                <boxGeometry args={[0.1, 0.08, 0.12]} />
              </mesh>
            );
          })}
        </group>
      )}
      {/* the low wing */}
      <group position={[0.25, wingY, 0]}>
        {wing ? <mesh material={wing} {...sh}><boxGeometry args={[chord, 0.06, span]} /></mesh>
          : <mesh {...sh}><boxGeometry args={[chord, 0.06, span]} /><meshStandardMaterial color="#d3d9df" metalness={0.5} roughness={0.35} /></mesh>}
        <mesh position={[0, 0.03, 0]} scale={[1, 0.22, 1]} rotation-x={Math.PI / 2} material={wing ?? M.white()}><cylinderGeometry args={[chord / 2, chord / 2, span * 0.99, 18, 1, false, 0, Math.PI]} /></mesh>
        {[-0.1, 0.08].map((x) => <mesh key={x} position={[x, 0.058, 0]}><boxGeometry args={[0.006, 0.003, span * 0.98]} /><meshStandardMaterial color="#5c656e" /></mesh>)}
        <mesh position={[0, 0, -span / 2]} material={glow("#ff3b30", 1)}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
        <mesh position={[0, 0, span / 2]} material={glow("#3dff7a", 1)}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
      </group>
      {/* nacelles over the wing, four-blade propellers, main gear */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0.5, wingY + 0.08, s * 0.72]}>
          <mesh rotation-z={Math.PI / 2} material={M.white()} {...sh}><cylinderGeometry args={[0.1, 0.085, 0.95, 20]} /></mesh>
          <mesh position={[0.52, 0, 0]} rotation-z={-Math.PI / 2} material={M.dark()}><coneGeometry args={[0.065, 0.16, 16]} /></mesh>
          <group position={[0.52, 0, 0]} rotation-x={frame * prop}>
            {Array.from({ length: 4 }, (_, i) => <mesh key={i} rotation-x={(i / 4) * Math.PI * 2} material={M.dark()}><boxGeometry args={[0.02, 0.36, 0.05]} /></mesh>)}
          </group>
          {prop > 0.4 && <mesh position={[0.54, 0, 0]} rotation-z={Math.PI / 2} material={glow("#c9d3dc", 0.12)}><cylinderGeometry args={[0.34, 0.34, 0.005, 32]} /></mesh>}
          <group position={[-0.05, -0.08, 0]} rotation-z={-1.4 * (1 - k01(gear))}>
            <mesh position={[0, -0.16, 0]} material={M.grey()}><boxGeometry args={[0.035, 0.32, 0.035]} /></mesh>
            <mesh position={[0, -0.32, 0]} rotation-x={Math.PI / 2} material={M.rubber()}><cylinderGeometry args={[0.06, 0.06, 0.05, 16]} /></mesh>
          </group>
        </group>
      ))}
      <group position={[L / 2 - 0.3, -R, 0]} rotation-z={1.4 * (1 - k01(gear))}>
        <mesh position={[0, -0.12, 0]} material={M.grey()}><boxGeometry args={[0.03, 0.24, 0.03]} /></mesh>
        <mesh position={[0, -0.24, 0]} rotation-x={Math.PI / 2} material={M.rubber()}><cylinderGeometry args={[0.045, 0.045, 0.05, 14]} /></mesh>
      </group>
      {/* T-tail: the swept fin, the horizontal tail on top and the elevator hinged at its back edge */}
      <group position={[-L / 2 - 0.62, R * 0.6, 0]}>
        <mesh position={[0, 0.5, 0]} rotation-z={0.45} material={M.white()} {...sh}><boxGeometry args={[0.5, 1.05, 0.05]} /></mesh>
        <mesh position={[-0.26, 0.98, 0]} material={tail} {...sh}><boxGeometry args={[0.32, 0.045, 1.5]} /></mesh>
        <group position={[-0.42, 0.98, 0]} rotation-z={-elev}>
          <mesh position={[-0.08, 0, 0]} material={tailHot > 0.02 ? M.hot(Math.min(1, tailHot + 0.2)) : M.grey()} {...sh}><boxGeometry args={[0.16, 0.035, 1.46]} /></mesh>
        </group>
        <mesh position={[-0.2, 1.02, 0]} material={glow("#ff2a2a", blink)}><sphereGeometry args={[0.03, 8, 6]} /></mesh>
      </group>
      <mesh position={[L / 2 + 0.33, -0.06, 0]} material={glow("#fff4d6", 1)}><sphereGeometry args={[0.045, 10, 8]} /></mesh>
      <mesh position={[0, -R - 0.02, 0]} material={glow("#ff2a2a", blink)}><sphereGeometry args={[0.03, 8, 6]} /></mesh>
    </group></group></group>
  );
};

/** A fire engine: red body, cab, ladder, red and blue lights flashing in turn. */
export const FireEngine: React.FC<{ position: V3; rot?: number; frame: number; phase?: number }> = ({ position, rot = 0, frame, phase = 0 }) => {
  const on = Math.floor((frame + phase) / 7) % 2 === 0;
  return (
    <group position={position} rotation-y={rot}>
      <mesh position={[0, 0.35, 0]} material={M.red()} {...sh}><boxGeometry args={[1.9, 0.5, 0.55]} /></mesh>
      <mesh position={[0.82, 0.62, 0]} material={M.red()} {...sh}><boxGeometry args={[0.36, 0.36, 0.55]} /></mesh>
      <mesh position={[0.96, 0.65, 0]} material={M.glass()}><boxGeometry args={[0.08, 0.2, 0.5]} /></mesh>
      <mesh position={[-0.2, 0.66, 0]} material={M.grey()}><boxGeometry args={[1.4, 0.06, 0.2]} /></mesh>
      {[-0.6, 0.6].map((x) => [-0.29, 0.29].map((z) => <mesh key={`${x}${z}`} position={[x, 0.12, z]} rotation-x={Math.PI / 2} material={M.rubber()}><cylinderGeometry args={[0.12, 0.12, 0.08, 14]} /></mesh>))}
      <mesh position={[0.82, 0.83, -0.15]} material={glow("#ff2a2a", on ? 1 : 0.15)}><sphereGeometry args={[0.06, 8, 6]} /></mesh>
      <mesh position={[0.82, 0.83, 0.15]} material={glow("#3a7bff", on ? 0.15 : 1)}><sphereGeometry args={[0.06, 8, 6]} /></mesh>
      <pointLight position={[0.82, 1.1, 0]} intensity={on ? 3 : 2.4} distance={7} color={on ? "#ff2a2a" : "#3a7bff"} />
    </group>
  );
};

/** The airfield at Charlotte: grass, the runway along x with its centre line, edge lights and threshold bars, a
 * taxiway, a maintenance hangar with a curved roof at `hangarAt`, and the terminal far off. The crash is marked only
 * by a glow and smoke at the hangar (`glowK`) and the fire engines (`engines`). */
export const Airfield: React.FC<{ frame: number; hangarAt?: V3; glowK?: number; engines?: number }> = ({ frame, hangarAt = [40, 0, -14], glowK = 0, engines = 0 }) => (
  <group>
    <mesh rotation-x={-Math.PI / 2} receiveShadow material={M.grass()}><planeGeometry args={[400, 400]} /></mesh>
    <mesh rotation-x={-Math.PI / 2} position={[10, 0.01, 0]} receiveShadow material={M.tarmac()}><planeGeometry args={[160, 2.4]} /></mesh>
    {Array.from({ length: 40 }, (_, i) => <mesh key={`c${i}`} rotation-x={-Math.PI / 2} position={[-60 + i * 4, 0.02, 0]} material={M.paint()}><planeGeometry args={[1.8, 0.07]} /></mesh>)}
    {Array.from({ length: 8 }, (_, i) => <mesh key={`th${i}`} rotation-x={-Math.PI / 2} position={[-62, 0.02, -0.9 + i * 0.26]} material={M.paint()}><planeGeometry args={[1.6, 0.12]} /></mesh>)}
    {Array.from({ length: 54 }, (_, i) => [-1.3, 1.3].map((z) => <mesh key={`e${i}${z}`} position={[-64 + i * 3, 0.06, z]} material={glow("#fff6dc", 0.7)}><sphereGeometry args={[0.05, 6, 4]} /></mesh>))}
    <mesh rotation-x={-Math.PI / 2} position={[10, 0.01, -6]} material={M.tarmac()}><planeGeometry args={[160, 1.2]} /></mesh>
    {/* worn grass: patches of darker and paler turf, and yellow taxiway signs along the runway */}
    {Array.from({ length: 260 }, (_, i) => (
      <mesh key={`gp${i}`} rotation-x={-Math.PI / 2} position={[-70 + rnd("gx", i) * 200, 0.005, (rnd("gs", i) > 0.5 ? 1 : -1) * (1.6 + rnd("gz", i) * 40)]} material={clay(rnd("gc", i) > 0.5 ? "#5d6d4d" : "#8a9773")}>
        <circleGeometry args={[0.6 + rnd("gr", i) * 2.2, 10]} />
      </mesh>
    ))}
    {Array.from({ length: 20 }, (_, i) => (
      <group key={`sg${i}`} position={[-56 + i * 7, 0, -2.4]}>
        <mesh position={[0, 0.18, 0]} material={clay("#e6c229")}><boxGeometry args={[0.5, 0.26, 0.06]} /></mesh>
        <mesh position={[0, 0.18, 0.031]} material={M.dark()}><boxGeometry args={[0.3, 0.12, 0.005]} /></mesh>
      </group>
    ))}
    {/* the maintenance hangar */}
    <group position={hangarAt}>
      <mesh position={[0, 1.4, 0]} material={M.hangar()} {...sh}><boxGeometry args={[7, 2.8, 5]} /></mesh>
      <mesh position={[0, 2.8, 0]} rotation-x={Math.PI / 2} scale={[1, 1, 0.35]} material={M.roof()} {...sh}><cylinderGeometry args={[3.5, 3.5, 5, 24, 1, false, -Math.PI / 2, Math.PI]} /></mesh>
      <mesh position={[0, 1.2, 2.51]} material={M.dark()}><boxGeometry args={[5, 2.2, 0.02]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-2.5 + i, 1.2, 2.53]} material={M.grey()}><boxGeometry args={[0.04, 2.2, 0.02]} /></mesh>)}
      {glowK > 0 && (
        <group position={[0, 0, 3]}>
          <pointLight position={[0, 2, 0]} intensity={14 * glowK} distance={30} color="#ff7a2a" />
          <mesh position={[0, 0.6, 0]} material={glow("#ff8a3a", 0.5 * glowK)}><sphereGeometry args={[1.3, 18, 12]} /></mesh>
          {Array.from({ length: 14 }, (_, i) => {
            const life = ((frame * 0.6 + i * 17) % 120) / 120;
            return <mesh key={i} position={[Math.sin(i * 2.1) * 0.6 + life * 2, 1.5 + life * 9, Math.cos(i * 1.3) * 0.6]} material={clay("#3a3d42", { opacity: Math.round((0.6 * (1 - life)) * 10) / 10 })}><sphereGeometry args={[0.6 + life * 1.6, 10, 8]} /></mesh>;
          })}
        </group>
      )}
      {engines > 0 && ([[-4, 6, 0.3], [2.5, 7.5, -0.2], [5, 5.5, 0.6]] as const).slice(0, Math.ceil(engines * 3)).map(([x, z, r], i) => <FireEngine key={i} position={[x, 0, z]} rot={r} frame={frame} phase={i * 5} />)}
    </group>
    {/* the terminal far off */}
    <mesh position={[30, 1.5, -40]} material={M.hangar()} {...sh}><boxGeometry args={[50, 3, 6]} /></mesh>
    {Array.from({ length: 24 }, (_, i) => <mesh key={`tw${i}`} position={[7 + i * 2, 1.8, -36.95]} material={M.window(0.5)}><boxGeometry args={[1.4, 0.9, 0.02]} /></mesh>)}
    {Array.from({ length: 30 }, (_, i) => (
      <mesh key={`tr${i}`} position={[-80 + rnd("tx", i) * 200, 0.9, 25 + rnd("tz", i) * 30]} material={clay("#3f5240")}><coneGeometry args={[0.8 + rnd("ts", i) * 0.6, 2.4, 7]} /></mesh>
    ))}
  </group>
);

export default Beech;
