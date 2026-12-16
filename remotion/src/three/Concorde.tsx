// Concorde (2026-12-16, for v-20261216-22, the fuel transfer that kept Concorde balanced at Mach 2): a Concorde-shaped
// airliner with its slender fuselage, drooping nose, ogival delta wing, four engines in two pairs under the wing, the
// swept fin and no tailplane; the elevons along the wing's back edge (`elevon` bends them up), the fuel-trim system as
// Heritage Concorde describes it (front trim tanks low in the forward fuselage and wing roots, the aft trim tank in the
// tail with its pumps, a transfer pipe along the belly), and the markers that tell the story: the centre of lift (a
// blue arrow up under the wing at `liftX`) and the balance point (an amber weight on the fuselage at `cgX`).
// Plain white, no airline livery. Nose toward +x, the fuselage's axis on y = 0, span along z. Model units ~5 m.
//   `Concorde`      the plane (props below)
//   `CONC`          shared layout (tank and marker positions)
//   `SkyDeck`       a cloud deck far below that streams backwards with `speed`
//   `EngineerPanel` the flight engineer's fuel panel: gauges, a transfer switch (`flip`), a balance-point needle
//   `ConcRunway`       a runway strip with edge lights, for the landing
// Pure functions of their props (`f` frames): no clocks, no Math.random. Figures never live here. Illustrations, not to scale.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./core";
import { glow, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { concrete, paintedMetal, rubber, steel } from "./materials";
import { punch } from "./Turbofan";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;

export const CONC = {
  r: 0.3,
  nose: 6.2,
  tail: -5.6,
  /** front trim tanks (x from, x to) and the aft trim tank */
  front: [0.9, 2.6] as [number, number],
  rear: [-5.0, -3.9] as [number, number],
  /** where the centre of lift sits subsonic / supersonic, and the balance point's matching travel */
  liftSub: -0.6,
  liftSuper: -1.8,
  elevonX: -4.15,
  colors: { fuel: "#ffb340", lift: "#38c8ff", cg: "#ffcc4a", drag: "#ff4a4a", pipe: "#ffd27a" },
} as const;

const WHITE = "#eef0f3";

function wingShape() {
  const s = new THREE.Shape();
  // the ogival planform (x forward, y = span); one half, from the root's leading edge round the tip
  s.moveTo(3.0, 0.25);
  s.bezierCurveTo(1.6, 0.4, 0.2, 0.7, -1.2, 1.4);
  s.bezierCurveTo(-2.4, 2.0, -3.3, 2.55, -3.9, 2.7);
  s.lineTo(-4.25, 2.62);
  s.lineTo(-4.25, 0.25);
  s.closePath();
  return s;
}

const Fin: React.FC<{ m: THREE.Material }> = ({ m }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-3.2, 0); s.lineTo(-4.8, 2.0); s.lineTo(-5.5, 2.0); s.lineTo(-5.45, 0); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1 });
  }, []);
  return <mesh geometry={g} position={[0, CONC.r * 0.6, -0.03]} material={m} {...sh} />;
};

export type ConcordeProps = {
  f?: number; hit?: number | number[];
  /** nose droop 0 (raised for cruise) → 1 (lowered for landing) */
  droop?: number;
  /** elevon deflection up, 0..1 */
  elevon?: number; elevonLit?: number;
  /** 0 solid skin, 1 see-through fuselage so the tanks and pipe read */
  see?: number;
  /** fuel levels 0..1 in the front trim tanks and the tail tank */
  front?: number; rear?: number;
  /** fuel moving in the belly pipe: 0 still, 1 full flow; dir +1 toward the tail, -1 toward the nose */
  flow?: number; dir?: 1 | -1;
  /** pumps glowing in the front tanks / the tail tank (rearN: how many of the tail's pumps are lit, 0..4) */
  frontPumps?: number; rearN?: number;
  /** markers: the lift arrow at x (0 hides), the balance weight at x (0 hides) */
  lift?: number; liftX?: number; cg?: number; cgX?: number;
  /** the wing lit (blue) for the lift line */
  wingLit?: number;
  /** the shock cone at the nose 0..1 */
  shock?: number;
  /** red drag streaks off the elevons 0..1 */
  drag?: number;
  /** a see-through tailplane a normal jet would have, 0..1, tilted by `ghostTilt` */
  ghostTail?: number; ghostTilt?: number;
  /** engine glow at the nozzles 0..1 */
  burn?: number;
  /** draw the lift arrow and the balance weight over the plane (seen from above, through the wing), 0 or 1 */
  onTop?: number;
  /** size of the lift arrow and the balance weight (default 1) */
  markerScale?: number;
  /** radius of the fuel dots in the belly pipe (default 0.06) */
  dotR?: number;
  /** size of the pump drums (default 1) and the tail pumps' side offset (z, default 0: under the tank) */
  pumpScale?: number; rearPumpZ?: number;
  /** 0 solid fin, 1 see-through fin (so the tail tank under its root shows from above) */
  finSee?: number;
  /** the ghost tailplane's colour and its strongest opacity (defaults: pale cyan, 0.35) */
  ghostColor?: string; ghostMax?: number;
  /** the fuel's colour in the tanks and the pipe (default CONC.colors.fuel) */
  fuelColor?: string;
};

/** The plane. */
export const Concorde: React.FC<ConcordeProps> = ({
  f = 0, hit, droop = 0, elevon = 0, elevonLit = 0, see = 0, front = 1, rear = 0, flow = 0, dir = 1, frontPumps = 0, rearN = 0,
  lift = 0, liftX = CONC.liftSub, cg = 0, cgX = CONC.liftSub, wingLit = 0, shock = 0, drag = 0, ghostTail = 0, ghostTilt = 0, burn = 0.6,
  onTop = 0, markerScale = 1, dotR = 0.06, pumpScale = 1, rearPumpZ = 0, finSee = 0, ghostColor = "#9fe9ff", ghostMax = 0.35, fuelColor = CONC.colors.fuel,
}) => {
  const R = CONC.r;
  const k = 1 + 0.025 * punch(f, hit);
  const wingG = useMemo(() => new THREE.ExtrudeGeometry(wingShape(), { depth: 0.07, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.02, bevelSegments: 2 }), []);
  const skin = see > 0.05 ? xray("#bcd4ec", 0.5 + 0.5 * (1 - q(see))) : paintedMetal(WHITE);
  const wingM = wingLit > 0.03 ? glow(CONC.colors.lift, 0.25 + 0.45 * q(wingLit)) : paintedMetal(WHITE);
  const bodyL = 9.0, bodyX = (2.6 + -5.0) / 2 + 0.2; // the parallel part of the fuselage
  const noseLen = CONC.nose - 2.8;
  const elevM = elevonLit > 0.03 ? glow("#ffe08a", 0.4 + 0.6 * q(elevonLit)) : paintedMetal("#d9dde3");
  const fuelM = glow(fuelColor, 0.9);
  const tank = (x0: number, x1: number, level: number, key: string) => {
    const len = x1 - x0, h = R * 1.3, lv = Math.max(0.02, q(level, 20));
    return (
      <group key={key} position={[(x0 + x1) / 2, -R * 0.15, 0]}>
        <mesh material={xray("#ffd9a0", 0.5)}><BevelGeometry args={[len, h, R * 1.25]} radius={0.04} /></mesh>
        <mesh position={[0, -h / 2 + (h * lv) / 2, 0]} material={fuelM}><boxGeometry args={[len * 0.96, h * lv * 0.96, R * 1.15]} /></mesh>
      </group>
    );
  };
  // fuel dots in the belly pipe, moving with `dir`
  const pipeX0 = CONC.rear[1] - 0.1, pipeX1 = CONC.front[0] + 0.1, pipeY = -R * 0.95;
  const dots = flow > 0.02 ? Array.from({ length: 18 }, (_, i) => {
    const u = (((i / 18 + (dir * f) / 60) % 1) + 1) % 1;
    const x = dir > 0 ? pipeX1 + (pipeX0 - pipeX1) * u : pipeX0 + (pipeX1 - pipeX0) * u;
    return x;
  }) : [];
  return (
    <group scale={k}>
      {/* fuselage: the parallel section, the nose (it droops from its hinge), the tail cone */}
      <mesh position={[bodyX, 0, 0]} rotation-z={Math.PI / 2} material={skin} {...sh}><cylinderGeometry args={[R, R, bodyL, 32]} /></mesh>
      <group position={[2.8 + 0.85, 0, 0]} rotation-z={-0.22 * droop}>
        <mesh position={[(noseLen - 0.85) / 2 + 0.0, -0.02, 0]} rotation-z={-Math.PI / 2} material={skin} {...sh}><cylinderGeometry args={[0.02, R * 0.98, noseLen - 0.85 + 0.85, 32]} /></mesh>
        {/* the cockpit's visor and windscreen */}
        <mesh position={[0.15, R * 0.55, 0]} rotation-z={-0.35} material={paintedMetal("#22303f")}><boxGeometry args={[0.6, 0.05, R * 1.1]} /></mesh>
      </group>
      <mesh position={[-5.0 - 0.6, 0.08, 0]} rotation-z={Math.PI / 2} material={skin} {...sh}><cylinderGeometry args={[R * 0.95, R * 0.35, 1.2, 28]} /></mesh>
      {/* windows */}
      {see < 0.5 && Array.from({ length: 26 }, (_, i) => (
        [-1, 1].map((sd) => <mesh key={`${i}${sd}`} position={[2.4 - i * 0.26, R * 0.32, sd * R * 0.93]} material={paintedMetal("#2a3542")}><boxGeometry args={[0.08, 0.06, 0.02]} /></mesh>)
      ))}
      {/* the delta wing, both halves, low on the fuselage */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} geometry={wingG} position={[0, -R * 0.55, 0]} rotation-x={sd > 0 ? Math.PI / 2 : -Math.PI / 2} scale={[1, 1, sd > 0 ? 1 : -1]} material={wingM} {...sh} />
      ))}
      {/* elevons along the trailing edge: three per side, hinged at their front edge */}
      {[-1, 1].map((sd) => [0, 1, 2].map((i) => (
        <group key={`${sd}${i}`} position={[CONC.elevonX, -R * 0.52, sd * (0.55 + i * 0.68)]} rotation-z={0.45 * elevon}>
          <mesh position={[-0.2, 0, 0]} material={elevM}><boxGeometry args={[0.4, 0.04, 0.64]} /></mesh>
        </group>
      )))}
      {/* the engines: two nacelles under each wing, a pair per box, nozzles glowing */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[-2.9, -R * 0.95, sd * 1.15]}>
          <mesh material={paintedMetal("#dfe2e6")} {...sh}><BevelGeometry args={[2.6, 0.3, 0.7]} radius={0.05} /></mesh>
          {[-0.17, 0.17].map((z) => (
            <React.Fragment key={z}>
              <mesh position={[1.31, 0, z]} material={paintedMetal("#1d2128")}><boxGeometry args={[0.03, 0.24, 0.28]} /></mesh>
              <mesh position={[-1.32, 0, z]} rotation-z={Math.PI / 2} material={burn > 0.05 ? glow("#ff9a40", 0.4 + 0.6 * q(burn)) : steel("#555b63")}><cylinderGeometry args={[0.1, 0.12, 0.08, 16]} /></mesh>
            </React.Fragment>
          ))}
        </group>
      ))}
      <Fin m={finSee > 0.05 ? xray("#bcd4ec", 0.5 + 0.5 * (1 - q(finSee))) : paintedMetal(WHITE)} />
      {/* the tailplane a normal jet would have: a ghost */}
      {ghostTail > 0.02 && (
        <group position={[-5.0, 0.2, 0]} rotation-z={ghostTilt}>
          <mesh material={glow(ghostColor, ghostMax * q(ghostTail))}><boxGeometry args={[0.8, 0.04, 3.2]} /></mesh>
        </group>
      )}
      {/* the trim system: tanks, pumps and the belly pipe (shown as the skin goes see-through) */}
      {see > 0.05 && (
        <group>
          {tank(CONC.front[0], CONC.front[1], front, "front")}
          {tank(CONC.rear[0], CONC.rear[1], rear, "rear")}
          {[0, 1].map((i) => (
            <mesh key={i} position={[CONC.front[0] + 0.4 + i * 0.8, -R * 0.75, 0]} scale={pumpScale} material={frontPumps > 0.03 ? glow("#7fe6ff", 0.5 + 0.5 * q(frontPumps)) : steel("#8b929c")}><cylinderGeometry args={[0.07, 0.07, 0.12, 12]} /></mesh>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <mesh key={`r${i}`} position={[CONC.rear[0] + 0.15 + i * 0.27, rearPumpZ ? 0 : -R * 0.75, rearPumpZ]} scale={pumpScale} material={i < rearN ? glow("#7fe6ff", 0.95) : steel("#8b929c")}><cylinderGeometry args={[0.07, 0.07, 0.12, 12]} /></mesh>
          ))}
          <mesh position={[(pipeX0 + pipeX1) / 2, pipeY, 0]} rotation-z={Math.PI / 2} material={flow > 0.02 ? glow(CONC.colors.pipe, 0.35 + 0.3 * q(flow)) : steel("#9aa2ac")}><cylinderGeometry args={[0.035, 0.035, pipeX1 - pipeX0, 10]} /></mesh>
          {dots.map((x, i) => <mesh key={i} position={[x, pipeY, 0]} material={fuelM}><sphereGeometry args={[dotR, 10, 8]} /></mesh>)}
        </group>
      )}
      {/* the centre of lift: a blue arrow pushing up under the wing */}
      {lift > 0.02 && (
        <group position={[liftX, -R * 0.6 - 1.6 * q(lift) * markerScale, 0]} scale={markerScale}>
          <mesh position={[0, 0.55, 0]} material={onTop ? undefined : glow(CONC.colors.lift, 0.9)} renderOrder={onTop ? 20 : 0}>
            <cylinderGeometry args={[0.06, 0.06, 1.1, 12]} />
            {onTop ? <meshBasicMaterial color={CONC.colors.lift} toneMapped={false} depthTest={false} transparent opacity={0.95} /> : null}
          </mesh>
          <mesh position={[0, 1.22, 0]} material={onTop ? undefined : glow(CONC.colors.lift, 0.95)} renderOrder={onTop ? 20 : 0}>
            <coneGeometry args={[0.18, 0.36, 18]} />
            {onTop ? <meshBasicMaterial color={CONC.colors.lift} toneMapped={false} depthTest={false} transparent opacity={0.95} /> : null}
          </mesh>
        </group>
      )}
      {/* the balance point: an amber weight on the fuselage pressing down */}
      {cg > 0.02 && (
        <group position={[cgX, R + (0.4 + 0.6 * (1 - q(cg))) * markerScale, 0]} scale={markerScale}>
          <mesh material={onTop ? undefined : glow(CONC.colors.cg, 0.95)} renderOrder={onTop ? 21 : 0}>
            <sphereGeometry args={[0.2, 20, 16]} />
            {onTop ? <meshBasicMaterial color={CONC.colors.cg} toneMapped={false} depthTest={false} transparent opacity={0.97} /> : null}
          </mesh>
          <mesh position={[0, -0.3, 0]} rotation-z={Math.PI} material={onTop ? undefined : glow(CONC.colors.cg, 0.9)} renderOrder={onTop ? 21 : 0}>
            <coneGeometry args={[0.12, 0.22, 16]} />
            {onTop ? <meshBasicMaterial color={CONC.colors.cg} toneMapped={false} depthTest={false} transparent opacity={0.97} /> : null}
          </mesh>
        </group>
      )}
      {/* the shock cone off the nose */}
      {shock > 0.02 && (
        <mesh position={[CONC.nose - 2.4, 0, 0]} rotation-z={Math.PI / 2} material={xray("#cfe8ff", 0.5 + 0.5 * q(shock))}><coneGeometry args={[2.6 * q(shock), 4.8, 40, 1, true]} /></mesh>
      )}
      {/* drag streaks off the bent elevons */}
      {drag > 0.02 && [-1, 1].map((sd) => [0, 1, 2].map((i) => (
        <mesh key={`${sd}${i}`} position={[CONC.elevonX - 1.4 - ((f * 0.08 + i * 0.5) % 1.2), -R * 0.3 + 0.1 * i, sd * (0.6 + i * 0.68)]} material={glow(CONC.colors.drag, 0.4 + 0.5 * q(drag))}>
          <boxGeometry args={[1.8 * q(drag), 0.03, 0.03]} />
        </mesh>
      )))}
    </group>
  );
};

/** A cloud deck far below that streams backwards (toward -x) with `speed` (units a frame). `z0`/`zSpan` place the
 * deck's depth band, `span` its length, `size` the puffs' scale, `opacity` their density and `stretch` how drawn out they are along the flight (all optional). */
export const SkyDeck: React.FC<{ f: number; y?: number; speed?: number; n?: number; tint?: string; z0?: number; zSpan?: number; span?: number; size?: number; opacity?: number; stretch?: number }> = ({
  f, y = -22, speed = 0.4, n = 40, tint = "#f3dccb", z0 = -70, zSpan = 50, span = 140, size = 1, opacity = 0.85, stretch = 1,
}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: tint, roughness: 1, transparent: true, opacity }), [tint, opacity]);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12543.123;
        const fx = a - Math.floor(a), fz = b - Math.floor(b);
        const x = ((((fx * span - f * speed) % span) + span) % span) - span / 2;
        const s = (3 + 5 * fz) * size;
        return <mesh key={i} position={[x, y + fz * 2, z0 + fz * zSpan]} scale={[s * 1.8 * stretch, s * 0.5, s]} material={m}><sphereGeometry args={[1, 12, 8]} /></mesh>;
      })}
    </group>
  );
};

/** The flight engineer's fuel panel: a row of tank gauges (front / tail levels), a transfer switch that flips, and a
 * balance-point needle sweeping along an arc (`needle` 0 forward → 1 aft). Face toward +z, centre at the origin. */
export const EngineerPanel: React.FC<{ flip?: number; front?: number; rear?: number; needle?: number; lit?: number }> = ({ flip = 0, front = 1, rear = 0, needle = 0, lit = 0 }) => (
  <group>
    <mesh material={paintedMetal("#56606c")} {...sh}><BevelGeometry args={[3.2, 2.0, 0.2]} radius={0.05} /></mesh>
    {[front, rear].map((lv, i) => (
      <group key={i} position={[-1.0 + i * 0.9, 0.25, 0.11]}>
        <mesh rotation-x={Math.PI / 2} material={paintedMetal("#14181e")}><cylinderGeometry args={[0.34, 0.34, 0.03, 32]} /></mesh>
        <mesh position={[0, 0, 0.03]} rotation-z={Math.PI * 0.75 - Math.PI * 1.5 * q(lv, 20)}>
          <mesh position={[0, 0.14, 0]} material={glow("#ffb340", 0.95)}><boxGeometry args={[0.03, 0.28, 0.01]} /></mesh>
        </mesh>
      </group>
    ))}
    {/* balance needle */}
    <group position={[0.95, 0.25, 0.11]}>
      <mesh rotation-x={Math.PI / 2} material={paintedMetal("#14181e")}><cylinderGeometry args={[0.38, 0.38, 0.03, 32]} /></mesh>
      <group position={[0, 0, 0.03]} rotation-z={0.9 - 1.8 * q(needle, 20)}>
        <mesh position={[0, 0.16, 0]} material={glow("#ffcc4a", 0.95)}><boxGeometry args={[0.03, 0.32, 0.01]} /></mesh>
      </group>
    </group>
    {/* transfer switch */}
    <group position={[0, -0.6, 0.12]}>
      <mesh material={paintedMetal("#2a2f36")}><boxGeometry args={[0.5, 0.3, 0.04]} /></mesh>
      <group rotation-x={-0.6 + 1.2 * q(flip)}>
        <mesh position={[0, 0, 0.12]} rotation-x={Math.PI / 2} material={lit > 0.03 ? glow("#7fe6ff", 0.6 + 0.4 * q(lit)) : steel("#c5ccd4")}><cylinderGeometry args={[0.035, 0.035, 0.24, 10]} /></mesh>
      </group>
    </group>
    {Array.from({ length: 10 }, (_, i) => (
      <mesh key={i} position={[-1.35 + i * 0.3, -0.85, 0.11]} material={i % 3 === 0 ? glow("#59ff8a", 0.6) : paintedMetal("#1e232a")}><boxGeometry args={[0.12, 0.08, 0.02]} /></mesh>
    ))}
  </group>
);

/** A runway strip along x with edge lights and a centre line, at y = 0. */
export const ConcRunway: React.FC<{ len?: number; lights?: number }> = ({ len = 80, lights = 1 }) => (
  <group>
    <mesh rotation-x={-Math.PI / 2} material={concrete("#3a3d42", [2, 20])} receiveShadow><planeGeometry args={[len, 5]} /></mesh>
    {Array.from({ length: Math.floor(len / 3) }, (_, i) => (
      <React.Fragment key={i}>
        <mesh position={[-len / 2 + i * 3, 0.01, 0]} rotation-x={-Math.PI / 2} material={paintedMetal("#e8e8e8")}><planeGeometry args={[1.4, 0.12]} /></mesh>
        {[-2.6, 2.6].map((z) => <mesh key={z} position={[-len / 2 + i * 3, 0.06, z]} material={glow("#ffd28a", 0.5 + 0.5 * q(lights))}><sphereGeometry args={[0.07, 8, 6]} /></mesh>)}
      </React.Fragment>
    ))}
    <mesh position={[0, -0.02, 0]} rotation-x={-Math.PI / 2} material={rubber("#1f2a1c")}><planeGeometry args={[len, 40]} /></mesh>
  </group>
);

export const concordeTail: V3 = [-4.45, -0.05, 0];
