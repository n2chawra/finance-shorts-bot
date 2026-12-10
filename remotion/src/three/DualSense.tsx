// DualSense (2026-12-10, for v-20261210-21): a PS5-style DualSense controller (white wings and grips, black centre,
// touchpad with its light bar, sticks, D-pad, face buttons, L2/R2 triggers) and the adaptive-trigger unit inside each
// grip, side-on: the trigger on its pivot, a small DC motor whose shaft carries a worm gear, the toothed wheel (gear
// sector) the worm turns, and the arm on that wheel that swings into the trigger's path. Also a finger that squeezes,
// a game screen and a stack of console boxes. Layout follows the DualSense teardowns (motor -> worm gear -> gear ->
// arm pressing the trigger). Illustrations, not to scale. No figures drawn here.
import React from "react";
import * as THREE from "three";
import { TECH, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { punch } from "./Turbofan";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const qz = (x: number, n = 10) => Math.round(c01(x) * n) / n;

/** Shared layout of the trigger unit (its own space: side-on in x-y, pivot at the origin, finger side toward +x). */
export const DS = {
  /** how far the trigger can travel (radians, clockwise) */
  travel: 0.5,
  /** the trigger's tail tip behind the pivot, at rest */
  tail: [-0.55, -0.38] as [number, number],
  /** the toothed wheel's hub, its radius and the arm's length */
  hub: [-0.98, 0.12] as [number, number],
  wheelR: 0.4,
  armLen: 0.66,
  /** the worm's axis (vertical, left of the wheel) and the motor below it */
  wormX: -1.47,
  wormY0: -0.32,
  wormY1: 0.62,
  motorY0: -1.25,
  white: "#eef0f4",
  black: "#17191f",
  blue: "#3c7bff",
  skin: "#c98f6b",
} as const;

const rot = (x: number, y: number, a: number): [number, number] => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

/** The trigger's turn (radians, negative = pulled) for a squeeze `pull` 0..1 against the arm parked at `block` 0..1
 * (0 = out of the way, 1 = touching the tail at rest). */
export const triggerAngle = (pull: number, block: number) => -DS.travel * Math.min(c01(pull), 1.12 - 1.12 * c01(block));

/** Where the tail tip is for a trigger turn `a`. */
export const tailAt = (a: number): [number, number] => rot(DS.tail[0], DS.tail[1], a);

/** The arm's angle on its hub so its tip meets the tail where the trigger would stop for `block`. */
export const armAngle = (block: number) => {
  const stop = -DS.travel * (1.12 - 1.12 * c01(block));
  const [tx, ty] = tailAt(stop);
  return Math.atan2(ty - DS.hub[1], tx - DS.hub[0]);
};

/** A point of the unit's space for labels: "pivot", "tail", "arm", "wheel", "worm", "motor", "pad" (the finger pad). */
export function dsPoint(name: string, block = 1, pull = 0): V3 {
  const a = triggerAngle(pull, block);
  const aa = armAngle(block);
  switch (name) {
    case "tail": { const [x, y] = tailAt(a); return [x, y, 0]; }
    case "arm": return [DS.hub[0] + Math.cos(aa) * DS.armLen * 0.85, DS.hub[1] + Math.sin(aa) * DS.armLen * 0.85, 0];
    case "wheel": return [DS.hub[0], DS.hub[1], 0];
    case "worm": return [DS.wormX, (DS.wormY0 + DS.wormY1) / 2, 0];
    case "motor": return [DS.wormX, DS.motorY0 + 0.3, 0];
    case "pad": { const [x, y] = rot(0.3, -0.95, a); return [x, y, 0]; }
    default: return [0, 0, 0];
  }
}

/** The worm: a shaft with a helical thread, axis along y, turned by `spin` (radians). */
const Worm: React.FC<Group & { len: number; spin: number; lit: number }> = ({ len, spin, lit, ...g }) => {
  const thread = React.useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const turns = 7;
    for (let i = 0; i <= turns * 24; i++) {
      const u = i / (turns * 24);
      const t = u * turns * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(t) * 0.11, (u - 0.5) * len * 0.9, Math.sin(t) * 0.11));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 0.035, 8, false);
  }, [len]);
  const l = qz(lit, 5);
  return (
    <group {...g}>
      <group rotation-y={spin}>
        <mesh material={mat("brushed", "#9aa2ad")} castShadow>
          <cylinderGeometry args={[0.085, 0.085, len, 24]} />
        </mesh>
        <mesh geometry={thread} material={l > 0 ? glow(TECH.cyan, Math.max(0.4, l)) : mat("brushed", "#c9d0d8")} castShadow />
      </group>
    </group>
  );
};

/** The toothed wheel (a gear sector, teeth on the side facing the worm) with the arm, turned to `angle`. */
const WheelArm: React.FC<Group & { angle: number; spin: number; lit: number; armLit: number }> = ({ angle, spin, lit, armLit, ...g }) => {
  const n = 22;
  const l = qz(lit, 5), al = qz(armLit, 5);
  const body = l > 0 ? glow(TECH.cyan, Math.max(0.35, l)) : mat("glossy", "#d8dde4");
  return (
    <group {...g}>
      <group rotation-z={spin}>
        <mesh rotation-x={Math.PI / 2} material={body} castShadow>
          <cylinderGeometry args={[DS.wheelR - 0.05, DS.wheelR - 0.05, 0.12, 40]} />
        </mesh>
        {Array.from({ length: n }, (_, i) => (
          <group key={i} rotation-z={(i / n) * Math.PI * 2}>
            <mesh position={[DS.wheelR - 0.01, 0, 0]} material={l > 0 ? glow(TECH.cyan, Math.max(0.5, l)) : mat("glossy", "#eef1f5")}>
              <BevelGeometry args={[0.08, 0.06, 0.12]} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh material={mat("brushed", "#6d7580")}>
        <cylinderGeometry args={[0.07, 0.07, 0.2, 20]} />
      </mesh>
      <group rotation-z={angle}>
        <mesh position={[DS.armLen / 2, 0, 0.1]} material={al > 0 ? glow(TECH.amber, Math.max(0.45, al)) : mat("brushed", "#b9c0ca")} castShadow>
          <BevelGeometry args={[DS.armLen, 0.13, 0.08]} />
        </mesh>
        <mesh position={[DS.armLen, 0, 0.1]} rotation-x={Math.PI / 2} material={al > 0 ? glow(TECH.amber, Math.max(0.6, al)) : mat("brushed", "#d0d6de")}>
          <cylinderGeometry args={[0.08, 0.08, 0.1, 20]} />
        </mesh>
      </group>
    </group>
  );
};

/** The trigger paddle on its pivot (black, curved face toward +x) with its tail behind the pivot, turned by `angle`. */
const Paddle: React.FC<{ angle: number; lit: number }> = ({ angle, lit }) => {
  const shape = React.useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.1, 0.12);
    s.quadraticCurveTo(0.2, 0.16, 0.26, -0.1);
    s.quadraticCurveTo(0.42, -0.6, 0.34, -1.2);
    s.quadraticCurveTo(0.26, -1.32, 0.12, -1.22);
    s.quadraticCurveTo(0.16, -0.6, 0.02, -0.25);
    s.lineTo(DS.tail[0] + 0.05, DS.tail[1] - 0.04);
    s.quadraticCurveTo(DS.tail[0] - 0.06, DS.tail[1] + 0.02, DS.tail[0] + 0.02, DS.tail[1] + 0.12);
    s.lineTo(-0.12, 0.0);
    s.closePath();
    return s;
  }, []);
  const geo = React.useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 20 });
    g.translate(0, 0, -0.17);
    return g;
  }, [shape]);
  const l = qz(lit, 5);
  return (
    <group rotation-z={angle}>
      <mesh geometry={geo} material={mat("glossy", DS.black)} castShadow />
      {l > 0 && (
        <mesh position={[DS.tail[0] + 0.02, DS.tail[1] + 0.04, 0]} material={glow(TECH.amber, Math.max(0.5, l))}>
          <sphereGeometry args={[0.07, 16, 12]} />
        </mesh>
      )}
      <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#8d95a0")}>
        <cylinderGeometry args={[0.06, 0.06, 0.46, 20]} />
      </mesh>
    </group>
  );
};

/** A finger (three rounded segments) pressing the trigger's face; place it at the pad point and give `press` 0..1. */
export const Finger3D: React.FC<Group & { curl?: number }> = ({ curl = 0, ...g }) => {
  const skin = mat("clay", DS.skin);
  const c = 0.25 + 0.25 * c01(curl);
  return (
    <group {...g}>
      <mesh position={[0.16, 0, 0]} rotation-z={Math.PI / 2} material={skin} castShadow>
        <capsuleGeometry args={[0.1, 0.18, 8, 16]} />
      </mesh>
      <group position={[0.3, 0, 0]} rotation-z={-c}>
        <mesh position={[0.2, 0, 0]} rotation-z={Math.PI / 2} material={skin} castShadow>
          <capsuleGeometry args={[0.105, 0.28, 8, 16]} />
        </mesh>
        <group position={[0.4, 0, 0]} rotation-z={-c * 0.6}>
          <mesh position={[0.3, 0, 0]} rotation-z={Math.PI / 2} material={skin} castShadow>
            <capsuleGeometry args={[0.11, 0.5, 8, 16]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export type TriggerUnitProps = Group & {
  /** the squeeze 0..1; the trigger stops where the arm meets its tail */
  pull?: number;
  /** where the arm is parked 0..1 (0 out of the way, 1 against the tail at rest) */
  block?: number;
  /** extra worm turns (radians) for a motor that spins without moving the arm much */
  buzz?: number;
  f?: number;
  hit?: number | number[];
  motorLit?: number;
  wormLit?: number;
  armLit?: number;
  /** the contact glow where the arm meets the tail */
  contact?: number;
  /** the grip shell around the unit: 0 none, 0..1 x-ray strength */
  shell?: number;
  finger?: boolean;
  /** false: only the trigger (and finger), the motor, gears and bracket hidden inside the closed shell */
  inside?: boolean;
};

/** The adaptive-trigger unit side-on (x-y plane, pivot at the origin, finger side +x). The worm turns many times for one
 * small turn of the wheel (`ratio`), as a worm drive does. */
export const TriggerUnit: React.FC<TriggerUnitProps> = ({ pull = 0, block = 0, buzz = 0, f = 0, hit, motorLit = 0, wormLit = 0, armLit = 0, contact = 0, shell = 0, finger = true, inside = true, ...g }) => {
  const a = triggerAngle(pull, block);
  const aa = armAngle(block);
  const wheelSpin = aa - armAngle(0);
  const wormSpin = -wheelSpin * 22 + buzz;
  const k = punch(f, hit);
  const pad = rot(0.3, -0.95, a);
  const ml = qz(motorLit, 5);
  const wormLen = DS.wormY1 - DS.wormY0;
  return (
    <group {...g}>
      <group scale={1 + 0.03 * k}>
        <Paddle angle={a} lit={contact} />
        {inside && <WheelArm position={[DS.hub[0], DS.hub[1], 0]} angle={aa} spin={wheelSpin} lit={wormLit} armLit={armLit} />}
        {inside && <Worm position={[DS.wormX, (DS.wormY0 + DS.wormY1) / 2, 0]} len={wormLen} spin={wormSpin} lit={wormLit} />}
        {/* the motor: a steel can with a rear cap and two contacts, its shaft up into the worm */}
        {inside && <group position={[DS.wormX, DS.motorY0, 0]}>
          <mesh position={[0, 0.42, 0]} material={ml > 0 ? glow(TECH.violet, Math.max(0.35, ml)) : mat("brushed", "#aeb5bf")} castShadow>
            <cylinderGeometry args={[0.26, 0.26, 0.84, 32]} />
          </mesh>
          <mesh position={[0, 0.0, 0]} material={mat("glossy", "#2a2d35")}>
            <cylinderGeometry args={[0.24, 0.24, 0.1, 32]} />
          </mesh>
          {[-0.1, 0.1].map((x) => (
            <mesh key={x} position={[x, -0.1, 0.05]} material={mat("gold", "#d9b45a")}>
              <BevelGeometry args={[0.05, 0.14, 0.02]} />
            </mesh>
          ))}
          <mesh position={[0, 0.9, 0]} material={mat("brushed", "#c3c8d0")}>
            <cylinderGeometry args={[0.035, 0.035, 0.2, 12]} />
          </mesh>
        </group>}
        {/* a bracket plate behind the parts */}
        {inside && <mesh position={[-0.75, -0.25, -0.2]} material={mat("glossy", "#2b2f38")} receiveShadow>
          <BevelGeometry args={[2.0, 2.2, 0.06]} />
        </mesh>}
        {finger && <Finger3D position={[pad[0] + 0.08, pad[1], 0]} rotation-z={a * 0.6} curl={pull} />}
        {shell > 0.02 && (
          <mesh position={[-0.6, -0.55, 0]} material={xray(TECH.cyan, 0.5 * shell)}>
            <capsuleGeometry args={[0.95, 1.4, 8, 24]} />
          </mesh>
        )}
      </group>
    </group>
  );
};

/** The DualSense, face toward +z, top +y, about 2.9 wide. `ghost` 0..1 turns the right grip see-through to show the
 * trigger unit inside; `rPull`/`rBlock`, `lPull`/`lBlock` drive the two triggers; `bar` lights the light bar. */
export const DualSensePad: React.FC<Group & {
  ghost?: number; rPull?: number; rBlock?: number; lPull?: number; lBlock?: number; f?: number; hit?: number | number[]; bar?: number;
  rArmLit?: number; lArmLit?: number; rContact?: number; lContact?: number; ghostL?: number; rFinger?: boolean; lFinger?: boolean;
  rMotorLit?: number; lMotorLit?: number;
}> = ({ ghostL = 0, rFinger = false, lFinger = false, rMotorLit = 0, lMotorLit = 0, ghost = 0, rPull = 0, rBlock = 0, lPull = 0, lBlock = 0, f = 0, hit, bar = 1, rArmLit = 0, lArmLit = 0, rContact = 0, lContact = 0, ...g }) => {
  const k = punch(f, hit);
  const white = mat("glossy", DS.white);
  const black = mat("glossy", DS.black);
  const gh = qz(ghost, 8);
  const shellR = gh > 0.05 ? xray(TECH.cyan, 0.35 + 0.4 * (1 - gh)) : white;
  const grip = (side: 1 | -1, m: THREE.Material) => (
    <group position={[side * 1.0, -0.15, -0.05]}>
      <mesh position={[0, 0.15, 0]} material={m} castShadow>
        <BevelGeometry args={[0.9, 0.95, 0.62]} />
      </mesh>
      <mesh position={[side * 0.12, -0.55, -0.05]} rotation-z={side * 0.32} material={m} castShadow>
        <capsuleGeometry args={[0.36, 0.75, 10, 24]} />
      </mesh>
    </group>
  );
  const unit = (side: 1 | -1, pull: number, block: number, armLit: number, contact: number, show: number, finger: boolean, motorLit: number) => (
    <group position={[side * 1.05, 0.48, -0.2]} rotation-y={Math.PI / 2 * side} scale={0.36}>
      <TriggerUnit pull={pull} block={block} armLit={armLit} contact={contact} finger={finger} f={f} inside={show > 0.05} motorLit={motorLit} />
    </group>
  );
  const ghL = qz(ghostL, 8);
  const shellL = ghL > 0.05 ? xray(TECH.cyan, 0.35 + 0.4 * (1 - ghL)) : white;
  return (
    <group {...g}>
      <group scale={1 + 0.025 * k}>
        {/* the black centre and the touchpad with its light bar */}
        <mesh position={[0, 0.05, -0.05]} material={black} castShadow>
          <BevelGeometry args={[1.3, 1.0, 0.58]} />
        </mesh>
        <mesh position={[0, 0.28, 0.25]} material={white}>
          <BevelGeometry args={[1.05, 0.5, 0.06]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.55, 0.28, 0.27]} material={glow(DS.blue, 0.85 * bar)}>
            <BevelGeometry args={[0.03, 0.46, 0.03]} />
          </mesh>
        ))}
        {grip(-1, shellL)}
        {grip(1, shellR)}
        {/* sticks */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.42, -0.32, 0.27]}>
            <mesh rotation-x={Math.PI / 2} material={black}><cylinderGeometry args={[0.2, 0.22, 0.08, 32]} /></mesh>
            <mesh position={[0, 0, 0.1]} rotation-x={Math.PI / 2} material={mat("rubber", "#202228")}><cylinderGeometry args={[0.16, 0.16, 0.08, 32]} /></mesh>
          </group>
        ))}
        {/* PS button */}
        <mesh position={[0, -0.33, 0.27]} rotation-x={Math.PI / 2} material={mat("glossy", "#30333b")}><cylinderGeometry args={[0.07, 0.07, 0.04, 24]} /></mesh>
        {/* D-pad */}
        {[[0, 0.14], [0, -0.14], [0.14, 0], [-0.14, 0]].map(([x, y], i) => (
          <mesh key={i} position={[-1.0 + x!, 0.18 + y!, 0.28]} material={mat("glossy", "#c9ccd3")}>
            <BevelGeometry args={[0.12, 0.12, 0.05]} />
          </mesh>
        ))}
        {/* face buttons: triangle, circle, cross, square outlines */}
        {([[0, 0.16, 3], [0.16, 0, 0], [0, -0.16, 1], [-0.16, 0, 4]] as [number, number, number][]).map(([x, y, kind], i) => (
          <group key={i} position={[1.0 + x, 0.18 + y, 0.28]}>
            <mesh rotation-x={Math.PI / 2} material={mat("glossy", "#d9dce2")}><cylinderGeometry args={[0.075, 0.075, 0.05, 24]} /></mesh>
            {kind === 1 ? (
              <group position={[0, 0, 0.03]}>
                <mesh rotation-z={Math.PI / 4} material={mat("glossy", "#7f8590")}><boxGeometry args={[0.09, 0.015, 0.01]} /></mesh>
                <mesh rotation-z={-Math.PI / 4} material={mat("glossy", "#7f8590")}><boxGeometry args={[0.09, 0.015, 0.01]} /></mesh>
              </group>
            ) : (
              <mesh position={[0, 0, 0.03]} rotation-z={kind === 4 ? Math.PI / 4 : Math.PI / 2} material={mat("glossy", "#7f8590")}>
                <ringGeometry args={[0.03, 0.042, kind === 0 ? 24 : kind]} />
              </mesh>
            )}
          </group>
        ))}
        {/* bumpers */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 1.0, 0.56, 0.05]} material={black}>
            <BevelGeometry args={[0.6, 0.1, 0.35]} />
          </mesh>
        ))}
        {unit(1, rPull, rBlock, rArmLit, rContact, gh, rFinger, rMotorLit)}
        {unit(-1, lPull, lBlock, lArmLit, lContact, ghL, lFinger, lMotorLit)}
      </group>
    </group>
  );
};

/** Where the right trigger unit sits in the pad's space (for labels and the camera). */
export const DS_RIGHT: V3 = [1.05, 0.48, -0.2];

/** A game screen: a dark monitor whose picture is a flat colour field (`tint`), lit by `on`. */
export const GameScreen: React.FC<Group & { on?: number; tint?: string }> = ({ on = 1, tint = "#2a4a7a", ...g }) => (
  <group {...g}>
    <mesh material={mat("glossy", "#101217")} castShadow>
      <BevelGeometry args={[3.4, 2.0, 0.12]} />
    </mesh>
    <mesh position={[0, 0, 0.07]} material={glow(tint, 0.25 + 0.5 * c01(on))}>
      <planeGeometry args={[3.2, 1.8]} />
    </mesh>
    <mesh position={[0, -1.35, -0.1]} material={mat("brushed", "#3a3f48")}>
      <BevelGeometry args={[0.2, 0.7, 0.2]} />
    </mesh>
  </group>
);

/** A console box (tall white box, blue band at the side, black top) and a stack of them that rises with `k` 0..1. */
export const ConsoleBox: React.FC<Group> = (g) => (
  <group {...g}>
    <mesh material={mat("glossy", "#f3f5f8")} castShadow receiveShadow>
      <BevelGeometry args={[0.5, 0.62, 0.22]} />
    </mesh>
    <mesh position={[-0.2, 0, 0.115]} material={mat("glossy", "#1e4fd8")}>
      <BevelGeometry args={[0.08, 0.6, 0.01]} />
    </mesh>
    <mesh position={[0.04, 0.05, 0.115]} material={mat("glossy", "#e9ecf1")}>
      <BevelGeometry args={[0.16, 0.36, 0.01]} />
    </mesh>
  </group>
);

export const BoxStack: React.FC<Group & { k?: number; cols?: number; rows?: number; deep?: number }> = ({ k = 1, cols = 6, rows = 5, deep = 2, ...g }) => {
  const n = cols * rows * deep;
  const shown = Math.round(c01(k) * n);
  const items: React.ReactNode[] = [];
  let i = 0;
  for (let d = 0; d < deep; d++) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (i++ >= shown) break;
    items.push(<ConsoleBox key={`${d}-${r}-${c}`} position={[(c - (cols - 1) / 2) * 0.54, r * 0.64 + 0.31, -d * 0.26]} />);
  }
  return <group {...g}>{items}</group>;
};
