// Fuel: a fuel factory's clean bench and the open core (after the DOE's Nuclear 101 and Fast Facts pages: low-enriched
// uranium made into small ceramic pellets, stacked in a metal tube sealed into a fuel rod, rods bundled side by side
// into a tall square assembly held by thin grids, a couple of hundred assemblies standing in the vessel as a rough
// circle, the core under water that pumps push up past every rod). Left to right: the tray of pellets, the rod on its
// rack, the assembly in its cradle, then the open core in the vessel's rim with a hook over it.
// Actions: uncap, tilt, pour, roll, uranium, pellet, zoom, column, columnB, stack, push, stackB, tube, seal, sealb,
// weld, rod, ghost, rowA, bundle, bundleB, topview, grids, spread, gridsB, assembly, nozzle, lift, swing, carry,
// lower, unhook, hookB, core, coreB, coreC, vesselring, steps, circle, glowcore, water, ripple, pumps, flow, flowB,
// rods, bottom, outtop, still.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { LAB, Hit, hitFrames, q, Shot, SignBoard, useBeat, Words, FloorGrid, type Anchor } from "./kit";
import { AssemblyRods, CHER, coreSlots, COLD, Cross, Flame, FuelRod, HOT, Pellet, URAN, MET, Tint } from "./reactor";

const TRAY: V3 = [-2.2, 1.05, 0.6];
const TUBE_Y = 1.35;
const ASM: V3 = [7, 0, -0.5];
const WELL: V3 = [17, 0, 0];
const SLOTS = coreSlots(5);
const PITCH = 0.62;

const Fuel: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  // the rod on the bench (along x)
  const uncap = k("uncap", 14);
  const tilt = has("pour") ? k("tilt", 16) : 0;
  const pour = k("pour", 30);
  const pelletUp = Math.max(k("pellet", 18), has("zoom") ? 0 : 0);
  const uran = k("uranium", 20);
  const zoom = k("zoom", 14);
  const column = Math.max(k("column", 30) * 0.6, k("columnB", 24));
  const stackK = has("stack") ? 0.15 + 0.45 * k("stack", 40) + 0.4 * Math.max(k("stackB", 30), k("push", 30) * 0.5) : 1;
  const seal = k("seal", 12), sealb = k("sealb", 12);
  const weld = has("weld") && on("weld") ? f - at("weld") : -1;
  const rodUp = k("rod", 20);
  const tubeShine = k("tube", 16);
  // the assembly
  const showAsm = has("ghost") || has("bundle") || has("assembly") || has("grids") || has("rowA") || has("lift");
  const rows = has("bundle") ? 0.12 + Math.max(k("rowA", 14) * 0.1, 0) + 0.6 * k("bundle", 50) + 0.18 * k("bundleB", 24) : (has("rowA") ? 0.15 : 1);
  const grids = has("grids") ? 0.6 * k("grids", 40) + 0.4 * k("gridsB", 20) : (has("bundle") ? 0 : 1);
  const spread = k("spread", 20);
  const topv = k("topview", 30);
  const ghost = k("ghost", 16) * (1 - k("bundle", 30));
  const nozzle = has("nozzle") ? k("nozzle", 16) : (has("bundle") ? 0 : 1);
  const stand = has("assembly") ? k("assembly", 20) : 1;
  const lift = k("lift", 24), swing = Math.max(k("swing", 30), k("carry", 30)), lower = k("lower", 30), unhook = k("unhook", 20);
  // where the hooked assembly is
  const hx = ASM[0] + (WELL[0] - ASM[0]) * swing, hy = 0 + 6 * lift - 5.6 * lower;
  // the core filling
  const firstFill = has("lower") ? lower : 0;
  const fill = has("core") ? Math.max(0.03, 0.35 * k("core", 40) + 0.35 * k("coreB", 40) + 0.3 * k("coreC", 30) + 0.05 * k("hookB", 20)) : (has("lower") ? 0.01 * firstFill : 1);
  const nFilled = Math.round(SLOTS.length * Math.min(1, fill));
  const ring = k("vesselring", 20), steps = k("steps", 16), circle = k("circle", 30), glowC = Math.max(k("glowcore", 20), 0);
  const water = has("water") ? k("water", 30) : 1;
  const ripple = has("ripple") && on("ripple") ? f - at("ripple") : -1;
  const pumps = has("pumps") ? k("pumps", 20) : 0.3;
  const flowK = Math.max(k("flow", 20), k("flowB", 20) * 1.4, k("bottom", 20), k("outtop", 20), has("still") ? 0.6 : 0);
  const shiver = k("rods", 10);
  const still = has("still") ? k("still", 10) : 0;
  const stillX = has("still") && on("still") ? Math.min(1, (f - at("still") - 14) / 10) : 0;
  const anchors: Record<string, Anchor> = {
    bench: { look: [0, 1.6, 0], dir: [0.25, 0.45, 1], d: 10 },
    tray: { look: [TRAY[0], 1.3, TRAY[2]], dir: [0.2, 0.7, 1], d: 4.2 },
    pellet: { look: [TRAY[0], 2.4, TRAY[2] + 0.3], dir: [0.15, 0.2, 1], d: 2.6 },
    tube: { look: [1.4, TUBE_Y, 0], dir: [0.2, 0.5, 1], d: 9 },
    cap: { look: [3.9, TUBE_Y, 0], dir: [0.4, 0.3, 1], d: 3 },
    rack: { look: [ASM[0], 3, ASM[2]], dir: [0.3, 0.25, 1], d: 10 },
    grid: { look: [ASM[0], 5.4, ASM[2]], dir: [0.15, 1, 0.5], d: 5 },
    assembly: { look: [ASM[0], 3, ASM[2]], dir: [0.35, 0.15, 1], d: 11 },
    corewell: { look: [WELL[0], 0.8, WELL[2]], dir: [0.3, 0.8, 0.8], d: 13 },
    coretop: { look: [WELL[0], 0, WELL[2]], dir: [0.02, 1, 0.12], d: 14 },
  };
  const pos = (n: string): V3 => n === "count" ? [ASM[0] + 2.6, 5.2, ASM[2] + 0.6] : anchors[n]?.look ?? [0, 2, 0];
  const signP: V3 = [-2.5, 4.4, -1.5];
  const pelletsOnTray = Math.round(14 * pour);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="fuel" backdrop={LAB} floor="reflect" bloom={1.05} fov={38}
      dust={{ c: [6, 3, 0], r0: 8, r1: 26, size: 0.06, color: "#bfe6ff" }}>
      <Focus at={[0, 1.4, 0]} range={6} />
      <directionalLight position={[-6, 10, 8]} intensity={1.2} />
      <pointLight position={[2, 5, 5]} intensity={1.2} distance={18} color="#e6f2ff" />
      <FloorGrid x0={-8} x1={26} z0={-8} z1={8} step={1} color="#22404a" o={0.6} />
      {/* the bench */}
      <mesh position={[1, 0.45, 0]} material={mat("brushed", "#59626f", MET)}><boxGeometry args={[9, 0.9, 3]} /></mesh>
      <mesh position={[1, 0.93, 0]} material={mat("white", "#7d8693")}><boxGeometry args={[9.1, 0.06, 3.1]} /></mesh>
      {/* the tray */}
      <mesh position={TRAY} material={mat("brushed", "#9aa3b2", MET)}><boxGeometry args={[2.6, 0.1, 1.6]} /></mesh>
      <Hit f={f} hit={hitFrames(b)} amp={0.02}>
        {/* pellets on the tray, rolling and settling */}
        {Array.from({ length: pelletsOnTray }, (_, i) => {
          const roll = has("roll") && on("roll") ? Math.max(0, 1 - (f - at("roll")) / 24) : 0;
          return <Pellet key={i} r={0.12} hot={uran} position={[TRAY[0] - 1 + (i % 7) * 0.32 + 0.3 * roll * Math.sin(f * 0.4 + i), 1.18, TRAY[2] - 0.3 + Math.floor(i / 7) * 0.5]} rotation-z={Math.PI / 2} rotation-x={roll * f * 0.3} />;
        })}
        {/* the lifted pellet and its ring */}
        {pelletUp > 0.02 && (
          <group position={[TRAY[0], 1.3 + 1.1 * pelletUp, TRAY[2] + 0.3]} rotation-y={f * 0.04} rotation-z={0.4 * pelletUp}>
            <Pellet r={0.3} hot={Math.max(uran, 0.15)} />
            <pointLight intensity={q(1.5 * pelletUp, 10)} distance={2.5} color="#ffd08a" />
          </group>
        )}
        {zoom > 0.02 && <mesh position={[TRAY[0], 2.4, TRAY[2] + 0.3]} material={glow(TECH.amber, q(0.9 * zoom))}><torusGeometry args={[0.9 - 0.3 * zoom, 0.03, 8, 48]} /></mesh>}
        {/* the column of pellets */}
        {column > 0.02 && Array.from({ length: Math.round(8 * column) }, (_, i) => <Pellet key={i} r={0.13} hot={uran * 0.8} position={[TRAY[0] + 1.6, 1.15 + i * 0.3, TRAY[2] - 0.2]} />)}
        {/* the rod on the bench */}
        <group position={[1.4, TUBE_Y + 0.4 * tilt + 1.6 * rodUp, 0]} rotation-z={Math.PI / 2 - 0.35 * tilt + (Math.PI / 2) * rodUp * 0}>
          <group rotation-z={(-Math.PI / 2) * rodUp}>
            <FuelRod L={5} r={0.12} see={has("stack") || has("push") || has("stackB") ? 0.7 : 0.15} fill={stackK * (1 - pour)} hot={0} caps={0} />
            {/* end caps */}
            <mesh position={[0, -2.55 - 0.6 * uncap, 0]} material={mat("brushed", "#d0d5de", MET)}><cylinderGeometry args={[0.13, 0.1, 0.12, 16]} /></mesh>
            {(seal > 0.02 || !has("stack")) && <mesh position={[0, 2.55 + 0.6 * (has("seal") ? 1 - seal : 0), 0]} material={mat("brushed", "#d0d5de", MET)}><cylinderGeometry args={[0.1, 0.13, 0.12, 16]} /></mesh>}
            {sealb > 0.02 && <mesh position={[0, -2.55 - 0.6 * (1 - sealb), 0]} material={mat("brushed", "#d0d5de", MET)}><cylinderGeometry args={[0.13, 0.1, 0.12, 16]} /></mesh>}
            {weld >= 0 && [-2.52, 2.52].map((y, i) => <mesh key={i} position={[0, y, 0]} material={glow("#fff0c0", q(0.9 * Math.max(0, 1 - weld / 30)))}><torusGeometry args={[0.14, 0.03, 6, 24]} /></mesh>)}
            {weld >= 0 && weld < 30 && Array.from({ length: 8 }, (_, i) => <mesh key={`s${i}`} position={[Math.sin(i * 2 + weld * 0.4) * 0.3, 2.52 + 0.1 * Math.cos(i), Math.cos(i * 3) * 0.3]} material={glow("#ffd27a", 1)}><sphereGeometry args={[0.025, 6, 4]} /></mesh>)}
            {tubeShine > 0.02 && <mesh position={[0, -2.5 + 5 * tubeShine, 0.13]} material={glow("#ffffff", q(0.7 * (1 - tubeShine)))}><boxGeometry args={[0.05, 0.6, 0.02]} /></mesh>}
          </group>
        </group>
        {/* pellets pushed into the open tube */}
        {has("stack") && on("stack") && Array.from({ length: 3 }, (_, i) => { const u = (((f - at("stack")) / 30 + i / 3) % 1); return <Pellet key={i} r={0.1} position={[-1.6 + 1.4 * u, TUBE_Y, 0]} rotation-z={Math.PI / 2} />; })}
        {has("push") && <mesh position={[-1.9 + 0.5 * k("push", 20), TUBE_Y, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#7f8898", MET)}><cylinderGeometry args={[0.06, 0.06, 1.2, 10]} /></mesh>}
        {/* the assembly in its cradle */}
        {showAsm && (
          <group position={[ASM[0], 0, ASM[2]]}>
            <mesh position={[0, 0.1, 0]} material={mat("brushed", "#4a525e", MET)}><boxGeometry args={[3, 0.2, 3]} /></mesh>
            {ghost > 0.02 && <mesh position={[0, 3, 0]} material={glow(TECH.cyan, q(0.25 * ghost))}><boxGeometry args={[2.2, 5.4, 2.2]} /></mesh>}
            {lift < 0.02 && (
              <group position={[0, 3.1, 0]} scale={[1 + 0.08 * spread, 1, 1 + 0.08 * spread]} rotation-x={0.6 * topv * (1 - stand * 0)} rotation-y={0.3 * Math.sin(f * 0.01) + 1.2 * k("turnA", 40)}>
                <AssemblyRods n={9} p={0.22} H={5.2} rows={rows} grids={grids} nozzle={nozzle} />
              </group>
            )}
          </group>
        )}
        {/* the hook and the carried assembly */}
        {(has("lift") || has("hookB")) && (
          <group position={[hx, 0, ASM[2] * (1 - swing)]}>
            <mesh position={[0, 12 + hy / 2 + 0.6 * unhook, 0]} material={mat("brushed", "#3a404b", MET)}><boxGeometry args={[0.06, 6 - hy * 0.4, 0.06]} /></mesh>
            {unhook < 0.98 && (
              <group position={[0, 3.1 + hy, 0]} rotation-z={0.05 * Math.sin(f * 0.1) * swing * (1 - lower)}>
                <AssemblyRods n={9} p={0.22} H={5.2} rows={1} grids={1} nozzle={1} />
              </group>
            )}
          </group>
        )}
        {/* the open core in the vessel's rim */}
        <group position={WELL}>
          <mesh position={[0, -0.25, 0]} material={mat("brushed", "#6b7381", MET)}><cylinderGeometry args={[4.6, 4.6, 0.4, 64]} /></mesh>
          <mesh position={[0, 0.3, 0]} material={mat("brushed", "#9aa3b2", { ...MET, side: 2 })}><cylinderGeometry args={[4.4, 4.4, 1.2, 64, 1, true]} /></mesh>
          {ring > 0.02 && <mesh position={[0, 0.95, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.cyan, q(0.7 * ring))}><ringGeometry args={[4.35, 4.6, 64]} /></mesh>}
          {SLOTS.slice(0, nFilled).map(([i, j], n) => (
            <mesh key={n} position={[i * PITCH, 0.15 + 0.03 * shiver * Math.sin(f * 0.9 + n), j * PITCH]} material={mat("brushed", "#b8bec9", { ...MET, emissive: HOT, emissiveIntensity: q(0.4 * glowC + 0.25 * steps * (Math.hypot(i, j) > 4.2 ? 1 : 0)) })}>
              <boxGeometry args={[PITCH * 0.9, 0.5, PITCH * 0.9]} />
            </mesh>
          ))}
          {/* empty slots outlined */}
          {SLOTS.slice(nFilled).map(([i, j], n) => <mesh key={`e${n}`} position={[i * PITCH, -0.03, j * PITCH]} rotation-x={-Math.PI / 2} material={glow("#3c6e7e", 0.5)}><ringGeometry args={[PITCH * 0.32, PITCH * 0.4, 4, 1, Math.PI / 4]} /></mesh>)}
          {circle > 0.02 && <mesh position={[0, 0.6, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.amber, 0.95)}><ringGeometry args={[3.4, 3.55, 64, 1, 0, Math.PI * 2 * circle]} /></mesh>}
          {/* the water over the core */}
          {water > 0.02 && <mesh position={[0, -0.1 + 0.85 * water, 0]} rotation-x={-Math.PI / 2}><circleGeometry args={[4.38, 64]} /><Tint c="#2f7fc0" o={0.3 + 0.1 * glowC} /></mesh>}
          {ripple >= 0 && [0, 1, 2].map((i) => { const u = ((ripple / 40 + i / 3) % 1); return <mesh key={i} position={[0, 0.8, 0]} rotation-x={-Math.PI / 2} material={glow("#cfeaff", q(0.6 * (1 - u)))}><ringGeometry args={[0.5 + 3.6 * u, 0.56 + 3.6 * u, 48]} /></mesh>; })}
          {/* water streaming up past the rods */}
          {flowK > 0.02 && Array.from({ length: 30 }, (_, n) => {
            const u = ((f * 0.02 + n / 30) % 1);
            const a = n * 2.4, r = 0.6 + (n % 5) * 0.7;
            return <mesh key={`f${n}`} position={[Math.cos(a) * r, -0.6 + u * 1.6, Math.sin(a) * r]} material={glow(u > 0.5 ? HOT : COLD, q(0.85 * Math.min(1, flowK)))}><sphereGeometry args={[0.07, 8, 6]} /></mesh>;
          })}
          {/* the pumps at its side */}
          {[[-5.6, 0], [5.6, 0]].map(([x], i) => (
            <group key={i} position={[x!, 0.3, 0]}>
              <mesh material={mat("brushed", "#7f8898", MET)}><cylinderGeometry args={[0.6, 0.6, 1.2, 24]} /></mesh>
              <group position={[0, 0.7, 0]} rotation-y={f * (0.04 + 0.35 * pumps)}>{[0, 1].map((j) => <mesh key={j} rotation-y={(j * Math.PI) / 2} material={mat("brushed", "#c9d0db", MET)}><boxGeometry args={[1.1, 0.08, 0.16]} /></mesh>)}</group>
            </group>
          ))}
          <Flame f={f} o={still * (1 - 0.6 * Math.max(0, stillX))} position={[0, 1.4, 1]} scale={1.6} />
          <Cross k={Math.max(0, stillX)} s={2} position={[0, 2.6, 1.6]} />
        </group>
      </Hit>
      <mesh position={[0, -5, 0]} material={glow(URAN, 0.02)}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={3.4} h={0.9} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.42} figH={() => 0.5} />
    </Shot>
  );
};
export default Fuel;
