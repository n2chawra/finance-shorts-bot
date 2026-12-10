// Motor: the pieces of an electric-motor story (2026-12-01, for v-20261201-21): an old brushed DC motor cut open
// (BrushedMotor: field magnets, a spinning armature, the copper commutator ring, carbon brushes on springs that
// wear and spark), a brushless motor (BrushlessMotor: a ring of still copper coils, a two-pole magnet on the shaft,
// a fan on its end and a circuit board with the chip that switches the coils), a cordless stick vacuum with the
// motor in its handle (StickVac), a production line (MotorLine), a lab scale (LabScale), a hair dryer and an
// electric toothbrush (HairDryer, Toothbrush). Every piece's axis runs along x; pure functions of their props
// (`f` is the frame for flicker; seeded with `rnd`, no clocks or Math.random). Illustrations, not to scale.
import React from "react";
import { glow, mat, xray } from "./Proc";
import { rnd, TECH, type V3 } from "./core";
import { BevelGeometry } from "./Bevel";

type Group = React.JSX.IntrinsicElements["group"];
const qz = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;

export const MOTOR = {
  copper: "#d9894f", carbon: "#2c2c33", north: "#ff4d4d", south: "#3d8bff", spark: "#ffb340", hot: "#ff7a2e",
  brass: "#c9a24a", steel: "#9aa3b0", iron: "#5b6370", body: "#a7aebb", accent: "#8b5cff",
} as const;

/** Sparks thrown from a contact at `at`, outward along `dir`: `k` 0..1 how many; `f` the frame. */
export const Sparks3D: React.FC<{ at: V3; dir: V3; k: number; f: number; seed: string; n?: number; reach?: number }> = ({ at, dir, k, f, seed, n = 16, reach = 0.6 }) => {
  if (k <= 0.02) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const life = ((f * (0.9 + rnd(seed, i) * 0.6) + rnd(seed, i + 50) * 20) % 14) / 14;
        if (rnd(seed, i + 100) > k) return null;
        const sx = (rnd(seed, i + 200) - 0.5) * 1.4, sy = (rnd(seed, i + 300) - 0.5) * 1.4, sz = (rnd(seed, i + 400) - 0.5) * 1.4;
        const d = life * reach * (0.6 + rnd(seed, i + 500) * 0.6);
        const p: V3 = [at[0] + (dir[0] + sx * 0.5) * d, at[1] + (dir[1] + sy * 0.5) * d - life * life * 0.25, at[2] + (dir[2] + sz * 0.5) * d];
        const r = 0.012 + 0.02 * (1 - life);
        return (
          <mesh key={i} position={p} material={glow(life < 0.5 ? "#fff0b0" : MOTOR.spark, qz(1 - life * 0.8))}>
            <sphereGeometry args={[r, 6, 5]} />
          </mesh>
        );
      })}
    </group>
  );
};

export const BRUSHED = { r: 1, length: 2.2, commX: -1.45, commR: 0.3, segments: 6 } as const;

/** An old brushed DC motor cut open, its shaft along x: two still field magnets (north red above, south blue below)
 * in an x-ray case, the armature's copper coils turning at `spin`, the copper commutator ring at x = BRUSHED.commX
 * and two carbon brushes pressed on it by springs from above and below. `coils` 0..1 lights the windings, `current`
 * 0..1 lights the wires and brushes, `wear` 0..1 shortens the brushes, `sparks` 0..1 throws sparks at the contacts
 * (`f` the frame), `see` 0..1 the case (0 = hidden). */
export const BrushedMotor: React.FC<Group & { spin?: number; coils?: number; current?: number; wear?: number; sparks?: number; f?: number; see?: number; hot?: number; seed?: string }> = ({
  spin = 0, coils = 0, current = 0, wear = 0, sparks = 0, f = 0, see = 1, hot = 0, seed = "brushed", ...g
}) => {
  const { r, length, commX, commR, segments } = BRUSHED;
  const brushH = 0.42 * (1 - 0.55 * wear);
  const brushOn = current > 0.05 ? glow(MOTOR.hot, qz(0.35 + 0.5 * current)) : mat("clay", MOTOR.carbon);
  return (
    <group {...g}>
      {see > 0.05 && (
        <mesh rotation-z={Math.PI / 2} material={xray(TECH.cyan, qz(see * 0.9))}>
          <cylinderGeometry args={[r, r, length, 48, 1, true]} />
        </mesh>
      )}
      <mesh rotation-z={Math.PI / 2} position={[length / 2, 0, 0]} material={mat("brushed", "#4d535e")}>
        <cylinderGeometry args={[r * 0.98, r * 0.9, 0.08, 40]} />
      </mesh>
      {/* the field magnets: curved shells top (north) and bottom (south) */}
      {[0, 1].map((i) => (
        <mesh key={i} rotation-z={Math.PI / 2} material={mat("glossy", i === 0 ? MOTOR.north : MOTOR.south)}>
          <cylinderGeometry args={[r * 0.9, r * 0.9, length * 0.8, 32, 1, true, i === 0 ? Math.PI / 2 - 0.9 : -Math.PI / 2 - 0.9, 1.8]} />
        </mesh>
      ))}
      {/* the armature: iron core and copper windings, turning about x */}
      <group rotation-x={spin}>
        <mesh rotation-z={Math.PI / 2} material={mat("brushed", MOTOR.iron)}>
          <cylinderGeometry args={[r * 0.52, r * 0.52, length * 0.72, 24]} />
        </mesh>
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[0, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55]} rotation-x={-a}
              material={coils > 0.05 ? glow(MOTOR.copper, qz(0.4 + 0.6 * coils)) : mat("copper", MOTOR.copper)}>
              <BevelGeometry args={[length * 0.74, r * 0.14, r * 0.3]} />
            </mesh>
          );
        })}
        {/* the commutator: copper segments with dark gaps */}
        {Array.from({ length: segments }, (_, i) => (
          <mesh key={i} position={[commX, 0, 0]} rotation-z={Math.PI / 2} material={mat("copper", "#e39a5c")}>
            <cylinderGeometry args={[commR, commR, 0.42, 8, 1, false, (i / segments) * Math.PI * 2 + 0.06, (Math.PI * 2) / segments - 0.12]} />
          </mesh>
        ))}
        <mesh position={[commX, 0, 0]} rotation-z={Math.PI / 2} material={mat("blackPlastic", "#1b1e25")}>
          <cylinderGeometry args={[commR * 0.9, commR * 0.9, 0.43, 16]} />
        </mesh>
      </group>
      {/* the shaft */}
      <mesh rotation-z={Math.PI / 2} position={[-0.2, 0, 0]} material={mat("brushed", "#c7ccd6")}>
        <cylinderGeometry args={[0.06, 0.06, length + 1.4, 12]} />
      </mesh>
      {/* the brushes, their brass holders, springs and wires */}
      {[1, -1].map((s) => {
        const y0 = s * (commR + brushH / 2);
        return (
          <group key={s}>
            <mesh position={[commX, y0, 0]} material={brushOn}>
              <BevelGeometry args={[0.2, brushH, 0.2]} />
            </mesh>
            <mesh position={[commX, s * (commR + 0.3), 0]} material={mat("brushed", MOTOR.brass)}>
              <BevelGeometry args={[0.28, 0.6, 0.06]} />
            </mesh>
            {Array.from({ length: 5 }, (_, i) => (
              <mesh key={i} position={[commX, s * (commR + brushH + 0.04 + i * (0.5 - brushH) / 5), 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#d8dde6")}>
                <torusGeometry args={[0.07, 0.012, 6, 16]} />
              </mesh>
            ))}
            <mesh position={[commX - 0.35, s * (commR + 0.62), 0]} rotation-z={Math.PI / 2} material={current > 0.05 ? glow(TECH.amber, qz(0.4 + 0.6 * current)) : mat("rubber", s > 0 ? "#b33" : "#222")}>
              <cylinderGeometry args={[0.03, 0.03, 0.7, 8]} />
            </mesh>
            <Sparks3D at={[commX, s * commR, 0.05]} dir={[0, s * 0.4, 0.9]} k={sparks} f={f} seed={`${seed}${s}`} />
          </group>
        );
      })}
      {hot > 0.05 && (
        <mesh position={[commX, 0, 0]} rotation-z={Math.PI / 2} material={glow(MOTOR.hot, qz(hot * 0.6))}>
          <cylinderGeometry args={[commR * 1.04, commR * 1.04, 0.2, 24, 1, true]} />
        </mesh>
      )}
    </group>
  );
};

export const BRUSHLESS = { r: 1, length: 1.2, coils: 6, boardX: -1.05, fanX: 1.3 } as const;

/** Where coil i sits round the x axis (its angle in radians, 0 = +y, turning toward +z: y = cos, z = sin). The
 * rotor's `angle` uses the same measure: it is the direction its north pole points. */
export const coilAngle = (i: number, n: number = BRUSHLESS.coils) => (i / n) * Math.PI * 2;

/** The coil the magnet's north pole is being pulled toward at rotor angle `angle`: the next one ahead. */
export const coilAhead = (angle: number, n: number = BRUSHLESS.coils) => {
  const step = (Math.PI * 2) / n;
  const a = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  return (Math.floor(a / step) + 1) % n;
};

/** A brushless motor (a Dyson-style digital motor, simplified), its shaft along x: a ring of `coils` still copper
 * coils on iron teeth in an x-ray case, a two-pole magnet (north red, south blue) on the shaft at `angle`, a fan on
 * the shaft's +x end and a round circuit board with its chip at the -x end, wires running to each coil.
 * `coil(i)` 0..1 lights coil i, `wire(i)` 0..1 runs current along its wire, `chip` 0..1 lights the chip, `see` the
 * case (0 hidden), `blur` 0..1 turns the magnet and fan to a spinning disc, `board` 0..1 shows the board, `fan` and
 * `magnetGlow` as named. */
export const BrushlessMotor: React.FC<Group & {
  angle?: number; coil?: (i: number) => number; wire?: (i: number) => number; chip?: number; see?: number; blur?: number;
  board?: number; fan?: boolean; magnetGlow?: number; coilsShown?: number;
}> = ({ angle = 0, coil, wire, chip = 0, see = 1, blur = 0, board = 1, fan = true, magnetGlow = 0.35, coilsShown = 1, ...g }) => {
  const { r, length, coils, boardX, fanX } = BRUSHLESS;
  const spinMat = (c: string) => (blur > 0.5 ? glow(c, qz(0.35 + 0.3 * magnetGlow)) : mat("glossy", c));
  return (
    <group {...g}>
      {see > 0.05 && (
        <mesh rotation-z={Math.PI / 2} material={xray(TECH.cyan, qz(see * 0.9))}>
          <cylinderGeometry args={[r, r, length, 48, 1, true]} />
        </mesh>
      )}
      {/* the stator: iron yoke ring and teeth, a copper coil round each tooth */}
      <mesh rotation-z={Math.PI / 2} material={mat("brushed", MOTOR.iron)}>
        <cylinderGeometry args={[r * 0.92, r * 0.92, length * 0.86, 40, 1, true]} />
      </mesh>
      {Array.from({ length: coils }, (_, i) => {
        if (coilsShown < 1 && i / coils >= coilsShown) return null;
        const a = coilAngle(i, coils);
        const k = qz(coil ? coil(i) : 0);
        return (
          <group key={i} rotation-x={a}>
            <mesh position={[0, r * 0.74, 0]} material={mat("brushed", "#6d7480")}>
              <BevelGeometry args={[length * 0.8, r * 0.36, r * 0.2]} />
            </mesh>
            <mesh position={[0, r * 0.72, 0]} material={k > 0.05 ? glow(k > 0.6 ? TECH.amber : MOTOR.copper, Math.max(0.45, k)) : mat("copper", MOTOR.copper)}>
              <BevelGeometry args={[length * 0.66, r * 0.26, r * 0.36]} />
            </mesh>
          </group>
        );
      })}
      {/* the rotor: the magnet on the shaft, half north half south */}
      <group rotation-x={angle - Math.PI / 2}>
        {[0, 1].map((h) => (
          <mesh key={h} rotation-z={Math.PI / 2} material={blur > 0.5 ? spinMat(h === 0 ? MOTOR.north : MOTOR.south) : glow(h === 0 ? MOTOR.north : MOTOR.south, qz(magnetGlow, 20))}>
            <cylinderGeometry args={[r * 0.4, r * 0.4, length * 0.84, 32, 1, false, h * Math.PI - Math.PI / 2, Math.PI]} />
          </mesh>
        ))}
      </group>
      {blur > 0.5 && (
        <mesh rotation-z={Math.PI / 2} material={glow("#b48cff", qz(0.25 + 0.25 * magnetGlow))}>
          <cylinderGeometry args={[r * 0.41, r * 0.41, length * 0.85, 32, 1, true]} />
        </mesh>
      )}
      {/* the shaft */}
      <mesh rotation-z={Math.PI / 2} position={[0.15, 0, 0]} material={mat("brushed", "#c7ccd6")}>
        <cylinderGeometry args={[0.06, 0.06, length + 1.5, 12]} />
      </mesh>
      {/* the fan on the shaft's end */}
      {fan && (
        <group position={[fanX, 0, 0]}>
          <mesh rotation-z={Math.PI / 2} material={mat("brushed", "#d5dae2")}>
            <cylinderGeometry args={[0.16, 0.26, 0.24, 24]} />
          </mesh>
          {blur > 0.5 ? (
            <mesh rotation-z={Math.PI / 2} material={xray("#cfd6e3", 0.8)}>
              <cylinderGeometry args={[r * 0.72, r * 0.5, 0.22, 40]} />
            </mesh>
          ) : (
            <group rotation-x={angle}>
              {Array.from({ length: 11 }, (_, i) => (
                <mesh key={i} rotation-x={(i / 11) * Math.PI * 2} position={[0, 0, 0]} material={mat("brushed", "#cfd6e3")}>
                  <BevelGeometry args={[0.2, 0.025, r * 0.66]} />
                </mesh>
              ))}
            </group>
          )}
          <mesh rotation-z={Math.PI / 2} material={xray(TECH.cyan, 0.5)}>
            <cylinderGeometry args={[r * 0.78, r * 0.6, 0.3, 40, 1, true]} />
          </mesh>
        </group>
      )}
      {/* the circuit board and its chip, wired to the coils */}
      {board > 0.05 && (
        <group position={[boardX, 0, 0]} scale={[1, board, board]}>
          <mesh rotation-z={Math.PI / 2} material={mat("pcb")}>
            <cylinderGeometry args={[r * 0.95, r * 0.95, 0.06, 40]} />
          </mesh>
          <mesh position={[-0.07, 0, 0]} material={chip > 0.05 ? glow(TECH.cyan, qz(0.4 + 0.6 * chip)) : mat("blackPlastic", "#15171d")}>
            <BevelGeometry args={[0.08, 0.36, 0.36]} />
          </mesh>
          {Array.from({ length: 4 }, (_, i) => (
            <mesh key={i} position={[-0.06, (i - 1.5) * 0.14 + 0.02, 0.5]} material={mat("ceramic", "#7a6a55")}>
              <BevelGeometry args={[0.06, 0.08, 0.14]} />
            </mesh>
          ))}
          {Array.from({ length: coils }, (_, i) => {
            const a = coilAngle(i, coils);
            const k = qz(wire ? wire(i) : 0);
            const rr = r * 0.62;
            return (
              <mesh key={i} position={[0.3, Math.cos(a) * rr, Math.sin(a) * rr]} rotation-z={Math.PI / 2}
                material={k > 0.05 ? glow(TECH.cyan, Math.max(0.5, k)) : mat("copper", "#b8733f")}>
                <cylinderGeometry args={[0.025, 0.025, 0.6, 6]} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

/** A cordless stick vacuum (generic, simplified; QA v-20261201-21: it must read as a vacuum): the motor's housing at
 * the origin with its axis along x (a solid nickel back half; with `see` > 0.5 its front half turns to glass so the
 * motor, passed as children at the origin, shows), a ring of small cyclone cones and a clear bin in front (+x), a
 * pistol grip with a trigger and the battery below, a coloured wand reaching down to a floor head with a brush bar.
 * `glowMotor` lights the housing's ring. */
export const StickVac: React.FC<Group & { see?: number; glowMotor?: number; wand?: boolean }> = ({ see = 0, glowMotor = 0, wand = true, children, ...g }) => {
  const nickel = mat("brushed", "#c9ced6");
  return (
    <group {...g}>
      {/* motor housing: back half solid, front half solid or glass */}
      <mesh rotation-z={Math.PI / 2} material={nickel}>
        <cylinderGeometry args={[0.62, 0.62, 1.5, 40, 1, true, Math.PI / 2, Math.PI]} />
      </mesh>
      <mesh rotation-z={Math.PI / 2} material={see > 0.5 ? xray("#c9b3ff", 0.5) : nickel}>
        <cylinderGeometry args={[0.62, 0.62, 1.5, 40, 1, see > 0.5, -Math.PI / 2, Math.PI]} />
      </mesh>
      {/* the rear exhaust cap with its grille rings */}
      <mesh rotation-z={Math.PI / 2} position={[-0.78, 0, 0]} material={mat("glossy", "#3a3f4b")}>
        <cylinderGeometry args={[0.6, 0.62, 0.08, 40]} />
      </mesh>
      <mesh rotation-z={Math.PI / 2} position={[-0.84, 0, 0]} material={glow(TECH.violet, qz(0.3 + 0.7 * glowMotor))}>
        <torusGeometry args={[0.45, 0.035, 10, 40]} />
      </mesh>
      {/* the cyclone pack: a ring of small cones, and the shroud */}
      <mesh position={[1.0, 0.05, 0]} rotation-z={Math.PI / 2} material={mat("glossy", TECH.violet)}>
        <cylinderGeometry args={[0.6, 0.62, 0.22, 40]} />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <mesh key={i} position={[1.25, 0.05 + Math.cos(a) * 0.42, Math.sin(a) * 0.42]} rotation-z={-Math.PI / 2} material={mat("glossy", "#e6e9ef")}>
            <coneGeometry args={[0.1, 0.36, 14]} />
          </mesh>
        );
      })}
      {/* the clear bin and the silver shroud inside it */}
      <mesh position={[2.15, -0.1, 0]} rotation-z={Math.PI / 2 + 0.2} material={xray("#bfe6ff", 0.7)}>
        <cylinderGeometry args={[0.58, 0.58, 1.4, 40, 1, true]} />
      </mesh>
      <mesh position={[2.15, -0.1, 0]} rotation-z={Math.PI / 2 + 0.2} material={nickel}>
        <cylinderGeometry args={[0.26, 0.34, 1.3, 24]} />
      </mesh>
      <mesh position={[2.85, -0.25, 0]} rotation-z={Math.PI / 2 + 0.2} material={mat("glossy", "#e04a8a")}>
        <cylinderGeometry args={[0.6, 0.6, 0.1, 40]} />
      </mesh>
      {/* the grip loop above the housing's back, the trigger, the battery under it */}
      <mesh position={[-0.55, 0.95, 0]} material={mat("glossy", "#3a3f4b")}>
        <BevelGeometry args={[0.95, 0.22, 0.3]} />
      </mesh>
      <mesh position={[-1.0, 0.55, 0]} rotation-z={0.35} material={mat("glossy", "#3a3f4b")}>
        <BevelGeometry args={[0.22, 0.9, 0.3]} />
      </mesh>
      <mesh position={[-0.2, 0.68, 0]} material={mat("glossy", "#e04a8a")}>
        <BevelGeometry args={[0.12, 0.2, 0.14]} />
      </mesh>
      <mesh position={[-0.7, -0.85, 0]} rotation-z={-0.15} material={mat("glossy", "#2b2f39")}>
        <BevelGeometry args={[0.6, 1.0, 0.46]} />
      </mesh>
      {/* the wand down to the floor head */}
      {wand && (
        <group>
          <mesh position={[3.6, -2.45, 0]} rotation-z={0.62} material={mat("glossy", "#e04a8a")}>
            <cylinderGeometry args={[0.16, 0.16, 4.6, 24]} />
          </mesh>
          <group position={[4.95, -4.4, 0]}>
            <mesh material={mat("glossy", "#3a3f4b")}><BevelGeometry args={[0.8, 0.34, 1.8]} /></mesh>
            <mesh position={[0.2, -0.05, 0]} rotation-x={Math.PI / 2} material={mat("clay", "#d64545")}><cylinderGeometry args={[0.14, 0.14, 1.7, 16]} /></mesh>
          </group>
        </group>
      )}
      {children}
    </group>
  );
};

/** A motor production line along x: a conveyor belt whose motors (small closed motors with a fan cap) glide toward
 * +x by `shift` (world units); every `gap` units a motor; the belt runs from x0 to x1. `lit` 0..1 lights the
 * belt's edge strips. Motors past x1 drop into a tray (`drop(i)` handled by the caller). */
export const MotorLine: React.FC<Group & { shift?: number; gap?: number; x0?: number; x1?: number; lit?: number }> = ({ shift = 0, gap = 1.1, x0 = -12, x1 = 4, lit = 0, ...g }) => {
  const n = Math.ceil((x1 - x0) / gap) + 1;
  const off = ((shift % gap) + gap) % gap;
  return (
    <group {...g}>
      <mesh position={[(x0 + x1) / 2, 0.45, 0]} material={mat("rubber", "#202329")} receiveShadow>
        <BevelGeometry args={[x1 - x0, 0.1, 1.0]} />
      </mesh>
      {[0.52, -0.52].map((z) => (
        <mesh key={z} position={[(x0 + x1) / 2, 0.5, z]} material={lit > 0.05 ? glow(TECH.cyan, qz(0.3 + 0.7 * lit)) : mat("brushed", "#7d8693")}>
          <BevelGeometry args={[x1 - x0, 0.06, 0.05]} />
        </mesh>
      ))}
      {Array.from({ length: Math.ceil((x1 - x0) / 1.5) }, (_, i) => (
        <mesh key={`leg${i}`} position={[x0 + 0.5 + i * 1.5, 0.2, 0]} material={mat("brushed", "#4d535e")}>
          <BevelGeometry args={[0.08, 0.4, 0.9]} />
        </mesh>
      ))}
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + i * gap + off;
        if (x > x1 - 0.2 || x < x0 + 0.2) return null;
        return (
          <group key={i} position={[x, 0.78, 0]}>
            <mesh material={mat("brushed", "#b8bfca")}>
              <cylinderGeometry args={[0.26, 0.26, 0.42, 24]} />
            </mesh>
            <mesh position={[0, 0.26, 0]} material={mat("glossy", TECH.violet)}>
              <cylinderGeometry args={[0.2, 0.26, 0.1, 24]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** A lab scale: a base with a screen on its front face (`screen` children are drawn by the caller) and a round pan
 * on top at y = LAB_PAN_Y. */
export const LAB_PAN_Y = 0.62;
export const LabScale: React.FC<Group & { lit?: number }> = ({ lit = 0, ...g }) => (
  <group {...g}>
    <mesh position={[0, 0.25, 0]} material={mat("glossy", "#e6e9ef")} castShadow receiveShadow>
      <BevelGeometry args={[2.0, 0.5, 1.8]} />
    </mesh>
    <mesh position={[0, 0.27, 0.91]} material={glow("#0f2a33", 1)}>
      <BevelGeometry args={[1.2, 0.3, 0.02]} />
    </mesh>
    <mesh position={[0, 0.56, 0]} material={mat("brushed", "#c9ced6")}>
      <cylinderGeometry args={[0.15, 0.2, 0.12, 20]} />
    </mesh>
    <mesh position={[0, LAB_PAN_Y - 0.02, 0]} material={lit > 0.05 ? glow("#dfe8ff", qz(0.3 + 0.3 * lit)) : mat("brushed", "#d8dde6")} receiveShadow>
      <cylinderGeometry args={[0.85, 0.8, 0.05, 40]} />
    </mesh>
  </group>
);

/** A hair dryer, nozzle toward +x: barrel, rear intake grille, handle below. `open` 0..1 splits it along a glowing
 * line (the two halves part along z). */
export const HairDryer: React.FC<Group & { open?: number; lit?: number }> = ({ open = 0, lit = 0, ...g }) => (
  <group {...g}>
    {[1, -1].map((s) => (
      <group key={s} position={[0, 0, s * open * 0.35]}>
        <mesh rotation-z={Math.PI / 2} material={mat("glossy", "#d14b8f")}>
          <cylinderGeometry args={[0.42, 0.42, 1.6, 32, 1, false, s > 0 ? 0 : Math.PI, Math.PI]} />
        </mesh>
        <mesh position={[0.95, 0, 0]} rotation-z={Math.PI / 2} material={mat("glossy", "#2b2f39")}>
          <cylinderGeometry args={[0.24, 0.36, 0.35, 32, 1, false, s > 0 ? 0 : Math.PI, Math.PI]} />
        </mesh>
        <mesh position={[-0.25, -0.85, 0]} rotation-z={-0.2} material={mat("glossy", "#d14b8f")}>
          <BevelGeometry args={[0.32, 1.2, 0.17]} />
        </mesh>
      </group>
    ))}
    <mesh position={[-0.82, 0, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#9aa3b0")}>
      <cylinderGeometry args={[0.4, 0.4, 0.04, 32]} />
    </mesh>
    {(open > 0.02 || lit > 0.02) && (
      <mesh material={glow(TECH.cyan, qz(Math.max(lit, open)))}>
        <BevelGeometry args={[1.7, 0.02, 0.02]} />
      </mesh>
    )}
  </group>
);

/** An electric toothbrush standing up the y axis: handle with a button, neck and a brush head. `open` 0..1 splits
 * the handle (halves part along z) to show a small motor inside. */
export const Toothbrush: React.FC<Group & { open?: number; lit?: number }> = ({ open = 0, lit = 0, ...g }) => (
  <group {...g}>
    {[1, -1].map((s) => (
      <group key={s} position={[0, 0, s * open * 0.22]}>
        <mesh position={[0, 0.9, 0]} material={mat("glossy", "#eef1f6")}>
          <cylinderGeometry args={[0.2, 0.24, 1.8, 28, 1, false, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI]} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, 1.15, 0.22]} material={mat("glossy", TECH.cyan)}>
      <BevelGeometry args={[0.1, 0.18, 0.06]} />
    </mesh>
    <mesh position={[0, 2.25, 0]} material={mat("glossy", "#eef1f6")}>
      <cylinderGeometry args={[0.06, 0.12, 0.9, 16]} />
    </mesh>
    <mesh position={[0, 2.75, 0.05]} material={mat("glossy", "#eef1f6")}>
      <BevelGeometry args={[0.16, 0.3, 0.12]} />
    </mesh>
    <mesh position={[0, 2.75, 0.15]} material={mat("clay", "#7fd6ff")}>
      <BevelGeometry args={[0.13, 0.26, 0.12]} />
    </mesh>
    {open > 0.1 && (
      <mesh position={[0, 1.1, 0]} rotation-x={Math.PI / 2} material={glow(MOTOR.copper, qz(0.4 + 0.5 * open))}>
        <cylinderGeometry args={[0.1, 0.1, 0.4, 16]} />
      </mesh>
    )}
    {(open > 0.02 || lit > 0.02) && (
      <mesh position={[0, 0.9, 0]} material={glow(TECH.cyan, qz(Math.max(lit, open)))}>
        <BevelGeometry args={[0.02, 1.8, 0.02]} />
      </mesh>
    )}
  </group>
);
