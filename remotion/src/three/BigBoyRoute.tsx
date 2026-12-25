// Big Boy's route and steam pipe (2026-12-25, for v-20261225-21; additive to BigBoy.tsx, which it only reads).
//   `ROUTE`, `RouteSeg`   a line made of straights and arcs (a straight into a right-hand curve, a reverse curve, a straight)
//   `routePose`, `routePoint`  a point / heading on it at arc length s (the same conventions as BigBoy's `trackPose`)
//   `bigBoyOnRoute`       `bigBoyOnTrack` on such a line: the front engine swings as it runs from a straight into a curve
//   `RouteTrack`          the rails of every segment (BigBoy's `CurvedTrack` per segment)
//   `Follow`              holds a placed locomotive still at the origin and moves the world under it (a tracking shot)
//   `pipeEnds`, `SteamPipe`  the steam pipe from the boiler to a front cylinder: a ball joint on the boiler end, a slip
//                         sleeve on the cylinder end; or `rigid`, a straight pipe that bends and cracks as the engine swings
//   `ShoulderGhost`       a glass ball-and-socket shoulder (ball at the origin), for the comparison
//   `Rod`                 a cylinder between two points
// Metres, the locomotive's frame (nose +x, rails on y = 0). Pure functions of their props. An illustration, not to scale:
// the steam pipe's run is drawn for clarity (Union Pacific: the front engine swivels, so its steam line has a ball joint,
// a spherical two-piece casting that stays steam-tight).
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd, type V3 } from "./core";
import { glow, mat } from "./Proc";
import { chrome, glass, steel } from "./materials";
import { BB, CurvedTrack, type BigBoyPlace } from "./BigBoy";

// ---- the route --------------------------------------------------------------------------------------------------

/** One piece of line: `len` metres, an arc of radius `R` bending toward +z (`side` 1) or -z (-1); R 0 is straight. */
export type RouteSeg = { len: number; R: number; side?: 1 | -1 };
export type Route = { start: number; segs: RouteSeg[] };

/** The video's line: a straight to s = 0, a right-hand curve, a reverse curve, a straight. The radius is tightened
 * (Big Boy's real minimum is about 88 m) so the swing reads on a phone: tag it. */
export const ROUTE: Route = { start: -80, segs: [{ len: 80, R: 0 }, { len: 34, R: 34, side: 1 }, { len: 34, R: 34, side: -1 }, { len: 120, R: 0 }] };

type Pose = { x: number; z: number; yaw: number };
const rot = (x: number, z: number, yaw: number): [number, number] => [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)];
const unrot = (dx: number, dz: number, yaw: number): [number, number] => [dx * Math.cos(yaw) - dz * Math.sin(yaw), dx * Math.sin(yaw) + dz * Math.cos(yaw)];
const yawOf = (dx: number, dz: number) => Math.atan2(-dz, dx);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

function segPose(u: number, seg: RouteSeg): Pose {
  if (!seg.R) return { x: u, z: 0, yaw: 0 };
  const sd = seg.side ?? 1, a = u / seg.R;
  return { x: seg.R * Math.sin(a), z: sd * seg.R * (1 - Math.cos(a)), yaw: -sd * a };
}

/** The start pose of each segment (memoised per route object). */
const starts = new WeakMap<Route, { s: number; p: Pose }[]>();
function segStarts(route: Route) {
  let hit = starts.get(route);
  if (hit) return hit;
  hit = [];
  let p: Pose = { x: 0, z: 0, yaw: 0 }, s = route.start;
  for (const seg of route.segs) {
    hit.push({ s, p });
    const e = segPose(seg.len, seg);
    const [dx, dz] = rot(e.x, e.z, p.yaw);
    p = { x: p.x + dx, z: p.z + dz, yaw: p.yaw + e.yaw };
    s += seg.len;
  }
  hit.push({ s, p });
  starts.set(route, hit);
  return hit;
}

/** A point on the line's centre at arc length s (before the start or past the end it runs straight on). The first
 * segment starts at the origin heading +x, at s = route.start. */
export function routePose(s: number, route: Route = ROUTE): Pose {
  const st = segStarts(route);
  let i = 0;
  while (i < route.segs.length - 1 && s >= st[i + 1]!.s) i++;
  const seg = route.segs[i]!;
  const u = s - st[i]!.s;
  const b = st[i]!.p;
  const l = u < 0 || u > seg.len ? (u < 0 ? { x: u, z: 0, yaw: 0 } : (() => {
    const e = segPose(seg.len, seg);
    const [dx, dz] = rot(u - seg.len, 0, e.yaw);
    return { x: e.x + dx, z: e.z + dz, yaw: e.yaw };
  })()) : segPose(u, seg);
  const [dx, dz] = rot(l.x, l.z, b.yaw);
  return { x: b.x + dx, z: b.z + dz, yaw: b.yaw + l.yaw };
}

/** A world point at arc length s, `lat` metres across the line (toward its own +z), `y` up. */
export function routePoint(s: number, lat = 0, y = 0, route: Route = ROUTE): V3 {
  const p = routePose(s, route);
  return [p.x + lat * Math.sin(p.yaw), y, p.z + lat * Math.cos(p.yaw)];
}

function along(route: Route, from: number, X: [number, number], d: number, dir: 1 | -1): number {
  const dist = (s: number) => {
    const p = routePose(s, route);
    return Math.hypot(p.x - X[0], p.z - X[1]);
  };
  let lo = from, hi = from + dir * (d + 4);
  for (let i = 0; i < 48; i++) {
    const m = (lo + hi) / 2;
    if (dist(m) < d) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

/** Where the locomotive stands with its rear driver set's centre at arc length s on `route` (as BigBoy's
 * `bigBoyOnTrack`, on a line of straights and arcs): spread it onto `BigBoy`. */
export function bigBoyOnRoute(s: number, route: Route = ROUTE): BigBoyPlace {
  const P = routePose(s, route);
  const y0 = P.yaw;
  const h = rot(BB.hinge, 0, y0);
  const H: [number, number] = [P.x + h[0], P.z + h[1]];
  const sF = along(route, s + BB.hinge, H, BB.frontC, 1);
  const F = routePose(sF, route);
  const yF = yawOf(F.x - H[0], F.z - H[1]);
  const sL = along(route, sF, [F.x, F.z], BB.lead.pivot - BB.frontC, 1);
  const L = routePose(sL, route);
  const lLoc = unrot(L.x - H[0], L.z - H[1], yF);
  const sT = along(route, s, [P.x, P.z], -BB.trail.pivot, -1);
  const T = routePose(sT, route);
  const tLoc = unrot(T.x - P.x, T.z - P.z, y0);
  const d = rot(BB.drawbar, 0, y0);
  const D: [number, number] = [P.x + d[0], P.z + d[1]];
  const sR = along(route, s + BB.drawbar, D, BB.drawbar - BB.tender.rearT, -1);
  const Rt = routePose(sR, route);
  const yT = yawOf(D[0] - Rt.x, D[1] - Rt.z);
  return {
    position: [P.x, 0, P.z], rotation: [0, y0, 0], swing: wrap(yF - y0), lead: wrap(L.yaw - yF), leadShift: lLoc[1],
    trail: wrap(T.yaw - y0), trailShift: tLoc[1], tenderYaw: wrap(yT - y0), wheelTurn: s / BB.R,
  };
}

/** The rails, ties and ballast of every segment (`glow(i)` 0..1 lights segment i's rails). */
export const RouteTrack: React.FC<{ route?: Route; glowSeg?: (i: number) => number; ballast?: boolean }> = ({ route = ROUTE, glowSeg, ballast = true }) => {
  const st = segStarts(route);
  return (
    <group>
      {route.segs.map((seg, i) => (
        <group key={i} position={[st[i]!.p.x, 0, st[i]!.p.z]} rotation-y={st[i]!.p.yaw}>
          <CurvedTrack radius={seg.R || 0} side={seg.side ?? 1} from={0} to={seg.len} ballast={ballast} glowRails={glowSeg ? glowSeg(i) : 0} />
        </group>
      ))}
    </group>
  );
};

/** Holds the locomotive placed at `place` still at the origin, its rear engine pointing +x, and moves everything
 * else (the children: the world, the track, the locomotive itself at `place`) under it. */
export const Follow: React.FC<{ place: BigBoyPlace; children: React.ReactNode }> = ({ place, children }) => (
  <group rotation-y={-place.rotation[1]}>
    <group position={[-place.position[0], 0, -place.position[2]]}>{children}</group>
  </group>
);

// ---- the steam pipe -----------------------------------------------------------------------------------------------

/** A cylinder between two points. */
export const Rod: React.FC<{ a: V3; b: V3; r: number; material: THREE.Material; seg?: number; cast?: boolean }> = ({ a, b, r, material, seg = 18, cast = true }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const qt = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return (
    <mesh position={mid} quaternion={qt} material={material} castShadow={cast} receiveShadow>
      <cylinderGeometry args={[r, r, Math.max(0.001, len), seg]} />
    </mesh>
  );
};

/** The front frame point (x, y, z) in the locomotive's frame for a swing (BigBoy's convention: about the hinge). */
const onFront = (p: V3, swing: number): V3 => {
  const c = Math.cos(swing), s = Math.sin(swing);
  return [BB.hinge + p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
};

/** The pipe's ends on `side` (1 = +z): `ball` on the boiler's flank (rear group, fixed), `chest` on the top of the
 * front cylinder's steam chest (front frame, moves with `swing`), `stub` where it leaves the boiler. */
export function pipeEnds(swing: number, side: 1 | -1 = 1): { stub: V3; ball: V3; chest: V3; chest0: V3; nozzle: V3 } {
  // over the running board (y 2.0, out to |z| 1.66) and clear of its outer edge on the way down to the chest
  const ball: V3 = [11.2, 2.35, side * 1.6];
  const stub: V3 = [11.2, 2.55, side * 0.95];
  const local: V3 = [BB.frontCylX - 0.35, 1.86, side * 1.75];
  const nozzle: V3 = [BB.frontCylX - 0.35, 1.8, side * 1.25];
  return { stub, ball, chest: onFront(local, swing), chest0: onFront(local, 0), nozzle: onFront(nozzle, swing) };
}

export type SteamPipeProps = {
  swing: number;
  side?: 1 | -1;
  /** 0..1 the pipe draws in from the boiler */
  draw?: number;
  /** 0..1 steam glows along it, `f` moves the steam */
  flow?: number;
  f?: number;
  /** 0..1 the ball joint glows green */
  ball?: number;
  /** 0..1 the socket turns to glass so the ball shows turning inside */
  open?: number;
  /** a straight rigid pipe to where the chest was at swing 0; `crack` 0..1 bends, breaks and blows steam red */
  rigid?: boolean;
  crack?: number;
  /** 0..1 the whole pipe fades */
  opacity?: number;
};

const PIPE_R = 0.11;
const BALL_R = 0.22;

/** Steam dots running from `a` to `b`. */
const Steam: React.FC<{ pts: V3[]; f: number; k: number; color: string; n?: number }> = ({ pts, f, k, color, n = 14 }) => {
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1], p[2] - pts[i]![2]));
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  const at = (u: number): V3 => {
    let d = u * total;
    for (let i = 0; i < lens.length; i++) {
      if (d <= lens[i]! || i === lens.length - 1) {
        const t = Math.min(1, d / (lens[i]! || 1));
        const a = pts[i]!, b = pts[i + 1]!;
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      }
      d -= lens[i]!;
    }
    return pts[pts.length - 1]!;
  };
  const m = glow(color, 1);
  if (k <= 0.02) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = (((i / n + f * 0.022) % 1) + 1) % 1;
        if (u > k) return null;
        const p = at(u);
        return (
          <mesh key={i} position={p} material={m}>
            <sphereGeometry args={[0.05 + 0.02 * rnd("bbsteam", i), 10, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** The steam pipe from the boiler to the front cylinder on one side. With `rigid` it is one straight pipe; otherwise a
 * ball joint (a two-piece spherical casting) on the boiler end lets it swivel, a sleeve on the chest end slides. */
export const SteamPipe: React.FC<SteamPipeProps> = ({ swing, side = 1, draw = 1, flow = 0, f = 0, ball = 0, open = 0, rigid = false, crack = 0, opacity = 1 }) => {
  const { stub, ball: B, chest, chest0, nozzle } = pipeEnds(swing, side);
  const k = Math.min(1, Math.max(0, draw)) * Math.min(1, Math.max(0, opacity));
  const gk = Math.round(Math.min(1, Math.max(0, ball)) * 10) / 10;
  const ok = Math.round(Math.min(1, Math.max(0, open)) * 10) / 10;
  const pipeM = useMemo(() => mat("glossy", "#2c2e33", { roughness: 0.45, metalness: 0.4 }), []);
  const greenM = mat("glossy", "#39ff6a", { emissive: "#39ff6a", emissiveIntensity: 0.4 + 1.4 * gk, roughness: 0.35 });
  const socketM = ok > 0.05 ? glass("#bfe9ff", { opacity: 0.35 + 0.4 * (1 - ok) }) : gk > 0.05 ? greenM : steel("#7d8187");
  const ballM = gk > 0.05 ? greenM : chrome("#d9dde2");
  if (k <= 0.01) return null;
  const lerp = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

  if (rigid) {
    // a straight pipe to the chest's place at swing 0: it bends toward the moving chest, then breaks off it
    const ck = Math.min(1, Math.max(0, crack));
    const bendEnd = lerp(chest0, chest, Math.min(0.12, ck * 0.12));
    const end = lerp(B, bendEnd, k);
    const mid = lerp(B, end, 0.5);
    const kink: V3 = [mid[0], mid[1] - 0.06 * ck, mid[2] + side * 0.08 * ck];
    const hot = ck > 0.5;
    const redM = mat("glossy", "#ff4a3d", { emissive: "#ff4a3d", emissiveIntensity: 1.6, roughness: 0.4 });
    return (
      <group>
        <Rod a={stub} b={B} r={PIPE_R} material={pipeM} />
        <Rod a={B} b={kink} r={PIPE_R} material={hot ? redM : pipeM} />
        <Rod a={kink} b={end} r={PIPE_R} material={hot ? redM : pipeM} />
        <mesh position={B} material={pipeM}><sphereGeometry args={[PIPE_R * 1.3, 16, 12]} /></mesh>
        {/* the flange it was bolted to on the chest, left behind as the chest swings away */}
        <Rod a={nozzle} b={chest} r={PIPE_R * 1.05} material={steel("#5d6066")} />
        <Rod a={[chest[0], chest[1], chest[2] - 0.04]} b={[chest[0], chest[1], chest[2] + 0.04]} r={PIPE_R * 1.7} material={steel("#5d6066")} />
        {flow > 0.02 && <Steam pts={[stub, B, kink, end]} f={f} k={flow * k} color="#e8f6ff" />}
        {/* the jet out of the broken end */}
        {ck > 0.5 && Array.from({ length: 9 }, (_, i) => {
          const t = ((((f * 0.07 + i / 9) % 1) + 1) % 1);
          const dir: V3 = [chest[0] - end[0], chest[1] - end[1] - 0.3, chest[2] - end[2] + side * 0.4];
          const s = 0.08 + t * 0.45;
          const op = Math.round((1 - t) * 0.8 * Math.min(1, (ck - 0.5) * 4) * 10) / 10;
          if (op <= 0) return null;
          return (
            <mesh key={i} position={[end[0] + dir[0] * t * 0.8, end[1] + dir[1] * t * 0.8 + t * 0.3, end[2] + dir[2] * t * 0.8]} scale={s}
              material={mat("white", t < 0.35 ? "#ff6a4d" : "#f4f6f8", { transparent: true, opacity: op, depthWrite: false, roughness: 1, emissive: t < 0.35 ? "#ff3a2a" : "#000000", emissiveIntensity: t < 0.35 ? 1.2 : 0 })}>
              <sphereGeometry args={[1, 12, 8]} />
            </mesh>
          );
        })}
      </group>
    );
  }

  // jointed pipe: ball on the boiler end, the pipe from the ball to a sleeve on the chest, telescoping in it
  const end = lerp(B, chest, k);
  const dir = new THREE.Vector3(end[0] - B[0], end[1] - B[1], end[2] - B[2]).normalize();
  const sleeveStart = lerp(B, end, 0.62);
  const ballQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const boilerQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(B[0] - stub[0], B[1] - stub[1], B[2] - stub[2]).normalize());
  return (
    <group>
      <Rod a={stub} b={B} r={PIPE_R} material={pipeM} />
      {/* the socket: two cup halves bolted round the ball, on the boiler's pipe */}
      <group position={B} quaternion={boilerQ}>
        <mesh material={socketM} castShadow>
          <sphereGeometry args={[BALL_R * 1.28, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        </mesh>
        <mesh rotation-x={Math.PI} material={socketM} castShadow>
          <sphereGeometry args={[BALL_R * 1.28, 28, 18, 0, Math.PI * 2, Math.PI * 0.08, Math.PI * 0.28]} />
        </mesh>
        <mesh position={[0, -BALL_R * 0.35, 0]} material={steel("#6a6e74")}>
          <torusGeometry args={[BALL_R * 1.25, 0.03, 8, 32]} />
        </mesh>
      </group>
      {/* the ball: turns with the pipe; a band round it shows it turning */}
      <group position={B} quaternion={ballQ}>
        <mesh material={ballM} castShadow><sphereGeometry args={[BALL_R, 28, 20]} /></mesh>
        <mesh rotation-x={Math.PI / 2} material={gk > 0.05 ? glow("#c8ffd6", 1) : steel("#3a3d42")}>
          <torusGeometry args={[BALL_R * 1.005, 0.018, 8, 40]} />
        </mesh>
        <mesh position={[0, BALL_R * 0.98, 0]} material={ballM}><cylinderGeometry args={[PIPE_R * 1.25, PIPE_R * 1.5, 0.08, 18]} /></mesh>
      </group>
      <Rod a={B} b={end} r={PIPE_R} material={pipeM} />
      {/* the slip sleeve on the chest end */}
      <Rod a={sleeveStart} b={end} r={PIPE_R * 1.35} material={steel("#8a8e94")} />
      <Rod a={nozzle} b={chest} r={PIPE_R * 1.05} material={steel("#5d6066")} />
      {flow > 0.02 && <Steam pts={[stub, B, end, nozzle]} f={f} k={flow * k} color="#e8f6ff" />}
    </group>
  );
};

/** A glass shoulder: the socket (a shallow cup on a plate of shoulder blade) facing +x, the upper arm bone's round
 * head in it at the origin, the shaft hanging down and swung by `turn` (radians about z) and `twist` (about y). */
export const ShoulderGhost: React.FC<{ turn?: number; twist?: number; k?: number; color?: string }> = ({ turn = 0, twist = 0, k = 1, color = "#bfe9ff" }) => {
  const o = Math.round(Math.min(1, Math.max(0, k)) * 10) / 10;
  if (o <= 0.01) return null;
  const boneM = mat("glossy", "#e9f4ff", { transparent: true, opacity: 0.55 * o, roughness: 0.2, emissive: color, emissiveIntensity: 0.25, depthWrite: false });
  const cupM = mat("glossy", "#9fd8ff", { transparent: true, opacity: 0.45 * o, roughness: 0.2, emissive: color, emissiveIntensity: 0.35, side: THREE.DoubleSide, depthWrite: false });
  return (
    <group>
      {/* the shoulder blade and its cup */}
      <group position={[-0.06, 0, 0]} rotation-z={-Math.PI / 2}>
        <mesh material={cupM}><sphereGeometry args={[0.34, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.32]} /></mesh>
      </group>
      <mesh position={[-0.42, 0.05, 0]} rotation-z={0.15} material={cupM}><boxGeometry args={[0.12, 0.9, 0.55]} /></mesh>
      {/* the arm bone: the head in the cup, the shaft */}
      <group rotation-y={twist} rotation-z={turn}>
        <mesh material={boneM}><sphereGeometry args={[0.3, 24, 18]} /></mesh>
        <mesh position={[0.08, -0.75, 0]} material={boneM}><cylinderGeometry args={[0.1, 0.12, 1.2, 16]} /></mesh>
        <mesh position={[0.1, -1.38, 0]} material={boneM}><sphereGeometry args={[0.15, 16, 12]} /></mesh>
      </group>
    </group>
  );
};
