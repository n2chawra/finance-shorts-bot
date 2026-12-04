// The Imperial Sugar world (7 Feb 2008, Port Wentworth, Georgia) as one lit 3D set at night. One unit ≈ 6 m.
// The packaging building runs along x (−5..5), four floors high, cut open on the +z side so the camera sees in:
// steel columns and ceiling beams with sugar dust lying on them (`dust`), packing machines on the lower floors.
// West of it (−x) three sugar silos stand over the steel belt conveyor that runs beneath them; `covers` slides
// its new steel panels on, `xray` lets the camera see inside, `glowK` lights the dust cloud inside, `burst` throws
// the covers off. `chain` 0..1 runs the fire through the building floor after floor, each floor's dust lifting off
// its beams into a cloud just ahead of the fire. `burnt` scorches the building for the aftermath. No one is
// touched by the fire on screen: the workers hurry away and fade before it arrives.
import React from "react";
import { clayMat, glow, rnd, type V3 } from "../../three/index";

const sh = { castShadow: true, receiveShadow: true } as const;
export const k01 = (x: number) => Math.max(0, Math.min(1, x));
const q10 = (x: number) => Math.round(k01(x) * 10) / 10;
const clay = (c: string, o: { emissive?: string; emissiveIntensity?: number; opacity?: number } = {}) => clayMat(c, { ao: 0.25, ...o });

export const S = {
  steel: () => clay("#7d868f"),
  beam: () => clay("#3e4650"),
  wall: () => clay("#a39a8c"),
  floor: () => clay("#6d6a66"),
  silo: () => clay("#c9c6bf"),
  dust: () => clay("#ffffff", { emissive: "#fff6e0", emissiveIntensity: 0.35 }),
  machine: () => clay("#3f6f8f"),
  belt: () => clay("#2b2b2b"),
  burnt: () => clay("#2a2622"),
  ground: () => clay("#3a3d40"),
  red: () => clay("#b3261e"),
  glass: () => clay("#16202b"),
  rubber: () => clay("#151515"),
};

export const X0 = -5, X1 = 5, FLOORS = 4, FH = 1, D = 1.6;
export const BEAM_Z = [-1.1, 0, 1.1];
export const CONVEYOR = { x0: -12.6, x1: -4.8, y: 0.35, z: 0.7 };
export const SILO_X = [-11.4, -9.6, -7.8];

/** Where the fire front is on floor `fl` for chain k (x; below X0 = not yet). */
export const frontX = (k: number, fl: number) => X0 - 3 + (X1 - X0 + 3.5) * k01(k * 1.35 - fl * 0.12);

export type PlantProps = {
  frame: number;
  dust?: number;
  covers?: number;
  xray?: number;
  glowK?: number;
  burst?: number;
  chain?: number;
  burnt?: number;
  lights?: number;
  /** the dust has jumped off the beams up to this share of the building (west to east), 0..1 */
  shed?: number;
  /** the first fireball bursting out of the conveyor into the building, 0..1 */
  boom?: number;
};

/** The building, the silos and the conveyor. */
export const Plant: React.FC<PlantProps> = ({ frame, dust = 1, covers = 1, xray = 0, glowK = 0, burst = 0, chain = 0, burnt = 0, lights = 1, shed = 0, boom = 0 }) => {
  const shedX = X0 + (X1 - X0) * k01(shed);
  const wallM = burnt > 0.5 ? S.burnt() : S.wall();
  const steelM = burnt > 0.5 ? S.burnt() : S.steel();
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 0]} receiveShadow material={S.ground()}><planeGeometry args={[200, 200]} /></mesh>
      {/* back wall, side walls, roof edge */}
      <mesh position={[0, (FLOORS * FH) / 2, -D]} material={wallM} {...sh}><boxGeometry args={[X1 - X0, FLOORS * FH, 0.1]} /></mesh>
      {[X0, X1].map((x) => <mesh key={x} position={[x, (FLOORS * FH) / 2, 0]} material={wallM} {...sh}><boxGeometry args={[0.1, FLOORS * FH, 2 * D]} /></mesh>)}
      <mesh position={[0, FLOORS * FH + 0.05, 0]} material={steelM} {...sh}><boxGeometry args={[X1 - X0 + 0.2, 0.1, 2 * D + 0.1]} /></mesh>
      {/* floors, columns, beams with their dust, windows on the back wall */}
      {Array.from({ length: FLOORS }, (_, fl) => {
        const y = fl * FH;
        const fx = frontX(chain, fl);
        return (
          <group key={fl}>
            {fl > 0 && <mesh position={[0, y, 0]} material={S.floor()} {...sh}><boxGeometry args={[X1 - X0, 0.06, 2 * D]} /></mesh>}
            {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[X0 + 1 + i * 1.6, y + FH / 2, D - 0.15]} material={steelM} {...sh}><boxGeometry args={[0.07, FH, 0.07]} /></mesh>)}
            {BEAM_Z.map((z) => {
              const shed = k01((fx + 2.4 - 0) / 10);
              return (
                <group key={z}>
                  <mesh position={[0, y + FH - 0.08, z]} material={steelM} {...sh}><boxGeometry args={[X1 - X0, 0.08, 0.1]} /></mesh>
                  {dust > 0.02 && burnt < 0.5 && Array.from({ length: 10 }, (_, s) => {
                    const sx = X0 + 0.5 + s;
                    if ((sx < fx + 2.2 && chain > 0) || (shed > 0 && sx < shedX)) return null; // shaken off
                    return <mesh key={s} position={[sx, y + FH - 0.035 + 0.06 * dust, z]} material={S.dust()}><boxGeometry args={[0.98, 0.02 + 0.12 * dust, 0.16]} /></mesh>;
                  })}
                  {shed < 0 ? null : null}
                </group>
              );
            })}
            {/* dust on the floor along the back */}
            {dust > 0.02 && burnt < 0.5 && <mesh position={[0, y + 0.04, -D + 0.3]} material={S.dust()}><boxGeometry args={[X1 - X0 - 0.2, 0.01 + 0.03 * dust, 0.45]} /></mesh>}
            {Array.from({ length: 8 }, (_, i) => <mesh key={`w${i}`} position={[X0 + 0.7 + i * 1.2, y + 0.55, -D + 0.06]} material={burnt > 0.5 ? S.burnt() : glow("#ffcf7a", 0.25 * lights)}><boxGeometry args={[0.6, 0.3, 0.02]} /></mesh>)}
            {/* work lights */}
            {burnt < 0.5 && <pointLight position={[0, y + FH - 0.2, 0.4]} intensity={2.2 * lights} distance={7} color="#ffe2a8" />}
            {/* packing machines on the two lower floors */}
            {fl < 2 && Array.from({ length: 3 }, (_, i) => (
              <group key={`m${i}`} position={[X0 + 1.8 + i * 3, y + 0.03, -0.2]}>
                <mesh position={[0, 0.22, 0]} material={burnt > 0.5 ? S.burnt() : S.machine()} {...sh}><boxGeometry args={[1.2, 0.4, 0.6]} /></mesh>
                <mesh position={[0.9, 0.12, 0]} material={S.belt()}><boxGeometry args={[0.8, 0.05, 0.3]} /></mesh>
              </group>
            ))}
          </group>
        );
      })}
      {/* the silos */}
      {SILO_X.map((x, i) => (
        <group key={i} position={[x, 0, -0.4]}>
          <mesh position={[0, 3.8, 0]} material={S.silo()} {...sh}><cylinderGeometry args={[0.82, 0.82, 6.4, 28]} /></mesh>
          <mesh position={[0, 7.3, 0]} material={S.silo()} {...sh}><coneGeometry args={[0.85, 0.6, 28]} /></mesh>
          <mesh position={[0, 0.45, 0]} material={S.steel()}><cylinderGeometry args={[0.25, 0.4, 0.5, 16]} /></mesh>
          <mesh position={[0, 7.65, 0]} material={glow("#ff3b30", Math.floor(frame / 20) % 2 ? 1 : 0.2)}><sphereGeometry args={[0.05, 8, 6]} /></mesh>
        </group>
      ))}
      {/* the steel belt conveyor under the silos: the belt, the sugar on it, the covers, the cloud inside */}
      <group position={[(CONVEYOR.x0 + CONVEYOR.x1) / 2, CONVEYOR.y, CONVEYOR.z - 1.1]}>
        <mesh position={[0, -0.12, 0]} material={S.steel()} {...sh}><boxGeometry args={[CONVEYOR.x1 - CONVEYOR.x0, 0.06, 0.62]} /></mesh>
        <mesh position={[0, -0.07, 0]} material={S.belt()}><boxGeometry args={[CONVEYOR.x1 - CONVEYOR.x0, 0.02, 0.5]} /></mesh>
        {Array.from({ length: 18 }, (_, i) => {
          const x = ((i * 0.45 + frame * 0.02) % 8) - 4;
          return <mesh key={i} position={[x, -0.04, 0]} material={S.dust()}><boxGeometry args={[0.25, 0.04, 0.3]} /></mesh>;
        })}
        {/* the covers: panels sliding on from the left, see-through under x-ray */}
        {Array.from({ length: 13 }, (_, i) => {
          const on = k01(covers * 14 - i);
          if (on <= 0) return null;
          const x = -3.9 + i * 0.6 + (1 - on) * -2;
          const up = burst * (0.6 + rnd("bu", i) * 1.4);
          return (
            <group key={i} position={[x, 0.2 + up, 0]} rotation-z={burst * (rnd("br", i) - 0.5) * 2}>
              <mesh position={[0, 0, 0]}><boxGeometry args={[0.58, 0.03, 0.66]} /><meshStandardMaterial color="#9aa3ad" metalness={0.6} roughness={0.35} transparent opacity={q10(1 - 0.75 * xray)} /></mesh>
              {[-1, 1].map((s) => <mesh key={s} position={[0, -0.15, s * 0.33]}><boxGeometry args={[0.58, 0.3, 0.02]} /><meshStandardMaterial color="#9aa3ad" metalness={0.6} roughness={0.35} transparent opacity={q10(1 - 0.75 * xray)} /></mesh>)}
            </group>
          );
        })}
        {xray > 0.05 && Array.from({ length: 40 }, (_, i) => (
          <mesh key={`c${i}`} position={[-3.8 + rnd("cx", i) * 7.6, 0.02 + rnd("cy", i) * 0.14 + 0.02 * Math.sin(frame / 6 + i), -0.2 + rnd("cz", i) * 0.4]} material={glowK > 0.05 ? glow("#ffa531", 0.4 + 0.6 * glowK) : S.dust()}>
            <sphereGeometry args={[0.025, 6, 4]} />
          </mesh>
        ))}
        {glowK > 0.02 && <pointLight position={[0, 0.1, 0.3]} intensity={4 * glowK} distance={5} color="#ff8a2a" />}
        {glowK > 0.02 && <mesh position={[0, 0.05, 0]} material={glow("#ff8a2a", 0.3 * glowK)}><boxGeometry args={[7.6 * k01(glowK * 1.5), 0.12, 0.4]} /></mesh>}
      </group>
      {/* the dust shaken off the beams: white clouds falling and spreading under every ceiling */}
      {shed > 0 && burnt < 0.5 && Array.from({ length: FLOORS }, (_, fl) => (
        <group key={`sh${fl}`}>
          {Array.from({ length: 26 }, (_, i) => {
            const cx = X0 + 0.3 + rnd("sx", i + fl * 40) * (X1 - X0 - 0.6);
            if (cx > shedX) return null;
            const age = k01((shedX - cx) / 3);
            const fx = frontX(chain, fl);
            if (chain > 0 && cx < fx - 0.3) return null; // burnt up behind the front
            return (
              <mesh key={i} position={[cx + 0.2 * Math.sin(frame / 14 + i), fl * FH + FH - 0.12 - 0.45 * age, -1.2 + rnd("sz", i + fl * 40) * 2.4]}
                material={clay("#fbf8f1", { emissive: "#fff2d8", emissiveIntensity: 0.25, opacity: q10(0.85 - 0.25 * age) })}>
                <sphereGeometry args={[0.16 + 0.32 * age, 12, 9]} />
              </mesh>
            );
          })}
        </group>
      ))}
      {/* the first fireball, bursting out of the conveyor's end into the building */}
      {boom > 0.01 && boom < 0.99 && (
        <group position={[X0 - 0.4, 0.5, 0]}>
          {Array.from({ length: 7 }, (_, i) => (
            <mesh key={i} position={[0.4 * boom * (i - 3) * 0.4, 0.3 * boom * (i % 3), 0.2 * (i % 2)]} material={glow(i % 2 ? "#ffb347" : "#ff6a1a", 1.6 * (1 - boom * 0.6))}>
              <sphereGeometry args={[0.3 + 0.9 * boom * (0.6 + 0.1 * i), 16, 12]} />
            </mesh>
          ))}
          <pointLight intensity={20 * (1 - boom)} distance={12} color="#ff8a2a" />
        </group>
      )}
      {/* the fire running through the floors, and the dust clouds it shakes loose just ahead of it */}
      {chain > 0 && Array.from({ length: FLOORS }, (_, fl) => {
        const fx = frontX(chain, fl);
        if (fx <= X0 - 2.3) return null;
        const y = fl * FH + FH / 2;
        const len = Math.max(0.01, Math.min(X1, fx) - X0);
        const lit = fx > X0;
        return (
          <group key={`f${fl}`}>
            {lit && <mesh position={[X0 + len / 2, y, 0]} material={glow(fl % 2 ? "#c8401a" : "#d85a1a", 0.7)}><boxGeometry args={[len, FH * 0.7, 2 * D - 0.6]} /></mesh>}
            {lit && fx < X1 && Array.from({ length: 6 }, (_, i) => (
              <mesh key={`fb${i}`} position={[fx - 0.3 * i, y + 0.12 * Math.sin(frame / 3 + i), -0.9 + 0.36 * i]} material={glow(i % 2 ? "#ffd27a" : "#ff7a1a", 1.4 + 0.3 * Math.sin(frame / 2 + i))}>
                <sphereGeometry args={[0.38 + 0.1 * (i % 3) + 0.05 * Math.sin(frame / 4 + i), 14, 10]} />
              </mesh>
            ))}
            {lit && fx < X1 && <pointLight position={[fx, y, 1.2]} intensity={14} distance={9} color="#ff8a2a" />}
            {fx < X1 - 0.5 && Array.from({ length: 14 }, (_, i) => {
              const cx = fx + 0.4 + rnd("dx", i + fl * 20) * 2.2;
              if (cx > X1 || cx < X0) return null;
              const lift = k01((cx - fx) < 2.2 ? 1 - (cx - fx) / 2.2 : 0);
              return <mesh key={i} position={[cx, fl * FH + FH - 0.1 - lift * 0.4, -1.1 + rnd("dz", i + fl * 20) * 2.2]} material={clay("#f4efe4", { opacity: q10(0.75) })}><sphereGeometry args={[0.18 + 0.15 * lift, 10, 8]} /></mesh>;
            })}
          </group>
        );
      })}
      {/* smoke over the burnt building */}
      {burnt > 0.5 && Array.from({ length: 16 }, (_, i) => {
        const life = ((frame * 0.5 + i * 15) % 120) / 120;
        return <mesh key={`s${i}`} position={[-4 + (i % 8) * 1.2 + life * 1.5, FLOORS + 0.3 + life * 6, -0.5]} material={clay("#3a3d42", { opacity: q10(0.6 * (1 - life)) })}><sphereGeometry args={[0.5 + life * 1.4, 10, 8]} /></mesh>;
      })}
    </group>
  );
};

/** A fire engine with flashing lights. */
export const FireEngine: React.FC<{ position: V3; rot?: number; frame: number; phase?: number }> = ({ position, rot = 0, frame, phase = 0 }) => {
  const on = Math.floor((frame + phase) / 7) % 2 === 0;
  return (
    <group position={position} rotation-y={rot}>
      <mesh position={[0, 0.35, 0]} material={S.red()} {...sh}><boxGeometry args={[1.9, 0.5, 0.55]} /></mesh>
      <mesh position={[0.82, 0.62, 0]} material={S.red()} {...sh}><boxGeometry args={[0.36, 0.36, 0.55]} /></mesh>
      <mesh position={[0.96, 0.65, 0]} material={S.glass()}><boxGeometry args={[0.08, 0.2, 0.5]} /></mesh>
      {[-0.6, 0.6].map((x) => [-0.29, 0.29].map((z) => <mesh key={`${x}${z}`} position={[x, 0.12, z]} rotation-x={Math.PI / 2} material={S.rubber()}><cylinderGeometry args={[0.12, 0.12, 0.08, 14]} /></mesh>))}
      <mesh position={[0.82, 0.83, -0.15]} material={glow("#ff2a2a", on ? 1.4 : 0.15)}><sphereGeometry args={[0.06, 8, 6]} /></mesh>
      <mesh position={[0.82, 0.83, 0.15]} material={glow("#3a7bff", on ? 0.15 : 1.4)}><sphereGeometry args={[0.06, 8, 6]} /></mesh>
      <pointLight position={[0.82, 1.1, 0]} intensity={on ? 3 : 2.4} distance={7} color={on ? "#ff2a2a" : "#3a7bff"} />
    </group>
  );
};

export default Plant;
