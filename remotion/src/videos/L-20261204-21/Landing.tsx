// Landing: a beach at dusk near Virginia Beach (back: Sopelana near Bilbao at dawn). The sea is toward -x, the beach
// from x = -5 to 3, dunes, then the cable landing station at x = 7. Under the sand: the beach manhole at the origin
// where the sea cable meets the land cable. Actions: dusk, gull, trace, waves, sign, glow (the buried cable), dig,
// lid, open, seaend, join, landend (the manhole), run, path, lights, xray, racks, blink (the station), wire, spark,
// laser, flash, on, bitone, off, bitzero, shape, phase, strength, pack (the laser), feed, power, current, meter, out,
// far (the power feed), ships, harbour, anchor, bury (why a quiet beach), ask, end, shine (tease), dawn, flag,
// flashin, sensor, convert, wireout (the far shore).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, LaserBox, mat, ServerRack, TECH, type V3 } from "../../three/index";
import { Anchor as AnchorModel } from "./sea";
import { Ask, Beam, DAWN_BACK, DUSK_BACK, Flag, grainTexture, q, Shot, Stars, useBeat, Words, type Anchor } from "./kit";

const ST: V3 = [7, 0, 0]; // the station
const LASER: V3 = [6.0, 0.35, 0.55];
const ORANGE = "#ff9a3a";

const Landing: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const far = p.beat.id === "back";
  const xray = has("xray") || has("racks") || has("laser") || has("wire") || has("feed") || has("sensor") ? Math.max(k("xray", 20), has("xray") ? 0 : 1) : 0;
  const anchors: Record<string, Anchor> = {
    beach: { look: [-1, 0.6, 0], dir: [0.75, 0.42, 1], d: 9 },
    surf: { look: [-4.5, 0.2, 0], dir: [0.5, 0.5, 1], d: 7 },
    sea: { look: [-12, 0.5, -2], dir: [0.8, 0.3, 1], d: 14 },
    manhole: { look: [0.6, -0.2, 0], dir: [0.35, 1.1, 0.9], d: 6.5 },
    joint: { look: [0, -0.45, 0], dir: [0.3, 1.2, 0.8], d: 3.6 },
    station: { look: [ST[0], 1, 0], dir: [-0.4, 0.4, 1], d: 9 },
    racks: { look: [ST[0], 0.8, 0], dir: [-0.15, 0.35, 1], d: 5.2 },
    laser: { look: [LASER[0] - 0.4, 0.6, LASER[2]], dir: [-0.2, 0.35, 1], d: 3.6 },
    fibre: { look: [LASER[0] - 1.6, 0.85, LASER[2]], dir: [0, 0.3, 1], d: 2.6 },
    power: { look: [ST[0] + 0.9, 0.7, -0.6], dir: [-0.3, 0.4, 1], d: 4 },
  };
  const pos = (on: string): V3 => ({ surf: [-4.2, 1, 0.6], manhole: [0.4, 0.9, 0.6], joint: [0.2, 0.3, 0.5], station: [ST[0] - 1.2, 2.3, 1.2], racks: [ST[0] - 0.6, 1.9, 0.8], laser: [LASER[0] - 0.2, 1.4, LASER[2] + 0.2], power: [ST[0] + 1, 1.6, -0.2] } as Record<string, V3>)[on] ?? [0, 1.2, 0];
  // sea at -x: water plane with foam lines rolling in
  const foam = Array.from({ length: 6 }, (_, i) => -5 - ((((f * 0.025 + i / 6) % 1) + 1) % 1) * 9);
  // the manhole lid and inside
  const dig = has("dig") ? k("dig", 20) : 0;
  const lid = k("lid", 16);
  // flashes in the fibre (toward -x out of the laser; toward +x into the sensor on the far shore)
  const flashes: { x: number; k: number }[] = [];
  const lit = has("flash") || has("flashin") || has("glow") && !has("dusk") ? 1 : 0;
  if (lit) for (let i = 0; i < 12; i++) {
    const u = (((f * 0.04 + i / 12) % 1) + 1) % 1;
    const x = far ? LASER[0] - 4 + 4 * u : LASER[0] - 4 * u;
    const bit = Math.floor((i * 7 + 3) % 5) % 2; // a fixed pattern of ones and zeros
    const shaped = has("shape") && f >= at("shape") ? 0.45 + 0.55 * ((i % 3) / 2) : 1;
    flashes.push({ x, k: bit ? shaped : 0.08 });
  }
  const packed = has("pack") && f >= at("pack");
  const elec = (from: V3, to: V3, t0: number, n = 5): V3[] => Array.from({ length: n }, (_, i) => {
    const u = ((((f - t0) * 0.03 + i / n) % 1) + 1) % 1;
    return [from[0] + (to[0] - from[0]) * u, from[1], from[2] + (to[2] - from[2]) * u];
  });
  const wireA: V3 = [LASER[0] + 2.4, 0.85, LASER[2]], wireB: V3 = [LASER[0] + 0.8, 0.85, LASER[2]];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="landing" backdrop={far ? DAWN_BACK : DUSK_BACK} floor={false} bloom={1.1} light={1}
      dust={{ c: [0, 3, 0], r0: 6, r1: 16, size: 0.06, color: far ? "#ffe2b8" : "#ffd0a8" }} fog={{ color: far ? "#d9a27a" : "#5a3a3a", near: 22, far: 60 }}>
      <ambientLight intensity={0.32} color={far ? "#ffe0c0" : "#ffc6a0"} />
      <directionalLight position={[-12, 6, 4]} intensity={0.8} color={far ? "#ffd2a0" : "#ff9f70"} castShadow />
      {!far && <Stars n={60} r={50} bright={0.35} seed="L0421-dusk" />}
      {/* the sea */}
      <mesh rotation-x={-Math.PI / 2} position={[-30, -0.05, 0]}><planeGeometry args={[50, 70]} /><meshStandardMaterial map={grainTexture(far ? "seaB" : "seaA", far ? "#2f5d78" : "#16324a", 44, 6000, "rgba(230,240,255,0.35)", 1024, 1024, 0.5, 1.2, 8)} roughness={0.55} /></mesh>
      {foam.map((x, i) => Array.from({ length: 9 }, (_, j) => {
        const z = -16 + j * 4 + 1.5 * Math.sin(i * 2.1 + j);
        return <mesh key={`${i}-${j}`} position={[x + 0.4 * Math.sin(j * 1.7 + i), -0.02, z]} rotation-x={-Math.PI / 2} rotation-z={0.15 * Math.sin(j + i)} material={mat("white", "#dfe9f2", { transparent: true, opacity: q(0.2 + 0.3 * (1 - (x + 14) / 9), 10) })}><planeGeometry args={[0.22, 2.2 + 1.2 * Math.sin(j * 3.3 + i)]} /></mesh>;
      }))}
      {/* the beach, the dunes */}
      <mesh rotation-x={-Math.PI / 2} position={[2, 0, 0]} receiveShadow><planeGeometry args={[14, 70]} /><meshStandardMaterial map={grainTexture(far ? "sandB" : "sandA", far ? "#9c8462" : "#7d6448", 46, 9000, "rgba(40,30,20,0.5)", 1024, 1024, 0.5, 1.2, 8)} roughness={1} /></mesh>
      {[-6, -2.5, 2, 5.5].map((z, i) => <mesh key={i} position={[3.6, -0.2, z * 2]} scale={[1.2, 0.5, 2.2]} material={mat("clay", far ? "#8f7556" : "#6d573e")}><sphereGeometry args={[1.4, 16, 10]} /></mesh>)}
      <mesh rotation-x={-Math.PI / 2} position={[14, 0.01, 0]} material={mat("clay", "#3a3f2e")}><planeGeometry args={[14, 70]} /></mesh>
      {/* the buried cable traced under the sand */}
      {(has("trace") || has("glow") || has("run") || has("current") || has("bury")) && (
        <mesh position={[-4, 0.02, 0]} material={glow(has("current") && f >= at("current") ? ORANGE : TECH.cyan, q(0.25 + 0.6 * Math.max(k("trace", 30), k("glow", 16), k("run", 30), k("current", 20), k("bury", 20)), 10))}>
          <boxGeometry args={[16, 0.02, 0.08]} />
        </mesh>
      )}
      {has("run") && <mesh position={[3.5, 0.02, 0]} material={glow(TECH.cyan, q(k("path", 20), 10))}><boxGeometry args={[7, 0.02, 0.06]} /></mesh>}
      {/* a cable-warning post at the dunes */}
      {has("sign") && <group position={[2.6, 0, 1.4]} scale={[1, k("sign", 14), 1]}><mesh position={[0, 0.6, 0]} material={mat("glossy", "#ffcc33")}><cylinderGeometry args={[0.06, 0.06, 1.2, 10]} /></mesh><mesh position={[0, 1.2, 0.05]} material={glow("#ffcc33", 1)}><boxGeometry args={[0.5, 0.32, 0.04]} /></mesh></group>}
      {/* a gull */}
      {has("gull") && f >= at("gull") && (
        <group position={[-8 + 0.06 * (f - at("gull")), 4 + 0.2 * Math.sin(f * 0.05), 1]}>
          {[-1, 1].map((s) => <mesh key={s} position={[0, 0, s * 0.25]} rotation-x={s * (0.4 + 0.3 * Math.sin(f * 0.3))} material={mat("white", "#eef2f6")}><boxGeometry args={[0.18, 0.02, 0.5]} /></mesh>)}
          <mesh material={mat("white", "#eef2f6")}><sphereGeometry args={[0.1, 10, 8]} /></mesh>
        </group>
      )}
      {/* ships crowding a far harbour, an anchor dropping */}
      {has("ships") && f >= at("ships") && [0, 1, 2, 3].map((i) => (
        <group key={i} position={[-22 - i * 2.5, 0, -6 + i * 3]} scale={k("ships", 16 + i * 4)}>
          <mesh position={[0, 0.4, 0]} material={mat("clay", "#2a2f3a")}><boxGeometry args={[3, 0.8, 0.9]} /></mesh>
          <mesh position={[0.6, 1.1, 0]} material={mat("clay", "#d9dde4")}><boxGeometry args={[0.9, 0.7, 0.7]} /></mesh>
          <mesh position={[0.6, 1.2, 0.36]} material={glow("#ffd27a", 0.9)}><planeGeometry args={[0.7, 0.12]} /></mesh>
        </group>
      ))}
      {has("harbour") && f >= at("harbour") && Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[-30, 0.6 + (i % 3) * 0.3, -14 + i * 2]} material={glow(i % 2 ? "#ffd27a" : "#ff6a5a", q(0.5 + 0.5 * Math.max(0, Math.sin(f * 0.15 + i)), 10))}><sphereGeometry args={[0.12, 8, 6]} /></mesh>)}
      {has("anchor") && f >= at("anchor") && <AnchorModel position={[-22, 3 - 3.4 * k("anchor", 24), -2]} scale={0.5} links={6} dark />}
      {/* the beach manhole */}
      <group position={[0, -0.6 + 0.85 * Math.max(dig, has("lid") || has("open") ? 1 : 0), 0]}>
        {(has("dig") || has("lid") || has("open") || has("join")) && (
          <group>
            {[[1.6, 0.12, 0, 0.8], [1.6, 0.12, 0, -0.8], [0.12, 1.6, 0.8, 0], [0.12, 1.6, -0.8, 0]].map(([w, d, x, z], i) => (
              <mesh key={i} position={[x!, -0.4, z!]} material={mat("clay", "#9a9b96")}><boxGeometry args={[w!, 0.8, d!]} /></mesh>
            ))}
            <mesh position={[0, -0.24, 0]} material={mat("clay", "#4b4c49")}><boxGeometry args={[1.6, 0.04, 1.6]} /></mesh>
            {/* the lid, lifting off */}
            <mesh position={[2.1 * lid, 0.04 + 0.15 * Math.sin(Math.PI * lid), 0]} material={mat("clay", "#7f807b")}><boxGeometry args={[1.7, 0.08, 1.7]} /></mesh>
            {/* inside: the thick sea cable from the sea side, the joint box, the thin land cable */}
            <mesh position={[-0.55, -0.08, 0]} rotation-z={Math.PI / 2} material={mat("glossy", "#15171c")}><cylinderGeometry args={[0.13, 0.13, 0.7 * Math.max(k("seaend", 14), has("seaend") ? 0 : 1), 20]} /></mesh>
            <mesh position={[0, -0.08, 0]} material={has("join") ? mat("brushed", "#b9c1cc", { emissive: TECH.cyan, emissiveIntensity: q(0.6 * k("join", 10), 10) }) : mat("brushed", "#b9c1cc")} scale={has("join") ? 0.3 + 0.7 * k("join", 12) : 1}><boxGeometry args={[0.45, 0.28, 0.32]} /></mesh>
            <mesh position={[0.5, -0.08, 0]} rotation-z={Math.PI / 2} material={mat("glossy", "#262a33")}><cylinderGeometry args={[0.07, 0.07, 0.6 * Math.max(k("landend", 14), has("landend") ? 0 : 1), 16]} /></mesh>
            {has("open") && <pointLight position={[0, -0.1, 0.3]} intensity={2 * k("open", 12)} color="#bfe6ff" distance={2.5} />}
          </group>
        )}
      </group>
      {/* the landing station */}
      <group position={ST}>
        <mesh position={[0, 1, 0]} material={mat("clay", "#5d6570", { transparent: xray > 0.02, opacity: q(1 - 0.85 * xray, 10) })} castShadow><boxGeometry args={[3.4, 2, 2.6]} /></mesh>
        <mesh position={[0, 2.08, 0]} material={mat("clay", "#7c838c", { transparent: xray > 0.02, opacity: q(1 - 0.85 * xray, 10) })}><boxGeometry args={[3.6, 0.16, 2.8]} /></mesh>
        {[-1, 0, 1].map((x) => <mesh key={x} position={[x, 1.25, 1.31]} material={has("lights") || has("racks") || far ? glow("#ffd9a0", q(0.4 + 0.6 * Math.max(k("lights", 14), has("lights") ? 0 : 1), 10)) : mat("clay", "#2c323c")}><planeGeometry args={[0.6, 0.4]} /></mesh>)}
        {xray > 0.05 && [-1.1, -0.35, 0.4].map((x, i) => (
          <ServerRack key={i} position={[x + 0.3, 0, -0.55]} scale={0.7} seed={`L0421-rack${i}`} lod="low" ledColor={has("blink") && f >= at("blink") && Math.sin(f * 0.3 + i) > 0 ? TECH.lime : TECH.cyan} />
        ))}
        {/* the power feed unit at the back */}
        {(has("feed") || has("power")) && <mesh position={[1.25, 0.6, -0.7]} material={has("power") && f >= at("power") ? glow(ORANGE, q(0.5 + 0.5 * k("power", 14), 10)) : mat("glossy", "#59616d")}><boxGeometry args={[0.6, 1.2, 0.8]} /></mesh>}
        {has("meter") && (
          <group position={[1.25, 1.45, -0.29]}>
            <mesh material={mat("white", "#f2f4f8")}><circleGeometry args={[0.24, 32]} /></mesh>
            <mesh position={[0, 0, 0.01]} rotation-z={0.9 - 1.8 * k("meter", 18)}><mesh position={[0, 0.1, 0]} material={glow(LRED_, 1)}><boxGeometry args={[0.02, 0.2, 0.01]} /></mesh></mesh>
          </group>
        )}
      </group>
      {/* the laser (sea side) or the light sensor (far shore), the fibre to the sea, the wire inland */}
      {(has("laser") || has("wire") || has("sensor") || has("flashin")) && (
        <group>
          <LaserBox position={LASER} rotation-y={Math.PI} scale={0.55} on={far ? k("sensor", 10) : Math.max(k("laser", 10), has("laser") ? 0 : 1)} />
          <mesh position={[LASER[0] - 2.6, LASER[1] + 0.27, LASER[2]]} rotation-z={Math.PI / 2} material={mat("glass", "#bfe6ff")}><cylinderGeometry args={[0.025, 0.025, 4.2, 12]} /></mesh>
          {flashes.map((fl, i) => fl.k > 0.05 && fl.x < LASER[0] - 0.5 && fl.x > LASER[0] - 4.6 ? (
            <mesh key={i} position={[fl.x, LASER[1] + 0.27, LASER[2]]} rotation-z={Math.PI / 2} scale={[1, packed ? 0.5 : 1, 1]} material={glow(far ? TECH.cyan : "#ff4d6d", q(fl.k, 10))}>
              <cylinderGeometry args={[0.06 * (has("strength") && f >= at("strength") ? 0.6 + 0.6 * fl.k : 1), 0.06, 0.3, 12]} />
            </mesh>
          ) : null)}
          {has("phase") && f >= at("phase") && <mesh position={[LASER[0] - 2, LASER[1] + 0.27, LASER[2]]} rotation-z={Math.PI / 2} material={glow("#ffffff", q(0.3 + 0.3 * Math.sin(f * 0.5), 10))}><torusGeometry args={[0.12, 0.01, 6, 24]} /></mesh>}
          <Beam a={wireB} b={wireA} r={0.02} color="#3a6dd8" o={0.6} />
          {(has("wire") || has("convert") || has("wireout")) && elec(far ? wireB : wireA, far ? wireA : wireB, at(far ? "convert" : "wire", 0)).map((pt, i) => (
            <mesh key={i} position={pt} material={glow("#4fc3ff", q(has("spark") && f >= at("spark") ? 1 : 0.7, 10))}><sphereGeometry args={[0.06, 10, 8]} /></mesh>
          ))}
          {/* the bits drawn as glyphs (a bar for a one, a ring for a zero), no typed digits */}
          {has("bitone") && f >= at("bitone") && <mesh position={[LASER[0] - 1.4, LASER[1] + 0.85, LASER[2]]} scale={k("bitone", 8)} material={glow(TECH.amber, 1)}><boxGeometry args={[0.07, 0.42, 0.04]} /></mesh>}
          {has("bitzero") && f >= at("bitzero") && <mesh position={[LASER[0] - 2.3, LASER[1] + 0.85, LASER[2]]} scale={[k("bitzero", 8) * 0.75, k("bitzero", 8), 1]} material={glow(TECH.cyan, 1)}><torusGeometry args={[0.18, 0.035, 8, 28]} /></mesh>}
        </group>
      )}
      {/* power running out to sea */}
      {has("out") && f >= at("out") && <mesh position={[-8 - 8 * k("far", 30), 0.03, 0]} material={glow(ORANGE, q(0.8 * (1 - 0.5 * k("far", 30)), 10))}><boxGeometry args={[8, 0.03, 0.1]} /></mesh>}
      {/* the tease: the cable's end rising from the sand */}
      {has("end") && f >= at("end") && (
        <group position={[-3.5, 0.5 * k("end", 20), 1]} rotation-z={0.5}>
          <mesh rotation-z={Math.PI / 2} material={mat("glossy", "#15171c")}><cylinderGeometry args={[0.25, 0.25, 1.4, 32]} /></mesh>
          <mesh position={[0.71, 0, 0]} rotation-y={Math.PI / 2} material={glow(TECH.cyan, q(0.4 + 0.6 * k("shine", 14), 10))}><circleGeometry args={[0.1, 24]} /></mesh>
        </group>
      )}
      <Ask b={b} at={[-3.3, 1.8, 1]} px={140} />
      {far && has("flag") && <Flag flag="Spain" position={[ST[0] - 2, 0, 1.7]} rise={k("flag", 20)} f={f} />}
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
const LRED_ = "#ff5a4a";
export default Landing;
