// Gearbox (2026-12-05, for v-20261205-21): a manual gearbox's synchromesh, cut open, main shaft along x.
// From -x to +x on the shaft: the hub with its sliding sleeve (collar with a fork groove, teeth on its +x face),
// the brass blocker ring (inner cone, a ring of chamfered teeth), then the speed gear (cone toward -x, a ring of
// dog teeth on its -x face, helical-looking outer teeth). Plus the shift fork and rail, the gear stick, a lay
// gear under the speed gear, a cutaway case, a dark tachometer dial and a stopwatch. Illustrations, not to scale.
// Everything is a pure function of its props; no figures are drawn here (pass them with FigLabel3D from params.fig).
import React from "react";
import { TECH, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { punch } from "./Turbofan";
import { BevelGeometry } from "./Bevel";

type Group = React.JSX.IntrinsicElements["group"];
const qz = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;

/** Shared dimensions (world units). Teeth that engage share the radius `teethR` and the count `teeth`. */
export const GEARBOX = {
  teeth: 20,
  teethR: 0.5,
  shaftR: 0.14,
  sleeveR: 0.64,
  sleeveL: 0.34,
  /** sleeve centre x at slide 0 and the travel to full engagement (slide 1) */
  sleeveX0: -0.18,
  travel: 0.62,
  /** blocker ring rest x and how far the sleeve pushes it onto the cone */
  ringX: 0.36,
  ringPush: 0.08,
  gearX: 0.92,
  gearR: 1.0,
  gearW: 0.32,
  steel: "#a9b1bd",
  dark: "#4a515c",
  brass: "#d4a441",
  hot: "#ff7a2e",
  red: "#ff4d3d",
  green: "#5dff9a",
} as const;

/** The sleeve centre x for a slide 0..1 (0.5: its teeth rest on the ring's teeth; 1: locked in the gear's dog teeth). */
export const sleeveX = (slide: number) => GEARBOX.sleeveX0 + GEARBOX.travel * slide;
/** The blocker ring's x: pushed onto the gear's cone as the sleeve arrives. */
export const ringX = (slide: number) => GEARBOX.ringX + GEARBOX.ringPush * Math.min(1, Math.max(0, (slide - 0.2) / 0.3));

/** A ring of `n` small teeth round the x axis at radius `r`, facing +x (or -x with `dir` -1), turned by `angle`. */
export const ToothRing: React.FC<Group & { n?: number; r?: number; angle?: number; len?: number; dir?: 1 | -1; color?: string; preset?: "brushed" | "gold"; lit?: number; litColor?: string }> = ({
  n = GEARBOX.teeth, r = GEARBOX.teethR, angle = 0, len = 0.1, dir = 1, color = GEARBOX.steel, preset = "brushed", lit = 0, litColor = TECH.amber, ...g
}) => {
  const w = (2 * Math.PI * r) / n;
  const l = qz(lit, 5);
  const m = l > 0 ? glow(litColor, Math.max(0.4, l)) : mat(preset, color);
  return (
    <group {...g}>
      <group rotation-x={angle}>
        {Array.from({ length: n }, (_, i) => (
          <group key={i} rotation-x={(i / n) * Math.PI * 2}>
            {/* the tooth, with a pointed (chamfered) tip */}
            <mesh position={[(dir * len) / 2, r, 0]} material={m} castShadow>
              <BevelGeometry args={[len, 0.08, w * 0.42]} />
            </mesh>
            <mesh position={[dir * (len + 0.025), r, 0]} rotation-y={Math.PI / 4} material={m}>
              <BevelGeometry args={[0.05, 0.078, 0.05]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/** The sliding sleeve (collar) on the hub: a steel collar with a groove for the fork, its teeth on the +x face. */
export const SynchroSleeve: React.FC<Group & { angle?: number; lit?: number; litColor?: string }> = ({ angle = 0, lit = 0, litColor, ...g }) => {
  const { sleeveR, sleeveL, teethR } = GEARBOX;
  return (
    <group {...g}>
      <group rotation-x={angle}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[(s * sleeveL) / 3, 0, 0]} rotation-z={Math.PI / 2} material={mat("brushed", GEARBOX.steel)} castShadow>
            <cylinderGeometry args={[sleeveR, sleeveR, sleeveL / 3, 48, 1, true]} />
          </mesh>
        ))}
        {/* the groove the fork rides in */}
        <mesh rotation-z={Math.PI / 2} material={mat("brushed", GEARBOX.dark)}>
          <cylinderGeometry args={[sleeveR * 0.86, sleeveR * 0.86, sleeveL / 3, 48, 1, true]} />
        </mesh>
        {/* the faces and the hub inside */}
        {[-1, 1].map((s) => (
          <mesh key={`f${s}`} position={[(s * sleeveL) / 2, 0, 0]} rotation-y={(s * Math.PI) / 2} material={mat("brushed", "#8c949f")}>
            <ringGeometry args={[teethR - 0.06, sleeveR, 48]} />
          </mesh>
        ))}
        <mesh rotation-z={Math.PI / 2} material={mat("brushed", "#7d8590")}>
          <cylinderGeometry args={[teethR - 0.05, teethR - 0.05, sleeveL * 0.96, 40]} />
        </mesh>
      </group>
      <ToothRing position={[sleeveL / 2, 0, 0]} angle={angle} len={0.1} lit={lit} litColor={litColor} />
    </group>
  );
};

/** The brass blocker ring: a tapered inner cone (toward +x) and a ring of chamfered teeth facing -x, turned by `angle`.
 * `hot` 0..1 glows the cone where it rubs; `lit` lights the teeth. */
export const BlockerRing: React.FC<Group & { angle?: number; hot?: number; lit?: number; litColor?: string }> = ({ angle = 0, hot = 0, lit = 0, litColor, ...g }) => {
  const h = qz(hot, 6);
  return (
    <group {...g}>
      <group rotation-x={angle}>
        <mesh rotation-z={-Math.PI / 2} material={mat("gold", GEARBOX.brass, { roughness: 0.3 })} castShadow>
          <cylinderGeometry args={[0.4, 0.46, 0.18, 48, 1, true]} />
        </mesh>
        <mesh position={[-0.09, 0, 0]} rotation-y={-Math.PI / 2} material={mat("gold", GEARBOX.brass, { roughness: 0.3 })}>
          <ringGeometry args={[0.38, GEARBOX.teethR + 0.04, 48]} />
        </mesh>
        {h > 0 && (
          <mesh rotation-z={-Math.PI / 2} material={glow(GEARBOX.hot, Math.max(0.3, h))}>
            <cylinderGeometry args={[0.395, 0.455, 0.12, 48, 1, true]} />
          </mesh>
        )}
      </group>
      <ToothRing position={[-0.09, 0, 0]} dir={-1} len={0.07} angle={angle} preset="gold" color={GEARBOX.brass} lit={lit} litColor={litColor} />
    </group>
  );
};

/** The speed gear: outer teeth (slanted like a helical gear), a cone toward -x and a ring of dog teeth on its -x face. */
export const SpeedGear: React.FC<Group & { angle?: number; hot?: number; lit?: number; litColor?: string; outer?: number }> = ({ angle = 0, hot = 0, lit = 0, litColor, outer = 36, ...g }) => {
  const { gearR, gearW, teethR } = GEARBOX;
  const h = qz(hot, 6);
  return (
    <group {...g}>
      <group rotation-x={angle}>
        <mesh rotation-z={Math.PI / 2} material={mat("brushed", GEARBOX.steel)} castShadow>
          <cylinderGeometry args={[gearR - 0.06, gearR - 0.06, gearW, 64]} />
        </mesh>
        {Array.from({ length: outer }, (_, i) => (
          <group key={i} rotation-x={(i / outer) * Math.PI * 2}>
            <mesh position={[0, gearR, 0]} rotation-y={0.35} material={mat("brushed", "#bfc6d0")}>
              <BevelGeometry args={[gearW * 1.02, 0.1, ((2 * Math.PI * gearR) / outer) * 0.45]} />
            </mesh>
          </group>
        ))}
        {/* the hub face and the cone toward -x */}
        <mesh position={[-gearW / 2 - 0.04, 0, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#8f97a3")}>
          <cylinderGeometry args={[teethR + 0.04, teethR + 0.04, 0.08, 48]} />
        </mesh>
        <mesh position={[-gearW / 2 - 0.2, 0, 0]} rotation-z={-Math.PI / 2} material={h > 0 ? glow(GEARBOX.hot, Math.max(0.35, h)) : mat("brushed", "#cfd5de")}>
          <cylinderGeometry args={[0.33, 0.4, 0.24, 48]} />
        </mesh>
      </group>
      <ToothRing position={[-gearW / 2 - 0.08, 0, 0]} dir={-1} len={0.1} angle={angle + Math.PI / GEARBOX.teeth} lit={lit} litColor={litColor} />
    </group>
  );
};

/** The shift fork: a rail above the shaft and a fork whose two fingers ride in the sleeve's groove at x. */
export const ShiftFork: React.FC<Group & { x: number; lit?: number; railY?: number }> = ({ x, lit = 0, railY = 1.15, ...g }) => {
  const m = lit > 0.05 ? glow(TECH.amber, qz(0.4 + 0.5 * lit)) : mat("brushed", "#c4a46a");
  const r = GEARBOX.sleeveR * 0.93;
  return (
    <group {...g}>
      <mesh position={[0.2, railY, 0]} rotation-z={Math.PI / 2} material={mat("brushed", GEARBOX.dark)}>
        <cylinderGeometry args={[0.06, 0.06, 3.0, 20]} />
      </mesh>
      <group position={[x, 0, 0]}>
        <mesh position={[0, railY, 0]} rotation-z={Math.PI / 2} material={m} castShadow>
          <cylinderGeometry args={[0.11, 0.11, 0.3, 20]} />
        </mesh>
        <mesh position={[0, (railY + r) / 2 + 0.02, 0]} material={m}>
          <BevelGeometry args={[0.08, railY - r, 0.14]} />
        </mesh>
        {/* the half-ring fork round the top of the sleeve, fingers down each side */}
        <mesh rotation-y={Math.PI / 2} material={m}>
          <torusGeometry args={[r, 0.045, 10, 40, Math.PI]} />
        </mesh>
      </group>
    </group>
  );
};

/** A gear stick: a pivot boot on the case, a lever and a round knob; `tilt` (radians) leans it toward +x. */
export const GearStick: React.FC<Group & { tilt?: number; len?: number; lit?: number }> = ({ tilt = 0, len = 1.6, lit = 0, ...g }) => (
  <group {...g}>
    <mesh material={mat("rubber")} castShadow>
      <sphereGeometry args={[0.24, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
    </mesh>
    <group rotation-z={-tilt}>
      <mesh position={[0, len / 2, 0]} material={mat("brushed", "#c7ccd6")} castShadow>
        <cylinderGeometry args={[0.04, 0.05, len, 16]} />
      </mesh>
      <mesh position={[0, len + 0.12, 0]} material={lit > 0.05 ? glow(TECH.amber, qz(0.5 + 0.5 * lit)) : mat("glossy")} castShadow>
        <sphereGeometry args={[0.17, 24, 18]} />
      </mesh>
    </group>
  </group>
);

/** The lay gear under the speed gear, always in mesh and always turning: what keeps the speed gear spinning. */
export const LayGear: React.FC<Group & { angle?: number; r?: number }> = ({ angle = 0, r = 0.62, ...g }) => (
  <group {...g}>
    <group rotation-x={angle}>
      <mesh rotation-z={Math.PI / 2} material={mat("brushed", "#8b939f")} castShadow>
        <cylinderGeometry args={[r - 0.05, r - 0.05, GEARBOX.gearW, 48]} />
      </mesh>
      {Array.from({ length: 22 }, (_, i) => (
        <group key={i} rotation-x={(i / 22) * Math.PI * 2}>
          <mesh position={[0, r, 0]} rotation-y={-0.35} material={mat("brushed", "#a9b1bd")}>
            <BevelGeometry args={[GEARBOX.gearW, 0.1, ((2 * Math.PI * r) / 22) * 0.45]} />
          </mesh>
        </group>
      ))}
    </group>
    <mesh rotation-z={Math.PI / 2} material={mat("brushed", GEARBOX.dark)}>
      <cylinderGeometry args={[0.1, 0.1, 3.4, 16]} />
    </mesh>
  </group>
);

export type GearboxCutProps = Group & {
  /** 0 out, 0.5 teeth resting on the ring's teeth, 1 locked into the gear */
  slide?: number;
  /** turn of the shaft, hub, sleeve and (while blocked) ring, radians */
  shaft?: number;
  /** turn of the speed gear */
  gear?: number;
  /** extra turn of the ring against the sleeve (half a tooth = blocking) */
  ringLead?: number;
  coneHot?: number;
  sleeveLit?: number;
  ringLit?: number;
  dogLit?: number;
  litColor?: string;
  forkLit?: number;
  stick?: number;
  stickLit?: number;
  /** show the case (x-ray shell), the stick and the lay gear */
  caseShell?: boolean;
  ring?: boolean;
  lay?: boolean;
  fork?: boolean;
  /** the frame (story clock) and the spoken words' frames the named part punches on (a quick scale kick) */
  f?: number;
  hit?: number | number[];
  hitPart?: "sleeve" | "ring" | "gear" | "stick" | "all";
};

/** The whole synchro on its shaft, cut open: shaft, sleeve, ring, speed gear, lay gear, fork, stick and case. */
export const GearboxCut: React.FC<GearboxCutProps> = ({
  slide = 0, shaft = 0, gear = 0, ringLead = 0, coneHot = 0, sleeveLit = 0, ringLit = 0, dogLit = 0, litColor, forkLit = 0, stick = 0, stickLit = 0,
  caseShell = true, ring = true, lay = true, fork = true, f = 0, hit, hitPart = "all", ...g
}) => {
  const sx = sleeveX(slide);
  const kick = 1 + 0.06 * punch(f, hit);
  const k = (part: string) => (hitPart === "all" || hitPart === part ? kick : 1);
  return (
    <group {...g}>
      {/* the main shaft with its splines */}
      <mesh rotation-z={Math.PI / 2} material={mat("brushed", "#8d95a1")} castShadow>
        <cylinderGeometry args={[GEARBOX.shaftR, GEARBOX.shaftR, 4.2, 24]} />
      </mesh>
      <group rotation-x={shaft}>
        {Array.from({ length: 8 }, (_, i) => (
          <group key={i} rotation-x={(i / 8) * Math.PI * 2}>
            <mesh position={[-0.6, GEARBOX.shaftR + 0.01, 0]} material={mat("brushed", "#6d7580")}>
              <BevelGeometry args={[1.4, 0.03, 0.035]} />
            </mesh>
          </group>
        ))}
      </group>
      <SynchroSleeve position={[sx, 0, 0]} scale={k("sleeve")} angle={shaft} lit={sleeveLit} litColor={litColor} />
      {ring && <BlockerRing position={[ringX(slide), 0, 0]} scale={k("ring")} angle={shaft + ringLead} hot={coneHot} lit={ringLit} litColor={litColor} />}
      <SpeedGear position={[GEARBOX.gearX, 0, 0]} scale={k("gear")} angle={gear} hot={coneHot * 0.8} lit={dogLit} litColor={litColor} />
      {lay && <LayGear position={[GEARBOX.gearX, -1.62, 0]} angle={-gear * (GEARBOX.gearR / 0.62)} />}
      {fork && <ShiftFork x={sx} lit={forkLit} />}
      {caseShell && (
        <>
          {/* the case, cut away on the near side: a back half shell and a floor */}
          <mesh position={[0.3, -0.35, 0]} rotation-z={Math.PI / 2} rotation-y={Math.PI} material={xray("#6fb6ff", 0.55)}>
            <cylinderGeometry args={[1.75, 1.75, 3.6, 48, 1, true, 0, Math.PI]} />
          </mesh>
          <GearStick position={[sx, 1.85, 0]} scale={k("stick")} len={1.0} tilt={stick} lit={stickLit} />
          <mesh position={[sx, 1.6, 0]} material={mat("brushed", GEARBOX.dark)}>
            <cylinderGeometry args={[0.05, 0.05, 0.5, 12]} />
          </mesh>
        </>
      )}
    </group>
  );
};

/** A dark tachometer dial facing +z: a ring scale, a needle at `needle` 0..1 in `color`, an optional `mark` 0..1
 * band drawn in green (the target), and `lit` brightening the rim. No numbers are drawn on it. */
export const Tacho3D: React.FC<Group & { needle?: number; color?: string; mark?: number; r?: number; lit?: number; f?: number; hit?: number | number[] }> = ({
  needle = 0, color = TECH.cyan, mark, r = 0.5, lit = 0, f = 0, hit, ...g
}) => {
  const a = 2.2 - 4.4 * Math.min(1, Math.max(0, needle));
  const kick = 1 + 0.08 * punch(f, hit);
  return (
    <group {...g}>
     <group scale={kick}>
      <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#3a404b")} castShadow>
        <cylinderGeometry args={[r, r, 0.1, 48]} />
      </mesh>
      <mesh position={[0, 0, 0.052]} material={mat("glossy")}>
        <circleGeometry args={[r * 0.9, 48]} />
      </mesh>
      <mesh position={[0, 0, 0.053]} material={lit > 0.05 ? glow(color, qz(0.3 + 0.6 * lit)) : mat("white", "#5c6472")}>
        <ringGeometry args={[r * 0.84, r * 0.9, 48, 1, -0.6, Math.PI + 1.2]} />
      </mesh>
      {Array.from({ length: 11 }, (_, i) => {
        const t = 2.2 - (4.4 * i) / 10;
        return (
          <mesh key={i} position={[Math.sin(-t) * r * 0.74, Math.cos(t) * r * 0.74, 0.056]} rotation-z={t} material={mat("white", "#d9dde5")}>
            <BevelGeometry args={[0.016, i % 5 === 0 ? 0.1 : 0.06, 0.004]} />
          </mesh>
        );
      })}
      {mark !== undefined && (
        <mesh position={[0, 0, 0.055]} material={glow(GEARBOX.green, 0.8)}>
          <ringGeometry args={[r * 0.62, r * 0.7, 24, 1, Math.PI / 2 - (2.2 - 4.4 * mark) - 0.12, 0.24]} />
        </mesh>
      )}
      <group position={[0, 0, 0.06]} rotation-z={a}>
        <mesh position={[0, r * 0.36, 0]} material={glow(color, 1)}>
          <BevelGeometry args={[0.03, r * 0.72, 0.008]} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.064]} material={mat("brushed", "#9aa3b0")}>
        <circleGeometry args={[0.05, 16]} />
      </mesh>
     </group>
    </group>
  );
};

/** A stopwatch standing up, facing +z: a chrome case, a crown and button, a white face with ticks and a hand at
 * `sweep` 0..1 of a turn. The figure goes on its face from the beat (FigLabel3D), never in here. */
export const Stopwatch3D: React.FC<Group & { sweep?: number; r?: number; lit?: number; press?: number }> = ({ sweep = 0, r = 0.7, lit = 0, press = 0, ...g }) => (
  <group {...g}>
    <mesh rotation-x={Math.PI / 2} material={mat("aluminium")} castShadow>
      <cylinderGeometry args={[r, r, 0.22, 56]} />
    </mesh>
    <mesh position={[0, 0, 0.112]} material={mat("white", "#f2f4f8")}>
      <circleGeometry args={[r * 0.88, 56]} />
    </mesh>
    {Array.from({ length: 60 }, (_, i) => {
      const t = (i / 60) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.sin(t) * r * 0.8, Math.cos(t) * r * 0.8, 0.115]} rotation-z={-t} material={mat("blackPlastic")}>
          <BevelGeometry args={[0.012, i % 5 === 0 ? 0.08 : 0.04, 0.003]} />
        </mesh>
      );
    })}
    <group position={[0, 0, 0.12]} rotation-z={-sweep * Math.PI * 2}>
      <mesh position={[0, r * 0.36, 0]} material={lit > 0.05 ? glow(GEARBOX.red, 1) : mat("blackPlastic", GEARBOX.red)}>
        <BevelGeometry args={[0.024, r * 0.78, 0.006]} />
      </mesh>
    </group>
    <mesh position={[0, 0, 0.125]} material={mat("blackPlastic")}>
      <circleGeometry args={[0.04, 12]} />
    </mesh>
    {/* crown and button on top */}
    <mesh position={[0, r + 0.1 - press * 0.05, 0]} material={mat("aluminium")}>
      <cylinderGeometry args={[0.08, 0.08, 0.16, 16]} />
    </mesh>
    <mesh position={[0, r + 0.22 - press * 0.05, 0]} material={mat("aluminium")}>
      <cylinderGeometry args={[0.13, 0.13, 0.08, 20]} />
    </mesh>
  </group>
);

/** A clutch pedal on a floor plate, facing +z; `press` 0..1 pushes it down. */
export const ClutchPedal: React.FC<Group & { press?: number }> = ({ press = 0, ...g }) => (
  <group {...g}>
    <mesh position={[0, -0.05, 0]} material={mat("rubber", "#2a2a2f")}>
      <BevelGeometry args={[0.9, 0.06, 0.9]} />
    </mesh>
    <group position={[0, 1.3, -0.25]} rotation-x={0.25 + press * 0.55}>
      <mesh position={[0, -0.6, 0]} material={mat("brushed", GEARBOX.dark)}>
        <BevelGeometry args={[0.07, 1.2, 0.07]} />
      </mesh>
      <mesh position={[0, -1.22, 0.06]} rotation-x={-0.4} material={mat("rubber")} castShadow>
        <BevelGeometry args={[0.4, 0.08, 0.3]} />
      </mesh>
    </group>
  </group>
);

/** Where the sleeve's teeth tip sits (for sparks, labels and pointers) at a slide; y on top of the teeth ring. */
export const sleeveTip = (slide: number): V3 => [sleeveX(slide) + GEARBOX.sleeveL / 2 + 0.12, GEARBOX.teethR, 0.15];
