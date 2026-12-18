// Orbit: the Earth in space with the GPS constellation round it: six orbital planes tilted 55 degrees, their nodes
// spaced evenly (GPS.gov space segment), the slots in each at the Performance Standard's unequal angles, at true relative height (radius 4.17 Earth
// radii; the space station at 1.06; the satellites drawn far larger than life: "not to scale" tag). Which satellites
// are above the pin's horizon is computed, not keyed. Actions (params.moments `do`): pin, clouds, lights, earth, sats,
// rings, unring, tilt, raise, highlight, spacers, bunch, pile, unbunch, slots, flag, count, fill, beat, clock, spin,
// pick, bracket, iss, issbar, lap, lapcount, lapB, sun, dark, horizon, dome, inview, move, lines, dim, listen,
// ringsB, flysat, pulseOne, nopic, nopin, three, fourth, rulerD, lock. Figures from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { BACK, Beam, Dots, Hit, hitFrames, lerpV, q, Ripples, Shot, SignBoard, Stars, useBeat, Words, type Anchor } from "./kit";
import { Cross, Earth, GpsSat, onOrbit, Orbit as Ring, RED, Ruler, sph, ClockFace } from "./gps";

const R = 3;
const RG = R * 4.17;            // (6,371 + 20,200) / 6,371
const RS = R * 1.063;           // the space station, about 400 km up
const INCL = (55 * Math.PI) / 180;
const W = 0.0045;               // the satellites' turn per frame (sped up)
const PIN0 = { lat: 0.62, lon: -Math.PI / 2 + 0.15 };
const PIN1 = { lat: -0.45, lon: -Math.PI / 2 - 0.75 };
const norm = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a: V3, b: V3, s = 1): V3 => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];

const Orbit: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const since = (n: string) => (on(n) ? f - at(n) : -1);
  const tilt = has("tilt") ? k("tilt", 30) : 1;
  const spinX = has("spin") && on("spin") ? (f - at("spin")) * 0.006 : 0;
  // the slots of a plane are not evenly spaced (2020 SPS Performance Standard, table 3.2-1, plane A: about 13, 133, 240 and 343 degrees)
  const SLOT = [13.22, 133.2, 239.54, 343.09].map((d) => (d * Math.PI) / 180);
  const satA = (j: number, i: number, ff: number) => SLOT[i]! + j * 0.45 + W * ff + spinX;
  const node = (j: number) => (j * Math.PI) / 3 * (0.3 + 0.7 * tilt);
  const satPos = (j: number, i: number, ff = f): V3 => onOrbit(RG, INCL * tilt, node(j), satA(j, i, ff));
  // the pin on your street (it may move to another continent)
  const mv = k("move", 30);
  const pinLat = PIN0.lat + (PIN1.lat - PIN0.lat) * mv, pinLon = PIN0.lon + (PIN1.lon - PIN0.lon) * mv;
  const pin = sph(R * 1.005, pinLat, pinLon);
  const nrm = norm(pin);
  const pinMid = sph(R * 1.005, PIN0.lat, PIN0.lon);
  const nMid = norm(pinMid);
  const all: { j: number; i: number; p: V3 }[] = [];
  for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) all.push({ j, i, p: satPos(j, i) });
  const above = (s: V3) => dot3([s[0] - pin[0], s[1] - pin[1], s[2] - pin[2]], nrm) > 0.4;
  // the satellite the close shots follow: the one most nearly overhead mid-beat
  const mid = Math.round(b.end * 0.5);
  let best = { j: 0, i: 0, d: -9 };
  for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { const s = satPos(j, i, mid); const d = dot3(norm(s), nMid); if (d > best.d) best = { j, i, d }; }
  const hero = satPos(best.j, best.i);
  const heroMid = satPos(best.j, best.i, mid);
  // ---- how things show
  const satsOn = has("sats") ? k("sats", 14) : 1;
  const ringsK = has("rings") ? k("rings", 40) : has("unring") ? 1 - k("unring", 14) : 1;
  const ringO = (j: number) => Math.max(0.05, Math.min(1, ringsK * 6 - j)) * (has("unring") && !on("rings") ? 1 - k("unring", 14) * 0.9 : 1);
  const count = has("count") ? Math.floor(k("count", 40) * 24) : 24;
  const fill = k("fill", 10);
  const dim = k("dim", 20);
  const beat = has("beat") && on("beat") ? 0.75 + 0.25 * Math.sin((f - at("beat")) * 0.4) : 1;
  const hi = k("highlight", 12), nodesK = k("nodes", 16), raise = k("raise", 14);
  const inviewK = Math.max(k("inview", 20), has("three") ? 1 : 0);
  const lines = Math.max(k("lines", 14), k("listen", 14), has("three") ? 0 : 0);
  const pickK = Math.max(k("pick", 10), k("flysat", 10));
  const pickSat: { j: number; i: number } = has("flysat") || has("pulseOne") ? best : { j: 0, i: 0 };
  const pickPos = satPos(pickSat.j, pickSat.i);
  // the lapping satellite (plane 0, slot 0, sped up from its word)
  const lapping = has("lap") && on("lap");
  const lapA = (ff: number) => satA(0, 0, ff) + (lapping ? Math.min(ff - at("lap"), 120) * 0.05 + (has("lapB") && ff >= at("lapB") ? (ff - at("lapB")) * 0.05 : 0) : 0);
  const lapPos = onOrbit(RG, INCL * tilt, node(0), lapA(f));
  const satAt = (j: number, i: number) => (j === 0 && i === 0 && lapping ? lapPos : satPos(j, i));
  // ghost bunch over one side
  const bunch = k("bunch", 14), pile = k("pile", 14), unb = k("unbunch", 24);
  const ghosts = bunch > 0.02 ? Array.from({ length: 6 + Math.round(8 * pile) }, (_, n) => {
    const c = sph(RG, 0.25 + 0.25 * (rnd("gh", n) - 0.5), 0.25 + 0.35 * (rnd("gh", n + 9) - 0.5));
    const home = satPos(n % 6, Math.floor(n / 6) % 4);
    return lerpV(c, home, unb);
  }) : [];
  // the space station
  const iss = k("iss", 14);
  const issP = onOrbit(RS, 0.9, 0.4, 0.3 + f * 0.03);
  // sun and night
  const sunA = has("sun") && on("sun") ? Math.min(1, (f - at("sun")) / 50) * 1.6 : 0;
  const dark = k("dark", 24);
  const lights = 0.35 + 0.5 * Math.max(k("lights", 14), dark);
  const dome = Math.max(k("horizon", 16), k("dome", 14), has("inview") || has("three") ? 0.6 : 0);
  // rulers to the pin (three, then the fourth)
  const inSky = all.filter((s) => above(s.p)).sort((x, y) => dot3(norm(y.p), nrm) - dot3(norm(x.p), nrm));
  const pulseOne = since("pulseOne");
  const anchors: Record<string, Anchor> = {
    earth: { look: [0, 0, 0], dir: [0.3, 0.3, 1], d: 19 },
    wide: { look: [0, 0, 0], dir: [0.45, 0.55, 1], d: 20 },
    pin: { look: pinMid, dir: add(nMid, [0.25, 0.1, 0.15]), d: 7 },
    pinwide: { look: add(pinMid, nMid, 3), dir: add(nMid, [0.5, 0.2, 0.5]), d: 13 },
    board: { look: [8.5, 1.2, 0], dir: [-0.15, 0.08, 1], d: 9 },
    ring: { look: onOrbit(RG, INCL, 0, 1.2), dir: [0.3, 0.6, 1], d: 12 },
    high: { look: lerpV(sph(R, 0.35, -1.2), onOrbit(RG, INCL, 0, 0.9), 0.5), dir: [0.4, 0.2, 1], d: 13 },
    low: { look: sph(R * 1.1, 0.5, -1.4), dir: [0.3, 0.4, 1], d: 5 },
    sat: { look: heroMid, dir: add(norm(heroMid), [0.6, 0.3, 0.8]), d: 5 },
  };
  const pos = (n: string): V3 => n === "dial" ? [8.5, -1.1, 0.3] : n === "board" ? [8.5, 2.6, 0.3] : n === "ringlbl" ? onOrbit(RG, INCL, 0, 1.2) : n === "high" ? lerpV(sph(R, 0.35, -1.2), onOrbit(RG, INCL, 0, 0.9), 0.5) : n === "lapc" ? onOrbit(RG, INCL, 0, 2.2) : n === "pin" ? add(pin, nrm, 1.6) : anchors[n]?.look ?? [0, 0, 0];
  const figH = (n: string) => (n === "board" || n === "dial" ? 0.7 : n === "pin" ? 0.7 : 1.2);
  const signP = add(pinMid, nMid, 0.9);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="orbit" backdrop={BACK} floor={false} bloom={1.2} fov={40}
      dust={{ c: [0, 0, 0], r0: 30, r1: 90, size: 2.4 }}>
      <Stars f={f} n={180} r={120} bright={0.6} seed="gpsky" />
      <directionalLight position={[-20 * Math.cos(sunA) + 20 * Math.sin(sunA), 8, 14 * Math.cos(sunA)]} intensity={1.6 * (1 - 0.6 * dark)} />
      <Earth R={R} spin={f * 0.0004 + 0.35 * k("earth", 40)} lights={lights} clouds={0.55 + 0.35 * k("clouds", 16)} />
      {/* the orbits */}
      {Array.from({ length: 6 }, (_, j) => <Ring key={j} r={RG} incl={INCL * tilt} node={node(j)} o={(j === 0 ? 0.35 + 0.5 * hi : 0.35) * ringO(j) * (1 + raise)} tube={0.03} color={j === 0 && hi > 0.3 ? TECH.amber : TECH.cyan} arc={Math.PI * 2 * Math.min(1, Math.max(0.001, ringsK * 6 - j))} />)}
      {/* the satellites */}
      <Hit f={f} hit={hitFrames(b)} amp={0.015}>
      {all.map(({ j, i }, n) => {
        const s = satAt(j, i);
        const lit = n < count ? 1 : 0.15;
        const sky = inviewK > 0.02 ? (above(s) ? 1 : 1 - 0.75 * inviewK) : 1;
        const o = satsOn * lit * sky * (1 - 0.8 * dim) * beat;
        const isPick = pickK > 0.02 && j === pickSat.j && i === pickSat.i;
        return (
          <group key={n} position={s} scale={q(0.35 + 0.65 * satsOn) * (isPick ? 1.25 : 1)}>
            <GpsSat scale={0.55} rotation={[0, n, 0.3]} antenna={0.3 + 0.7 * (above(s) ? lines : 0)} />
            <mesh material={glow(isPick || (j === 0 && hi > 0.3) ? TECH.amber : "#e3ecff", q(0.5 * o + (n < count && has("count") ? 0.3 * Math.max(0, 1 - (f - (at("count") + (n / 24) * 40)) / 10) : 0)))}><sphereGeometry args={[0.55, 12, 10]} /></mesh>
            {fill > 0.02 && <mesh rotation-x={Math.PI / 2} material={glow(TECH.lime, q(0.6 * fill))}><torusGeometry args={[0.8, 0.04, 6, 24]} /></mesh>}
          </group>
        );
      })}
      </Hit>
      {/* empty slot markers */}
      {has("slots") && all.map(({ j, i }, n) => <mesh key={`sl${n}`} position={satPos(j, i)} material={glow(TECH.white, q(0.5 * k("slots", 16)))}><torusGeometry args={[0.9, 0.03, 6, 24]} /></mesh>)}
      {/* the planes evenly spaced: where each ring crosses the equator, and the equal arcs between them */}
      {nodesK > 0.02 && <Ring r={RG * 1.02} o={0.25 * nodesK} tube={0.02} color={TECH.lime} />}
      {nodesK > 0.02 && Array.from({ length: 6 }, (_, j) => <mesh key={`nd${j}`} position={onOrbit(RG, INCL * tilt, node(j), 0)} material={glow(TECH.lime, q(0.95 * nodesK))}><sphereGeometry args={[0.45, 12, 8]} /></mesh>)}
      {/* the ghost bunch */}
      <Dots pts={ghosts} color={RED} size={1.1} o={q(bunch * (1 - 0.85 * unb))} />
      {/* the space station: low and fast */}
      {iss > 0.02 && <Ring r={RS} incl={0.9} node={0.4} o={0.5 * iss} tube={0.015} color={TECH.white} />}
      {iss > 0.02 && <group position={issP} scale={q(iss)}><Block size={[0.5, 0.08, 0.12]} radius={0.02} material={mat("brushed", "#c9ced8")} /><mesh material={glow("#ffffff", 0.9)}><sphereGeometry args={[0.1, 8, 6]} /></mesh></group>}
      {has("issbar") && <Ruler a={sph(R, 0.5, -1.4)} b={sph(RS + 0.02, 0.5, -1.4)} k={k("issbar", 12)} color={TECH.white} r={0.04} ticks={2} />}
      {/* the height of the orbit */}
      {has("bracket") && <Ruler a={sph(R, 0.35, -1.2)} b={onOrbit(RG, INCL, 0, 0.9)} k={k("bracket", 24)} color={TECH.amber} r={0.09} ticks={12} />}
      {/* laps */}
      {lapping && Array.from({ length: 30 }, (_, n) => <mesh key={`tr${n}`} position={onOrbit(RG, INCL * tilt, node(0), lapA(f - n * 2))} material={glow(TECH.amber, q(0.8 * (1 - n / 30)))}><sphereGeometry args={[0.22, 8, 6]} /></mesh>)}
      {has("lapcount") && [0, 1].map((n) => <mesh key={`lc${n}`} position={add(onOrbit(RG, INCL, 0, 2.2), [n * 1.2 - 0.6, -1.4, 0])} material={glow(TECH.amber, q((n === 0 ? k("lapcount", 10) : k("lapB", 10)) * 0.95 + 0.05))}><torusGeometry args={[0.4, 0.08, 8, 24]} /></mesh>)}
      {/* the control board with the flag, the counter and the dial */}
      {(has("flag") || has("count") || has("clock")) && (
        <group position={[8.5, 1, -0.2]}>
          <Block size={[4.2, 5.2, 0.2]} radius={0.08} material={mat("brushed", "#1d222b")} />
          <group position={[0, 1.6, 0.12]} scale={q(0.4 + 0.6 * k("flag", 12))}>
            {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0, 0.45 - i * 0.15, 0]} material={glow(i % 2 ? "#f4f4f4" : "#c8283c", 0.9)}><planeGeometry args={[1.9, 0.15]} /></mesh>)}
            <mesh position={[-0.55, 0.23, 0.005]} material={glow("#2a3d8f", 0.95)}><planeGeometry args={[0.8, 0.6]} /></mesh>
          </group>
          {has("clock") && <ClockFace r={0.75} position={[0, -1.6, 0.15]} a={Math.PI * 2 * 0.95 * k("clock", 40)} wedge={Math.PI * 2 * 0.95 * k("clock", 40)} rim={TECH.lime} />}
        </group>
      )}
      {/* the pin on your street, the dome of sky over it, lines from the satellites above it */}
      {(has("pin") || has("horizon") || has("dome") || has("inview") || has("lines") || has("three") || has("listen")) && (
        <group>
          <mesh position={pin} material={glow(has("three") ? "#3d8bff" : TECH.amber, q(0.5 + 0.5 * Math.max(k("pin", 10), k("lock", 10))))}><sphereGeometry args={[0.12, 12, 10]} /></mesh>
          {has("pin") && on("pin") && <Ripples f={f} start={at("pin")} n={2} reach={0.8} period={30} color={TECH.amber} position={add(pin, nrm, 0.02)} rotation={[0, 0, 0]} />}
          {dome > 0.02 && (
            <group position={pin}>
              <mesh material={mat("white", TECH.cyan, { emissive: TECH.cyan, emissiveIntensity: 0.6, transparent: true, opacity: q(0.12 * dome, 50), depthWrite: false, side: 2 })}><sphereGeometry args={[2.2, 32, 16]} /></mesh>
            </group>
          )}
          {inSky.slice(0, has("three") ? 3 : 8).map((s, n) => (lines > 0.02 || has("three")) && (
            has("three") ? <Ruler key={n} a={s.p} b={pin} k={k("three", 20)} color={TECH.cyan} r={0.05} ticks={8} /> : <Beam key={n} a={s.p} b={pin} r={0.035} color={TECH.cyan} o={q(0.65 * lines)} />
          ))}
          {has("fourth") && inSky[3] && <mesh position={inSky[3].p} material={glow(TECH.amber, q(0.8 * k("fourth", 10)))}><sphereGeometry args={[0.9, 12, 10]} /></mesh>}
          {has("rulerD") && inSky[3] && <Ruler a={inSky[3].p} b={pin} k={k("rulerD", 20)} color={TECH.amber} r={0.06} ticks={8} />}
          {has("lock") && on("lock") && <Ripples f={f} start={at("lock")} n={3} reach={1.4} period={24} color={TECH.lime} position={add(pin, nrm, 0.02)} />}
          {has("listen") && on("listen") && (
            <Dots pts={inSky.slice(0, 6).map((s, n) => lerpV(s.p, pin, (((f - at("listen")) / 26 + n * 0.17) % 1)))} color="#ffffff" size={0.35} o={1} />
          )}
          {has("ringsB") && on("ringsB") && <Ripples f={f} start={at("ringsB")} n={3} reach={1.2} period={20} color={TECH.white} position={add(pin, nrm, 0.03)} />}
        </group>
      )}
      {/* one satellite speaks: a pulse, not a picture and not your position */}
      {pulseOne >= 0 && <mesh position={lerpV(pickPos, pin, Math.min(1, pulseOne / 40))} material={glow("#ffffff", 1)}><sphereGeometry args={[0.3, 12, 8]} /></mesh>}
      {has("nopic") && (
        <group position={add(lerpV(hero, pin, 0.25), [1.4, 0.6, 0.8])} scale={q(k("nopic", 10))}>
          <mesh material={glow("#dfe6f5", 0.25)}><planeGeometry args={[1.4, 1]} /></mesh>
          <mesh material={glow("#dfe6f5", 0.8)}><ringGeometry args={[0.62, 0.68, 4, 1, Math.PI / 4]} /></mesh>
          <Cross k={k("nopic", 14)} s={1.1} position={[0, 0, 0.05]} />
        </group>
      )}
      {has("nopin") && (
        <group position={add(lerpV(hero, pin, 0.25), [-1.4, -0.4, 0.8])} scale={q(k("nopin", 10))}>
          <mesh material={glow(TECH.amber, 0.6)}><sphereGeometry args={[0.35, 14, 10]} /></mesh>
          <mesh position={[0, -0.45, 0]} rotation-z={Math.PI} material={glow(TECH.amber, 0.6)}><coneGeometry args={[0.3, 0.6, 14]} /></mesh>
          <Cross k={k("nopin", 14)} s={1.1} position={[0, -0.1, 0.4]} />
        </group>
      )}
      {/* the chapter sign floating over your street */}
      <SignBoard b={b} at={signP} w={3.4} h={0.9} />
      <Words b={b} pos={pos} px={44} figH={figH} signAt={() => add(signP, [0, 0, 0.06])} signH={0.42} />
    </Shot>
  );
};
export default Orbit;
