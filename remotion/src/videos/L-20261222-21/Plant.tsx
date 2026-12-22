// Plant: Plant Vogtle near Waynesboro, Georgia, at dusk (after the EIA's Today in Energy note on Vogtle's four units and
// the published AP1000 outline: a tall cylindrical shield building with a water tank ring on its roof; the two older units'
// domed containments; hyperbolic cooling towers; turbine halls beside each unit; a switchyard and power lines). Unit Four's
// wall slices open on the reactor vessel inside. A route board stands in the foreground for the video's chapters, a ghost
// of Palo Verde rises at the side for the size comparison, power lines run to a town on the horizon.
// Actions: sun, dusk, night, river, pin, units, unitsB, unitfour, solo, zoomin, lampsA, towersup, plume, plumeB, drift,
// drops, droplets, rain, pond, nochim, smoke, lines, year, mw, drum, tank, cut, wallpart, vessel, pipesin, vcut,
// coreglow, heatpath, spin, palo, paloBar, paloSlide, vogBar, crown, paloOut, ra..rf, pool, crane.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FigLabel3D, Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BACK, DUSK, Hit, hitFrames, q, Shot, SignBoard, useBeat, Words, grainTexture, lerpV, type Anchor } from "./kit";
import { Cross, flowPts, Plume, Smoke, Vessel, HOT, CHER, MET } from "./reactor";

const UNITS: { x: number; ap: boolean }[] = [{ x: -13, ap: false }, { x: -6.5, ap: false }, { x: 2, ap: true }, { x: 9, ap: true }];
const TOWERS: V3[] = [[-17, 0, -16], [-8, 0, -18], [3, 0, -17], [13, 0, -16]];
const U4: V3 = [9, 0, 0];
const ROUTE_AT: V3 = [-1, 0, 14];
const TOWN: V3 = [46, 0, -8];
const SWITCH: V3 = [20, 0, 3];
const PALO: V3 = [-34, 0, -2];

/** A hyperbolic cooling tower, base radius rb, height h, built from stacked frustums. `cut` removes its front. */
const Tower: React.FC<{ at: V3; h?: number; rb?: number; rise?: number; cut?: boolean }> = ({ at, h = 15, rb = 4.2, rise = 1, cut = false }) => {
  const n = 8;
  const r = (u: number) => rb * (0.6 + 0.4 * Math.pow(Math.abs(u - 0.75) / 0.75, 1.7));
  return (
    <group position={at} scale={[1, Math.max(0.02, rise), 1]}>
      {Array.from({ length: n }, (_, i) => {
        const u0 = i / n, u1 = (i + 1) / n;
        return (
          <mesh key={i} position={[0, ((u0 + u1) / 2) * h, 0]} material={mat("clay", i % 2 ? "#cbc8bf" : "#c4c1b8", { side: 2 })}>
            <cylinderGeometry args={[r(u1), r(u0), h / n + 0.01, 48, 1, true, cut ? 0.9 : 0, cut ? Math.PI * 2 - 1.8 : Math.PI * 2]} />
          </mesh>
        );
      })}
      {Array.from({ length: 16 }, (_, i) => <mesh key={`l${i}`} position={[Math.sin((i / 16) * Math.PI * 2) * rb, 0.4, Math.cos((i / 16) * Math.PI * 2) * rb]} material={mat("clay", "#8f8c84")}><boxGeometry args={[0.25, 0.8, 0.25]} /></mesh>)}
    </group>
  );
};

/** A domed containment (the older units): cylinder and hemisphere. */
const Dome: React.FC<{ x: number; lit: number; rise: number }> = ({ x, lit, rise }) => (
  <group position={[x, 0, 0]} scale={[1, Math.max(0.02, rise), 1]}>
    <mesh position={[0, 4, 0]} material={mat("clay", "#b3aea4", { emissive: "#ffd9a0", emissiveIntensity: q(0.05 * lit) })}><cylinderGeometry args={[2.8, 2.8, 8, 40]} /></mesh>
    <mesh position={[0, 8, 0]} material={mat("clay", "#dcd8cf")}><sphereGeometry args={[2.8, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <mesh position={[3.6, 2.2, -2]} material={mat("clay", "#9aa0a8")}><boxGeometry args={[4, 4.4, 5]} /></mesh>
  </group>
);

/** An AP1000 shield building: a tall cylinder, a conical roof, the water tank ring on top; `open` slices the front. */
const Shield: React.FC<{ x: number; lit: number; rise: number; open?: number; tankLit?: number }> = ({ x, lit, rise, open = 0, tankLit = 0 }) => {
  const gap = 1.6 * Math.max(0, Math.min(1, open));
  return (
    <group position={[x, 0, 0]} scale={[1, Math.max(0.02, rise), 1]}>
      <mesh position={[0, 5, 0]} material={mat("clay", "#b9b4aa", { side: 2, emissive: "#ffd9a0", emissiveIntensity: q(0.06 * lit) })}>
        <cylinderGeometry args={[3, 3, 10, 48, 1, true, gap / 2, Math.PI * 2 - gap]} />
      </mesh>
      {gap > 0.02 && [-1, 1].map((s) => <mesh key={s} position={[Math.sin((s * gap) / 2) * 2.85, 5, Math.cos((s * gap) / 2) * 2.85]} rotation-y={(s * gap) / 2} material={mat("clay", "#a9a59c")}><boxGeometry args={[0.35, 10, 0.3]} /></mesh>)}
      <mesh position={[0, 10.9, 0]} material={mat("clay", "#d3cfc6", { side: 2 })}><coneGeometry args={[3.05, 1.8, 48, 1, true, gap / 2, Math.PI * 2 - gap]} /></mesh>
      <mesh position={[0, 12.2, 0]} material={mat("clay", "#cdc9c0", { emissive: CHER, emissiveIntensity: q(0.6 * tankLit) })}><cylinderGeometry args={[1.5, 1.5, 1, 32]} /></mesh>
      <mesh position={[0, 0.05, 0]} material={mat("clay", "#6f6b63")}><cylinderGeometry args={[3.4, 3.4, 0.1, 48]} /></mesh>
      {/* its turbine hall */}
      <mesh position={[4.6, 2.6, -2.5]} material={mat("clay", "#a3a9b2")}><boxGeometry args={[4.6, 5.2, 6]} /></mesh>
    </group>
  );
};

const Plant: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const route = ((p.beat.params as { route?: string[] }).route ?? []);
  // light and sky
  const night = Math.max(k("night", 30), k("dusk", 40) * 0.5);
  const dayK = k("sun", 30) * (1 - k("night", 30));
  const backdrop = night > 0.5 ? BACK : DUSK;
  // the buildings rising, units lit
  const riseU = (i: number) => (has("units") ? k("units", 18, 0, 0) >= 0 && f >= at("units") + i * 6 ? Math.min(1, (f - at("units") - i * 6) / 14) : 0 : 1);
  const unitLit = (i: number) => Math.max(has("unitsB") ? k("unitsB", 16) : 0.4, i === 3 ? Math.max(k("unitfour", 16), k("zoomin", 16)) : 0) * (i !== 3 ? 1 - 0.8 * k("solo", 18) : 1);
  const u4rise = has("unitfour") && has("units") ? Math.min(1, Math.max(0, (f - at("unitfour")) / 14)) : riseU(3);
  const towersUp = has("towersup") ? k("towersup", 24) : 1;
  const plume = Math.max(0.55, k("plume", 24), k("plumeB", 24) * 1.3, has("plume") || has("plumeB") ? 0 : 0.7);
  const drift = has("drift") && on("drift") ? (f - at("drift")) * 0.03 : 0;
  const open = has("cut") ? k("cut", 24) : has("vessel") || has("vcut") ? 1 : 0;
  const wall = k("wallpart", 20);
  const vesselRise = has("vessel") ? k("vessel", 20) : open;
  const vcut = has("vcut") ? k("vcut", 20) : 0.3;
  const coreG = Math.max(k("coreglow", 16), open * 0.6);
  const heat = Math.max(k("heatpath", 30), 0);
  const lines = Math.max(k("lines", 16), k("unitsB", 16) * 0.6);
  const rain = k("rain", 16), drops = Math.max(k("drops", 16), k("droplets", 16));
  const pond = k("pond", 20);
  const nochim = has("nochim") ? k("nochim", 12) : 0;
  const nochimX = has("nochim") && on("nochim") ? Math.min(1, (f - at("nochim") - 16) / 10) : 0;
  const smoke = has("smoke") ? k("smoke", 12) : 0;
  const smokeX = has("smoke") && on("smoke") ? Math.min(1, (f - at("smoke") - 16) / 10) : 0;
  const pin = k("pin", 14);
  const palo = Math.max(k("palo", 20) * (1 - k("paloOut", 20)), 0);
  const paloX = PALO[0] + 10 * k("paloSlide", 24);
  const paloBar = k("paloBar", 24), vogBar = k("vogBar", 30);
  const crown = k("crown", 20);
  const drum = k("drum", 30);
  const spin = has("spin") ? k("spin", 20) : 0.3;
  const pool = k("pool", 16), crane = k("crane", 20);
  const stops = ["ra", "rb", "rc", "rd", "re", "rf"].map((n) => k(n, 12));
  // the route board: how many stops are up (rb lights two)
  const shown = [stops[0]!, Math.max(stops[1]!, 0), stops[1]!, stops[2]!, Math.max(stops[3]!, stops[2]! * (has("rd") ? 0 : 1)), stops[4]!, stops[5]!];
  if (has("rd") && !has("re")) { shown[4] = stops[3]!; shown[5] = stops[3]!; shown[6] = stops[3]!; }
  const anchors: Record<string, Anchor> = {
    site: { look: [0, 4, -2], dir: [0.25, 0.42, 1], d: 52 },
    units: { look: [-2, 5, 0], dir: [0.18, 0.3, 1], d: 34 },
    unitfour: { look: [9, 6, 0], dir: [0.35, 0.18, 1], d: 34 },
    vessel: { look: [9, 4.2, 1], dir: [0.15, 0.12, 1], d: 16 },
    towers: { look: [-2, 9, -16], dir: [0.12, 0.2, 1], d: 46 },
    compare: { look: [-14, 6, 0], dir: [0, 0.22, 1], d: 46 },
    route: { look: [ROUTE_AT[0], 4.2, ROUTE_AT[2]], dir: [0.05, 0.08, 1], d: 15 },
  };
  const pos = (n: string): V3 => n === "year" ? [U4[0] - 1.8, 8.6, 3.4] : n === "unitfour" ? [U4[0] - 1.8, 7.2, 3.4]
    : n === "paloBar" ? [-24.5, 8.6 * paloBar + 1.4, 3.6] : anchors[n]?.look ?? [0, 4, 0];
  const signP: V3 = [-4.5, 9.6, 10];
  const hp: V3[] = [[U4[0], 4, 0.5], [U4[0] + 4.6, 3, -1], [SWITCH[0], 5, SWITCH[2]]];
  const linePath: V3[] = [[SWITCH[0], 7, SWITCH[2]], [30, 7, -2], [TOWN[0], 7, TOWN[2]]];
  const gnd = React.useMemo(() => grainTexture("L2221-grass", "#3e5532", 30, 2400, "rgba(255,255,255,0.12)", 1024, 1024, 0.5, 1.2, 6), []);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="plant" backdrop={backdrop} floor={false} bloom={1.0} fov={38}
      fog={{ color: night > 0.5 ? "#0b1020" : "#5a4a52", near: 60, far: 170 }}>
      <Focus at={anchors.unitfour!.look} range={20} />
      <hemisphereLight args={["#ffd7b0", "#2a3340", q(0.6 + 0.8 * dayK - 0.4 * night)]} />
      <directionalLight position={[-30, 18 + 20 * dayK, 20]} intensity={q(1.4 + 1.2 * dayK - 0.8 * night)} color={night > 0.5 ? "#9fb6ff" : "#ffc28a"} />
      {/* ground and river */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]}><planeGeometry args={[220, 160]} /><meshStandardMaterial map={gnd} roughness={0.95} metalness={0} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 24]} material={mat("glass", "#2f5e7a", { emissive: "#355f80", emissiveIntensity: q(0.25 + 0.15 * Math.sin(f * 0.05)) })}><planeGeometry args={[220, 9]} /></mesh>
      {has("river") && Array.from({ length: 10 }, (_, i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[-60 + ((f * 0.15 + i * 13) % 130), 0.05, 22 + (i % 3) * 1.6]} material={glow("#bfe0ff", 0.4 * k("river", 16))}><planeGeometry args={[3, 0.12]} /></mesh>)}
      {/* the units */}
      <Hit f={f} hit={hitFrames(b)} amp={0.01}>
        {UNITS.map((u, i) => (u.ap
          ? <Shield key={i} x={u.x} lit={unitLit(i)} rise={i === 3 ? u4rise : riseU(i)} open={i === 3 ? open : 0} tankLit={i === 3 ? k("tank", 14) : 0} />
          : <Dome key={i} x={u.x} lit={unitLit(i)} rise={riseU(i)} />))}
      </Hit>
      {/* work lamps */}
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-16 + i * 4, 3, 5]} material={glow("#ffe2a8", q(0.25 + 0.75 * Math.max(k("lampsA", 12), night)))}><sphereGeometry args={[0.18, 8, 6]} /></mesh>)}
      {/* the cut wall of Unit Four slid aside, and the vessel inside */}
      {wall > 0.02 && <mesh position={[U4[0] + 3.4 * wall, 5, 3.4]} rotation-y={0.4 * wall} material={mat("clay", "#d6d2c8")}><boxGeometry args={[2.4, 10, 0.9]} /></mesh>}
      {open > 0.02 && (
        <group position={[U4[0], 0.3, 0.2]} scale={0.62 * Math.max(0.05, vesselRise)}>
          <Vessel f={f} cut={vcut} glowK={coreG} rods={0.3} flow={0.6} bright={0} />
        </group>
      )}
      {k("pipesin", 18) > 0.02 && [[-1, 1], [1, 1]].map(([s], i) => <mesh key={i} position={[U4[0] + s! * 1.9, 3.4, 0.4]} rotation-z={Math.PI / 2} material={mat("brushed", "#9aa3b2", MET)}><cylinderGeometry args={[0.3, 0.3, 1.6 * k("pipesin", 18), 16]} /></mesh>)}
      {drum > 0.02 && <mesh position={[U4[0], 10.2, 0]} rotation-x={Math.PI / 2} material={glow(TECH.cyan, q(0.8 * drum))}><torusGeometry args={[3.2, 0.06, 6, 64, Math.PI * 2 * drum]} /></mesh>}
      {/* the path of heat, out to the switchyard */}
      {heat > 0.02 && flowPts(hp, f, 16, 0.02).map((pt, i) => <mesh key={i} position={pt} material={glow(HOT, q(heat))}><sphereGeometry args={[0.28, 8, 6]} /></mesh>)}
      {/* roof fans on the turbine halls */}
      {UNITS.filter((u) => u.ap).map((u, i) => (
        <group key={i} position={[u.x + 4.6, 5.3, -2.5]} rotation-y={f * (0.04 + 0.3 * spin)}>
          {[0, 1].map((j) => <mesh key={j} rotation-y={(j * Math.PI) / 2} material={mat("brushed", "#d0d6e0", MET)}><boxGeometry args={[1.8, 0.06, 0.25]} /></mesh>)}
        </group>
      ))}
      {/* cooling towers and their plumes */}
      {TOWERS.map((t, i) => (
        <group key={i}>
          <Tower at={t} rise={towersUp} cut={i === 1 && (rain > 0.02 || pond > 0.02)} />
          <Plume f={f + i * 40} at={[t[0] + drift * 4, t[1] + 15 * towersUp, t[2]]} k={q(plume * towersUp)} h={12} w={3} seed={`t${i}`} />
        </group>
      ))}
      {/* inside the cut tower: warm water raining into the basin, droplets in the plume */}
      {rain > 0.02 && Array.from({ length: 30 }, (_, i) => { const u = ((f * 0.03 + i / 30) % 1); return <mesh key={i} position={[TOWERS[1]![0] + (i % 6 - 2.5) * 0.9, 6 - u * 5.6, TOWERS[1]![2] + 2.5]} material={glow("#9fd0ff", q(0.8 * rain))}><boxGeometry args={[0.05, 0.4, 0.05]} /></mesh>; })}
      {pond > 0.02 && <mesh position={[TOWERS[1]![0], 0.15, TOWERS[1]![2]]} rotation-x={-Math.PI / 2} material={glow("#4a90d0", q(0.6 * pond))}><circleGeometry args={[3.6 * pond, 40]} /></mesh>}
      {drops > 0.02 && Array.from({ length: 40 }, (_, i) => { const u = ((f * 0.01 + i / 40) % 1); return <mesh key={i} position={[TOWERS[1]![0] + Math.sin(i * 2.4) * (1.5 + 3 * u), 15 + u * 8, TOWERS[1]![2] + Math.cos(i * 1.7) * 2]} material={glow("#dff1ff", q(0.9 * drops * (1 - u)))}><sphereGeometry args={[0.16, 8, 6]} /></mesh>; })}
      {/* ghost chimney and smoke, struck out */}
      {nochim > 0.02 && <mesh position={[-11, 7, -10]} material={mat("clay", "#7c6f66", { transparent: true, opacity: q(0.55 * nochim * (1 - 0.5 * Math.max(0, nochimX))) })}><cylinderGeometry args={[0.8, 1.1, 14 * nochim, 24]} /></mesh>}
      <Cross k={Math.max(0, nochimX)} s={5} position={[-11, 9, -8]} />
      <Smoke o={smoke * (1 - 0.6 * Math.max(0, smokeX))} t={smoke} position={[-11, 13, -9]} scale={3} />
      <Cross k={Math.max(0, smokeX)} s={5} position={[-11, 16, -7]} />
      {/* switchyard, pylons and lines to the town */}
      {[SWITCH, [30, 0, -2] as V3, TOWN].map((pt, i) => (
        <group key={i} position={pt}>
          <mesh position={[0, 3.5, 0]} material={mat("brushed", "#9aa3b2", MET)}><cylinderGeometry args={[0.12, 0.35, 7, 6]} /></mesh>
          <mesh position={[0, 7, 0]} material={mat("brushed", "#9aa3b2", MET)}><boxGeometry args={[3, 0.15, 0.15]} /></mesh>
        </group>
      ))}
      {linePath.slice(1).map((pt, i) => { const a = linePath[i]!; const d: V3 = [pt[0] - a[0], 0, pt[2] - a[2]]; const L = Math.hypot(d[0], d[2]); return <mesh key={i} position={lerpV(a, pt, 0.5)} rotation-y={Math.atan2(d[0], d[2])} material={mat("brushed", "#5b6270", MET)}><boxGeometry args={[0.04, 0.04, L]} /></mesh>; })}
      {lines > 0.02 && flowPts(linePath, f, 10, 0.02).map((pt, i) => <mesh key={i} position={pt} material={glow(TECH.cyan, q(lines))}><sphereGeometry args={[0.3, 8, 6]} /></mesh>)}
      <group position={TOWN}>{Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[(i % 7) * 2.2 - 6, 1 + (i % 3), Math.floor(i / 7) * 3]} material={mat("clay", "#3a3f4a", { emissive: "#ffcf80", emissiveIntensity: q(0.2 + 0.8 * Math.max(lines, night)) })}><boxGeometry args={[1.6, 2 + 2 * (i % 3), 1.6]} /></mesh>)}</group>
      {/* the pool building beside Unit Four, its crane */}
      <group position={[U4[0] - 5.5, 0, 4]}>
        <mesh position={[0, 1.6, 0]} material={mat("clay", "#b5b1a8", { emissive: CHER, emissiveIntensity: q(0.5 * pool) })}><boxGeometry args={[3.4, 3.2, 3.4]} /></mesh>
        {crane > 0.02 && <mesh position={[0, 3.4 + 1.6 * crane, 0]} material={glow(CHER, q(0.8 * crane))}><boxGeometry args={[0.5, 2.4, 0.5]} /></mesh>}
      </group>
      {/* the map pin over the site */}
      {pin > 0.02 && (
        <group position={[0, 22 - 6 * pin, 4]}>
          <mesh material={glow(TECH.amber, 1)}><sphereGeometry args={[1.0, 20, 14]} /></mesh>
          <mesh position={[0, -1.6, 0]} rotation-x={Math.PI} material={glow(TECH.amber, 1)}><coneGeometry args={[0.8, 2, 20]} /></mesh>
        </group>
      )}
      {/* Palo Verde's ghost and the board of bars */}
      {palo > 0.02 && (
        <group position={[paloX, 0, PALO[2]]}>
          {[-6, 0, 6].map((x, i) => <mesh key={i} position={[x, 5 * palo, 0]} material={mat("glass", "#9fc7ff", { transparent: true, opacity: q(0.3 * palo), emissive: "#7fb0ff", emissiveIntensity: 0.6, depthWrite: false })}><capsuleGeometry args={[2.6, 5 * palo, 8, 24]} /></mesh>)}
        </group>
      )}
      {(paloBar > 0.02 || vogBar > 0.02) && (
        <group position={[-22, 0, 3]}>
          <mesh position={[0, 6, -0.3]} material={mat("glossy", "#141a26")}><boxGeometry args={[9, 12, 0.3]} /></mesh>
          <mesh position={[-2.2, 1 + 4.3 * paloBar, 0]} material={glow("#7fb0ff", 0.9)}><boxGeometry args={[2.6, 8.6 * paloBar + 0.01, 0.2]} /></mesh>
          <mesh position={[2.2, 1 + 5.0 * vogBar, 0]} material={glow(TECH.amber, 0.95)}><boxGeometry args={[2.6, 10 * vogBar + 0.01, 0.2]} /></mesh>
        </group>
      )}
      {crown > 0.02 && (
        <group position={[-2, 16 + 2 * crown, 2]} scale={q(crown)} rotation-y={f * 0.02}>
          <mesh material={glow("#ffd34d", 1)}><cylinderGeometry args={[1.6, 1.2, 1.2, 5, 1, true]} /></mesh>
          {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.sin((i / 5) * Math.PI * 2) * 1.5, 0.9, Math.cos((i / 5) * Math.PI * 2) * 1.5]} material={glow("#ffd34d", 1)}><coneGeometry args={[0.3, 0.8, 8]} /></mesh>)}
        </group>
      )}
      {/* the year and rating plates on Unit Four's sign post */}
      {(has("year") || has("mw") || has("unitfour")) && <mesh position={[U4[0] - 1.8, 7.9, 3.3]} material={mat("glossy", "#141a26")}><boxGeometry args={[3.8, 2.8, 0.12]} /></mesh>}
      {/* the route board */}
      {route.length > 0 && (
        <group position={ROUTE_AT}>
          <mesh position={[0, 4.2, -0.15]} material={mat("glossy", "#10151f")}><boxGeometry args={[14.5, 6.2, 0.2]} /></mesh>
          {route.map((name, i) => {
            const kk = shown[i] ?? 0;
            const col = i === route.length - 1 ? TECH.amber : TECH.cyan;
            const x = -5.9 + (i % 4) * 3.95, y = 5.8 - Math.floor(i / 4) * 2.6;
            return (
              <group key={i} position={[x, y + 0.6 * (1 - kk), 0]}>
                <mesh material={glow(col, q(0.2 + 0.7 * kk))}><boxGeometry args={[3.6, 0.08, 0.05]} /></mesh>
                {kk > 0.02 && <FigLabel3D fig={name} at={[0, 0.55, 0.06]} start={0} count={0} face="front" height={0.5} color={i === route.length - 1 ? TECH.amber : TECH.white} />}
              </group>
            );
          })}
        </group>
      )}
      <SignBoard b={b} at={signP} w={4.4} h={1.1} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.55} figH={() => 0.75} />
    </Shot>
  );
};
export default Plant;
