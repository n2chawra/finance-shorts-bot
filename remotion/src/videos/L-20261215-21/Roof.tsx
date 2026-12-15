// Roof: a data-centre building cut open at night: the hall of racks inside, a hot (red) pipe rising to a cooling tower
// on the roof and a cold (blue) pipe back down, a pump at the pipes' foot, the tower's fan on top, water raining down
// inside it into a basin, vapour pouring out of the top; a fresh-water main from the street, a power line in, a power
// bar beside the building, a tall glass on the roof's ledge, city lights far below.
// Actions: lights, lightsup, dimall, hall, feed, pump, warm, cool, tower, fan, fanfast, spray, basin, coolbasin, air,
// mist, rise, sky, heatout, main, low, refill, glass, drop, drops, rain, ripple, fill, figd, figg, bar, split, figb,
// meter, spin. Figures from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { Beam, Dots, FloorGrid, lerpV, NIGHT, Outline, q, Ripples, Shot, SignBoard, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { Meter } from "./meter";

const HOT = "#ff6a4a", COLD = "#3fa9ff", AMBER = "#ffb347";
const BW = 12, BD = 6, BH = 5;               // the building
const T: V3 = [3.4, BH, -0.6];               // the tower's foot on the roof
const TH = 3.2, TW = 2.6;
const GL: V3 = [-3.8, BH, 2.55];             // the glass on the ledge
const BAR: V3 = [-9, 0, 1];                  // the power bar's foot
const PUMP: V3 = [4.6, 0.55, 2.3];

const Roof: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const lights = Math.max(0.35, k("lights", 12) * 0.7, k("lightsup", 12)) * (1 - 0.7 * Math.max(k("dimall", 10) - k("lightsup", 10), 0));
  const hall = Math.max(0.2, k("hall", 12));
  const fan = Math.max(k("fan", 12), k("fanfast", 12), has("tower") || has("spray") || has("mist") ? 0.5 : 0);
  const fanSpeed = 0.05 + 0.25 * k("fan", 12) + 0.35 * k("fanfast", 12);
  const spray = Math.max(k("spray", 12), has("mist") || has("rise") || has("basin") ? 0.6 : 0);
  const mist = Math.max(k("mist", 16), k("rise", 16), k("heatout", 16) * 0.5);
  const sky = k("sky", 40);
  const heatout = k("heatout", 16);
  const warm = k("warm", 10), cool = k("cool", 10), pump = Math.max(k("pump", 10), warm * 0.6, cool * 0.6);
  const main = k("main", 12);
  const level = 0.55 - 0.35 * k("low", 24) + 0.35 * k("refill", 30);
  const basinCool = Math.max(k("coolbasin", 20), k("basin", 20) * 0.5);
  const feed = k("feed", 10);
  const bar = Math.max(k("bar", 20), has("split") || has("figb") ? 1 : 0), split = k("split", 18);
  const towerK = k("tower", 14);
  // particles
  const sprayPts = spray > 0.02 ? Array.from({ length: 60 }, (_, i): V3 => {
    const u = ((f * 0.04) + rnd("sp", i)) % 1;
    return [T[0] + (rnd("sp", i + 99) - 0.5) * (TW - 0.5), T[1] + TH - 0.4 - u * (TH - 0.8), T[2] + (rnd("sp", i + 199) - 0.5) * (TW - 0.5)];
  }) : [];
  const airPts = has("air") && on("air") ? Array.from({ length: 30 }, (_, i): V3 => {
    const u = ((f * 0.03) + rnd("ai", i)) % 1;
    return [T[0] + (rnd("ai", i + 50) - 0.5) * (TW - 0.6), T[1] + 0.3 + u * (TH + 0.5), T[2] + TW / 2 + 0.05];
  }) : [];
  const mistPts = mist > 0.02 ? Array.from({ length: 40 }, (_, i): V3 => {
    const u = ((f * (0.006 + 0.006 * k("rise", 16))) + i / 40) % 1;
    const drift = (2 + 14 * sky) * u;
    return [T[0] + (rnd("mi", i) - 0.5) * 1.6 + drift, T[1] + TH + 0.6 + u * (6 + 8 * sky), T[2] + (rnd("mi", i + 40) - 0.5) * 1.6 - drift * 0.4];
  }) : [];
  const pipeBeads = (a: V3, m: V3, c: V3, n: number, speed: number) => Array.from({ length: n }, (_, i): V3 => {
    const u = ((f * speed) + i / n) % 1;
    return u < 0.5 ? lerpV(a, m, u * 2) : lerpV(m, c, (u - 0.5) * 2);
  });
  const hotA: V3 = [4.3, 0.6, 2.3], hotM: V3 = [4.3, BH + 0.4, 2.3], hotC: V3 = [T[0] + 0.6, T[1] + TH - 0.4, T[2] + TW / 2];
  const coldA: V3 = [T[0] - 0.6, T[1] + 0.3, T[2] + TW / 2], coldM: V3 = [5.0, BH + 0.2, 2.3], coldC: V3 = [5.0, 0.6, 2.3];
  const mainA: V3 = [-12, 0.25, 4.5], mainM: V3 = [5.6, 0.25, 4.5], mainC: V3 = [5.6, BH + 0.3, 0.6];
  const feedA: V3 = [-12, 4.6, -2.8], feedC: V3 = [-BW / 2, 3.8, -2.8];
  // drops into the glass
  const dropAt = (n: string, i: number) => (has(n) && on(n) ? ((f - at(n)) - i * 10) / 14 : -1);
  const drops: V3[] = [];
  const d0 = dropAt("drop", 0);
  if (d0 >= 0 && d0 < 1) drops.push([GL[0], GL[1] + 3.2 - 2.0 * d0 * d0, GL[2]]);
  for (let i = 0; i < 8; i++) { const u = dropAt("drops", i); if (u >= 0 && u < 1) drops.push([GL[0] + (rnd("gd", i) - 0.5) * 0.15, GL[1] + 3.2 - 2.0 * u * u, GL[2]]); }
  const rain = has("rain") && on("rain") ? Array.from({ length: 70 }, (_, i): V3 => {
    const u = ((f - at("rain")) * 0.035 + rnd("rn", i)) % 1;
    return [(rnd("rn", i + 70) - 0.5) * BW, BH + 4 - u * 4, (rnd("rn", i + 140) - 0.5) * BD];
  }) : [];
  const glassK = Math.max(k("glass", 12), has("drop") || has("drops") || has("figd") || has("figg") ? 0.8 : 0);
  const glassLevel = 0.35 + 0.08 * Math.min(8, has("drops") && on("drops") ? Math.floor((f - at("drops")) / 10) : 0) / 8 * 3 + 0.25 * k("fill", 40);
  const ringAt = Math.min(has("drop") ? at("drop") + 14 : Infinity, has("ripple") ? at("ripple") : Infinity, has("drops") ? at("drops") + 14 : Infinity);
  const flash = (n: string) => (has(n) && on(n) ? Math.max(0, 1 - (f - at(n)) / 20) : 0);
  const fly = (f * fanSpeed) % (Math.PI * 2);
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 3.8, 0], dir: [0.35, 0.3, 1], d: 14 },
    hall: { look: [0, 1.6, 0.5], dir: [0.2, 0.18, 1], d: 10 },
    pipes: { look: [4.6, 3, 2.3], dir: [0.7, 0.2, 1], d: 8.5 },
    tower: { look: [T[0], T[1] + 1.6, T[2]], dir: [0.25, 0.3, 1], d: 8.5 },
    top: { look: [T[0] + 0.6, T[1] + TH + 0.6, T[2]], dir: [0.3, 0.12, 1], d: 9 },
    glass: { look: [GL[0], GL[1] + 1.1, GL[2]], dir: [0.12, 0.22, 1], d: 5 },
    main: { look: [-3, 0.8, 4.5], dir: [0.25, 0.4, 1], d: 10 },
    board: { look: [BAR[0] + 1.2, 4.2, BAR[2]], dir: [0.3, 0.12, 1], d: 11 },
  };
  const pos = (on2: string): V3 => on2 === "glass" ? [GL[0] + 2.1, GL[1] + 0.9, GL[2] + 0.2] : on2 === "board" ? [BAR[0], 5.5, BAR[2] + 0.6] : [0, BH + 2, 2];
  const city = React.useMemo(() => Array.from({ length: 1400 }, (_, i): V3 => [(rnd("ct", i) - 0.5) * 120, 0.1, -12 - rnd("ct", i + 1400) * 50]), []);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="roof" backdrop={NIGHT} floor="reflect" bloom={1.2} light={0.85}
      dust={{ c: [0, 4, 0], r0: 8, r1: 26, size: 0.1, color: "#9fc8ff" }} fog={{ color: "#03050c", near: 22, far: 90 }}>
      <FloorGrid x0={-14} x1={14} z0={-6} z1={8} y={0.003} step={0.8} color="#1e2a40" o={0.5} />
      <Dots pts={city} color="#ffd59a" size={0.8} o={0.85} />
      <Hit f={f} hit={hitFrames(b)}>
        {/* the building: floor, back wall, side walls with windows, the roof slab; the front cut away */}
        <mesh position={[0, 0.1, 0]} material={mat("clay", "#1a1e26")}><boxGeometry args={[BW, 0.2, BD]} /></mesh>
        <mesh position={[0, BH / 2, -BD / 2]} material={mat("clay", "#20252e")}><boxGeometry args={[BW, BH, 0.2]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[(s * BW) / 2, BH / 2, 0]} material={mat("clay", "#232832")}><boxGeometry args={[0.2, BH, BD]} /></mesh>)}
        <mesh position={[0, BH, 0]} material={mat("clay", "#2a2f38")}><boxGeometry args={[BW + 0.3, 0.25, BD + 0.3]} /></mesh>
        <mesh position={[0, BH + 0.4, BD / 2 + 0.1]} material={mat("brushed", "#3a404a")}><boxGeometry args={[BW + 0.3, 0.55, 0.12]} /></mesh>
        {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[-BW / 2 + 0.6 + i * 1.2, BH * 0.62, -BD / 2 + 0.12]} material={glow("#ffd9a0", q(0.2 + 0.6 * lights, 10))}><boxGeometry args={[0.7, 0.5, 0.02]} /></mesh>)}
        {/* the hall of racks inside */}
        {[-1.3, 1.1].map((z, r) => Array.from({ length: 8 }, (_, i) => (
          <group key={`${r}-${i}`} position={[-4.6 + i * 1.15, 0, z]}>
            <mesh position={[0, 1.35, 0]} material={mat("brushed", "#15181e")}><boxGeometry args={[0.8, 2.5, 1.1]} /></mesh>
            <mesh position={[0, 1.35, 0.56]} material={glow(i % 3 ? "#5ad17a" : TECH.cyan, q(0.15 + 0.7 * hall * (0.7 + 0.3 * Math.sin(f * 0.1 + i)), 10))}><boxGeometry args={[0.6, 2.2, 0.01]} /></mesh>
          </group>
        )))}
      </Hit>
      {/* pipes: hot up, cold down, and the pump */}
      <Beam a={hotA} b={hotM} r={0.14} color={HOT} o={0.35 + 0.5 * warm} />
      <Beam a={hotM} b={hotC} r={0.14} color={HOT} o={0.35 + 0.5 * warm} />
      <Beam a={coldA} b={coldM} r={0.14} color={COLD} o={0.35 + 0.5 * cool} />
      <Beam a={coldM} b={coldC} r={0.14} color={COLD} o={0.35 + 0.5 * cool} />
      <Dots pts={warm > 0.02 ? pipeBeads(hotA, hotM, hotC, 16, 0.02) : []} color="#ffb09a" size={0.24} o={q(warm)} />
      <Dots pts={cool > 0.02 ? pipeBeads(coldA, coldM, coldC, 16, 0.02) : []} color="#bfe6ff" size={0.24} o={q(cool)} />
      <group position={PUMP}>
        <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#3a404a")}><cylinderGeometry args={[0.5, 0.5, 0.5, 24]} /></mesh>
        <group rotation-z={f * (0.02 + 0.3 * pump)} position={[0, 0, 0.27]}>
          {[0, 1, 2, 3].map((j) => <mesh key={j} rotation-z={(j * Math.PI) / 2} material={glow(TECH.cyan, q(0.2 + 0.7 * pump))}><boxGeometry args={[0.8, 0.08, 0.02]} /></mesh>)}
        </group>
      </group>
      {/* the cooling tower */}
      <group position={T}>
        {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz], i) => <mesh key={i} position={[(sx! * TW) / 2, TH / 2, (sz! * TW) / 2]} material={mat("brushed", "#4a505a")}><boxGeometry args={[0.12, TH, 0.12]} /></mesh>)}
        <mesh position={[0, TH / 2, -TW / 2]} material={mat("clay", "#2c323c", { transparent: true, opacity: 0.85 })}><boxGeometry args={[TW, TH, 0.05]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[(s * TW) / 2, TH / 2, 0]} material={mat("clay", "#2c323c", { transparent: true, opacity: 0.85 })}><boxGeometry args={[0.05, TH, TW]} /></mesh>)}
        {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0, 0.5 + i * 0.4, TW / 2]} material={mat("brushed", "#3a404a")}><boxGeometry args={[TW, 0.05, 0.05]} /></mesh>)}
        {/* the basin */}
        <mesh position={[0, 0.15 + level * 0.25, 0]} material={glow(basinCool > 0.5 ? COLD : "#ff9a6a", 0.5 + 0.2 * basinCool)}><boxGeometry args={[TW - 0.1, 0.1 + level * 0.5, TW - 0.1]} /></mesh>
        {/* the fan housing and blades on top */}
        <mesh position={[0, TH + 0.35, 0]} material={mat("brushed", "#3a404a")}><cylinderGeometry args={[1.15, 1.25, 0.7, 32, 1, true]} /></mesh>
        <group position={[0, TH + 0.4, 0]} rotation-y={fly}>
          {[0, 1, 2, 3, 4].map((j) => <mesh key={j} rotation-y={(j * Math.PI * 2) / 5} position={[0, 0, 0]} material={mat("brushed", "#9aa2ae")}><boxGeometry args={[2.0, 0.04, 0.3]} /></mesh>)}
        </group>
        <mesh position={[0, TH + 0.72, 0]} rotation-x={Math.PI / 2} material={glow(TECH.cyan, q(0.15 + 0.6 * fan))}><torusGeometry args={[1.18, 0.03, 6, 40]} /></mesh>
        <Outline c={[0, TH / 2, 0]} s={[TW + 0.15, TH + 0.1, TW + 0.15]} k={q(towerK * 0.9)} color={TECH.cyan} r={0.04} />
      </group>
      <Dots pts={sprayPts} color="#a8dcff" size={0.12} o={q(spray)} />
      <Dots pts={airPts} color="#e8f4ff" size={0.1} o={0.6} />
      <Dots pts={mistPts} color="#e6f0ff" size={1.3} o={q(0.32 * mist)} />
      {heatout > 0.02 && <Dots pts={mistPts.slice(0, 16)} color={HOT} size={1.0} o={q(0.3 * heatout)} />}
      {/* the fresh-water main from the street */}
      <Beam a={mainA} b={mainM} r={0.12} color={COLD} o={0.25 + 0.6 * main} />
      <Beam a={mainM} b={mainC} r={0.12} color={COLD} o={0.25 + 0.6 * main} />
      <Dots pts={main > 0.02 ? pipeBeads(mainA, mainM, mainC, 18, 0.015) : []} color="#d8f0ff" size={0.22} o={q(main)} />
      {/* the power line in */}
      <Beam a={[-12, 0, -2.8]} b={[-12, 4.8, -2.8]} r={0.08} color="#3a3f48" o={1} />
      <Beam a={feedA} b={feedC} r={0.03} color={TECH.amber} o={0.25 + 0.6 * feed} />
      <Dots pts={feed > 0.02 ? Array.from({ length: 8 }, (_, i): V3 => lerpV(feedA, feedC, ((f * 0.03) + i / 8) % 1)) : []} color={TECH.amber} size={0.2} o={q(feed)} />
      {/* the power bar: most of it reaches the computers, a thin slice is the overhead */}
      {bar > 0.02 && <group position={BAR}>
        <mesh position={[0, (4.6 * bar) / 2, 0]} material={glow(TECH.cyan, q(0.45 + 0.4 * flash("figb")))}><boxGeometry args={[1.4, 4.6 * bar, 1.0]} /></mesh>
        <mesh position={[0, 4.6 * bar + 0.22 + split * 0.6, 0]} material={glow(AMBER, q(0.85 * bar))}><boxGeometry args={[1.4, 0.4, 1.0]} /></mesh>
      </group>}
      {/* the glass on the ledge */}
      {glassK > 0.02 && <group position={GL}>
        <mesh position={[0, 0.75, 0]} material={mat("glass", "#cfe6ff", { transparent: true, opacity: 0.25 })}><cylinderGeometry args={[0.42, 0.36, 1.5, 32, 1, true]} /></mesh>
        <mesh position={[0, (glassLevel * 1.5) / 2, 0]} material={glow("#3a8fe0", q(0.55 * glassK))}><cylinderGeometry args={[0.39, 0.35, glassLevel * 1.5, 32]} /></mesh>
        <Ripples f={f} start={ringAt} n={3} reach={0.36} period={22} color="#bfe6ff" position={[0, glassLevel * 1.5 + 0.02, 0]} />
        <mesh position={[1.9, 0.9, 0.1]} material={mat("brushed", "#1d222b")}><boxGeometry args={[2.6, 0.8, 0.06]} /></mesh>
        <mesh position={[1.9, 0.48, 0.14]} material={glow(TECH.cyan, q(0.3 + 0.7 * Math.max(flash("figd"), flash("figg"))))}><boxGeometry args={[2.5, 0.03, 0.02]} /></mesh>
      </group>}
      <Dots pts={drops} color="#9fdcff" size={0.24} o={1} />
      <Dots pts={rain} color="#9fdcff" size={0.14} o={0.85} />
      <Meter b={b} position={[-1.2, BH + 1.6, 2.6]} r={0.7} />
      <SignBoard b={b} at={[-1.5, BH + 1.2, 2.7]} />
      <Words b={b} pos={pos} px={44} signAt={() => [-1.5, BH + 1.2, 2.76]} />
    </Shot>
  );
};
export default Roof;
