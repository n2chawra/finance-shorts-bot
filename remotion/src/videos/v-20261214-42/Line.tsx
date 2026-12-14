// Line (3D, portrait): Norfolk Southern's freight train on the line through eastern Ohio, February 2023
// (`FreightTrain`, three/disaster/Freight.tsx). The train holds still in the world; the track, posts and trees slide
// past to show it moving. The story's car is the fifth vehicle, a grey covered hopper; its rear truck's leading
// axle carries the bearing that overheats. Modes (params.mode):
//   hook     night, low beside the track: the bearing already glowing (lesson 7), a heat detector post coming up; its
//            scanners flash as the glowing wheel passes on "detectors"; push close on "stop"; the date types on "East";
//   bearing  close on the truck from the first word: the bearing flares on "wheel", pull out to the whole hopper on
//            "hopper", red and sparking on "overheating", a mile post flashing past on "mile", close again;
//   derail   the headlight dips on "crew", sparks at every wheel on "braked", the bearing bursts and the axle drops on
//            "failed", the car lurches off and the cars behind pile into it on "cars", wide on "rails" with the count;
//   tanks    the pile at night with small fires: the tank cars light amber one by one as the count lands, push to one;
//   burn     the same wreck by day: crews back away on "crews", valves vent on "vented", the trench erupts and a black
//            plume climbs on "burned", towering by "chloride";
//   loop     night again, close on the glowing bearing, pulling back to the hook's framing with the detector ahead.
import React from "react";
import { Easing, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Camera3D, cue, DisasterStage, Focus, FreightTrain, freightCarX, freightHotX, glow, HotboxDetector, Smoke, Sparks3D, Track, FREIGHT, type CamKey, type CarPose, type FreightKind, type V3 } from "../../three/index";
import { AMBER, Chip, figOf, ICE, moments, Over, RED, Readout } from "./ui";

type Params = { mode?: string };
const KINDS: FreightKind[] = ["loco", "loco", "hopper", "hopper", "hopper", "tank", "tank", "hopper", "tank", "tank", "tank", "hopper", "tank", "box"];
const HOT = 4;
const HX = freightHotX(KINDS, HOT);
const H: V3 = [HX, FREIGHT.wheel, FREIGHT.gauge / 2 + 0.08];
const rel = (d: V3): V3 => [H[0] + d[0], H[1] + d[1], H[2] + d[2]];
const view = (pos: V3, look: V3, fov: number) => ({ pos: rel(pos), look: rel(look), fov });
const MED = view([2.6, 0.9, 3.6], [-0.7, 0.35, 0], 42);
const CAR = view([1.3, 1.35, 6.0], [0.45, 0.45, 0], 44);   // the whole hopper, the hot truck at its rear
const WIDE = view([7, 4.2, 10], [-2.5, 0.3, 0], 46);
const k = (a: { pos: V3; look: V3; fov: number }, f: number, ease?: (x: number) => number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov, ...(ease ? { ease } : {}) });
const soft = Easing.inOut(Easing.sin);
const TANKS = KINDS.map((kd, i) => (kd === "tank" ? i : -1)).filter((i) => i >= 0);
// the truck close-up (animator): a low 3/4 view along the train's side, so the truck, the glowing bearing, the hopper's
// ribbed side and the cars behind all read as a train, never a slab filling the frame
const TRUCK = view([0.9, 0.38, 2.6], [-0.35, 0.22, 0], 34);
const q20 = (x: number) => Math.round(Math.max(0, Math.min(1, x)) * 20) / 20;

/** where car i sits once the train has piled up */
const PILE = pile(1);
const carAt = (i: number): V3 => [freightCarX(KINDS, i) + (PILE[i]?.dx ?? 0), 0.6, PILE[i]?.dz ?? 0];

/** a fire: a cluster of flickering flame tongues (outer orange, inner yellow) with its light; `k` 0..1 grows it */
const Flames: React.FC<{ at: V3; k: number; f: number; seed: string; n?: number; spread?: [number, number]; h?: number; light?: number }> = ({ at, k, f, seed, n = 7, spread = [0.5, 0.3], h = 0.7, light = 6 }) => {
  if (k <= 0.02) return null;
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const r = (j: number) => random(`${seed}-${i}-${j}`);
        const x = (r(0) - 0.5) * spread[0], z = (r(1) - 0.5) * spread[1];
        const fl = 0.75 + 0.18 * Math.sin(f * (0.45 + r(2) * 0.3) + i * 1.7) + 0.08 * Math.sin(f * (1.3 + r(3)) + i);
        const hh = h * (0.55 + r(4) * 0.6) * fl * k;
        const w = 0.09 + r(5) * 0.08;
        const lean = 0.12 * Math.sin(f * 0.11 + i);
        return (
          <group key={i} position={[x, 0, z]} rotation-z={lean}>
            <mesh position={[0, hh * 0.42, 0]} material={glow(i % 3 ? "#ff7a1f" : "#ff5a14", 0.6)} scale={[w * 1.3, hh * 0.5, w * 1.3]}><sphereGeometry args={[1, 12, 10]} /></mesh>
            <mesh position={[0, hh * 0.78, 0]} material={glow("#ff9a3a", 0.45)} scale={[w * 0.6, hh * 0.3, w * 0.6]}><sphereGeometry args={[1, 10, 8]} /></mesh>
            <mesh position={[0, hh * 0.28, 0]} material={glow("#ffd27a", 0.8)} scale={[w * 0.7, hh * 0.3, w * 0.7]}><sphereGeometry args={[1, 10, 8]} /></mesh>
          </group>
        );
      })}
      <pointLight position={[0, h * 0.6, 0]} intensity={light * k * (0.85 + 0.15 * Math.sin(f * 0.7))} distance={4 + 3 * k} color="#ff8a3a" />
    </group>
  );
};

/** a tank car in the pile outlined amber (`k`), its red placards glinting (`glint`) */
const TankGlow: React.FC<{ i: number; k: number; glint: number }> = ({ i, k, glint }) => {
  if (k <= 0.02 && glint <= 0.02) return null;
  const p = PILE[i] ?? {};
  const len = FREIGHT.len.tank;
  return (
    <group position={[freightCarX(KINDS, i) + (p.dx ?? 0), p.dy ?? 0, p.dz ?? 0]} rotation={[p.roll ?? 0, p.yaw ?? 0, p.pitch ?? 0]}>
      {k > 0.02 ? (
        <mesh position={[0, 0.68, 0]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.41, 0.41, len - 0.1, 24, 1, true]} />
          <meshBasicMaterial color="#ffa531" transparent opacity={0.45 * q20(k)} side={1} blending={2} depthWrite={false} toneMapped={false} />
        </mesh>
      ) : null}
      {glint > 0.02 ? [-1, 1].map((s) => (
        <mesh key={s} position={[len * 0.3, 0.68, s * 0.372]} rotation-z={Math.PI / 4}>
          <boxGeometry args={[0.16, 0.16, 0.005]} />
          <meshBasicMaterial color="#ff6a4a" transparent opacity={q20(glint)} toneMapped={false} />
        </mesh>
      )) : null}
    </group>
  );
};

/** simple houses of the town behind the line (day) */
const Town: React.FC = () => (
  <group>
    {Array.from({ length: 11 }, (_, i) => {
      const x = -31 + i * 2.3 + (i % 3) * 0.3, z = -9 - (i % 3) * 1.8;
      const c = ["#c9b99a", "#a9b4bb", "#d8d2c4", "#b79c84"][i % 4]!;
      return (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[1.1, 0.9, 0.9]} /><meshStandardMaterial color={c} roughness={1} /></mesh>
          <mesh position={[0, 1.12, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[0.85, 0.5, 4]} /><meshStandardMaterial color="#5b4a3f" roughness={1} /></mesh>
        </group>
      );
    })}
  </group>
);

/** the derailment: the hot car and the cars behind it, out of line by `d` 0..1 */
function pile(d: number): CarPose[] {
  return KINDS.map((_, i) => {
    if (i < HOT || d <= 0) return {};
    const j = i - HOT;
    const s = j % 2 === 0 ? 1 : -1;
    const kk = Math.min(1, d * (1.4 - j * 0.04));
    return { dx: kk * j * 0.9, dz: s * kk * (0.6 + 0.35 * (j % 3)), yaw: s * kk * (0.45 + 0.25 * (j % 3)), roll: s * kk * (j % 3 === 1 ? 1.2 : 0.25), dy: kk * 0.05 };
  });
}

/** scenery sliding past at speed `v` (units a frame): trees and poles behind the track */
const Scenery: React.FC<{ shift: number; day: number; posts?: boolean }> = ({ shift, day, posts = false }) => {
  const span = 60;
  return (
    <group>
      {Array.from({ length: 26 }, (_, i) => {
        const x = ((i * 2.3 - shift) % span + span) % span - 40;
        const z = -3.2 - (i % 4) * 1.6;
        const h = 1.4 + (i % 5) * 0.35;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, h * 0.25, 0]}><cylinderGeometry args={[0.05, 0.07, h * 0.5, 6]} /><meshStandardMaterial color="#2b2118" roughness={1} /></mesh>
            <mesh position={[0, h * 0.7, 0]}><coneGeometry args={[0.45, h * 0.9, 7]} /><meshStandardMaterial color={day > 0.5 ? "#3d4a38" : "#18221c"} roughness={1} /></mesh>
          </group>
        );
      })}
      {Array.from({ length: 8 }, (_, i) => {
        const x = ((i * 7.5 - shift) % span + span) % span - 40;
        return <mesh key={`p${i}`} position={[x, 0.9, -1.6]}><cylinderGeometry args={[0.04, 0.05, 1.8, 6]} /><meshStandardMaterial color="#3a2e22" roughness={1} /></mesh>;
      })}
      {posts && Array.from({ length: 10 }, (_, i) => {
        // white mile posts on the near side, one after another: "mile after mile"
        const x = ((i * 6 - shift) % span + span) % span - 40;
        return (
          <group key={`mp${i}`} position={[x, 0, 1.15]} rotation-y={0.5}>
            <mesh position={[0, 0.45, 0]}><boxGeometry args={[0.06, 0.9, 0.06]} /><meshStandardMaterial color="#e8e6df" /></mesh>
            <mesh position={[0, 0.82, 0.03]}><boxGeometry args={[0.2, 0.3, 0.025]} /><meshStandardMaterial color="#f4f2ea" emissive="#fff0c8" emissiveIntensity={0.6} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

const Line: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const night = mode !== "burn";
  let keys: CamKey[];
  let hot = 0.6, drop = 0, poses: CarPose[] = [], moving = true, v = 0.14, detAt = 1e9, scan = 0, sparks = 0, fire = 0, plume = 0, vent = 0, lit = -1, mile = 1e9;
  let travelled = t * v;
  if (mode === "hook") {
    const st = e("stop"), dt = e("detectors");
    hot = 0.55 + 0.15 * cue(t, st, 10);
    detAt = dt + 6;
    keys = [k(MED, 0), k(MED, Math.max(1, st - 2)), k(TRUCK, st + 48, soft), k(TRUCK, end + 10)];
  } else if (mode === "bearing") {
    const w = e("wheel"), hp = e("hopper"), o = e("overheating"), mi = e("mile");
    hot = 0.6 + 0.15 * cue(t, Math.min(w, 2), 8) + 0.25 * cue(t, o, 12);
    mile = mi;
    keys = [k(TRUCK, 0), k(TRUCK, Math.max(1, hp - 8)), k(CAR, hp + 50, soft), k(CAR, Math.max(hp + 52, mi - 6)), k(TRUCK, Math.max(hp + 60, end + 4), soft)];
  } else if (mode === "derail") {
    const cr = e("crew"), br = e("braked"), fl = e("failed"), cs = e("cars"), rl = e("rails");
    hot = 1;
    const stopAt = Math.max(fl + 30, rl);
    const vAt = (f: number) => (f < br ? v : v * Math.max(0, 1 - (f - br) / Math.max(10, stopAt - br)));
    travelled = 0;
    for (let f = 0; f < t; f++) travelled += vAt(f);
    v = vAt(t);
    sparks = cue(t, br, 6) * (1 - cue(t, rl, 20));
    drop = cue(t, fl, 10);
    const lurch = fl + 14;
    poses = pile(cue(t, lurch, 54, Easing.in(Easing.quad)));
    const TJ = { pos: [TRUCK.pos[0] - 0.08, TRUCK.pos[1] - 0.07, TRUCK.pos[2] - 0.12] as V3, look: [TRUCK.look[0], TRUCK.look[1] - 0.04, TRUCK.look[2]] as V3, fov: TRUCK.fov };
    keys = [k(MED, 0), k(MED, Math.max(1, br)), k(TRUCK, Math.max(br + 30, fl - 4), soft), k(TRUCK, fl), k(TJ, fl + 3), k(TRUCK, fl + 12, soft), k(TRUCK, Math.max(fl + 24, lurch + 18)), k(WIDE, Math.max(lurch + 60, rl + 4), soft), k(WIDE, end + 10)];
    void cr;
  } else if (mode === "tanks") {
    moving = false; v = 0; travelled = 0; drop = 1; hot = 0; poses = pile(1); fire = 1;
    const tk = e("tank"), ma = e("materials");
    lit = Math.min(TANKS.length, Math.floor(Math.max(0, t - tk + 6) / 6));
    const c6 = carAt(6);
    const TW = { pos: [-13.8, 3.8, 9.0] as V3, look: [-21.5, 0.3, 0.3] as V3, fov: 46 };
    const TM = { pos: [-15.6, 1.6, 5.2] as V3, look: [-20.4, 0.45, 0.6] as V3, fov: 42 };
    const TC = { pos: [c6[0] + 1.2, 2.3, c6[2] + 4.8] as V3, look: [c6[0] - 0.7, 0.45, c6[2]] as V3, fov: 40 };
    keys = [k(TW, 0), k(TW, Math.max(1, tk - 8)), k(TM, tk + 40, soft), k(TM, Math.max(tk + 42, ma - 12)), k(TC, Math.max(tk + 50, end + 2), soft)];
  } else if (mode === "burn") {
    moving = false; v = 0; travelled = 0; drop = 1; hot = 0; poses = pile(1);
    const vn = e("vented"), bu = e("burned"), ch = e("chloride");
    vent = cue(t, vn, 10);
    fire = cue(t, bu, 12);
    plume = cue(t, bu, Math.max(30, ch - bu + 24), (x) => x);
    const WB = { pos: [-11.5, 4.6, 11.5] as V3, look: [-20, 0.6, 1.0] as V3, fov: 48 };
    const MB = { pos: [-15.4, 2.0, 7.6] as V3, look: [-20.4, 0.9, 2.0] as V3, fov: 46 };
    const W2 = { pos: [-8.5, 2.6, 21] as V3, look: [-20, 5.6, 0] as V3, fov: 56 };
    keys = [k(WB, 0), k(WB, Math.max(1, vn - 2)), k(MB, vn + 34, soft), k(MB, Math.max(vn + 36, ch - 10)), k(W2, Math.max(vn + 40, ch + 26), soft), k(W2, end + 10)];
  } else {
    const dt = e("detectors");
    hot = 0.58;
    detAt = end + 38;   // at the loop's last frame the detector stands where the hook's first frame has it
    keys = [k(TRUCK, 0), k(TRUCK, Math.max(1, dt - 4)), k(MED, Math.min(end - 4, dt + 52), soft), k(MED, end + 10)];
  }
  const shift = travelled;
  // the detector slides toward the hot wheel and passes it at frame detAt
  const detX = H[0] + (detAt - t) * v;
  if (Math.abs(detX - H[0]) < 2.4) scan = 1 - Math.abs(detX - H[0]) / 2.4;
  if (mode === "loop") scan = Math.max(scan, Math.max(0, 1 - Math.abs(t - e("detectors") - 6) / 14), Math.max(0, 1 - Math.abs(t - e("seen") - 6) / 14));
  const mileX = H[0] + (mile - t) * v + 0.4;
  const cars = figOf(p, "cars"), tanksFig = figOf(p, "tanks"), burnedFig = figOf(p, "burned");
  return (
    <DisasterStage look="nightGrid" floor={false} dof={0.5} shadowBox={16} light={night ? 0.5 : 1.0}
      backdrop={night ? { top: "#04070f", bottom: "#14213a" } : { top: "#8a96a3", bottom: "#c9ced2" }}
      fog={night ? { color: "#0b1322", near: 10, far: 40 } : { color: "#b9bfc5", near: 18, far: 70 }} vignette={0.5} bloom={night ? 0.9 : 0.4}
      overlay={
        <Over t={t} flash={mode === "derail" ? Math.max(0, 1 - Math.abs(t - e("failed") - 2) / 5) * 0.8 : 0}>
          <SourceLine p={p} />
          {mode === "hook" && <Chip t={t} at={e("detectors")} text="HEAT DETECTOR" top={300} size={46} color={ICE} border={ICE} />}
          {mode === "hook" && <Chip t={t} at={e("East")} text="FEB 2023 · EAST PALESTINE, OHIO" top={385} size={44} />}
          {mode === "bearing" && <Chip t={t} at={e("bearing")} text="WHEEL BEARING" top={300} size={52} color={AMBER} border={AMBER} />}
          {mode === "derail" && t >= e("failed") && (
            <Readout x={70} y={300} label="CARS DERAILED" k={1} value={countText(cars, Math.min(1, Math.max(0, (t - e("failed") - 12) / Math.max(6, e("cars") - 16 - e("failed") - 12))))} color={RED} t={t} hit={e("cars")} />
          )}
          {mode === "tanks" && <Readout x={70} y={300} label="HAZMAT TANK CARS" k={1} value={countText(tanksFig, Math.min(1, t / 14))} color={AMBER} t={t} hit={e("tank")} />}
          {mode === "tanks" && <Chip t={t} at={e("hazardous")} text="HAZARDOUS MATERIALS" top={520} size={48} color={RED} border={RED} />}
          {mode === "burn" && <Chip t={t} at={e("Days")} text="THREE DAYS LATER" top={300} size={46} />}
          {mode === "burn" && t >= e("burned") && <Readout x={70} y={390} label="VINYL CHLORIDE CARS" k={1} value={burnedFig} color={RED} t={t} hit={e("chloride")} />}
          {mode === "loop" && <Chip t={t} at={e("detectors")} text="HEAT DETECTOR AHEAD" top={300} size={46} color={AMBER} border={AMBER} />}
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.012} />
      <Focus at={mode === "tanks" || mode === "burn" ? [H[0] - 3, 0.4, 0] : H} range={night ? 5 : 12} />
      {night ? (
        <>
          <ambientLight intensity={0.35} color="#7d93c4" />
          <directionalLight position={[-6, 10, 8]} intensity={0.6} color="#a9bde6" castShadow />
          <pointLight position={[1.2, 0.8, 0]} intensity={moving ? 30 * (1 - 0.6 * cue(t, e("crew"), 10)) : 0} distance={14} color="#fff1c8" />
        </>
      ) : (
        <>
          <ambientLight intensity={0.9} color="#d9dde2" />
          <directionalLight position={[8, 14, 10]} intensity={1.4} color="#f2efe8" castShadow />
        </>
      )}
      {/* ground, the track sliding past to show the train moving */}
      <mesh position={[0, -0.05, 0]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[200, 80]} /><meshStandardMaterial color={night ? "#1b2018" : "#55584a"} roughness={1} /></mesh>
      <group position={[-(shift % 0.32), 0, 0]}><Track length={70} position={[-14, 0, 0]} /></group>
      <Scenery shift={shift} day={night ? 0 : 1} posts={mode === "bearing"} />
      <FreightTrain kinds={KINDS} f={t} travelled={travelled} poses={poses} hot={{ car: HOT, k: hot, drop }} />
      {/* the detector post and a mile post sliding past */}
      {Math.abs(detX - H[0]) < 30 ? <HotboxDetector x={detX} scan={scan} alarm={0} f={t} /> : null}
      {Math.abs(mileX - H[0]) < 30 ? (
        <group position={[mileX, 0, 1.15]} rotation-y={0.5}>
          <mesh position={[0, 0.45, 0]}><boxGeometry args={[0.06, 0.9, 0.06]} /><meshStandardMaterial color="#e8e6df" /></mesh>
          <mesh position={[0, 0.82, 0.03]}><boxGeometry args={[0.2, 0.3, 0.025]} /><meshStandardMaterial color="#f4f2ea" emissive="#fff0c8" emissiveIntensity={0.6} /></mesh>
          <mesh position={[0, 0.82, 0.045]}><boxGeometry args={[0.14, 0.03, 0.005]} /><meshBasicMaterial color="#1a1d21" /></mesh>
        </group>
      ) : null}
      {(mode === "hook" || mode === "loop") && Math.abs(detX - H[0]) < 30 ? (
        <group position={[detX + 0.35, 0, 1.0]}>
          <mesh position={[0, 0.28, 0]} castShadow><boxGeometry args={[0.3, 0.56, 0.26]} /><meshStandardMaterial color="#b8bec2" roughness={0.6} /></mesh>
          <mesh position={[0, 0.58, 0]}><boxGeometry args={[0.34, 0.04, 0.3]} /><meshStandardMaterial color="#7f8589" /></mesh>
          <mesh position={[0.1, 0.95, 0]}><cylinderGeometry args={[0.012, 0.012, 0.75, 6]} /><meshStandardMaterial color="#9aa3ab" /></mesh>
          <mesh position={[-0.06, 0.66, 0]}><sphereGeometry args={[0.05, 12, 8]} /><meshBasicMaterial color={scan > 0.3 ? "#b4ffc6" : "#4fd07a"} toneMapped={false} /></mesh>
          <pointLight position={[-0.06, 0.7, 0.15]} intensity={1.5 + 2.5 * scan} distance={1.4} color="#5fe39a" />
          <mesh position={[0, 0.2, -0.5]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.012, 0.012, 1.0, 6]} /><meshStandardMaterial color="#26282b" /></mesh>
        </group>
      ) : null}
      {/* the scanner's beam reading the passing bearing: a cyan ring round it and the beam's light */}
      {scan > 0.05 ? (
        <group>
          <mesh position={H}><torusGeometry args={[0.085 + 0.02 * scan, 0.008, 8, 32]} /><meshBasicMaterial color="#7fe0ff" transparent opacity={q20(scan)} toneMapped={false} /></mesh>
          <mesh position={[detX, 0.1, FREIGHT.gauge / 2 + 0.12]} rotation-x={-0.35}><cylinderGeometry args={[0.012, 0.06, 0.22, 10, 1, true]} /><meshBasicMaterial color="#7fe0ff" transparent opacity={0.6 * q20(scan)} blending={2} depthWrite={false} toneMapped={false} /></mesh>
          <pointLight position={mode === "loop" ? [H[0] + 0.1, 0.3, H[2] + 0.3] : [detX, 0.25, FREIGHT.gauge / 2 + 0.35]} intensity={5 * scan} distance={1.6} color="#7fe0ff" />
        </group>
      ) : null}
      {/* sparks streaming back off the hot bearing */}
      {(mode === "hook" || mode === "bearing") && hot >= 0.7 ? <Sparks3D at={H} dir={[-1.2, 0.25, 0.25]} k={Math.min(1, (hot - 0.6) * 2.5)} f={t} seed={`sp-${mode}`} n={18} reach={0.7} /> : null}
      {/* sparks at every wheel while braking */}
      {sparks > 0.02 && KINDS.map((_, i) => (
        <mesh key={i} position={[freightCarX(KINDS, i) + (i % 2 ? 0.9 : -0.9), 0.04, FREIGHT.gauge / 2 + 0.05]} material={glow("#ffc46b", 0.8)} scale={0.06 * sparks * (0.8 + 0.4 * Math.abs(Math.sin(t * 0.9 + i)))}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      {/* the bearing bursting */}
      {mode === "derail" && drop > 0 && drop < 1 ? <mesh position={H} material={glow("#ffd9a0", q20(0.9 * (1 - drop)))} scale={0.07 + 0.16 * drop}><sphereGeometry args={[1, 14, 10]} /></mesh> : null}
      {mode === "derail" ? <Sparks3D at={H} dir={[-0.6, 0.6, 0.5]} k={cue(t, e("failed"), 4) * (1 - cue(t, e("failed") + 30, 16))} f={t} seed="burst" n={26} reach={0.9} /> : null}
      {/* the tank cars outlined one by one, their placards glinting, fires burning in the pile */}
      {mode === "tanks" && TANKS.map((ci, n) => <TankGlow key={ci} i={ci} k={n < lit ? cue(t, e("tank") - 6 + n * 6, 6) : 0} glint={n < lit ? cue(t, e("carrying"), 6) * (0.6 + 0.4 * Math.abs(Math.sin(t * 0.35 + n))) : 0} />)}
      {mode === "tanks" && [[carAt(6)[0] - 1.3, 0, carAt(6)[2] + 0.5], [carAt(9)[0] + 0.5, 0, carAt(9)[2] + 0.9], [carAt(11)[0] + 0.6, 0, carAt(11)[2] + 0.8]].map((at, n) => (
        <group key={`f${n}`}>
          <Flames at={at as V3} k={1} f={t} seed={`tf${n}`} n={n === 0 ? 8 : 6} h={n === 0 ? 0.8 : 0.6} light={n === 0 ? 8 : 5} />
          <Smoke frame={t} at={[at[0]!, 0.7, at[2]!]} height={3} width={1.0} count={16} life={70} wind={[0.4, 0, -0.2]} color="#1f1c1a" opacity={0.7} seed={`ts${n}`} glow="#ff7a2a" />
        </group>
      ))}
      {mode === "burn" && (() => {
        const TX = -20.6, TZ = 2.5;
        const ventFrom = [6, 8, 10].map((ci) => carAt(ci));
        const back = cue(t, e("crews"), 34) * 1.8;
        return (
          <group>
            <Town />
            {/* the trench the vinyl chloride was let into, dug beside the wreck */}
            <mesh position={[TX, -0.03, TZ]}><boxGeometry args={[6.4, 0.08, 1.0]} /><meshStandardMaterial color="#231c15" roughness={1} /></mesh>
            {[-1, 1].map((s2) => <mesh key={s2} position={[TX, 0.06, TZ + s2 * 0.62]}><boxGeometry args={[6.6, 0.14, 0.28]} /><meshStandardMaterial color="#6b5a45" roughness={1} /></mesh>)}
            {/* the valves blown: white vapour pouring from the tank cars down into the trench */}
            {vent > 0.02 && ventFrom.map((c, n) => (
              <Smoke key={`v${n}`} frame={t} at={[c[0], 0.75, c[2] + 0.35]} height={0.9 * vent} width={1.1} count={14} life={40} wind={[0, -0.2, (TZ - c[2]) * 0.9]} color="#eef1f3" opacity={0.75 * (1 - 0.6 * fire)} seed={`vent${n}`} />
            ))}
            {/* the trench erupts: flames all along it */}
            {Array.from({ length: 7 }, (_, i) => (
              <Flames key={`fl${i}`} at={[TX - 2.7 + i * 0.9, 0, TZ]} k={cue(t, e("burned") + i * 2, 10)} f={t} seed={`bf${i}`} n={6} spread={[0.8, 0.6]} h={1.3} light={i % 3 === 0 ? 10 : 0} />
            ))}
            {/* the black plume climbing over the town */}
            {plume > 0.01 ? <Smoke frame={t} at={[TX, 0.8, TZ]} height={3 + 13 * plume} width={2.5 + 4.5 * plume} count={70} life={100} wind={[0.55, 0, -0.35]} color="#141210" opacity={0.95} seed="ventburn" glow="#ff6a1a" /> : null}
            {plume > 0.01 ? <Smoke frame={t} at={[TX - 1.6, 0.6, TZ]} height={2 + 8 * plume} width={2 + 3 * plume} count={30} life={90} wind={[0.4, 0, -0.3]} color="#1d1a17" opacity={0.85} seed="ventburn2" glow="#ff6a1a" /> : null}
            {/* the crews in hard hats backing away to the road */}
            {[0, 1, 2, 3, 4].map((i) => (
              <group key={`c${i}`} position={[-17.6 + i * 0.5 + back, 0.02 * Math.abs(Math.sin(t * 0.35 + i)) * (back > 0.05 && back < 1.75 ? 1 : 0), 5.0 + (i % 2) * 0.5 + back * 0.6]} rotation-y={0.6} scale={1.5}>
                <mesh position={[0, 0.2, 0]}><capsuleGeometry args={[0.07, 0.22, 4, 8]} /><meshStandardMaterial color="#d36b1c" /></mesh>
                <mesh position={[0, 0.42, 0]}><sphereGeometry args={[0.065, 10, 8]} /><meshStandardMaterial color="#f2c230" /></mesh>
              </group>
            ))}
          </group>
        );
      })()}
    </DisasterStage>
  );
};
export default Line;
