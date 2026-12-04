// Map: a dark relief map of the North Atlantic on a table (real coastlines from the map kit), MAREA's route drawn
// between Virginia Beach and Bilbao. Actions: map, name, line, draw, west, flag, east, flagb (pins and flags), phone,
// dot, station, enter, run, deep, arrive, stationb, flash, bubble (a message's trip), clock, repeat, laps, streak,
// counter, done (a stopwatch and dots crossing), click, call, video, round (a round trip), reps, ask, pour (recap).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, canvasTexture, FigLabel3D, glow, GlowLine, mat, rnd, TECH, type V3 } from "../../three/index";
import { countries } from "../../flat/map";
import { Ask, Bubble, Flag, grainTexture, lerpV, NIGHT, q, Shot, useBeat, Words, type Anchor } from "./kit";

const LON0 = -82, LON1 = 2, LAT0 = 22, LAT1 = 58, S = 7; // degrees per unit
const W = (LON1 - LON0) / S, H = (LAT1 - LAT0) / S;
const TY = 0.02; // the map's surface height
export const mp = (lon: number, lat: number, y = TY): V3 => [(lon - (LON0 + LON1) / 2) / S, y, -(lat - (LAT0 + LAT1) / 2) / S];
const ROUTE: [number, number][] = [[-75.98, 36.85], [-68, 37.2], [-55, 38.6], [-40, 40.4], [-25, 42.2], [-12, 43.6], [-2.98, 43.38]];
const VB = mp(-75.98, 36.85), BIL = mp(-2.98, 43.38), HOME = mp(-79.2, 37.9);
function routePts(y = TY + 0.04): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < ROUTE.length - 1; i++) for (let s = 0; s < 12; s++) {
    const u = s / 12, a = ROUTE[i]!, b = ROUTE[i + 1]!;
    out.push(mp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, y));
  }
  out.push(mp(ROUTE[ROUTE.length - 1]![0], ROUTE[ROUTE.length - 1]![1], y));
  return out;
}
const PTS = routePts();
const along = (u: number): V3 => { const x = Math.max(0, Math.min(1, u)) * (PTS.length - 1); const i = Math.floor(x); return lerpV(PTS[i]!, PTS[Math.min(PTS.length - 1, i + 1)]!, x - i); };

function mapTexture() {
  return canvasTexture("L0421-atlantic", 2048, Math.round((2048 * H) / W), (g) => {
    const w = 2048, h = Math.round((2048 * H) / W);
    const X = (lon: number) => ((lon - LON0) / (LON1 - LON0)) * w, Y = (lat: number) => ((LAT1 - lat) / (LAT1 - LAT0)) * h;
    const grd = g.createLinearGradient(0, 0, w, 0); grd.addColorStop(0, "#0b2a44"); grd.addColorStop(0.5, "#06192c"); grd.addColorStop(1, "#0b2a44");
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) {
      const x = rnd("bathy", i) * w, y = rnd("bathy", i + 999) * h, r = 20 + rnd("bathy", i + 1999) * 90, v = rnd("bathy", i + 2999) - 0.5;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, v > 0 ? `rgba(90,160,220,${0.5 * v})` : `rgba(0,0,0,${-0.7 * v})`); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    // the mid-ocean ridge, a pale wandering band down the middle of the Atlantic
    g.strokeStyle = "rgba(140,200,240,0.22)"; g.lineWidth = 10; g.beginPath();
    for (let lat = LAT0; lat <= LAT1; lat += 1) { const lon = -30 + 6 * Math.sin(lat * 0.21) - (lat - 40) * 0.15; const x = X(lon), y = Y(lat); if (lat === LAT0) g.moveTo(x, y); else g.lineTo(x, y); }
    g.stroke();
    g.strokeStyle = "rgba(120,180,230,0.12)"; g.lineWidth = 2;
    for (let lon = -80; lon <= 0; lon += 10) { g.beginPath(); g.moveTo(X(lon), 0); g.lineTo(X(lon), h); g.stroke(); }
    for (let lat = 25; lat <= 55; lat += 10) { g.beginPath(); g.moveTo(0, Y(lat)); g.lineTo(w, Y(lat)); g.stroke(); }
    g.fillStyle = "#33503f"; g.strokeStyle = "#6f9a78"; g.lineWidth = 3;
    for (const c of countries("110m")) {
      const geom = c.geometry;
      const polys: number[][][][] = geom.type === "Polygon" ? [geom.coordinates as number[][][]] : geom.type === "MultiPolygon" ? (geom.coordinates as number[][][][]) : [];
      for (const poly of polys) {
        g.beginPath();
        for (const ring of poly) { ring.forEach((pt, i) => { const x = X(pt[0]!), y = Y(pt[1]!); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }); g.closePath(); }
        g.fill("evenodd"); g.stroke();
      }
    }
  });
}

const Pin: React.FC<{ at: V3; k: number; color?: string }> = ({ at, k, color = TECH.amber }) => k <= 0.02 ? null : (
  <group position={at} scale={k}>
    <mesh position={[0, 0.35, 0]} material={glow(color, 1)}><sphereGeometry args={[0.1, 16, 12]} /></mesh>
    <mesh position={[0, 0.16, 0]} rotation-x={Math.PI} material={glow(color, 1)}><coneGeometry args={[0.07, 0.3, 12]} /></mesh>
  </group>
);
const Station: React.FC<{ at: V3; k: number }> = ({ at, k }) => k <= 0.02 ? null : (
  <group position={at} scale={0.35 * k}>
    <mesh position={[0, 0.25, 0]} material={mat("clay", "#c9d2dd")}><boxGeometry args={[1, 0.5, 0.7]} /></mesh>
    <mesh position={[0, 0.3, 0.36]} material={glow("#ffd27a", 1)}><planeGeometry args={[0.7, 0.15]} /></mesh>
  </group>
);

const Map: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const tex = React.useMemo(() => mapTexture(), []);
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 0, 0.3], dir: [0, 1.25, 0.95], d: 7.2 },
    west: { look: [VB[0] + 0.8, 0, VB[2]], dir: [0.15, 1.1, 1], d: 4.6 },
    east: { look: [BIL[0] - 0.8, 0, BIL[2]], dir: [-0.15, 1.1, 1], d: 4.6 },
    mid: { look: [0, 0, 0.2], dir: [0, 1.2, 1], d: 5.2 },
  };
  const pos = (on: string): V3 => on === "west" ? [VB[0] + 0.1, 0.6, VB[2] + 0.4] : on === "east" ? [BIL[0] - 1.8, 0.6, BIL[2] + 0.4] : [-0.8, 0.9, 1.4];
  // the line drawn on
  const lineK = has("line") || has("draw") ? Math.max(0.05 * k("line", 10), k("draw", 40)) : has("map") || has("run") || has("dot") ? 1 : 1;
  const drawK = has("line") ? lineK : has("recap") ? 1 : (has("line") ? lineK : 1);
  const lineShown = p.beat.id === "route" ? lineK : p.beat.id === "recap" ? k("line", 30) : 1;
  // a dot's trip (route2): phone -> station -> along the cable -> Bilbao
  let dot: V3 | null = null;
  if (has("dot") && f >= at("dot")) {
    if (p.beat.id === "route2") {
      const toSt = k("station", 14), run = k("run", Math.max(20, at("arrive", at("run") + 50) - at("run")));
      dot = run > 0 ? along(run) : lerpV(HOME, VB, toSt);
      if (has("arrive") && f >= at("arrive") + 6) dot = null;
    } else {
      const u = k("run", 10) > 0 ? k("run", 10) : Math.min(1, (f - at("dot")) / 14);
      dot = u < 1 ? along(u) : null;
    }
  }
  // laps: dots bouncing faster and faster (x_laps); round trip (x_why); a repeat (x_time)
  const lapDots: V3[] = [];
  if (has("laps") && f >= at("laps")) {
    const t = f - at("laps");
    for (let i = 0; i < 1 + Math.min(4, Math.floor(t / 20)); i++) { const ph = (t * (0.04 + 0.01 * i) + i * 0.27) % 2; lapDots.push(along(ph < 1 ? ph : 2 - ph)); }
  }
  if (has("round") && f >= at("round")) { const ph = Math.min(2, (f - at("round")) / 16); lapDots.push(along(ph < 1 ? ph : 2 - ph)); }
  if (has("repeat") && f >= at("repeat")) { const ph = ((f - at("repeat")) / 14) % 1; lapDots.push(along(ph)); }
  if (has("pour") && f >= at("pour")) for (let i = 0; i < 5; i++) lapDots.push(along((((f - at("pour")) / 30) + i / 5) % 1));
  if (has("run") && p.beat.id === "recap" && f >= at("run")) lapDots.push(along(((f - at("run")) / 30) % 1));
  // the stopwatch
  const clockOn = has("clock") && f >= at("clock");
  const clockEnd = has("done") ? at("done") : Infinity;
  const hand = clockOn ? Math.min(1, (Math.min(f, clockEnd) - at("clock")) / (has("done") ? Math.max(10, at("done") - at("clock")) : 30)) : 0;
  const CLOCK: V3 = [0.9, 0.05, 2.15];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="map" backdrop={NIGHT} floor="reflect" bloom={1.05} light={0.9}
      dust={{ c: [0, 1, 0], r0: 6, r1: 14, size: 0.08, color: "#8fc2ff" }} fog={{ color: "#03050c", near: 14, far: 36 }}>
      {/* the table and the map on it */}
      <Block size={[W + 1.2, 0.3, H + 1.2]} radius={0.06} material={mat("clay", "#1e1610", { roughness: 0.75 })} position={[0, -0.16, 0]} />
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.32, 0]}><planeGeometry args={[60, 40]} /><meshStandardMaterial map={grainTexture("mapfloor", "#141018", 30, 8000, "rgba(150,170,200,0.3)", 1024, 1024, 0.5, 1.2, 8)} roughness={0.9} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, TY, 0]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial map={tex} roughness={0.8} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={q(0.25 + 0.35 * (has("map") ? k("map", 20) : 1), 10)} />
      </mesh>
      {/* the cable's route */}
      <GlowLine points={PTS} k={lineShown} color={TECH.cyan} width={6} opacity={has("streak") && f >= at("streak") ? 0.6 + 0.4 * Math.abs(Math.sin(f * 0.4)) : 1} />
      {has("deep") && f >= at("deep") && (
        <group>
          {PTS.filter((_, i) => i % 3 === 0).map((pt, i) => <mesh key={i} position={[pt[0], TY - 0.3 * k("deep", 20), pt[2]]} material={glow("#1f6aa8", q(0.7 * k("deep", 20), 10))}><boxGeometry args={[0.04, 0.6 * k("deep", 20), 0.04]} /></mesh>)}
        </group>
      )}
      {has("name") && <FigLabel3D fig="MAREA" at={[-0.4, 0.5, 0.75]} start={at("name")} count={0} face="front" height={0.36} color={TECH.white} />}
      {/* pins, flags, stations */}
      <Pin at={VB} k={has("west") ? k("west", 10) : has("map") && p.beat.id !== "route" ? 1 : 0} />
      <Pin at={BIL} k={has("east") ? k("east", 10) : has("map") && p.beat.id !== "route" ? 1 : 0} />
      {has("flag") && <Flag flag="United States of America" position={[VB[0] - 0.6, TY, VB[2] - 0.5]} rise={k("flag", 20)} f={f} w={0.7} />}
      {has("flagb") && <Flag flag="Spain" position={[BIL[0] + 0.1, TY, BIL[2] - 0.6]} rise={k("flagb", 20)} f={f} w={0.7} />}
      {(has("station") || has("reps")) && <Station at={VB} k={k("station", 12)} />}
      {has("stationb") && <Station at={BIL} k={k("stationb", 12)} />}
      {has("phone") && <mesh position={[HOME[0], 0.08, HOME[2]]} material={glow("#ffffff", q(k("phone", 12), 10))}><boxGeometry args={[0.18, 0.04, 0.32]} /></mesh>}
      {dot && <mesh position={[dot[0], 0.14, dot[2]]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.1, 14, 10]} /></mesh>}
      {dot && <pointLight position={[dot[0], 0.5, dot[2]]} intensity={3} color={TECH.cyan} distance={2} />}
      {lapDots.map((d, i) => <mesh key={i} position={[d[0], 0.14, d[2]]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.09, 12, 8]} /></mesh>)}
      {has("reps") && PTS.filter((_, i) => i % 8 === 4).map((pt, i) => (
        <mesh key={i} position={[pt[0], 0.1, pt[2]]} material={glow(TECH.amber, q(k("reps", 10 + i * 4) * (has("flash") && f >= at("flash") ? 0.5 + 0.5 * Math.max(0, Math.sin(f * 0.3 - i)) : 1), 10))}><boxGeometry args={[0.16, 0.08, 0.1]} /></mesh>
      ))}
      {has("flash") && p.beat.id !== "recap" && f >= at("flash") && <pointLight position={[BIL[0], 0.6, BIL[2]]} intensity={5 * (1 - k("flash", 14))} color="#ffffff" distance={3} />}
      {has("bubble") && f >= at("bubble") && <group position={[BIL[0] - 0.4, 0.9 + 0.2 * k("bubble", 12), BIL[2]]} scale={0.6 * k("bubble", 10)} rotation-x={-0.5}><Bubble f={f} typing={1} /></group>}
      {/* icons for x_why: a cursor, a phone call ring, a play button at the west pin */}
      {has("click") && f >= at("click") && <mesh position={[VB[0] - 0.5, 0.5, VB[2] + 0.2]} rotation-z={0.5} material={glow("#ffffff", q(k("click", 8), 10))}><coneGeometry args={[0.12, 0.3, 3]} /></mesh>}
      {has("call") && f >= at("call") && <mesh position={[VB[0] - 0.9, 0.5, VB[2] - 0.3]} rotation-x={-0.6} material={glow("#3fdc7a", q(k("call", 8), 10))}><torusGeometry args={[0.14 + 0.03 * Math.sin(f * 0.6), 0.035, 8, 24]} /></mesh>}
      {has("video") && f >= at("video") && <mesh position={[VB[0] - 0.1, 0.55, VB[2] - 0.6]} rotation-x={-0.5} rotation-z={-Math.PI / 2} material={glow("#ff4d4d", q(k("video", 8), 10))}><circleGeometry args={[0.17, 3]} /></mesh>}
      {has("ask") && <Ask b={b} at={[0.2, 0.6, 0.3]} px={150} />}
      {/* the stopwatch on the map's edge */}
      {clockOn && (
        <group position={CLOCK} rotation-x={-0.9}>
          <mesh material={mat("brushed", "#c7ccd6")}><cylinderGeometry args={[0.42, 0.42, 0.08, 40]} /></mesh>
          <mesh position={[0, 0.045, 0]} rotation-x={-Math.PI / 2} material={mat("white", "#f2f4f8")}><circleGeometry args={[0.36, 40]} /></mesh>
          <mesh position={[0, 0.06, 0]} rotation-y={-hand * Math.PI * 2}><mesh position={[0, 0, -0.15]} material={glow(TECH.amber, 1)}><boxGeometry args={[0.03, 0.02, 0.3]} /></mesh></mesh>
          <mesh position={[0, 0, -0.5]} material={mat("brushed", "#c7ccd6")}><boxGeometry args={[0.12, 0.08, 0.14]} /></mesh>
        </group>
      )}
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
export default Map;
