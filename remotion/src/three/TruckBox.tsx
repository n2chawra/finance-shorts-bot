// TruckBox (2026-12-08, for v-20261208-22): a heavy truck's range-and-splitter gearbox (Eaton Fuller-style 18-speed
// layout), cut open, main shaft along x. From -x to +x: the input gear, the five-speed front section (five main-shaft
// gears, each with a sliding collar, over a countershaft), then the auxiliary (rear) section in its own case: the
// splitter pair with its collar and the range pair with its collar, and the output shaft. Plus the slotted shift gate
// (two rows, three columns: R/LO, 1/2, 3/4), the gear stick with the truck knob (a range lever on its front, a
// splitter button on its side), a see-through cab shell and a step block. Illustrations, not to scale.
// Everything is a pure function of its props; no figures are drawn here (pass them with FigLabel3D from params.fig).
import React from "react";
import { TECH, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { punch } from "./Turbofan";
import { BevelGeometry } from "./Bevel";

type Group = React.JSX.IntrinsicElements["group"];
const qz = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;

/** Shared dimensions (world units). */
export const TRUCKBOX = {
  /** main shaft y = 0; countershaft below at -centre */
  centre: 1.45,
  shaftR: 0.12,
  gearW: 0.26,
  /** front-section main gears, x and radius, LO (biggest) to 4 */
  front: [
    { x: -0.25, r: 0.95 },
    { x: -0.75, r: 0.86 },
    { x: -1.25, r: 0.76 },
    { x: -1.75, r: 0.66 },
    { x: -2.25, r: 0.56 },
  ],
  inputX: -2.85,
  inputR: 0.5,
  /** rear (auxiliary) section, its case's x span at rest; `pull` slides it out along +x */
  rearX0: 0.55,
  rearX1: 2.85,
  splitLo: { x: 0.95, r: 0.72 },
  splitHi: { x: 1.55, r: 0.62 },
  rangeLo: { x: 2.05, r: 0.92 },
  rangeHi: { x: 2.65, r: 0.5 },
  steel: "#a9b1bd",
  dark: "#4a515c",
  red: "#ff4d3d",
  green: "#5dff9a",
} as const;

/** The collar x between two gear positions for a slide 0..1 (0 at gear a, 1 at gear b). */
export const collarBetween = (a: number, b: number, slide: number) => a + (b - a) * (0.2 + 0.6 * Math.min(1, Math.max(0, slide)));

/** A spur gear round the x axis: a disc with `n` teeth, turned by `angle`. `lit` glows it in `litColor`. */
export const SpurGear: React.FC<Group & { r: number; w?: number; n?: number; angle?: number; lit?: number; litColor?: string; color?: string }> = ({
  r, w = TRUCKBOX.gearW, n, angle = 0, lit = 0, litColor = TECH.amber, color = TRUCKBOX.steel, ...g
}) => {
  const teeth = n ?? Math.max(14, Math.round(r * 34));
  const l = qz(lit, 5);
  const body = l > 0 ? glow(litColor, Math.max(0.35, l)) : mat("brushed", color);
  const tooth = l > 0 ? glow(litColor, Math.max(0.5, l)) : mat("brushed", "#c3cad4");
  return (
    <group {...g}>
      <group rotation-x={angle}>
        <mesh rotation-z={Math.PI / 2} material={body} castShadow>
          <cylinderGeometry args={[r - 0.07, r - 0.07, w, 48]} />
        </mesh>
        <mesh rotation-z={Math.PI / 2} material={mat("brushed", "#6d7580")}>
          <cylinderGeometry args={[r * 0.45, r * 0.45, w * 1.15, 32]} />
        </mesh>
        {Array.from({ length: teeth }, (_, i) => (
          <group key={i} rotation-x={(i / teeth) * Math.PI * 2}>
            <mesh position={[0, r - 0.02, 0]} material={tooth}>
              <BevelGeometry args={[w, 0.12, ((2 * Math.PI * r) / teeth) * 0.48]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/** A sliding collar (clutch) on the shaft: a ring with a fork groove and short dog teeth on both faces. */
export const SlideCollar: React.FC<Group & { r?: number; angle?: number; lit?: number; litColor?: string }> = ({ r = 0.34, angle = 0, lit = 0, litColor = TECH.cyan, ...g }) => {
  const l = qz(lit, 5);
  const m = l > 0 ? glow(litColor, Math.max(0.4, l)) : mat("brushed", "#d7dce4");
  return (
    <group {...g}>
      <group rotation-x={angle}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.07, 0, 0]} rotation-z={Math.PI / 2} material={m} castShadow>
            <cylinderGeometry args={[r, r, 0.08, 32]} />
          </mesh>
        ))}
        <mesh rotation-z={Math.PI / 2} material={mat("brushed", TRUCKBOX.dark)}>
          <cylinderGeometry args={[r * 0.82, r * 0.82, 0.08, 32]} />
        </mesh>
        {Array.from({ length: 10 }, (_, i) => (
          <group key={i} rotation-x={(i / 10) * Math.PI * 2}>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.14, r * 0.7, 0]} material={m}>
                <BevelGeometry args={[0.06, 0.07, 0.07]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
};

export type TruckGearboxProps = Group & {
  /** main-shaft and output turn, radians */
  shaft?: number;
  /** which front gear is locked: 0 = LO … 4 = top of the front box; -1 = neutral */
  engaged?: number;
  /** 0..1 of the engaged front collar's slide onto its gear */
  lock?: number;
  /** range collar: 0 low, 1 high */
  range?: number;
  /** splitter collar: 0 low, 1 high */
  split?: number;
  frontLit?: number;
  collarLit?: number;
  rangeLit?: number;
  splitLit?: number;
  shaftLit?: number;
  /** how far the rear section and its case slide out along +x (world units) */
  pull?: number;
  /** show the front case, the rear case (x-ray shells) */
  cases?: boolean;
  rearShow?: number;
  f?: number;
  hit?: number | number[];
  hitPart?: "front" | "rear" | "all";
};

/** The whole truck gearbox, cut open on the near side. */
export const TruckGearbox: React.FC<TruckGearboxProps> = ({
  shaft = 0, engaged = 0, lock = 1, range = 0, split = 0, frontLit = 0, collarLit = 0, rangeLit = 0, splitLit = 0, shaftLit = 0,
  pull = 0, cases = true, rearShow = 1, f = 0, hit, hitPart = "all", ...g
}) => {
  const T = TRUCKBOX;
  const kick = 1 + 0.05 * punch(f, hit);
  const kf = hitPart === "all" || hitPart === "front" ? kick : 1;
  const kr = hitPart === "all" || hitPart === "rear" ? kick : 1;
  const counter = -shaft * 0.9;
  const shaftMat = shaftLit > 0.05 ? glow(TECH.cyan, qz(0.3 + 0.6 * shaftLit)) : mat("brushed", "#8d95a1");
  return (
    <group {...g}>
      {/* main shaft through the front box, then the output shaft through the rear */}
      <mesh position={[-1.4, 0, 0]} rotation-z={Math.PI / 2} material={shaftMat} castShadow>
        <cylinderGeometry args={[T.shaftR, T.shaftR, 3.6, 20]} />
      </mesh>
      <group scale={kf}>
        <SpurGear position={[T.inputX, 0, 0]} r={T.inputR} angle={shaft} />
        {T.front.map((gr, i) => {
          const on = i === engaged;
          // a free gear turns slower or faster than the shaft; the locked one turns with it
          const a = on && lock > 0.5 ? shaft : counter * ((T.centre - gr.r) / gr.r);
          return (
            <React.Fragment key={i}>
              <SpurGear position={[gr.x, 0, 0]} r={gr.r} angle={a} lit={on ? frontLit : 0} />
              <SpurGear position={[gr.x, -T.centre, 0]} r={T.centre - gr.r} angle={counter} color="#8b939f" />
            </React.Fragment>
          );
        })}
        {/* one collar beside each front gear; the engaged one slides onto it */}
        {T.front.map((gr, i) => (
          <SlideCollar key={i} position={[gr.x + 0.24 - (i === engaged ? 0.08 * lock : 0), 0, 0]} angle={shaft} lit={i === engaged ? collarLit : 0} />
        ))}
        <mesh position={[-1.4, -T.centre, 0]} rotation-z={Math.PI / 2} material={mat("brushed", T.dark)}>
          <cylinderGeometry args={[0.1, 0.1, 3.4, 16]} />
        </mesh>
        <SpurGear position={[T.inputX, -T.centre, 0]} r={T.centre - T.inputR} angle={counter} color="#8b939f" />
      </group>
      {rearShow > 0.02 && (
        <group position={[pull, 0, 0]} scale={kr * (0.6 + 0.4 * rearShow)}>
          <mesh position={[1.9, 0, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#8d95a1")} castShadow>
            <cylinderGeometry args={[T.shaftR, T.shaftR, 3.0, 20]} />
          </mesh>
          {/* splitter pair and its collar */}
          <SpurGear position={[T.splitLo.x, 0, 0]} r={T.splitLo.r} angle={split < 0.5 ? shaft : counter * 1.1} lit={split < 0.5 ? splitLit * 0.6 : 0} litColor={TECH.lime} />
          <SpurGear position={[T.splitHi.x, 0, 0]} r={T.splitHi.r} angle={split >= 0.5 ? shaft : counter * 1.3} lit={split >= 0.5 ? splitLit : 0} litColor={TECH.lime} />
          <SpurGear position={[T.splitLo.x, -T.centre, 0]} r={T.centre - T.splitLo.r} angle={counter} color="#8b939f" />
          <SpurGear position={[T.splitHi.x, -T.centre, 0]} r={T.centre - T.splitHi.r} angle={counter} color="#8b939f" />
          <SlideCollar position={[collarBetween(T.splitLo.x, T.splitHi.x, split), 0, 0]} angle={shaft} lit={splitLit} litColor={TECH.lime} />
          {/* range pair and its collar */}
          <SpurGear position={[T.rangeLo.x, 0, 0]} r={T.rangeLo.r} angle={range < 0.5 ? shaft : counter * 0.6} lit={range < 0.5 ? rangeLit * 0.6 : 0} />
          <SpurGear position={[T.rangeHi.x, 0, 0]} r={T.rangeHi.r} angle={shaft} lit={range >= 0.5 ? rangeLit : 0} />
          <SpurGear position={[T.rangeLo.x, -T.centre, 0]} r={T.centre - T.rangeLo.r} angle={counter} color="#8b939f" />
          <SlideCollar position={[collarBetween(T.rangeLo.x, T.rangeHi.x, range), 0, 0]} angle={shaft} lit={rangeLit} litColor={TECH.amber} />
          <mesh position={[1.75, -T.centre, 0]} rotation-z={Math.PI / 2} material={mat("brushed", T.dark)}>
            <cylinderGeometry args={[0.1, 0.1, 2.2, 16]} />
          </mesh>
          {/* the output yoke */}
          <mesh position={[3.45, 0, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#7c8490")}>
            <cylinderGeometry args={[0.22, 0.16, 0.3, 24]} />
          </mesh>
          {cases && (
            <mesh position={[(T.rearX0 + T.rearX1) / 2 + 0.1, -0.5, 0]} rotation-z={Math.PI / 2} rotation-y={Math.PI} material={xray(TECH.amber, 0.45)}>
              <cylinderGeometry args={[1.45, 1.6, T.rearX1 - T.rearX0 + 0.3, 48, 1, true, 0, Math.PI]} />
            </mesh>
          )}
        </group>
      )}
      {cases && (
        <mesh position={[-1.45, -0.5, 0]} rotation-z={Math.PI / 2} rotation-y={Math.PI} material={xray("#6fb6ff", 0.5)}>
          <cylinderGeometry args={[1.7, 1.7, 3.5, 48, 1, true, 0, Math.PI]} />
        </mesh>
      )}
    </group>
  );
};

/** Slot ends of the gate in its own plane (x across, z toward the driver): 0 R, 1 LO, 2 one, 3 two, 4 three, 5 four. */
export const GATE_SLOTS: [number, number][] = [
  [-0.32, -0.24], [-0.32, 0.24], [0, -0.24], [0, 0.24], [0.32, -0.24], [0.32, 0.24],
];

/** The shift gate: a dark plate with an H of grooves; `lit` per slot (index as GATE_SLOTS) in `color`, `dim` per slot. */
export const ShiftGate: React.FC<Group & { lit?: number[]; color?: string; dim?: number[]; litColors?: string[] }> = ({ lit = [], color = TECH.amber, dim = [], litColors = [], ...g }) => (
  <group {...g}>
    <mesh material={mat("blackPlastic")} castShadow>
      <BevelGeometry args={[1.1, 0.08, 0.8]} />
    </mesh>
    {/* the cross groove and three columns */}
    <mesh position={[0, 0.045, 0]} material={mat("rubber")}>
      <BevelGeometry args={[0.72, 0.01, 0.07]} />
    </mesh>
    {[-0.32, 0, 0.32].map((x) => (
      <mesh key={x} position={[x, 0.045, 0]} material={mat("rubber")}>
        <BevelGeometry args={[0.07, 0.01, 0.55]} />
      </mesh>
    ))}
    {GATE_SLOTS.map(([x, z], i) => {
      const l = qz(lit[i] ?? 0, 5);
      const d = dim[i] ?? 0;
      const c = litColors[i] ?? color;
      return (
        <mesh key={i} position={[x, 0.055, z]} material={l > 0 ? glow(c, Math.max(0.4, l)) : d > 0.5 ? mat("rubber") : mat("brushed", "#59606b")}>
          <cylinderGeometry args={[0.07, 0.07, 0.02, 20]} />
        </mesh>
      );
    })}
  </group>
);

/** Where the stick's top sits for a gate position (slot index, or -1 for neutral), as tilts about z and x. */
export const stickTilt = (slot: number, len = 1.2): [number, number] => {
  const [x, z] = slot >= 0 ? GATE_SLOTS[slot]! : [0, 0];
  return [-Math.atan2(x, len), Math.atan2(z, len)];
};

/** The truck stick with its knob: a long lever from a boot, a barrel knob with a range lever on its front (flip
 * 0 down → 1 up) and a splitter button on its side (press 0..1). `tilt` = [about z, about x] (stickTilt). */
export const TruckStick: React.FC<Group & { tilt?: [number, number]; len?: number; range?: number; split?: number; knobLit?: number; rangeLit?: number; splitLit?: number }> = ({
  tilt = [0, 0], len = 1.2, range = 0, split = 0, knobLit = 0, rangeLit = 0, splitLit = 0, ...g
}) => (
  <group {...g}>
    <mesh material={mat("rubber")} castShadow>
      <sphereGeometry args={[0.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
    </mesh>
    <group rotation-z={tilt[0]} rotation-x={tilt[1]}>
      <mesh position={[0, len / 2, 0]} material={mat("brushed", "#c7ccd6")} castShadow>
        <cylinderGeometry args={[0.035, 0.045, len, 16]} />
      </mesh>
      <group position={[0, len + 0.2, 0]}>
        <mesh material={knobLit > 0.05 ? glow(TECH.cyan, qz(0.4 + 0.5 * knobLit)) : mat("glossy", "#1b1f27")} castShadow>
          <cylinderGeometry args={[0.15, 0.13, 0.42, 28]} />
        </mesh>
        <mesh position={[0, 0.21, 0]} material={mat("glossy", "#1b1f27")}>
          <sphereGeometry args={[0.15, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {/* the range lever: a tab on the front (+z) that flips up */}
        <group position={[0, -0.02, 0.16]} rotation-x={-0.55 + 1.1 * Math.min(1, Math.max(0, range))}>
          <mesh position={[0, 0.07, 0.03]} material={rangeLit > 0.05 ? glow(TECH.amber, qz(0.5 + 0.5 * rangeLit)) : mat("glossy", "#b7bcc6")}>
            <BevelGeometry args={[0.09, 0.15, 0.04]} />
          </mesh>
        </group>
        {/* the splitter button on the left side (-x), under the thumb */}
        <mesh position={[-0.15 + 0.03 * Math.min(1, Math.max(0, split)), 0.06, 0.02]} rotation-z={Math.PI / 2}
          material={splitLit > 0.05 ? glow(TECH.lime, qz(0.5 + 0.5 * splitLit)) : mat("glossy", "#8a919c")}>
          <cylinderGeometry args={[0.05, 0.05, 0.06, 18]} />
        </mesh>
      </group>
    </group>
  </group>
);

/** Where the knob sits in world space for a stick at `base` with `tilt` (for labels and the camera). */
export const knobAt = (base: V3, tilt: [number, number] = [0, 0], len = 1.2): V3 => {
  const h = len + 0.2;
  return [base[0] - Math.sin(tilt[0]) * h, base[1] + h * Math.cos(tilt[0]) * Math.cos(tilt[1]), base[2] + h * Math.cos(tilt[0]) * Math.sin(tilt[1])];
};

/** A thumb (a rounded capsule) that rests on the knob's side and presses: `press` 0..1. */
export const Thumb: React.FC<Group & { press?: number }> = ({ press = 0, ...g }) => (
  <group {...g}>
    <group position={[-0.12 * Math.min(1, Math.max(0, press)), 0, 0]} rotation-z={Math.PI / 2}>
      <mesh material={mat("clay", "#c98f6b")} castShadow>
        <capsuleGeometry args={[0.07, 0.22, 8, 16]} />
      </mesh>
      <mesh position={[0, 0.17, 0.05]} material={mat("glossy", "#f0c7b0")}>
        <BevelGeometry args={[0.09, 0.07, 0.02]} />
      </mesh>
    </group>
  </group>
);

/** A see-through truck cab (box cab, windscreen, door, mirror) around the origin, facing +x. */
export const CabShell: React.FC<Group & { show?: number }> = ({ show = 1, ...g }) => {
  if (show <= 0.02) return null;
  const m = xray(TECH.cyan, 0.35 * show);
  return (
    <group {...g}>
      <mesh position={[0, 1.3, 0]} material={m}>
        <BevelGeometry args={[2.4, 2.6, 2.4]} />
      </mesh>
      <mesh position={[1.25, 1.8, 0]} rotation-z={-0.18} material={glow("#9fd8ff", 0.18 * show)}>
        <BevelGeometry args={[0.04, 1.2, 2.1]} />
      </mesh>
      <mesh position={[2.0, 0.4, 0]} material={m}>
        <BevelGeometry args={[1.6, 0.8, 2.2]} />
      </mesh>
      <mesh position={[1.0, 2.0, 1.4]} material={mat("glossy", "#1b1f27")}>
        <BevelGeometry args={[0.06, 0.4, 0.2]} />
      </mesh>
    </group>
  );
};

/** One step block (a gear step on a staircase): a rounded box rising to height `h`, lit in `color`. */
export const StepBlock: React.FC<Group & { h: number; w?: number; color?: string; lit?: number; ghost?: boolean }> = ({ h, w = 0.42, color = TECH.cyan, lit = 0.5, ghost = false, ...g }) => {
  if (h <= 0.01) return null;
  const m = ghost ? xray(color, 0.6) : glow(color, Math.max(0.25, qz(lit)));
  return (
    <group {...g}>
      <mesh position={[0, h / 2, 0]} material={m} castShadow>
        <BevelGeometry args={[w, h, w]} />
      </mesh>
      {!ghost && (
        <mesh position={[0, h + 0.015, 0]} material={mat("glossy", "#f4f7ff")}>
          <BevelGeometry args={[w * 0.92, 0.03, w * 0.92]} />
        </mesh>
      )}
    </group>
  );
};

export default TruckGearbox;
