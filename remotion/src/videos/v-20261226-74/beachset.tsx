// The Alang world for v-20261226-74 (read-only for every beat coder; exports stay stable).
// Metres in the beach's frame (alangbeach.tsx): x along the shore, land toward -z, sea toward +z, y above chart
// datum; drawn at AB.S stage units per metre (BeachScale). Here:
// - `AlangWorld`: the DayStage for this video (afternoon haze over the gulf, BeachLight, the camera pose) with its
//   children in beach metres.
// - `HeroShip` + `heroPose(run, level, lift)` + `heroPoint(local, pose)`: the AlangShip (built bow +x) turned so its bow
//   points to -z at the HERO plot, its stem `run` metres seaward of its final spot, floating at `level` or riding the
//   mud (the keel follows the ground, the stern afloat). `RUN` names the run of each beat so the beats join up.
// - `TideGauge` (+ `GAUGE`): the tall tide gauge post in the shallows beside the hero's run: a painted scale, a column
//   of lamps lit from the bottom (`lit`), the upper half a dark board with a yellow '?' painted on it (`query`).
// - Effects: `MudPlough` (mud piled and thrown ahead of a grounding bow), `FunnelSmoke`, `PropWash` (brown churn at
//   the stern), `BowSpray` (spray off a bow wave).
// - Camera: `BK` (a camera key in metres), `camPath`, `CamNow`.
import React from "react";
import { Freeze, random } from "remotion";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { AB, BeachLight, BeachScale, HERO, beachBase, beachY, tideLevel } from "../../three/daylight/alangbeach";
import { AS, AS_TOP, AlangShip, hullW, stemX, sternX } from "../../three/daylight/alangship";
import { camPath, CamNow, type PathKey } from "../../three/daylight/jamnagar";
import { glowTexture } from "../../three/core";
import { canvasTexture } from "../../three/textures";

export { camPath, CamNow };
export type { PathKey };

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---- the stage ----------------------------------------------------------------------------------------------------

/** stage units per metre */
export const S = AB.S;
/** metres to stage units */
export const st = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S];
/** a camera key in beach metres (frame `at`, camera `pos`, point looked at `look`, `fov`, `glide` frames) */
export const BK = (at: number, pos: V3, look: V3, fov = 40, glide?: number): PathKey => ({
  at, pos: st(pos), look: st(look), fov, ...(glide !== undefined ? { glide } : {}),
});
/** the afternoon sun over the gulf: from the sea side and a little west, so the ships' seaward faces and the starboard
 * (-x) side of the hero are lit */
export const ALANG_SUN: V3 = [-30, 30, 38];
/** the evening sun (lower, warmer side light) */
export const ALANG_EVENING: V3 = [-46, 14, 30];

/** this video's daylight: the stage, the gulf's haze, the camera at `pose` (stage units, from camPath); children in
 * beach metres */
export const AlangWorld: React.FC<{
  f: number;
  pose: { pos: V3; look: V3; fov: number };
  /** half-size of the sun's shadow box (stage units) */
  shadowBox?: number;
  /** a lens focus (stage units) for close shots */
  focus?: V3 | null;
  bokeh?: number;
  sun?: V3;
  exposure?: number;
  /** haze density (stage units) */
  haze?: number;
  hazeColor?: string;
  children: React.ReactNode;
}> = ({ f, pose, shadowBox, focus = null, bokeh = 3, sun = ALANG_SUN, exposure = 1.32, haze = 0.0024, hazeColor = "#d6d2c4", children }) => {
  const h = pose.pos[1];
  const box = shadowBox ?? (h > 12 ? 34 : h > 4 ? 18 : 8);
  return (
    <Freeze frame={f}>
      <DayStage sun={sun} shadowBox={box} shadowAt={[pose.look[0], Math.min(pose.look[1], 1), pose.look[2]]} quality="fast" softShadows={0}
        exposure={exposure} focus={focus} bokeh={bokeh} fog={{ near: 300, far: 590 }} fogColor={hazeColor}>
        <BeachLight density={haze} color={hazeColor} />
        <CamNow pose={pose} />
        <BeachScale>{children}</BeachScale>
      </DayStage>
    </Freeze>
  );
};

// ---- the hero ship ----------------------------------------------------------------------------------------------------

/** the ship's own x of the stem at the keel, and the keel's length (stem to sternpost) */
export const KEEL_STEM_X = stemX(0);
export const KEEL_L = KEEL_STEM_X - sternX(0);
/** sea levels: the month's highest tide (the run-in), the lowest */
export const HIGH = tideLevel(1);
export const LOW = tideLevel(0);

/** the run (metres the stem stands seaward of its final spot) at each joint of the story, so the beats join up:
 * at RUN_TIDE the hook races in from `hook0`, the forefoot touches the mud at about `touch`, the hook ends at `hookEnd`;
 * the climb slides on to `climbEnd` (bow out of the water in the shallows), where the day beat holds it ("mid-climb");
 * the float beat carries it to 0 on the month's top tide */
export const RUN = { hook0: 520, touch: 395, hookEnd: 352, climbEnd: 80, day: 80, beached: 0 };
/** the tide of the engine-driven run-in (hook, climb, day): high but not the month's top, so the engines alone leave
 * the ship mid-beach in shallow water (the tide does the other half later) */
export const RUN_TIDE = 0.85;
export const RUN_LEVEL = tideLevel(RUN_TIDE);

export type HeroPose = {
  /** the stem's foot (the keel at the stem), beach metres */
  stem: V3;
  /** bow-up pitch, radians */
  pitch: number;
  /** 1 while the whole keel floats, 0 once the forefoot is on the mud */
  afloat: number;
  /** the sea level used */
  level: number;
};

/** where the hero ship stands for a run (metres seaward of the HERO spot) and a sea level: afloat its keel is the light
 * draught under the water; on the mud the stem's foot follows the ground (sinking into it near the end) while the stern
 * keeps floating (or sits on the ground, whichever is higher); `lift` adds a bow-up pitch in degrees (the push of the
 * engines up the slope); `bob` a frame for a gentle heave while afloat */
export function heroPose(run: number, level = HIGH, lift = 0, bob?: number): HeroPose {
  const z = HERO.bowZ + run;
  const sink = HERO.sink * clamp01(1 - run / 60);
  const float = level - AS.wl;
  const gS = beachBase(z) - sink;
  const gT = beachBase(z + KEEL_L) - sink;
  const afloat = float >= gS ? 1 : 0;
  const heave = bob === undefined ? 0 : (0.25 * Math.sin(bob * 0.07) + 0.1 * Math.sin(bob * 0.19 + 1)) * smooth(gS - 1.5, gS + 1.5, float);
  const ys = Math.max(float + heave, gS);
  const yt = Math.max(float + heave, gT);
  const pitch = Math.atan2(ys - yt, KEEL_L) + (lift * Math.PI) / 180 * (1 - afloat);
  return { stem: [HERO.x, ys, z], pitch, afloat, level };
}

/** a point of the ship's own frame (metres, bow +x, keel y = 0, port +z) in the beach's frame for a pose */
export function heroPoint(local: V3, pose: HeroPose): V3 {
  const x = local[0] - KEEL_STEM_X, y = local[1], z = local[2];
  const c = Math.cos(pose.pitch), s = Math.sin(pose.pitch);
  const xr = x * c - y * s, yr = x * s + y * c;
  return [pose.stem[0] + z, pose.stem[1] + yr, pose.stem[2] - xr];
}
/** a point on the hull plating: ship x, height y above the keel, side +1 port (+x on the beach) / -1 starboard (-x),
 * `out` metres off the plate */
export function hullPoint(x: number, y: number, side: 1 | -1, pose: HeroPose, out = 0): V3 {
  return heroPoint([x, y, side * (hullW(x, y) + out)], pose);
}
/** a camera point given in the ship's own frame, kept at least `clear` metres above the sea `level` */
export function shipCam(local: V3, pose: HeroPose, clear = 1.8): V3 {
  const p = heroPoint(local, pose);
  return [p[0], Math.max(p[1], pose.level + clear), p[2]];
}
/** the run-in's first view (the hook's first shot after the flash and Share's last, so the loop matches): low on the
 * water off the starboard quarter, the hull filling the frame and the beach of half-cut ships ahead over the bow */
export const RACE_VIEW = { pos: [-40, 12, -62] as V3, look: [210, 9, 0] as V3, fov: 46 };
/** the run-in's view as the forefoot takes the ground (the hook's last, the climb's first): low off the starboard bow */
export const BOW_VIEW = { pos: [168, 9, -60] as V3, look: [62, 11, 0] as V3, fov: 42 };

/** named points of the ship (its own frame) */
export const SHIP_AT = {
  /** the bulb's nose and the stem at the forecastle deck */
  nose: [AS.nose, 4.4, 0] as V3,
  stemTop: [stemX(AS_TOP), AS_TOP, 0] as V3,
  /** the funnel's top */
  funnelTop: [AS.funnelX - 1.4, AS_TOP + 26, 0] as V3,
  /** the propeller's hub */
  prop: [AS.propX, AS.propY, 0] as V3,
  /** the stern at the light waterline */
  stern: [AS.stern, AS.wl, 0] as V3,
  /** the bridge front */
  bridge: [AS.house.x1, AS_TOP + AS.house.tier * AS.house.tiers, 0] as V3,
};

type ShipLook = { cutFrom?: number; cutGlow?: number; wake?: number; prop?: number; rust?: number; holdLight?: number };
/** the hero AlangShip placed for a pose (inside BeachScale, beach metres) */
export const HeroShip: React.FC<{ pose: HeroPose } & ShipLook> = ({ pose, ...look }) => (
  <group position={pose.stem} rotation-y={Math.PI / 2}>
    <group rotation-z={pose.pitch}>
      <group position={[-KEEL_STEM_X, 0, 0]}>
        <AlangShip rust={0.55} {...look} />
      </group>
    </group>
  </group>
);

// ---- the tide gauge ---------------------------------------------------------------------------------------------------

/** the gauge post's foot: 26 m off the hero's centreline to starboard (about 10 m off its plating), 58 m aft of its
 * final stem; in the shallows at RUN_TIDE (and at the top tide), on bare mud at low tide */
export const GAUGE: V3 = [-26, beachY(-26, -60), -60];
export const GAUGE_H = 13;
const LAMPS = 10;
/** the height (beach metres) of the gauge's lamp i (0 at the bottom) */
export const gaugeLampY = (i: number, at: V3 = GAUGE) => at[1] + 1.4 + i * 1.12;
/** the middle of the gauge's dark upper half (where the '?' is painted) */
export const gaugeQueryAt = (at: V3 = GAUGE): V3 => [at[0], gaugeLampY(7.5, at), at[2]];

/** the gauge's painted scale board: red and white bands a metre each, tick marks, weathering */
const boardTex = () => canvasTexture("alang74-gauge-board", 256, 2048, (g) => {
  const H = 2048, per = H / GAUGE_H;
  g.fillStyle = "#e9e5da"; g.fillRect(0, 0, 256, H);
  for (let i = 0; i < GAUGE_H; i++) {
    const y = H - (i + 1) * per;
    if (i % 2 === 0) { g.fillStyle = "#b8352a"; g.fillRect(0, y, 256, per); }
    // E-shaped tick marks every fifth of a metre down the left edge
    g.fillStyle = i % 2 === 0 ? "#f1ede2" : "#1f1d1b";
    for (let k = 0; k < 5; k++) g.fillRect(14, y + k * (per / 5) + 4, k === 0 ? 96 : 52, per / 10 - 2);
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${90 + Math.floor(random(`gw${i}`) * 60)},${50 + Math.floor(random(`gw2${i}`) * 30)},30,${0.05 + random(`gw3${i}`) * 0.15})`;
    g.fillRect(random(`gx${i}`) * 256, random(`gy${i}`) * H, 2 + random(`gs${i}`) * 5, 6 + random(`gl${i}`) * 50);
  }
  g.fillStyle = "rgba(240,238,228,0.35)";
  g.fillRect(0, H * 0.86, 256, H * 0.14);
});
/** the dark upper board with its painted yellow '?' */
const queryTex = () => canvasTexture("alang74-gauge-query", 256, 512, (g) => {
  g.fillStyle = "#1c2026"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(110,70,40,${0.08 + random(`qw${i}`) * 0.12})`;
    g.fillRect(random(`qx${i}`) * 256, random(`qy${i}`) * 512, 2 + random(`qs${i}`) * 4, 8 + random(`ql${i}`) * 40);
  }
  g.fillStyle = "#ffcf3a"; g.strokeStyle = "#0e0f11"; g.lineWidth = 12;
  g.font = "bold 360px Poppins, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.strokeText("?", 128, 270); g.fillText("?", 128, 270);
});

/** a soft sprite (smoke, spray, glow) */
export const Soft: React.FC<{ at: V3; s: number | [number, number]; color: string; o: number }> = ({ at, s, color, o }) => {
  if (o <= 0.005) return null;
  const [w, h] = typeof s === "number" ? [s, s] : s;
  return (
    <sprite position={at} scale={[w, h, 1]}>
      <spriteMaterial map={glowTexture()} color={color} transparent depthWrite={false} opacity={Math.min(1, o)} />
    </sprite>
  );
};

/** the tide gauge post: a galvanised I-beam on a concrete footing with two raking struts, a painted scale board on its
 * seaward (+z) and starboard (-x) faces, a column of lamps up its edge lit from the bottom (`lit` 0..1, each lamp
 * flares as it comes on), the upper half a dark board with a painted yellow '?' (`query` 0..1, it glows a little;
 * `hit` a frame it flashes; `glow` 0..1 lights it up yellow), `mark` a sea level (beach metres) where an orange float collar rides on the post (omit:
 * none). Inside BeachScale. */
export const TideGauge: React.FC<{ t: number; lit?: number; query?: number; hit?: number; at?: V3; mark?: number | null; glow?: number }> = ({
  t, lit = 0.5, query = 1, hit, at = GAUGE, mark = null, glow = 0,
}) => {
  const flash = hit === undefined || t < hit || t > hit + 14 ? 0 : Math.sin(((t - hit) / 14) * Math.PI);
  const qGlow = (0.18 + 0.05 * Math.sin(t * 0.16) + 0.5 * flash + 1.2 * glow) * clamp01(query);
  const half = Math.floor(LAMPS / 2);
  const boardH = gaugeLampY(half - 0.5, at) - at[1];
  const topY = at[1] + GAUGE_H;
  const qy0 = gaugeLampY(half - 0.5, at), qh = topY - 0.4 - qy0;
  const faces: { pos: V3; rot: number }[] = [{ pos: [at[0], 0, at[2] + 0.3], rot: 0 }, { pos: [at[0] - 0.3, 0, at[2]], rot: -Math.PI / 2 }];
  const steel = <meshStandardMaterial color="#8d9296" roughness={0.45} metalness={0.7} />;
  return (
    <group>
      {/* the footing in the mud and the I-beam post */}
      <mesh position={[at[0], at[1] - 0.2, at[2]]} castShadow receiveShadow><cylinderGeometry args={[1.1, 1.3, 1.2, 16]} /><meshStandardMaterial color="#8f8a80" roughness={0.95} /></mesh>
      <mesh position={[at[0], at[1] + GAUGE_H / 2, at[2]]} castShadow><boxGeometry args={[0.5, GAUGE_H, 0.5]} />{steel}</mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[at[0] + s * 1.4, at[1] + 2.2, at[2] - 1.2]} rotation={[0.5, 0, -s * 0.55]} castShadow><boxGeometry args={[0.18, 5.4, 0.18]} />{steel}</mesh>
      ))}
      {/* the cap and its little solar panel */}
      <mesh position={[at[0], topY + 0.15, at[2]]} castShadow><boxGeometry args={[1.5, 0.3, 1.5]} />{steel}</mesh>
      <mesh position={[at[0], topY + 0.6, at[2] + 0.3]} rotation-x={-0.5} castShadow><boxGeometry args={[1.3, 0.06, 0.9]} /><meshStandardMaterial color="#1d2a44" roughness={0.25} metalness={0.4} /></mesh>
      {faces.map((fc, i) => (
        <group key={i} position={fc.pos} rotation-y={fc.rot}>
          <mesh position={[0, at[1] + boardH / 2, 0]} castShadow receiveShadow><boxGeometry args={[1.25, boardH, 0.08]} /><meshStandardMaterial map={boardTex()} roughness={0.7} /></mesh>
          <mesh position={[0, qy0 + qh / 2, 0]} castShadow>
            <boxGeometry args={[1.6, qh, 0.1]} />
            <meshStandardMaterial map={queryTex()} roughness={0.6} emissive="#ffcf3a" emissiveMap={queryTex()} emissiveIntensity={qGlow} />
          </mesh>
          {Array.from({ length: LAMPS }, (_, k) => {
            const on = clamp01(lit * LAMPS - k);
            const flare = on > 0 && on < 1 ? 1 : 0;
            return (
              <group key={k} position={[0.95, gaugeLampY(k, at), 0.08]}>
                <mesh>
                  <boxGeometry args={[0.36, 0.5, 0.2]} />
                  {on > 0.5 ? <meshStandardMaterial color="#ffd27a" emissive="#ffb648" emissiveIntensity={3.2} roughness={0.3} /> : <meshStandardMaterial color="#3a3630" roughness={0.4} metalness={0.3} />}
                </mesh>
                {on > 0.5 && <Soft at={[0, 0, 0.2]} s={1.6 + 1.6 * flare + 0.15 * Math.sin(t * 0.3 + k)} color="#ffb04a" o={0.8} />}
              </group>
            );
          })}
        </group>
      ))}
      {mark !== null && mark > at[1] && mark < topY && (
        <mesh position={[at[0], mark, at[2]]} castShadow><cylinderGeometry args={[0.75, 0.75, 0.45, 16]} /><meshStandardMaterial color="#e8691f" roughness={0.5} /></mesh>
      )}
    </group>
  );
};

/** the camera low on the mud behind the gauge, looking out to sea past it at the run-in (hook's end, climb's start) */
export const GAUGE_CAM: V3 = [-60, 6.6, -150];
/** a point to look at that frames both `a` and `b` from `cam` (weight `w` toward b), `d` metres out */
export function aimBetween(cam: V3, a: V3, b: V3, w = 0.5, d = 120): V3 {
  const u = (p: V3) => { const v: V3 = [p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]]; const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] as V3; };
  const ua = u(a), ub = u(b);
  const m: V3 = [ua[0] * (1 - w) + ub[0] * w, ua[1] * (1 - w) + ub[1] * w, ua[2] * (1 - w) + ub[2] * w];
  const l = Math.hypot(...m) || 1;
  return [cam[0] + (m[0] / l) * d, cam[1] + (m[1] / l) * d, cam[2] + (m[2] / l) * d];
}

/** a short close on the gauge (first_ten.on_screen): low on the mud just landward of it, looking out to sea past it,
 * the dark '?' half and the lit lamps filling the frame, the run-in ship coming in behind; a slow push over `len`
 * frames from frame `from` (stage-unit pose for AlangWorld) */
export function gaugeCloseCam(f: number, from: number, len = 14) {
  const g = GAUGE;
  return camPath(f, [
    BK(from, [g[0] - 7.5, g[1] + 3.6, g[2] - 19], [g[0] + 2.5, g[1] + 7.8, g[2] + 18], 36),
    BK(from + 1, [g[0] - 6.4, g[1] + 3.9, g[2] - 16], [g[0] + 2.5, g[1] + 7.9, g[2] + 18], 34, Math.max(6, len - 1)),
  ], 12, 0, from + len);
}

// ---- effects ------------------------------------------------------------------------------------------------------------

const MUD = "#5d4b38";

/** mud and muddy water ploughed up ahead of a grounding bow at `at` (beach metres, on the ground at the stem), moving
 * toward `dir` (unit x,z): a rolling ridge of mud pushed in front, clods thrown up and forward on arcs, a brown spray
 * cloud; `k` 0..1 how hard it ploughs, `w` the bow's width there, `t` the frame */
export const MudPlough: React.FC<{ at: V3; t: number; k: number; w?: number; dir?: [number, number]; seed?: string }> = ({ at, t, k, w = 8, dir = [0, -1], seed = "mp" }) => {
  if (k < 0.02) return null;
  const [dx, dz] = dir;
  const px = -dz, pz = dx;
  const N = 40;
  return (
    <group>
      {/* the ridge of mud pushed ahead, breathing as it rolls */}
      <mesh position={[at[0] + dx * 3, at[1] - 0.2, at[2] + dz * 3]} rotation-y={Math.atan2(dx, dz)}
        scale={[w * 0.9 * (0.7 + 0.3 * k), (1.2 + 0.35 * Math.sin(t * 0.4)) * k, 3.2 * k]} castShadow receiveShadow>
        <sphereGeometry args={[1, 20, 10, 0, TAU, 0, Math.PI / 2]} />
        <meshStandardMaterial color={MUD} roughness={0.35} metalness={0.05} />
      </mesh>
      {Array.from({ length: N }, (_, i) => {
        const life = 0.7 + random(`${seed}l${i}`) * 0.6;
        const age = (((t / 30) * 1.4 + random(`${seed}p${i}`)) % 1) * life;
        const side = (random(`${seed}s${i}`) - 0.5) * 2;
        const v = (6 + random(`${seed}v${i}`) * 9) * k;
        const up = (4 + random(`${seed}u${i}`) * 8) * k;
        const out = side * (2 + random(`${seed}o${i}`) * 5) * k;
        const fwd = v * age, lat = side * w * 0.5 + out * age, y = up * age - 4.9 * age * age;
        if (y < -0.3) return null;
        const s = (0.18 + random(`${seed}z${i}`) * 0.45) * (1 - (0.5 * age) / life);
        return (
          <mesh key={i} position={[at[0] + dx * (fwd + 2) + px * lat, at[1] + 0.3 + y, at[2] + dz * (fwd + 2) + pz * lat]} rotation={[age * 7 + i, age * 5, i]} scale={s} castShadow>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={MUD} roughness={0.35} metalness={0.05} />
          </mesh>
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const u = (t * 0.035 + i / 12) % 1;
        const side = (random(`${seed}q${i}`) - 0.5) * 2;
        const s = (3 + 9 * u) * (0.6 + 0.4 * k);
        return <Soft key={`s${i}`} at={[at[0] + dx * (2 + 7 * u) + px * side * w * 0.7, at[1] + 1 + 5 * u, at[2] + dz * (2 + 7 * u) + pz * side * w * 0.7]}
          s={[s, s * 0.8]} color={i % 3 === 0 ? "#b7a589" : "#8f7b62"} o={0.55 * k * Math.sin(Math.PI * u)} />;
      })}
    </group>
  );
};

/** white-brown spray thrown off a bow wave at `at` (beach metres, the water at the stem) to both sides, `k` 0..1, `w`
 * the bow's half-width at the water, `dir` the way the ship goes */
export const BowSpray: React.FC<{ at: V3; t: number; k: number; w?: number; dir?: [number, number]; seed?: string }> = ({ at, t, k, w = 6, dir = [0, -1], seed = "bs" }) => {
  if (k < 0.02) return null;
  const [dx, dz] = dir;
  const px = -dz, pz = dx;
  return (
    <group>
      {Array.from({ length: 18 }, (_, i) => {
        const u = (t * 0.05 + random(`${seed}${i}`)) % 1;
        const side = i % 2 ? 1 : -1;
        const back = 2 + 16 * u;
        const s = (2 + 7 * u) * (0.6 + 0.6 * k);
        return <Soft key={i} at={[at[0] - dx * back + px * side * (w + 5 * u), at[1] + 1.5 + 5 * Math.sin(Math.PI * u) * k, at[2] - dz * back + pz * side * (w + 5 * u)]}
          s={[s, s * 0.7]} color={i % 2 ? "#e9e4d8" : "#cfc2aa"} o={0.7 * k * Math.sin(Math.PI * u) * (1 - 0.4 * u)} />;
      })}
    </group>
  );
};

/** black-grey diesel smoke puffing from the funnel top at `at` (beach metres), drifting with the wind `wind` (m per
 * frame, x and z) and rising; `k` 0..1 how thick (the engine's load), `t` the frame */
export const FunnelSmoke: React.FC<{ at: V3; t: number; k: number; wind?: [number, number]; seed?: string }> = ({ at, t, k, wind = [0.25, 0.35], seed = "fs" }) => {
  if (k < 0.02) return null;
  const life = 70;
  return (
    <group>
      {Array.from({ length: 16 }, (_, i) => {
        const age = (t + random(`${seed}${i}`) * life) % life;
        const u = age / life;
        const s = (3 + 14 * Math.sqrt(u)) * (0.6 + 0.5 * k);
        const wob = Math.sin(age * 0.09 + i) * 1.2;
        return <Soft key={i} at={[at[0] + wind[0] * age + wob, at[1] + 1 + age * 0.22 * (0.6 + 0.6 * k), at[2] + wind[1] * age]} s={s}
          color={i % 3 === 0 ? "#3a3633" : "#57514b"} o={Math.min(0.85, 0.75 * k) * Math.sin(Math.PI * Math.min(1, u * 1.2)) * (1 - 0.6 * u)} />;
      })}
    </group>
  );
};

/** brown water churned up by the propeller at the stern: boils and foam on the surface at `at` (beach metres, on the
 * water behind the stern), streaming back toward `back` (unit x,z); `k` 0..1 */
export const PropWash: React.FC<{ at: V3; t: number; k: number; back?: [number, number]; seed?: string }> = ({ at, t, k, back = [0, 1], seed = "pw" }) => {
  if (k < 0.02) return null;
  const [bx, bz] = back;
  return (
    <group>
      {Array.from({ length: 7 }, (_, i) => {
        const u = (t * 0.03 + i / 7) % 1;
        const r = (2 + 7 * u) * k;
        return (
          <mesh key={`b${i}`} rotation-x={-Math.PI / 2} position={[at[0] + bx * 30 * u + Math.sin(i * 2.1) * 3, at[1] + 0.06 + 0.02 * i, at[2] + bz * 30 * u + Math.cos(i * 1.3) * 3]} scale={[r, r * 0.8, 1]}>
            <circleGeometry args={[1, 24]} />
            <meshStandardMaterial color="#8e7656" roughness={0.2} transparent opacity={0.85 * (1 - 0.6 * u)} depthWrite={false} />
          </mesh>
        );
      })}
      {Array.from({ length: 20 }, (_, i) => {
        const u = (t * 0.045 + random(`${seed}${i}`)) % 1;
        const lat = (random(`${seed}l${i}`) - 0.5) * 14 * (0.5 + u);
        const s = (2 + 6 * u) * (0.6 + 0.5 * k);
        return <Soft key={i} at={[at[0] + bx * 40 * u - bz * lat, at[1] + 0.6 + 1.6 * Math.sin(Math.PI * u) * k, at[2] + bz * 40 * u + bx * lat]} s={[s, s * 0.55]}
          color={i % 3 === 0 ? "#efe9da" : i % 3 === 1 ? "#a48c69" : "#c9b89a"} o={0.75 * k * Math.sin(Math.PI * u)} />;
      })}
    </group>
  );
};

// ---- added by the animator: mud boil, fishing boats, buoys -----------------------------------------------------------

/** the brown boil and mud wave where a grounding bow ploughs the drowned flat: a churned patch of thick brown water
 * round `at` (on the sea level), lumps of mud heaving up in an arc ahead of it (toward `dir`), cream foam at the edge.
 * `k` 0..1 how hard it is ploughing, `r` its radius (metres) */
export const MudBoil: React.FC<{ at: V3; t: number; k: number; r?: number; dir?: [number, number]; seed?: string; lumps?: boolean }> = ({ at, t, k, r = 16, dir = [0, -1], seed = "mb", lumps = true }) => {
  if (k < 0.02) return null;
  const [dx, dz] = dir;
  const px = -dz, pz = dx;
  return (
    <group>
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * TAU + t * 0.02 * (i % 2 ? 1 : -1);
        const rr = r * (0.35 + 0.3 * random(`${seed}r${i}`)) * (0.7 + 0.3 * k);
        const ox = Math.cos(a) * r * 0.35, oz = Math.sin(a) * r * 0.35;
        return (
          <mesh key={i} rotation-x={-Math.PI / 2} position={[at[0] + ox, at[1] + 0.32 + i * 0.01, at[2] + oz]} scale={[1, 0.7 + 0.3 * Math.sin(t * 0.05 + i), 1]}>
            <circleGeometry args={[rr, 28]} />
            <meshLambertMaterial color={i % 2 ? "#6b4a2b" : "#7e5a35"} transparent opacity={0.82 * k} depthWrite={false} />
          </mesh>
        );
      })}
      {/* mud lumps heaving up in an arc ahead */}
      {lumps && Array.from({ length: 11 }, (_, i) => {
        const u = (i - 5) / 5;
        const heave = 0.5 + 0.5 * Math.sin(t * 0.22 + i * 1.3);
        const fwd = r * 0.55 + 2 * Math.abs(u);
        const lat = u * r * 0.7;
        const s = (2.4 + 2.2 * random(`${seed}m${i}`)) * k;
        return (
          <mesh key={`m${i}`} position={[at[0] + dx * fwd + px * lat, at[1] + 0.1 + 1.2 * heave * k, at[2] + dz * fwd + pz * lat]}
            scale={[s * 1.6, s * (0.5 + 0.4 * heave), s]} rotation-y={i} castShadow>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#5a3d24" roughness={0.55} metalness={0.05} />
          </mesh>
        );
      })}
      {/* cream foam round the edge */}
      {Array.from({ length: 34 }, (_, i) => {
        const a = (i / 34) * TAU + random(`${seed}f${i}`) * 0.3;
        const tw = 0.6 + 0.4 * Math.sin(t * 0.3 + i * 2.1);
        return (
          <mesh key={`f${i}`} rotation-x={-Math.PI / 2} position={[at[0] + Math.cos(a) * r * (0.75 + 0.25 * random(`${seed}h${i}`)), at[1] + 0.4, at[2] + Math.sin(a) * r * (0.75 + 0.25 * random(`${seed}h${i}`))]} scale={[1.8, 0.6, 1]}>
            <circleGeometry args={[0.45 + 0.6 * random(`${seed}g${i}`), 8]} />
            <meshBasicMaterial color="#e9dcc0" transparent opacity={0.45 * k * tw} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** a Koli fishing boat at anchor (metres, bow toward +x before `yaw`): a blue wooden hull with a fine raked bow, a red
 * gunwale, a raised stem post, a small wheelhouse with a window, heaped green nets, a mast with a fluttering saffron
 * flag and a bamboo boom, rocking on the swell */
export const KoliBoat: React.FC<{ at: V3; yaw?: number; t: number; seed?: string; hull?: string }> = ({ at, yaw = 0, t, seed = "kb", hull = "#2f6fae" }) => {
  const ph = random(`${seed}p`) * TAU;
  const roll = 0.05 * Math.sin(t * 0.09 + ph), pitch = 0.03 * Math.sin(t * 0.07 + ph * 1.3), heave = 0.18 * Math.sin(t * 0.08 + ph);
  return (
    <group position={[at[0], at[1] + heave, at[2]]} rotation={[roll, yaw, pitch]}>
      {/* the hull: a long rounded bowl, finer forward (a second, narrower bowl draws the raked bow) */}
      <mesh position={[0, 1.5, 0]} scale={[6.2, 1.9, 1.85]} castShadow receiveShadow>
        <sphereGeometry args={[1, 32, 12, 0, TAU, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color={hull} roughness={0.65} side={2} />
      </mesh>
      <mesh position={[4.2, 1.5, 0]} scale={[3.2, 1.9, 1.2]} castShadow>
        <sphereGeometry args={[1, 24, 10, 0, TAU, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color={hull} roughness={0.65} side={2} />
      </mesh>
      {/* a white boot band at the water */}
      <mesh position={[0, 0.42, 0]} scale={[5.0, 1, 1.5]} rotation-x={Math.PI / 2}><torusGeometry args={[1, 0.08, 6, 40]} /><meshStandardMaterial color="#e8e2d2" roughness={0.7} /></mesh>
      {/* the red gunwale round the sheer */}
      <mesh position={[0, 1.55, 0]} scale={[6.2, 1, 1.85]} rotation-x={Math.PI / 2} castShadow><torusGeometry args={[1, 0.07, 6, 48]} /><meshStandardMaterial color="#c8322a" roughness={0.6} /></mesh>
      {/* the deck inside and the raised stem post */}
      <mesh position={[0, 1.4, 0]} rotation-x={-Math.PI / 2} scale={[6.0, 1.75, 1]}><circleGeometry args={[1, 32]} /><meshStandardMaterial color="#8a6a44" roughness={0.9} /></mesh>
      <mesh position={[6.7, 2.0, 0]} rotation-z={-0.35} castShadow><boxGeometry args={[0.28, 1.8, 0.26]} /><meshStandardMaterial color="#c8322a" roughness={0.6} /></mesh>
      <mesh position={[-2.0, 2.45, 0]} castShadow><boxGeometry args={[2.4, 1.7, 2.3]} /><meshStandardMaterial color="#ece6d4" roughness={0.8} /></mesh>
      <mesh position={[-2.0, 3.36, 0]} castShadow><boxGeometry args={[2.9, 0.14, 2.7]} /><meshStandardMaterial color="#d2a23a" roughness={0.7} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[-1.6, 2.6, sd * 1.16]}><planeGeometry args={[1.3, 0.55]} /><meshStandardMaterial color="#1d2a33" roughness={0.2} side={2} /></mesh>)}
      <mesh position={[-4.4, 1.85, 0]} scale={[1.3, 0.45, 1.1]} castShadow><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#3f6b4a" roughness={0.95} /></mesh>
      <mesh position={[1.7, 4.9, 0]} castShadow><cylinderGeometry args={[0.09, 0.12, 7, 8]} /><meshStandardMaterial color="#6b4a2a" roughness={0.8} /></mesh>
      <mesh position={[3.3, 3.2, 0]} rotation-z={-1.1} castShadow><cylinderGeometry args={[0.05, 0.05, 4.2, 6]} /><meshStandardMaterial color="#c9a86a" roughness={0.8} /></mesh>
      <group position={[1.7, 8.0, 0]}>
        {Array.from({ length: 4 }, (_, i) => (
          <mesh key={i} position={[-0.3 - i * 0.6, 0, Math.sin(t * 0.35 + i * 0.9 + ph) * 0.12 * i]} rotation-y={Math.sin(t * 0.35 + i * 0.9 + ph) * 0.2}>
            <planeGeometry args={[0.62, 1.0]} />
            <meshStandardMaterial color="#f08a1c" side={2} roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** a Koli boat left on the flat by the tide: lying tilted on the mud while the water is below it, lifted upright and
 * afloat (rocking) as the sea `level` comes over its keel, tilting back down as it leaves */
export const TideBoat: React.FC<{ x: number; z: number; level: number; t: number; yaw?: number; seed?: string; hull?: string }> = ({ x, z, level, t, yaw = 0, seed = "tb", hull }) => {
  const g = beachY(x, z);
  const depth = level - g;
  const fl = Math.min(1, Math.max(0, (depth - 0.2) / 0.9));
  const y = Math.max(g - 0.25, level - 0.55);
  return (
    <group position={[x, 0, z]} rotation-y={yaw}>
      <group rotation-x={0.26 * (1 - fl)}>
        <KoliBoat at={[0, y, 0]} t={t * fl} seed={seed} hull={hull} />
      </group>
    </group>
  );
};

/** an orange mooring buoy bobbing on the water */
export const Buoy: React.FC<{ at: V3; t: number; seed?: string }> = ({ at, t, seed = "by" }) => {
  const ph = random(`${seed}`) * TAU;
  return (
    <group position={[at[0], at[1] + 0.15 * Math.sin(t * 0.11 + ph), at[2]]} rotation-z={0.12 * Math.sin(t * 0.09 + ph)}>
      <mesh castShadow><sphereGeometry args={[0.9, 16, 10]} /><meshStandardMaterial color="#ee6a1a" roughness={0.5} /></mesh>
      <mesh position={[0, 1.3, 0]}><cylinderGeometry args={[0.06, 0.06, 1.8, 6]} /><meshStandardMaterial color="#333" /></mesh>
      <mesh position={[0, 2.25, 0]}><boxGeometry args={[0.5, 0.35, 0.05]} /><meshStandardMaterial color="#f4d23a" /></mesh>
    </group>
  );
};

export default {};
