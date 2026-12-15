// Zipline (2026-12-15, for v-20261215-21, Zipline's Platform 2 home delivery): the hovering delivery drone and the
// droid it lowers on a tether, as Zipline's own Platform 2 material lays them out. `ZipDrone` (a white P2-style "Zip",
// nose toward +x, centre at the origin: a long fuselage, a straight high wing across z, two booms under the wing with a
// lift rotor at each end (four), a pusher propeller at the tail, a V-tail, the droid bay and winch under the belly;
// `lift` spins the lift rotors, `push` spins the pusher, `docked` shows the droid tucked in its bay, `winchLit` glows
// the winch, `lit` glows its edges), `ZipDroid` (the little droid, its top (the tether clip) at the origin, body hanging
// below: a white teardrop with a ducted fan on each side that steer it (`fans` spin, `thrust` -1..1 shows which side
// pushes with a jet), a tail fin (`fin` turns it), a belly door (`door` 0..1 opens) and the parcel inside (`bag` 0..1
// drops it out), `lit`), `Tether` (the line from the drone's winch to the droid: `top`/`bottom` points, `lit`,
// `sway` bows it), `ZIP_TETHER_TOP` / `zipTetherTop()` (the winch under the belly in drone space), `ParcelBag`
// (a paper delivery bag, `tag` shows a tag for a FigLabel3D), `House3D` (a two-storey suburban house, front toward +z:
// walls, a gable roof, windows that glow with `lights`, a door, a front step with a doormat at `HOUSE.mat`), `Suburb`
// (a street of houses, lawns, trees and kerbs from a seed, the hero house at the origin), `ZipDock` (a dock arm off a
// shop's wall where the drone parks and charges, a loading port and a status screen for a FigLabel3D: `lit`, `charge`),
// `HeightRuler` (a tall graduated pole that draws on from the ground with `k`), `WindStreaks` (air streaks blowing past
// along +x, `k`, `t`), `ZIP_SKY` (a clear evening sky backdrop). Units: metres-ish, the drone about 3.4 m across the
// wing. Pure functions of their props (drive them from the frame): no clocks, no Math.random. Figures come in as props
// from `params.fig`; nothing here types one. Illustrations, not to scale.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd, TECH, type V3 } from "./core";
import { glow, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { brushedAluminium, concrete, glass, paintedMetal, plastic, rubber, screen, steel } from "./materials";
import { Tree } from "./daylight/models";
import { punch } from "./Turbofan";
import { CraneRod } from "./SkyCrane";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const qz = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;

/** A clear evening sky over the suburb, for <Stage3D backdrop>. */
export const ZIP_SKY = { top: "#1d3b6e", bottom: "#f2c79a", glow: "rgba(255,226,190,0.14)" };

const BB: React.FC<{ args: V3; radius?: number; position?: V3; rotation?: V3; material: THREE.Material }> = ({ args, radius, material, position, rotation }) => (
  <mesh position={position} rotation={rotation} material={material} {...sh}>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);

// ------------------------------------------------------------------------------------------------ the drone

export const ZIP = { L: 2.3, span: 3.4, boomZ: 0.95, boomX: [1.05, -1.05], rotorR: 0.46, wingX: 0.1, bellyY: -0.26 };
/** The winch under the belly, in drone space: where the tether leaves. */
export const ZIP_TETHER_TOP: V3 = [0.05, -0.36, 0];
export const zipTetherTop = (at: V3): V3 => [at[0] + ZIP_TETHER_TOP[0], at[1] + ZIP_TETHER_TOP[1], at[2] + ZIP_TETHER_TOP[2]];

const Rotor: React.FC<{ at: V3; r: number; angle: number; blur: number; axis?: "y" | "x" }> = ({ at, r, angle, blur, axis = "y" }) => {
  const blade = paintedMetal("#2b2e35");
  return (
    <group position={at} rotation-z={axis === "x" ? Math.PI / 2 : 0}>
      <mesh material={paintedMetal("#3a3d44")} {...sh}><cylinderGeometry args={[0.06, 0.07, 0.12, 14]} /></mesh>
      <group rotation-y={angle} position={[0, 0.07, 0]}>
        {[0, 1].map((i) => (
          <mesh key={i} rotation-y={i * Math.PI} position={[r * 0.5 * (i ? -1 : 1), 0, 0]} rotation-x={0.12} material={blade} castShadow>
            <boxGeometry args={[r, 0.012, 0.075]} />
          </mesh>
        ))}
      </group>
      {blur > 0.02 && (
        <mesh position={[0, 0.07, 0]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[r, 40]} />
          <meshBasicMaterial color="#cfd6e2" transparent opacity={0.16 * qz(blur)} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};

export type ZipDroneProps = {
  f?: number; hit?: number | number[]; lift?: number; push?: number; docked?: number; winchLit?: number; lit?: number;
  /** 0..1: draws the drone as a see-through cyan "what if" ghost (its body x-rayed, the rotors still turning). */
  ghost?: number;
};

/** A white Platform 2-style delivery drone, nose toward +x, centre at the origin. */
export const ZipDrone: React.FC<ZipDroneProps> = ({ f = 0, hit, lift = 1, push = 0, docked = 0, winchLit = 0, lit = 0, ghost = 0 }) => {
  const see = ghost > 0.05 ? xray(TECH.cyan, 0.25 + 0.45 * qz(ghost)) : null;
  const white = see ?? plastic("#f3f4f6", true);
  const grey = see ?? paintedMetal("#c9ccd2");
  const dark = see ?? paintedMetal("#2d3038");
  const k = 1 + 0.05 * punch(f, hit);
  const L = ZIP.L;
  return (
    <group scale={k}>
      {/* fuselage: a long rounded body, nose cone, tail boom */}
      <mesh rotation-z={Math.PI / 2} material={white} {...sh}><capsuleGeometry args={[0.26, L * 0.62, 10, 24]} /></mesh>
      <mesh position={[L * 0.5, 0, 0]} rotation-z={-Math.PI / 2} material={white} {...sh}><coneGeometry args={[0.26, 0.42, 24]} /></mesh>
      <mesh position={[-L * 0.48, 0.04, 0]} rotation-z={Math.PI / 2} material={white} {...sh}><cylinderGeometry args={[0.1, 0.2, 0.6, 18]} /></mesh>
      {/* a dark sensor window on the nose and a blue stripe */}
      <mesh position={[L * 0.47, 0.06, 0]} rotation-z={-0.5} material={see ?? glass("#23324a", { opacity: 0.9 })}><sphereGeometry args={[0.13, 18, 12]} /></mesh>
      <BB args={[L * 0.7, 0.05, 0.54]} radius={0.02} position={[0, -0.02, 0]} material={see ?? paintedMetal("#2f6fd0")} />
      {/* the high straight wing */}
      <BB args={[0.5, 0.06, ZIP.span]} radius={0.03} position={[ZIP.wingX, 0.3, 0]} material={white} />
      <BB args={[0.12, 0.05, ZIP.span * 0.98]} radius={0.02} position={[ZIP.wingX - 0.26, 0.29, 0]} material={grey} />
      <mesh position={[ZIP.wingX, 0.15, 0]} material={white}><boxGeometry args={[0.34, 0.24, 0.3]} /></mesh>
      {/* two booms under the wing, a lift rotor on each end */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0.2, s * ZIP.boomZ]}>
          <mesh rotation-z={Math.PI / 2} material={white} {...sh}><capsuleGeometry args={[0.06, 2.3, 6, 12]} /></mesh>
          {ZIP.boomX.map((x, i) => (
            <Rotor key={i} at={[x, 0.08, 0]} r={ZIP.rotorR} angle={f * 0.9 * lift + i * 1.3 + s} blur={lift} />
          ))}
        </group>
      ))}
      {/* V-tail and the pusher propeller */}
      {[-1, 1].map((s) => (
        <BB key={s} args={[0.36, 0.04, 0.6]} radius={0.015} position={[-L * 0.62, 0.22, s * 0.2]} rotation={[s * 0.75, 0, 0]} material={white} />
      ))}
      <Rotor at={[-L * 0.8, 0.04, 0]} r={0.36} angle={f * 0.8 * push} blur={push} axis="x" />
      {/* the droid bay and winch under the belly */}
      <BB args={[0.62, 0.1, 0.42]} radius={0.03} position={[0.05, ZIP.bellyY, 0]} material={dark} />
      <mesh position={[0.05, ZIP.bellyY - 0.08, 0]} rotation-x={Math.PI / 2} material={winchLit > 0.02 ? glow("#7fe6ff", qz(winchLit)) : steel()}>
        <torusGeometry args={[0.08, 0.025, 8, 20]} />
      </mesh>
      {docked > 0.02 && !see && (
        <group position={[0.05, ZIP.bellyY - 0.06, 0]} rotation-z={Math.PI / 2} scale={0.95}>
          <ZipDroid f={f} fans={0} bag={1} />
        </group>
      )}
      {/* nav lights */}
      <mesh position={[ZIP.wingX, 0.3, ZIP.span / 2]} material={glow("#ff5a5a")}><sphereGeometry args={[0.04, 8, 8]} /></mesh>
      <mesh position={[ZIP.wingX, 0.3, -ZIP.span / 2]} material={glow("#5aff8a")}><sphereGeometry args={[0.04, 8, 8]} /></mesh>
      {lit > 0.02 && (
        <mesh rotation-z={Math.PI / 2} scale={1.06}>
          <capsuleGeometry args={[0.26, L * 0.62, 6, 16]} />
          <meshBasicMaterial color="#7fe6ff" transparent opacity={0.22 * qz(lit)} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

// ------------------------------------------------------------------------------------------------ the droid

export const DROID = { h: 0.78, r: 0.2, fanZ: 0.27 };

export type ZipDroidProps = {
  f?: number; hit?: number | number[]; fans?: number; thrust?: number; fin?: number; door?: number; bag?: number; lit?: number; spin?: number;
};

/** The droid: its top (the tether clip) at the origin, the body hanging below it, nose down. */
export const ZipDroid: React.FC<ZipDroidProps> = ({ f = 0, hit, fans = 1, thrust = 0, fin = 0, door = 0, bag = 1, lit = 0, spin = 0 }) => {
  const white = plastic("#f5f6f8", true);
  const dark = paintedMetal("#2b2f37");
  const k = 1 + 0.08 * punch(f, hit);
  const H = DROID.h, R = DROID.r;
  const dOpen = qz(door);
  return (
    <group scale={k} rotation-y={spin}>
      {/* clip and neck */}
      <mesh position={[0, -0.04, 0]} rotation-x={Math.PI / 2} material={steel()}><torusGeometry args={[0.04, 0.012, 8, 16]} /></mesh>
      <mesh position={[0, -0.1, 0]} material={dark}><cylinderGeometry args={[0.05, 0.08, 0.1, 14]} /></mesh>
      {/* the body: a rounded top, a tapering bottom */}
      <mesh position={[0, -0.24, 0]} material={white} {...sh}><sphereGeometry args={[R, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh position={[0, -0.24 - (H - 0.3) / 2, 0]} material={white} {...sh}><cylinderGeometry args={[R, R * 0.62, H - 0.3, 28]} /></mesh>
      <mesh position={[0, -0.24, 0]} material={paintedMetal("#2f6fd0")}><cylinderGeometry args={[R * 1.01, R * 1.01, 0.05, 28]} /></mesh>
      {/* the belly door: two flaps swinging open */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * R * 0.6, -H + 0.06, 0]} rotation-z={s * dOpen * 1.3}>
          <mesh position={[-s * R * 0.3, 0, 0]} material={white}><boxGeometry args={[R * 0.6, 0.03, R * 1.1]} /></mesh>
        </group>
      ))}
      {/* the parcel inside, dropping out of the door */}
      {bag > 0.02 && dOpen < 0.98 && (
        <group position={[0, -H * 0.55, 0]} scale={0.9}><ParcelBag /></group>
      )}
      {/* a ducted fan each side: they push it sideways */}
      {[-1, 1].map((s) => {
        const on = s > 0 ? c01(thrust) : c01(-thrust);
        return (
          <group key={s} position={[0, -0.42, s * DROID.fanZ]}>
            <mesh rotation-x={Math.PI / 2} material={dark} {...sh}><torusGeometry args={[0.1, 0.03, 10, 24]} /></mesh>
            <group rotation-z={0} rotation-x={Math.PI / 2}>
              <group rotation-y={f * 1.4 * fans + s}>
                {[0, 1, 2].map((i) => (
                  <mesh key={i} rotation-y={(i * Math.PI * 2) / 3} position={[0, 0, 0]} material={paintedMetal("#9aa1ad")}>
                    <boxGeometry args={[0.17, 0.01, 0.04]} />
                  </mesh>
                ))}
              </group>
            </group>
            {on > 0.05 && (
              <mesh position={[0, 0, s * (0.12 + 0.22 * on)]} rotation-x={s * Math.PI / 2}>
                <coneGeometry args={[0.08, 0.44 * on, 14, 1, true]} />
                <meshBasicMaterial color="#9fe9ff" transparent opacity={0.35 * qz(on)} depthWrite={false} side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
        );
      })}
      {/* the tail fin that steers it */}
      <group position={[-R * 0.9, -0.5, 0]} rotation-y={fin}>
        <BB args={[0.22, 0.3, 0.03]} radius={0.01} position={[-0.08, 0, 0]} material={paintedMetal("#2f6fd0")} />
      </group>
      {lit > 0.02 && (
        <mesh position={[0, -0.42, 0]} scale={[1.12, 1.05, 1.12]}>
          <cylinderGeometry args={[R, R * 0.7, H - 0.2, 24]} />
          <meshBasicMaterial color="#7fe6ff" transparent opacity={0.22 * qz(lit)} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

/** A paper delivery bag with its handles folded, centre at the origin. */
export const ParcelBag: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={s}>
    <BB args={[0.22, 0.26, 0.16]} radius={0.015} material={plastic("#c99a62")} />
    <BB args={[0.23, 0.03, 0.17]} radius={0.01} position={[0, 0.12, 0]} material={plastic("#a77a46")} />
    <mesh position={[0, 0.02, 0.082]} material={plastic("#f4f1ea")}><planeGeometry args={[0.12, 0.08]} /></mesh>
  </group>
);

// ------------------------------------------------------------------------------------------------ the tether

/** The tether from the winch (`top`) to the droid's clip (`bottom`); `sway` bows it sideways. */
export const Tether: React.FC<{ top: V3; bottom: V3; lit?: number; sway?: number; segs?: number }> = ({ top, bottom, lit = 0, sway = 0, segs = 10 }) => {
  const m = lit > 0.02 ? glow("#8ff0ff", 0.6 + 0.4 * qz(lit)) : paintedMetal("#e9ecf1");
  const pts: V3[] = Array.from({ length: segs + 1 }, (_, i) => {
    const u = i / segs;
    const bow = Math.sin(u * Math.PI) * sway;
    return [top[0] + (bottom[0] - top[0]) * u + bow, top[1] + (bottom[1] - top[1]) * u, top[2] + (bottom[2] - top[2]) * u];
  });
  const r = 0.018 + 0.012 * qz(lit);
  return (
    <group>
      {pts.slice(1).map((p, i) => <CraneRod key={i} a={pts[i]!} b={p} r={r} material={m} cast={false} />)}
    </group>
  );
};

// ------------------------------------------------------------------------------------------------ the street

export const HOUSE = { w: 6, d: 5, h: 5.2, mat: [0.6, 0.02, 3.4] as V3, step: [0.6, 0.12, 2.9] as V3 };

/** A two-storey suburban house, front toward +z, centred on the origin at ground level; the doormat at HOUSE.mat. */
export const House3D: React.FC<{ wall?: string; roof?: string; lights?: number; matLit?: number; matHit?: number; f?: number }> = ({ wall = "#e9dfcf", roof = "#5a4a44", lights = 0, matLit = 0, matHit, f = 0 }) => {
  const W = HOUSE.w, D = HOUSE.d, H = HOUSE.h;
  const win = lights > 0.05 ? glow("#ffd99a", 0.5 + 0.5 * qz(lights)) : glass("#33465f", { opacity: 0.95 });
  const roofGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-W / 2 - 0.35, 0); s.lineTo(W / 2 + 0.35, 0); s.lineTo(0, 2.2); s.lineTo(-W / 2 - 0.35, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: D + 0.7, bevelEnabled: false });
    g.translate(0, 0, -(D + 0.7) / 2);
    return g;
  }, [W, D]);
  const matK = 1 + 0.12 * punch(f, matHit);
  return (
    <group>
      <BB args={[W, H, D]} radius={0.06} position={[0, H / 2, 0]} material={paintedMetal(wall)} />
      <mesh geometry={roofGeo} position={[0, H, 0]} material={paintedMetal(roof)} {...sh} />
      {/* windows: two up, one down beside the door */}
      {[[-1.6, 3.8], [1.6, 3.8], [-1.6, 1.5], [1.6, 1.5]].map(([x, y], i) => (
        <group key={i} position={[x!, y!, D / 2 + 0.02]}>
          <mesh material={paintedMetal("#f7f4ee")}><boxGeometry args={[1.25, 1.15, 0.06]} /></mesh>
          <mesh position={[0, 0, 0.04]} material={win}><planeGeometry args={[1.05, 0.95]} /></mesh>
        </group>
      ))}
      <mesh position={[0.0, 1.05, D / 2 + 0.03]} material={paintedMetal("#3d5a7a")}><boxGeometry args={[1.0, 2.1, 0.08]} /></mesh>
      <mesh position={[0.32, 1.05, D / 2 + 0.09]} material={brushedAluminium("#d8c27a")}><sphereGeometry args={[0.05, 10, 8]} /></mesh>
      {/* the front step and the doormat */}
      <BB args={[2.0, 0.24, 0.9]} radius={0.03} position={[0, 0.12, D / 2 + 0.45]} material={concrete("#cfc9bd")} />
      <group position={[0, 0.25, D / 2 + 0.5]} scale={[matK, 1, matK]}>
        <BB args={[1.1, 0.04, 0.65]} radius={0.015} material={rubber("#5a3f2a")} />
        {matLit > 0.02 && (
          <mesh position={[0, 0.04, 0]} rotation-x={-Math.PI / 2}><ringGeometry args={[0.5, 0.62, 40]} /><meshBasicMaterial color="#7fe6ff" transparent opacity={0.8 * qz(matLit)} depthWrite={false} /></mesh>
        )}
      </group>
      {/* the path down the lawn */}
      <mesh position={[0, 0.015, D / 2 + 3.4]} rotation-x={-Math.PI / 2} receiveShadow material={concrete("#d6d0c4")}><planeGeometry args={[1.2, 5.2]} /></mesh>
    </group>
  );
};
/** The doormat's world point for a house at `at`. */
export const houseMat = (at: V3): V3 => [at[0], at[1] + 0.3, at[2] + HOUSE.d / 2 + 0.5];

/** A street of houses, lawns and trees; the hero house at the origin facing +z, the road along x in front. */
export const Suburb: React.FC<{ seed?: string; lights?: number; matLit?: number; matHit?: number; f?: number; n?: number }> = ({ seed = "zip", lights = 0, matLit = 0, matHit, f = 0, n = 4 }) => {
  const walls = ["#e9dfcf", "#d9e2e8", "#efe6d6", "#e4d6c7", "#dfe6da"];
  const roofs = ["#5a4a44", "#46505c", "#6b4f3c", "#3f4752"];
  const lawn = useMemo(() => plastic("#6f9a52"), []);
  const xs = Array.from({ length: n * 2 + 1 }, (_, i) => (i - n) * 11);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow material={lawn}><planeGeometry args={[260, 260]} /></mesh>
      {/* the road and kerbs */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 11]} receiveShadow material={concrete("#55585e")}><planeGeometry args={[260, 6]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} rotation-x={-Math.PI / 2} position={[0, 0.02, 11 + s * 3.2]} material={concrete("#c9c4ba")}><planeGeometry args={[260, 0.5]} /></mesh>)}
      {Array.from({ length: 14 }, (_, i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[-65 + i * 10, 0.02, 11]} material={plastic("#f2efe6")}><planeGeometry args={[3, 0.18]} /></mesh>)}
      {/* this side of the street: the hero house in the middle */}
      {xs.map((x, i) => (
        <group key={`a${i}`} position={[x, 0, 0]}>
          <House3D wall={x === 0 ? "#f1e6d2" : walls[i % walls.length]} roof={roofs[i % roofs.length]} lights={x === 0 ? lights : lights * (rnd(seed, i) > 0.5 ? 1 : 0)} matLit={x === 0 ? matLit : 0} matHit={x === 0 ? matHit : undefined} f={f} />
        </group>
      ))}
      {/* across the street, facing back */}
      {xs.map((x, i) => (
        <group key={`b${i}`} position={[x + 5, 0, 24]} rotation-y={Math.PI}>
          <House3D wall={walls[(i + 2) % walls.length]} roof={roofs[(i + 1) % roofs.length]} lights={lights * (rnd(seed, i + 40) > 0.4 ? 1 : 0)} />
        </group>
      ))}
      {/* trees between the houses */}
      {xs.map((x, i) => <Tree key={`t${i}`} at={[x + 5.5, 0, -1 + rnd(seed, i + 70) * 2]} s={0.95 + rnd(seed, i + 90) * 0.3} seed={`${seed}t${i}`} />)}
      {xs.map((x, i) => <Tree key={`u${i}`} at={[x + 0.5, 0, 26.5 + rnd(seed, i + 110)]} s={0.9 + rnd(seed, i + 130) * 0.3} seed={`${seed}u${i}`} />)}
    </group>
  );
};

// ------------------------------------------------------------------------------------------------ the dock

/** A dock arm off a shop's back wall where the drone parks and charges; the parked drone sits at ZIP_DOCK.park. */
export const ZIP_DOCK = { park: [2.6, 4.4, 0] as V3, screen: [0.15, 2.4, 1.3] as V3 };
export const ZipDock: React.FC<{ lit?: number; charge?: number; f?: number; hit?: number | number[] }> = ({ lit = 0, charge = 0, f = 0, hit }) => {
  const k = 1 + 0.04 * punch(f, hit);
  return (
    <group scale={k}>
      {/* the shop's back wall with a loading hatch */}
      <BB args={[0.6, 7, 9]} radius={0.05} position={[-0.3, 3.5, 0]} material={paintedMetal("#8d949e")} />
      <BB args={[0.08, 1.1, 1.0]} radius={0.02} position={[0.02, 3.9, 0]} material={paintedMetal("#3b4250")} />
      {/* the arm and its parking cradle */}
      <BB args={[3.2, 0.22, 0.5]} radius={0.04} position={[1.6, 3.9, 0]} material={paintedMetal("#e6e8ec")} />
      <BB args={[0.9, 0.12, 0.9]} radius={0.03} position={[2.6, 3.95, 0]} material={paintedMetal("#2d3038")} />
      <mesh position={[2.6, 4.03, 0]} rotation-x={-Math.PI / 2} material={glow(lit > 0.02 ? "#7fe6ff" : "#2f6fd0", 0.5 + 0.5 * qz(lit))}>
        <ringGeometry args={[0.3, 0.38, 32]} />
      </mesh>
      <CraneRod a={[0.05, 2.6, 0]} b={[2.4, 3.8, 0]} r={0.05} material={steel()} />
      {/* the status screen on the wall */}
      <group position={ZIP_DOCK.screen}>
        <mesh material={paintedMetal("#1d2129")}><boxGeometry args={[0.08, 1.5, 2.2]} /></mesh>
        <mesh position={[0.05, 0, 0]} rotation-y={Math.PI / 2} material={screen("#0f2a4a", 0.5)}><planeGeometry args={[2.0, 1.3]} /></mesh>
        <mesh position={[0.06, -0.55, -0.8 + 0.8 * qz(charge)]} rotation-y={Math.PI / 2} material={glow("#5aff8a", 0.8)}><planeGeometry args={[Math.max(0.02, 1.6 * qz(charge)), 0.1]} /></mesh>
      </group>
      {/* tarmac at its foot */}
      <mesh rotation-x={-Math.PI / 2} position={[2, 0.01, 0]} receiveShadow material={concrete("#6a6d72")}><planeGeometry args={[14, 12]} /></mesh>
    </group>
  );
};

// ------------------------------------------------------------------------------------------------ helpers

/** A tall graduated pole that draws on from its foot with `k` (0..1). */
export const HeightRuler: React.FC<{ at: V3; h: number; k?: number; lit?: number }> = ({ at, h, k = 1, lit = 0 }) => {
  const kk = qz(k, 20);
  if (kk <= 0) return null;
  const n = 10;
  const m = glow(lit > 0.02 ? "#9ff3ff" : "#5fd0ff", 0.55 + 0.45 * qz(lit));
  return (
    <group position={at}>
      <mesh position={[0, (h * kk) / 2, 0]} material={m}><boxGeometry args={[0.08, h * kk, 0.08]} /></mesh>
      {Array.from({ length: n + 1 }, (_, i) => (i / n <= kk ? (
        <mesh key={i} position={[0.22, (h * i) / n, 0]} material={m}><boxGeometry args={[i % 5 === 0 ? 0.6 : 0.35, 0.05, 0.05]} /></mesh>
      ) : null))}
    </group>
  );
};

/** Air streaks blowing along +x through a box around `at` (k 0..1). */
export const WindStreaks: React.FC<{ at: V3; t: number; k?: number; size?: V3; n?: number; seed?: string }> = ({ at, t, k = 1, size = [8, 6, 4], n = 26, seed = "wind" }) => {
  if (k <= 0.02) return null;
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const sp = 0.06 + rnd(seed, i) * 0.06;
        const u = ((rnd(seed, i + 50) + t * sp / size[0]) % 1);
        const x = -size[0] / 2 + u * size[0];
        const y = (rnd(seed, i + 100) - 0.5) * size[1];
        const z = (rnd(seed, i + 150) - 0.5) * size[2];
        const fade = Math.sin(u * Math.PI);
        return (
          <mesh key={i} position={[x, y, z]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.012, 0.012, 0.9 + rnd(seed, i + 200) * 0.8, 5]} />
            <meshBasicMaterial color="#eef6ff" transparent opacity={0.55 * qz(k) * qz(fade, 6)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};
