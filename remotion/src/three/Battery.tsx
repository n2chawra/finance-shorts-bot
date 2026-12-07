// Battery (2026-12-03, for v-20261203-24): an electric car's skateboard chassis with its pack of cylinder cells
// (EVChassis), one cylinder cell with its can cut open on the rolled strip inside (Cell), the strip itself partly
// unrolled (JellyStrip), and where charge leaves it: one tab, or the whole edge (tabless). Every piece stands on
// y = 0 (the cell's axis is y); pure functions of their props (seeded with `rnd`, no clocks or Math.random).
// Illustrations, not to scale.
import React from "react";
import { glow, mat, xray } from "./Proc";
import { rnd, TECH } from "./core";

type Group = React.JSX.IntrinsicElements["group"];
const qz = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;

/** Proportions: a cell `r` wide and `h` tall (a 46 × 80 can is r 0.5, h 1.74), the strip's layer colours. */
export const CELL = { r: 0.5, h: 1.74, anode: "#2a2a30", copper: "#d9894f", sep: "#e9e6dc", cathode: "#8b939e", alu: "#c9ced6" } as const;
export const HEAT = "#ff6a1f";

/** A cylinder cell, axis up, base at y = 0. `open` cuts the front half of the can away on the rolled strip; `lift`
 * raises the cap; `tab` lights the single tab on top, `tabless` swaps it for the whole folded edge (a ring of
 * flaps) lit by `edge`; `hot` tints the roll orange; `label` prints a white band. */
export const Cell: React.FC<Group & { r?: number; h?: number; open?: number; lift?: number; tab?: number; tabless?: number; edge?: number; hot?: number; band?: string }> = ({
  r = CELL.r, h = CELL.h, open = 0, lift = 0, tab = 0, tabless = 0, edge = 0, hot = 0, band = TECH.cyan, ...g
}) => {
  const turns = 9;
  const cut = open > 0.02;
  const theta = Math.PI * 2 - (Math.PI / 2) * qz(open);
  const s0 = (Math.PI / 4) * qz(open); // a quarter wedge cut out, centred on +z (the side facing the camera)
  return (
    <group {...g}>
      {/* the can: a full cylinder, or one cut open by `open` (front half gone) */}
      <mesh position={[0, h / 2, 0]} material={mat("brushed", "#b9c0ca")} castShadow>
        <cylinderGeometry args={[r, r, h, 48, 1, cut, s0, theta]} />
      </mesh>
      {/* a coloured band round the can */}
      <mesh position={[0, h * 0.55, 0]} material={mat("glossy", band)}>
        <cylinderGeometry args={[r * 1.01, r * 1.01, h * 0.28, 48, 1, cut, s0, theta]} />
      </mesh>
      {/* the rolled strip inside: rings of anode, separator and cathode, glowing orange when hot */}
      {cut && Array.from({ length: turns }, (_, i) => {
        const rr = r * (0.94 - i * 0.095);
        const col = i % 3 === 0 ? CELL.anode : i % 3 === 1 ? CELL.sep : CELL.cathode;
        return (
          <mesh key={i} position={[0, h / 2, 0]} material={hot > 0.05 && i % 3 === 0 ? glow(HEAT, Math.max(0.3, qz(hot * (0.6 + 0.4 * (1 - i / turns))))) : mat("glossy", col)}>
            <cylinderGeometry args={[rr, rr, h * 0.9, 40, 1, true, s0, theta]} />
          </mesh>
        );
      })}
      {/* the wedge's two cut faces and the top: the layers seen end-on, so the roll reads as rings */}
      {cut && [s0, s0 + theta].map((a, j) => (
        <group key={`face${j}`} rotation-y={a}>
          {Array.from({ length: turns }, (_, i) => {
            const rr = r * (0.94 - i * 0.095);
            const col = i % 3 === 0 ? CELL.anode : i % 3 === 1 ? CELL.sep : CELL.cathode;
            return (
              <mesh key={i} position={[0, h / 2, rr - r * 0.045]} material={hot > 0.05 && i % 3 === 0 ? glow(HEAT, Math.max(0.3, qz(hot))) : mat("glossy", col)}>
                <boxGeometry args={[0.012, h * 0.9, r * 0.09]} />
              </mesh>
            );
          })}
        </group>
      ))}
      {cut && Array.from({ length: turns }, (_, i) => {
        const rr = r * (0.94 - i * 0.095);
        const col = i % 3 === 0 ? CELL.anode : i % 3 === 1 ? CELL.sep : CELL.cathode;
        return (
          <mesh key={`top${i}`} position={[0, h * 0.95, 0]} rotation-x={-Math.PI / 2} material={hot > 0.05 && i % 3 === 0 ? glow(HEAT, Math.max(0.3, qz(hot))) : mat("glossy", col)}>
            <ringGeometry args={[rr - r * 0.09, rr, 40, 1, s0 - Math.PI / 2, theta]} />
          </mesh>
        );
      })}
      {cut && <mesh position={[0, h / 2, 0]} material={mat("glossy", "#15161a")}><cylinderGeometry args={[r * 0.08, r * 0.08, h * 0.92, 16]} /></mesh>}
      {/* the cap */}
      <group position={[0, h + lift, 0]}>
        <mesh position={[0, 0.02, 0]} material={mat("brushed", "#d4d9e0")}><cylinderGeometry args={[r * 0.98, r, 0.05, 48]} /></mesh>
        <mesh position={[0, 0.07, 0]} material={mat("brushed", "#e3e7ec")}><cylinderGeometry args={[r * 0.3, r * 0.3, 0.06, 32]} /></mesh>
      </group>
      {/* one tab: a narrow strip from the roll up to the cap */}
      {tabless < 0.5 && (
        <mesh position={[r * 0.45, h + 0.01, 0]} material={tab > 0.05 ? glow(TECH.cyan, Math.max(0.4, qz(tab))) : mat("aluminium", CELL.alu)}>
          <boxGeometry args={[0.07, 0.09, 0.2]} />
        </mesh>
      )}
      {/* tabless: the strip's whole edge folded over into a ring of flaps under the cap */}
      {tabless >= 0.5 && Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2;
        const rr = r * (0.3 + 0.6 * ((i * 7) % 5) / 4);
        return (
          <mesh key={i} position={[Math.cos(a) * rr, h + 0.005, Math.sin(a) * rr]} rotation-y={-a} material={edge > 0.05 ? glow(TECH.cyan, Math.max(0.4, qz(edge))) : mat("copper", CELL.copper)}>
            <boxGeometry args={[0.16, 0.03, 0.05]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** The cell's strip, partly unrolled along +x from a roll at the origin (axis up): `len` world units of flat strip
 * `h` tall, layered anode / separator / cathode, `tabless` shows a comb of foil along its top edge, `hot` tints it. */
export const JellyStrip: React.FC<Group & { len?: number; h?: number; roll?: number; tabless?: number; hot?: number; edge?: number }> = ({
  len = 6, h = 1.5, roll = 0.4, tabless = 0, hot = 0, edge = 0, ...g
}) => (
  <group {...g}>
    {/* the roll */}
    <mesh position={[0, h / 2, 0]} material={mat("glossy", CELL.anode)}><cylinderGeometry args={[roll, roll, h, 40]} /></mesh>
    <mesh position={[0, h / 2, 0]} material={mat("glossy", CELL.sep)}><cylinderGeometry args={[roll * 0.6, roll * 0.6, h * 1.01, 32]} /></mesh>
    {/* the flat strip: three thin layers */}
    {len > 0.02 && [
      { z: 0.025, c: CELL.cathode },
      { z: 0, c: CELL.sep },
      { z: -0.025, c: CELL.anode },
    ].map((l, i) => (
      <mesh key={i} position={[len / 2, h / 2, roll + l.z]} material={hot > 0.05 && i === 0 ? glow(HEAT, Math.max(0.3, qz(hot))) : mat("brushed", l.c)}>
        <boxGeometry args={[len, h, 0.02]} />
      </mesh>
    ))}
    {/* the bare foil along the top edge (the tabless edge) */}
    {tabless > 0.02 && len > 0.02 && (
      <mesh position={[len / 2, h + 0.06 * qz(tabless), roll + 0.03]} material={edge > 0.05 ? glow(TECH.cyan, Math.max(0.4, qz(edge))) : mat("copper", CELL.copper)}>
        <boxGeometry args={[len, 0.12 * qz(tabless), 0.012]} />
      </mesh>
    )}
  </group>
);

/** An electric car's skateboard: low frame, four wheels, the battery pack of `cols` × `rows` cells under the floor
 * (lit by `lit(i)`), and an x-ray body shell faded by `see` (1 = body solid-looking, 0 = gone). Car along x, about
 * 4.6 long; `lift` raises the pack out of the floor. */
export const EVChassis: React.FC<Group & { see?: number; lit?: (i: number) => number; cols?: number; rows?: number; lift?: number; spin?: number; seed?: string }> = ({
  see = 1, lit, cols = 18, rows = 8, lift = 0, spin = 0, seed = "ev", ...g
}) => {
  const W = 1.8, L = 4.6, cw = 3.2 / cols, cd = 1.4 / rows;
  return (
    <group {...g}>
      {/* wheels */}
      {[-1.45, 1.45].map((x) => [-0.95, 0.95].map((z) => (
        <group key={`${x}${z}`} position={[x, 0.34, z]} rotation-x={Math.PI / 2}>
          <mesh rotation-y={spin} material={mat("rubber", "#1a1b1f")}><cylinderGeometry args={[0.34, 0.34, 0.24, 28]} /></mesh>
          <mesh position={[0, z > 0 ? -0.125 : 0.125, 0]} material={mat("brushed", "#9aa3ad")}><cylinderGeometry args={[0.2, 0.2, 0.02, 20]} /></mesh>
        </group>
      )))}
      {/* frame rails */}
      {[-0.82, 0.82].map((z) => (
        <mesh key={z} position={[0, 0.36, z]} material={mat("brushed", "#59606c")}><boxGeometry args={[L * 0.9, 0.1, 0.08]} /></mesh>
      ))}
      {/* the pack tray and its cells */}
      <group position={[0, 0.3 + lift, 0]}>
        <mesh position={[0, 0, 0]} material={mat("brushed", "#3a3f48")}><boxGeometry args={[3.4, 0.06, 1.55]} /></mesh>
        {Array.from({ length: cols * rows }, (_, i) => {
          const cx = -1.6 + cw / 2 + (i % cols) * cw;
          const cz = -0.7 + cd / 2 + Math.floor(i / cols) * cd;
          const k = qz(lit ? lit(i) : 0);
          return (
            <mesh key={i} position={[cx, 0.13, cz]} material={k > 0.05 ? glow(i % 7 === 3 ? TECH.lime : TECH.cyan, Math.max(0.4, k)) : mat("brushed", rnd(seed, i) > 0.5 ? "#aeb6c2" : "#9fa8b5")}>
              <cylinderGeometry args={[Math.min(cw, cd) * 0.42, Math.min(cw, cd) * 0.42, 0.2, 14]} />
            </mesh>
          );
        })}
      </group>
      {/* the x-ray body: lower body, cabin, glass */}
      {see > 0.05 && (
        <group>
          <mesh position={[0, 0.75, 0]} material={xray(TECH.cyan, Math.max(0.2, qz(see)))}><boxGeometry args={[L, 0.6, W]} /></mesh>
          <mesh position={[-0.2, 1.3, 0]} material={xray(TECH.cyan, Math.max(0.2, qz(see * 0.8)))}><boxGeometry args={[2.3, 0.55, W * 0.92]} /></mesh>
        </group>
      )}
    </group>
  );
};
