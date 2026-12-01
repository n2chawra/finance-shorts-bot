// The Silver Bridge world (Point Pleasant, West Virginia – Kanauga, Ohio; opened 1928, fell 15 December 1967) as one
// lit 3D set. One unit ≈ 10 ft. The bridge runs along x: Ohio (west) at -x, West Virginia (east) at +x; the river at
// y = 0, the deck at y = DECK. Two eyebar chains (north at +z, south at -z) run from anchorages over two rocker towers;
// each chain link is a pair of flat eyebars pinned at the joints; steel hangers carry the deck and its low stiffening
// truss. Joint C13N is the first chain joint west of the Ohio tower, on the north chain. The collapse is one progress
// value c (0 intact → 1 everything in the river): the north chain parts at C13N, the Ohio side span drops, the Ohio
// tower tips east, the main span falls west to east, the West Virginia tower tips west, the last side span goes.
// No person is ever shown falling: cars ride the deck, then lie in the water; people appear only on the bank.
import React from "react";
import { glow, Member, rnd, useDLook, type V3 } from "../../three/index";

export const sh = { castShadow: true, receiveShadow: true } as const;
export const k01 = (x: number) => Math.max(0, Math.min(1, x));
const sstep = (x: number) => { const c = k01(x); return c * c * (3 - 2 * c); };
const easeIn = (x: number) => { const c = k01(x); return c * c; };

// ---------------------------------------------------------------- geometry
export const OT = -35, WT = 35, OA = -73, WA = 73, DECK = 9, TOP = 22, BASE = 1.5, CZ = 1.25, DW = 1.2;
export const LINKS_MAIN = 14, LINKS_SIDE = 7;

/** Ground height (the river between the banks is 0). */
export function ground(x: number): number {
  if (x < -52) return Math.min(4.5, (-52 - x) * 0.35);
  if (x > 56) return Math.min(5, (x - 56) * 0.35);
  return 0;
}

/** The chain's intact nodes, west to east: anchorage → Ohio tower top → main span → WV tower top → anchorage. */
export type Node = { x: number; y: number; kind: "anchor" | "top" | "side" | "main"; j: number };
export const NODES: Node[] = (() => {
  const out: Node[] = [];
  for (let j = LINKS_SIDE; j >= 1; j--) {
    const u = j / LINKS_SIDE;
    out.push({ x: OT + (OA - OT) * u, y: TOP - (TOP - 9.6) * u - 0.6 * Math.sin(Math.PI * u), kind: j === LINKS_SIDE ? "anchor" : "side", j });
  }
  for (let i = 0; i <= LINKS_MAIN; i++) {
    const x = OT + (70 * i) / LINKS_MAIN;
    out.push({ x, y: 10.6 + 11.4 * (x / 35) ** 2, kind: i === 0 || i === LINKS_MAIN ? "top" : "main", j: i });
  }
  for (let j = 1; j <= LINKS_SIDE; j++) {
    const u = j / LINKS_SIDE;
    out.push({ x: WT + (WA - WT) * u, y: TOP - (TOP - 9.6) * u - 0.6 * Math.sin(Math.PI * u), kind: j === LINKS_SIDE ? "anchor" : "side", j });
  }
  return out;
})();
/** Index of joint C13N (first chain joint west of the Ohio tower) in NODES. */
export const C13N_I = LINKS_SIDE - 2;
export const C13N: V3 = [NODES[C13N_I]!.x, NODES[C13N_I]!.y, CZ];
export const OHIO_TOP: V3 = [OT, TOP, CZ];

// ---------------------------------------------------------------- the collapse
/** When the deck at x starts to fall (in collapse progress). */
export function fallStart(x: number): number {
  if (x < OT) return 0.07 + 0.005 * Math.abs(x - C13N[0]);
  if (x <= WT) return 0.3 + 0.24 * ((x - OT) / 70);
  return 0.6 + 0.004 * (x - WT);
}
export const fallK = (x: number, c: number) => easeIn((c - fallStart(x)) / 0.2);
export const ohioTilt = (c: number) => -1.42 * easeIn((c - 0.16) / 0.3);
export const wvTilt = (c: number) => 1.42 * easeIn((c - 0.5) / 0.28);
/** Where a tower's top is for a tilt angle. */
export const towerTop = (x: number, a: number): [number, number] => [x - Math.sin(a) * (TOP - BASE), BASE + Math.cos(a) * (TOP - BASE)];

/** The deck's height at x for collapse progress c. */
export function deckY(x: number, c: number): number {
  const f = fallK(x, c);
  const sag = x < OT ? 1.2 * k01((c - 0.045) / 0.05) * Math.max(0, 1 - Math.abs(x - C13N[0]) / 30) : 0;
  return DECK - sag * (1 - f) + (ground(x) + 0.25 - DECK) * f;
}

/** A chain node's position for collapse progress c (north chain broken at C13N first). */
export function nodeAt(i: number, c: number, side: 1 | -1): [number, number] {
  const n = NODES[i]!;
  if (n.kind === "top") {
    const a = n.x < 0 ? ohioTilt(c) : wvTilt(c);
    return towerTop(n.x, a);
  }
  if (n.kind === "anchor") return [n.x, n.y];
  const f = fallK(n.x, c);
  const y0 = n.y - (n.x < OT ? 1.2 * k01((c - 0.045) / 0.05) * Math.max(0, 1 - Math.abs(n.x - C13N[0]) / 30) : 0);
  void side;
  return [n.x, y0 + (ground(n.x) + 0.7 - y0) * f];
}

// ---------------------------------------------------------------- materials
type MatProps = { color: string; rough?: number; metal?: number; emissive?: string; ei?: number; opacity?: number };
export const Mat: React.FC<MatProps> = ({ color, rough = 0.5, metal = 0.2, emissive, ei = 0, opacity }) => (
  <meshStandardMaterial color={color} roughness={rough} metalness={metal} emissive={emissive ?? "#000000"} emissiveIntensity={ei}
    transparent={opacity !== undefined && opacity < 1} opacity={opacity ?? 1} depthWrite={opacity === undefined || opacity >= 0.99} />
);
/** The failure ramp as a colour: silver → amber → red. */
export function rampHex(v: number): string {
  if (v <= 0.05) return "#c3c8cd";
  if (v < 0.5) return "#e0902a";
  return "#ff2a1a";
}

// ---------------------------------------------------------------- the eyebar link (between two node points)
/** One chain link drawn as its two flat eyebars (side by side across z), with an eye disc at each end and the pin. */
const Link: React.FC<{ a: [number, number]; b: [number, number]; z: number; steel: ReturnType<ReturnType<typeof useDLook>["paint"]>; hot?: string; glowK?: number }> = ({ a, b, z, steel, hot, glowK = 0 }) => {
  const { paint } = useDLook();
  const m = hot ? paint("steel", hot) : glowK > 0.05 ? glow("#ffe9a8", Math.round(glowK * 10) / 10) : steel;
  return (
    <group>
      {[-0.17, 0.17].map((dz) => (
        <group key={dz}>
          <Member a={[a[0], a[1], z + dz]} b={[b[0], b[1], z + dz]} t={0.16} material={m} />
        </group>
      ))}
      <mesh position={[a[0], a[1], z]} rotation={[Math.PI / 2, 0, 0]} material={steel} {...sh}><cylinderGeometry args={[0.2, 0.2, 0.62, 14]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- towers
const Tower: React.FC<{ x: number; a: number; steel: ReturnType<ReturnType<typeof useDLook>["paint"]>; rock?: number; dark: ReturnType<ReturnType<typeof useDLook>["paint"]> }> = ({ x, a, steel, rock = 0, dark }) => {
  const H = TOP - BASE;
  const tilt = a + rock;
  return (
    <group position={[x, BASE, 0]} rotation={[0, 0, tilt]}>
      {[-CZ, CZ].map((z) => (
        <group key={z}>
          <mesh position={[0, H / 2, z]} material={steel} {...sh}><boxGeometry args={[0.7, H, 0.7]} /></mesh>
          {/* lacing on the leg's face */}
          {Array.from({ length: 10 }, (_, i) => (
            <Member key={i} a={[-0.36, (i * H) / 10, z + 0.36]} b={[0.36, ((i + 1) * H) / 10, z + 0.36]} t={0.06} material={dark} />
          ))}
          {/* the rocker at the foot */}
          <mesh position={[0, -0.05, z]} rotation={[Math.PI / 2, 0, 0]} material={dark} {...sh}><cylinderGeometry args={[0.45, 0.45, 0.8, 20, 1, false, Math.PI, Math.PI]} /></mesh>
          {/* the saddle on top */}
          <mesh position={[0, H + 0.2, z]} material={dark} {...sh}><boxGeometry args={[1.1, 0.4, 0.9]} /></mesh>
        </group>
      ))}
      {[H - 0.6, DECK + 3 - BASE, DECK - 1.2 - BASE].map((y) => (
        <mesh key={y} position={[0, y, 0]} material={steel} {...sh}><boxGeometry args={[0.5, 0.6, CZ * 2 + 0.6]} /></mesh>
      ))}
      {[[H - 0.9, DECK + 3.3 - BASE], [DECK + 2.7 - BASE, DECK - 0.9 - BASE]].map(([y1, y2], i) => (
        <group key={i}>
          <Member a={[0, y1!, -CZ]} b={[0, y2!, CZ]} t={0.16} material={steel} />
          <Member a={[0, y1!, CZ]} b={[0, y2!, -CZ]} t={0.16} material={steel} />
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- cars
export type CarSpec = { x: number; lane: 1 | -1; color: string; truck?: boolean; old?: boolean; speed: number };
const CAR_COLOURS = ["#8a2b2b", "#2d4f7c", "#e6dfcf", "#3f6b4a", "#b3872f", "#5a5f66", "#7b3f6b", "#1d2a3a", "#c9c1a7", "#9b4a1f"];
export function carSet(mode: string): CarSpec[] {
  const n = mode === "jam" || mode === "rush" ? 37 : mode === "heavy" ? 22 : mode === "few" ? 6 : mode === "day" ? 14 : 0;
  return Array.from({ length: n }, (_, i) => {
    const r = rnd("car", i);
    const lane: 1 | -1 = i % 2 ? 1 : -1;
    const x = OA + 3 + ((WA - OA - 6) * (i + 0.3 * r)) / Math.max(1, n);
    return { x, lane, color: mode === "few" ? ["#1b1b1b", "#2a2f3a", "#3b2f25"][i % 3]! : CAR_COLOURS[(i * 7) % CAR_COLOURS.length]!,
      truck: mode === "heavy" ? i % 3 === 0 : mode === "jam" || mode === "rush" ? i % 6 === 2 : false, old: mode === "few", speed: mode === "jam" ? 0.004 : mode === "rush" ? 0.03 : 0.06 };
  });
}

const Car: React.FC<{ spec: CarSpec; lights: number; pos: V3; rot: number; roll: number; sunk: number }> = ({ spec, lights, pos, rot, roll, sunk }) => {
  const dir = spec.lane === 1 ? 1 : -1;
  const L = spec.truck ? 2.6 : 1.55;
  return (
    <group position={[pos[0], pos[1] - sunk * 0.3, pos[2]]} rotation={[roll, dir === 1 ? 0 : Math.PI, rot]}>
      {spec.truck ? (
        <>
          <mesh position={[-0.35, 0.42, 0]} {...sh}><boxGeometry args={[1.9, 0.72, 0.62]} /><Mat color="#d8d4c8" rough={0.6} metal={0.1} /></mesh>
          <mesh position={[0.95, 0.32, 0]} {...sh}><boxGeometry args={[0.6, 0.52, 0.58]} /><Mat color={spec.color} rough={0.4} metal={0.3} /></mesh>
        </>
      ) : (
        <>
          <mesh position={[0, 0.2, 0]} {...sh}><boxGeometry args={[L, 0.26, 0.58]} /><Mat color={spec.color} rough={0.35} metal={0.45} /></mesh>
          <mesh position={[spec.old ? 0 : -0.1, 0.42, 0]} {...sh}><boxGeometry args={[spec.old ? 0.7 : 0.8, spec.old ? 0.3 : 0.2, 0.52]} /><Mat color={spec.old ? spec.color : "#2b3440"} rough={0.2} metal={0.5} /></mesh>
        </>
      )}
      {[-1, 1].map((s) => (
        <group key={s}>
          {[-L / 2 + 0.3, L / 2 - 0.3].map((wx) => <mesh key={wx} position={[wx, 0.08, s * 0.29]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.1, 0.06, 10]} /><Mat color="#141414" rough={0.8} metal={0} /></mesh>)}
          {lights > 0.05 && sunk < 0.5 && <mesh position={[L / 2 + 0.01, 0.22, s * 0.18]} material={glow("#fff2c6", Math.round(lights * 10) / 10)}><sphereGeometry args={[0.065, 8, 6]} /></mesh>}
          {lights > 0.05 && sunk < 0.5 && <mesh position={[-L / 2 - 0.01, 0.22, s * 0.2]} material={glow("#ff3020", Math.round(lights * 10) / 10)}><sphereGeometry args={[0.05, 8, 6]} /></mesh>}
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- the bridge
export type BridgeState = {
  c?: number;               // collapse progress
  f?: number;               // kit frame (moving traffic)
  cars?: string;
  lights?: number;          // headlights
  stress?: number;          // C13N joint ramp 0..1
  chainGlow?: number;       // the chains lit along their length
  northOnly?: boolean;
  path?: number[];          // the load path steps lit: hangers, deck, chain, tower tops
  pins?: number;            // pins flashing
  paint?: number;           // a silver sheen sweeping
  rockL?: number;           // a rocker tower rocking (radians)
  hide?: number;            // taken down: spans beyond this x are gone (the twin)
  barriers?: boolean;
  bunting?: boolean;
  steelColor?: string;
  inspectFlash?: boolean;
};

export const SilverBridge: React.FC<BridgeState> = ({ c = 0, f = 0, cars = "none", lights = 0, stress = 0, chainGlow = 0, northOnly, path = [], pins = 0, paint: sheen = 0, rockL = 0, hide = 999, barriers, bunting, steelColor = "#c3c8cd" }) => {
  const { paint } = useDLook();
  const steel = paint("metal", steelColor);
  const dark = paint("steel", "#6e757c");
  const deck = paint("concrete", "#4a4d50");
  const conc = paint("concrete", "#9c978c");
  const hot = stress > 0.05 ? rampHex(stress) : undefined;
  const oa = ohioTilt(c), wa = wvTilt(c);
  const brokenN = c > 0.045;
  const pathK = (i: number) => path[i] ?? 0;
  const sheenX = OA + (WA - OA) * sheen;
  const SEG = 2.5;
  const segs = Math.ceil((WA - OA) / SEG);
  return (
    <group>
      {/* piers and anchorages */}
      {[OT, WT].map((x) => (
        <group key={x}>
          <mesh position={[x, -1, 0]} material={conc} {...sh}><boxGeometry args={[3.2, 5, CZ * 2 + 2.4]} /></mesh>
          <mesh position={[x, 1.4, 0]} material={conc} {...sh}><boxGeometry args={[2.4, 0.4, CZ * 2 + 1.6]} /></mesh>
        </group>
      ))}
      {[OA, WA].map((x) => (
        <mesh key={x} position={[x + Math.sign(x) * 3, 5, 0]} material={conc} {...sh}><boxGeometry args={[7, 10.2, CZ * 2 + 2]} /></mesh>
      ))}
      <Tower x={OT} a={oa} steel={steel} dark={dark} rock={rockL} />
      <Tower x={WT} a={wa} steel={steel} dark={dark} />
      {/* the two chains */}
      {([1, -1] as const).map((side) => NODES.slice(0, -1).map((n, i) => {
        const m = NODES[i + 1]!;
        const mid = (n.x + m.x) / 2;
        if (mid > hide) return null;
        const a = nodeAt(i, c, side), b = nodeAt(i + 1, c, side);
        const isC = i === C13N_I - 1;  // the link west of C13N (eyebar 330's link)
        if (side === 1 && brokenN && (isC)) {
          // the parted link hangs from its west end
          const drop = k01((c - 0.045) / 0.06);
          return <Link key={`${side}${i}`} a={a} b={[a[0] + 2.2 * (1 - drop) + 0.4, a[1] - 1 - 3.5 * drop]} z={side * CZ} steel={steel} hot="#ff2a1a" />;
        }
        const near = side === 1 && (i === C13N_I || i === C13N_I - 1);
        const lit = (side === 1 || !northOnly) ? chainGlow : 0;
        const sx = Math.abs(mid - sheenX) < 6 ? 1 - Math.abs(mid - sheenX) / 6 : 0;
        return <Link key={`${side}${i}`} a={a} b={b} z={side * CZ} steel={steel} hot={near ? hot : undefined}
          glowK={Math.max(lit * 0.7, pathK(2) * 0.8, sx * 0.9, pins > 0 && Math.floor(i - pins * 30) % 5 === 0 && pins < 1 ? 0.8 : 0)} />;
      }))}
      {/* the C13N joint glow */}
      {stress > 0.05 && !brokenN && <mesh position={C13N} material={glow(rampHex(stress), 0.9)}><sphereGeometry args={[0.42, 16, 12]} /></mesh>}
      {/* hangers */}
      {([1, -1] as const).map((side) => NODES.map((n, i) => {
        if (n.kind === "anchor" || n.kind === "top" || n.x > hide) return null;
        if (n.kind === "main" && n.y < DECK + 1.9) return null;
        const p = nodeAt(i, c, side);
        const dy = deckY(n.x, c);
        const slack = side === 1 && c > 0.045 && Math.abs(n.x - C13N[0]) < 9;
        const lit = pathK(0);
        return <Member key={`h${side}${i}`} a={[p[0], p[1], side * CZ]} b={slack ? [p[0] + 0.6, dy + 1.2, side * DW] : [p[0], dy + 0.95, side * DW]} t={0.07}
          material={lit > 0.05 ? glow("#ffe9a8", Math.round(lit * 8) / 10) : dark} />;
      }))}
      {/* the deck, segment by segment, with its stiffening truss */}
      {Array.from({ length: segs }, (_, i) => {
        const x0 = OA + i * SEG, x1 = Math.min(WA, x0 + SEG), xm = (x0 + x1) / 2;
        if (xm > hide) return null;
        const y0 = deckY(x0, c), y1 = deckY(x1, c), ym = (y0 + y1) / 2;
        const ang = Math.atan2(y1 - y0, x1 - x0);
        const f2 = fallK(xm, c);
        const roll = f2 * 0.5 * Math.sin(i * 1.7);
        const lit = pathK(1);
        const sx = Math.abs(xm - sheenX) < 6 ? 1 - Math.abs(xm - sheenX) / 6 : 0;
        const tm = sx > 0.1 ? glow("#f4f6ff", Math.round(sx * 6) / 10) : steel;
        return (
          <group key={i} position={[xm, ym, 0]} rotation={[roll, 0, ang]}>
            <mesh position={[0, -0.12, 0]} material={lit > 0.05 ? glow("#ffd27a", Math.round(lit * 6) / 10) : deck} {...sh}><boxGeometry args={[SEG * 1.01, 0.24, DW * 2]} /></mesh>
            {[-1, 1].map((s) => (
              <group key={s}>
                <mesh position={[0, 0.95, s * DW]} material={tm} {...sh}><boxGeometry args={[SEG * 1.01, 0.12, 0.12]} /></mesh>
                <mesh position={[0, -0.3, s * DW]} material={tm} {...sh}><boxGeometry args={[SEG * 1.01, 0.16, 0.14]} /></mesh>
                <Member a={[-SEG / 2, -0.3, s * DW]} b={[0, 0.95, s * DW]} t={0.08} material={tm} />
                <Member a={[0, 0.95, s * DW]} b={[SEG / 2, -0.3, s * DW]} t={0.08} material={tm} />
              </group>
            ))}
            {bunting && i % 2 === 0 && [-1, 1].map((s) => <mesh key={s} position={[0, 0.8, s * (DW + 0.05)]} material={glow(["#c8102e", "#ffffff", "#1f3a8a"][i % 3]!, 0.9)}><boxGeometry args={[SEG * 0.8, 0.18, 0.03]} /></mesh>)}
          </group>
        );
      })}
      {/* approach roads */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * 120, ground(s * 120) + 0.05, 0]} material={deck} receiveShadow><boxGeometry args={[80, 0.1, DW * 2]} /></mesh>)}
      {barriers && [OA + 2, WA - 2].map((x) => (
        <group key={x} position={[x, DECK + 0.4, 0]}>
          {[-0.6, 0, 0.6].map((z) => <mesh key={z} position={[0, 0, z]} material={glow(z === 0 ? "#ffffff" : "#e8261b", 0.9)}><boxGeometry args={[0.15, 0.5, 0.5]} /></mesh>)}
        </group>
      ))}
      {/* cars */}
      {carSet(cars).map((s, i) => {
        const span = WA - OA + 60;
        const run = s.lane === 1 ? s.x + f * s.speed : s.x - f * s.speed;
        const x = c > 0 ? s.x : ((((run - (OA - 30)) % span) + span) % span) + OA - 30;
        const onBridge = x > OA && x < WA;
        const fk = onBridge ? fallK(x, c) : 0;
        const y = onBridge ? deckY(x, c) : ground(x) + 0.05;
        const y2 = onBridge ? deckY(x + 0.8, c) : y;
        const z = s.lane * 0.55 + fk * 0.6 * Math.sin(i * 2.3);
        if (!onBridge && Math.abs(x) > 140) return null;
        return <Car key={i} spec={s} lights={lights} pos={[x, y, z]} rot={Math.atan2(y2 - y, 0.8) + fk * 0.6 * Math.sin(i)} roll={fk * 0.8 * Math.cos(i * 1.3)} sunk={fk > 0.98 && ground(x) < 0.1 ? 1 : 0} />;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- the sky's clouds
/** Bands of cloud over the valley (flattened puffs), tinted by the light: dusk pink-grey, day white, winter grey. */
export const Clouds: React.FC<{ color: string; shade: string; f: number; n?: number }> = ({ color, shade, f, n = 70 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const x = -340 + 680 * rnd("cl", i * 3) + f * 0.01;
      const z = -110 - 170 * rnd("cl", i * 3 + 1);
      const y = 34 + 46 * rnd("cl", i * 3 + 2);
      const sx = 14 + 26 * rnd("cls", i), sy = 2.2 + 3 * rnd("cly", i);
      return (
        <mesh key={i} position={[x, y, z]} scale={[sx, sy, 8]}>
          <sphereGeometry args={[1, 14, 8]} />
          <meshStandardMaterial color={i % 3 ? color : shade} roughness={1} metalness={0} transparent opacity={0.75} depthWrite={false} fog={false} />
        </mesh>
      );
    })}
  </group>
);

// ---------------------------------------------------------------- the land, the towns, the river's life
export const Land: React.FC<{ lights: number; xmas?: number; day: number; winter?: boolean }> = ({ lights, xmas = 0, day, winter }) => {
  const { paint } = useDLook();
  const grass = paint("ground", winter ? "#cfd3d6" : day > 0.6 ? "#5c6b45" : "#3d4636");
  const bankM = paint("ground", winter ? "#b9bdbf" : "#6d6450");
  return (
    <group>
      {/* Ohio bank (west) and the West Virginia bank (east), with the Kanawha's mouth cut through the east bank at z < -50 */}
      <mesh position={[-240, 2.2, 0]} material={grass} receiveShadow><boxGeometry args={[350, 4.6, 600]} /></mesh>
      <mesh position={[-58.6, 1.1, 0]} rotation={[0, 0, -0.33]} material={bankM} receiveShadow><boxGeometry args={[15, 2.6, 600]} /></mesh>
      <mesh position={[245, 2.5, 95]} material={grass} receiveShadow><boxGeometry args={[350, 5, 290]} /></mesh>
      <mesh position={[245, 2.5, -245]} material={grass} receiveShadow><boxGeometry args={[350, 5, 340]} /></mesh>
      <mesh position={[63, 1.2, 95]} rotation={[0, 0, 0.33]} material={bankM} receiveShadow><boxGeometry args={[16, 2.8, 290]} /></mesh>
      <mesh position={[63, 1.2, -245]} rotation={[0, 0, 0.33]} material={bankM} receiveShadow><boxGeometry args={[16, 2.8, 340]} /></mesh>
      {/* far hills */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[-320 + i * 80, 0, -420 - (i % 3) * 40]} scale={[70, 26 + (i % 4) * 8, 40]} material={paint("ground", winter ? "#8f979c" : "#2f3a2c")}><sphereGeometry args={[1, 18, 12]} /></mesh>
      ))}
      <Town x0={70} x1={150} z0={-40} z1={60} seed="pp" lights={lights} n={46} winter={winter} />
      <Town x0={-150} x1={-70} z0={-30} z1={40} seed="kan" lights={lights} n={16} small winter={winter} />
      {xmas > 0.02 && Array.from({ length: 40 }, (_, i) => (
        <mesh key={i} position={[68 + (i % 2) * 0.5, 5.6, -38 + i * 2.2]} material={glow(["#ff3b30", "#2ed15a", "#ffd400", "#3b8bff"][i % 4]!, Math.round(xmas * 10) / 10)}><sphereGeometry args={[0.14, 8, 6]} /></mesh>
      ))}
    </group>
  );
};

const Town: React.FC<{ x0: number; x1: number; z0: number; z1: number; seed: string; lights: number; n: number; small?: boolean; winter?: boolean }> = ({ x0, x1, z0, z1, seed, lights, n, small, winter }) => {
  const { paint } = useDLook();
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + (x1 - x0) * rnd(seed, i * 3);
        const z = z0 + (z1 - z0) * rnd(seed, i * 3 + 1);
        if (Math.abs(z) < 3) return null;
        const h = small ? 1 + rnd(seed, i * 3 + 2) * 0.8 : 1.2 + rnd(seed, i * 3 + 2) * 3;
        const w = small ? 1.8 : 2 + rnd(seed, i) * 2.5;
        const y = ground(x);
        const lit = lights > 0.05 && rnd(seed, i * 7) > 0.25;
        return (
          <group key={i} position={[x, y, z]}>
            <mesh position={[0, h / 2, 0]} material={paint("body", ["#8a6f5a", "#a39a8a", "#6e5a4a", "#c2b49a", "#7d7468"][i % 5])} {...sh}><boxGeometry args={[w, h, w * 0.8]} /></mesh>
            {small && <mesh position={[0, h + 0.4, 0]} rotation={[0, 0, Math.PI / 4]} material={paint("dark", winter ? "#e8eaec" : "#4a3a32")}><boxGeometry args={[1.3, 1.3, w * 0.82]} /></mesh>}
            {lit && <mesh position={[0, h * 0.55, w * 0.41]} material={glow("#ffd38a", Math.round(lights * 9) / 10)}><boxGeometry args={[w * 0.6, h * 0.35, 0.02]} /></mesh>}
          </group>
        );
      })}
    </group>
  );
};

/** A towboat pushing barges, or a sternwheeler (opening day). */
export const Boat: React.FC<{ x: number; z: number; kind: "tow" | "stern" | "rescue"; lamp?: number; f: number }> = ({ x, z, kind, lamp = 0, f }) => {
  const { paint } = useDLook();
  const bob = Math.sin(f * 0.07 + x) * 0.05;
  if (kind === "rescue") {
    return (
      <group position={[x, 0.15 + bob, z]} rotation={[0, x * 0.3, 0]}>
        <mesh position={[0, 0.1, 0]} material={paint("body", "#d9d4c4")} {...sh}><boxGeometry args={[1.6, 0.35, 0.6]} /></mesh>
        <mesh position={[0.3, 0.42, 0]} material={paint("body", "#2c3e55")} {...sh}><boxGeometry args={[0.5, 0.35, 0.45]} /></mesh>
        <mesh position={[-0.5, 0.5, 0]} material={glow("#fff3c4", Math.max(0.3, Math.round(lamp * 10) / 10))}><sphereGeometry args={[0.1, 10, 8]} /></mesh>
        <Person3D position={[-0.3, 0.27, 0.12]} h={0.5} vest lamp arm={0.8} />
        <Person3D position={[0.65, 0.27, -0.1]} h={0.5} vest yaw={2} />
      </group>
    );
  }
  if (kind === "stern") {
    return (
      <group position={[x, 0.3 + bob, z]}>
        <mesh position={[0, 0.2, 0]} material={paint("body", "#f1ede2")} {...sh}><boxGeometry args={[5, 0.6, 1.4]} /></mesh>
        <mesh position={[0.4, 0.8, 0]} material={paint("body", "#f1ede2")} {...sh}><boxGeometry args={[3.4, 0.6, 1.2]} /></mesh>
        {[-0.6, 0.6].map((s) => <mesh key={s} position={[1.4, 1.8, s * 0.3]} material={paint("dark", "#222222")}><cylinderGeometry args={[0.1, 0.1, 1.6, 10]} /></mesh>)}
        <mesh position={[-2.9, 0.4, 0]} rotation={[0, 0, f * 0.05]} material={paint("trim", "#b22222")}><cylinderGeometry args={[0.6, 0.6, 1.2, 10]} /></mesh>
      </group>
    );
  }
  return (
    <group position={[x, 0.2 + bob, z]}>
      {[0, 1, 2].map((i) => <mesh key={i} position={[-3 - i * 3.3, 0.1, 0]} material={paint("dark", "#3b2f26")} {...sh}><boxGeometry args={[3.1, 0.5, 1.6]} /></mesh>)}
      <mesh position={[0, 0.25, 0]} material={paint("body", "#d8d1bf")} {...sh}><boxGeometry args={[2.2, 0.6, 1.4]} /></mesh>
      <mesh position={[0.3, 0.9, 0]} material={paint("body", "#e9e3d3")} {...sh}><boxGeometry args={[1, 0.8, 1]} /></mesh>
      {lamp > 0 && <mesh position={[0.8, 1.4, 0]} material={glow("#fff3c4", 0.9)}><sphereGeometry args={[0.1, 8, 6]} /></mesh>}
    </group>
  );
};

/** A person, simple and readable (legs, body, head), with an optional hi-vis vest, a hat and a lamp. Size in units. */
export const Person3D: React.FC<{ position: V3; h?: number; color?: string; vest?: boolean; yaw?: number; lamp?: boolean; arm?: number; look?: number }> = ({ position, h = 0.57, color = "#3e4a5c", vest, yaw = 0, lamp, arm = 0, look = 0 }) => (
  <group position={position} rotation={[0, yaw, 0]}>
    <mesh position={[0, h * 0.24, 0]} {...sh}><cylinderGeometry args={[h * 0.09, h * 0.075, h * 0.48, 10]} /><Mat color="#2b2f38" rough={0.8} metal={0} /></mesh>
    <mesh position={[0, h * 0.62, 0]} {...sh}><capsuleGeometry args={[h * 0.12, h * 0.24, 4, 12]} /><Mat color={vest ? "#e8c21c" : color} rough={0.7} metal={0} emissive={vest ? "#b89a10" : undefined} ei={vest ? 0.25 : 0} /></mesh>
    <group position={[0, h * 0.91, 0]} rotation={[0, 0, look]}>
      <mesh {...sh}><sphereGeometry args={[h * 0.09, 16, 12]} /><Mat color="#c9a27e" rough={0.6} metal={0} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * h * 0.032, h * 0.012, h * 0.08]}><sphereGeometry args={[h * 0.013, 8, 6]} /><Mat color="#1d1a17" rough={0.4} metal={0} /></mesh>)}
      <mesh position={[0, -h * 0.012, h * 0.09]}><sphereGeometry args={[h * 0.016, 8, 6]} /><Mat color="#b98f6c" rough={0.6} metal={0} /></mesh>
      <mesh position={[0, -h * 0.045, h * 0.078]}><boxGeometry args={[h * 0.04, h * 0.008, h * 0.01]} /><Mat color="#7a4a3a" rough={0.6} metal={0} /></mesh>
      {[-1, 1].map((s) => <mesh key={`e${s}`} position={[s * h * 0.09, 0, 0]}><sphereGeometry args={[h * 0.022, 8, 6]} /><Mat color="#c09572" rough={0.6} metal={0} /></mesh>)}
      <mesh position={[0, h * 0.07, 0]}><cylinderGeometry args={[h * 0.1, h * 0.11, h * 0.06, 14]} /><Mat color={vest ? "#f4f4f0" : "#3a3a3a"} rough={0.5} metal={0} /></mesh>
      {lamp && <mesh position={[0, h * 0.08, h * 0.09]} material={glow("#fff3c4")}><sphereGeometry args={[h * 0.025, 8, 6]} /></mesh>}
    </group>
    <group position={[h * 0.13, h * 0.74, 0]} rotation={[0, 0, -0.2 - arm]}>
      <mesh position={[0, -h * 0.14, 0]}><capsuleGeometry args={[h * 0.035, h * 0.22, 4, 8]} /><Mat color={vest ? "#e8c21c" : color} rough={0.7} metal={0} /></mesh>
    </group>
  </group>
);

// ---------------------------------------------------------------- the joint up close (its own scale: 1 unit ≈ 1 ft)
export type JointState = {
  crack?: number;   // the flaw in eyebar 330's lower limb 0..1
  split?: number;   // the lower limb broken through 0..1
  tear?: number;    // the upper limb torn 0..1
  slip?: number;    // eyebar 330 off the pin 0..1
  twist?: number;   // its partner twisting 0..1
  open?: number;    // the joint apart 0..1
  stress?: number;  // ramp on eyebar 330's eye
  xray?: number;    // the covering parts see-through
  cover?: number[]; // neighbours, nut, cap plates lit
  pair?: number;    // the link's two bars lit
  tag330?: number;
  pulse?: number;   // a load cycle 0..1 (glow)
  inspTag?: number;
};
const ANG_W = 0.3, ANG_E = -0.32;           // the west link climbs down to the anchorage, the east link up to the tower
const BAR_L = 9, BAR_W = 1.1, BAR_T = 0.18, EYE_R = 1.15, HOLE_R = 0.5;
/** One eyebar seen from its pin end: the bar running away at angle `ang`, the eye around the pin at the origin. */
export const EyeBar: React.FC<{ ang: number; z: number; color: string; opacity?: number; emissive?: string; ei?: number; lower?: number; upper?: number; crack?: number; slip?: number; twist?: number }> = ({ ang, z, color, opacity, emissive, ei = 0, lower = 0, upper = 0, crack = 0, slip = 0, twist = 0 }) => {
  const dir = Math.cos(ang) >= 0 ? 1 : -1;
  void dir;
  const sx = Math.cos(ang) * slip * 2.2, sy = Math.sin(ang) * slip * 2.2 - slip * 1.2;
  return (
    <group position={[sx, sy, z]} rotation={[twist * 0.5, 0, ang]}>
      {/* the bar */}
      <mesh position={[BAR_L / 2 + EYE_R * 0.6, 0, 0]} {...sh}><boxGeometry args={[BAR_L, BAR_W, BAR_T]} /><Mat color={color} rough={0.45} metal={0.7} emissive={emissive} ei={ei} opacity={opacity} /></mesh>
      {/* the eye: a ring, upper half and lower half (relative to the bar's axis) */}
      <mesh rotation={[0, 0, 0]} {...sh}><ringGeometry args={[HOLE_R, EYE_R, 32, 1, 0, Math.PI]} /><Mat color={color} rough={0.45} metal={0.7} emissive={emissive} ei={ei} opacity={opacity} /></mesh>
      <mesh position={[0, -upper * 0.15, BAR_T / 2]} {...sh}><ringGeometry args={[HOLE_R, EYE_R, 32, 1, 0, Math.PI]} /><Mat color={color} rough={0.45} metal={0.7} emissive={emissive} ei={ei} opacity={opacity} /></mesh>
      <mesh position={[0, 0, -BAR_T / 2]} rotation={[Math.PI, 0, 0]} {...sh}><ringGeometry args={[HOLE_R, EYE_R, 32, 1, 0, Math.PI]} /><Mat color={color} rough={0.45} metal={0.7} emissive={emissive} ei={ei} opacity={opacity} /></mesh>
      {/* edges of the eye as a short cylinder shell */}
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[EYE_R, EYE_R, BAR_T, 32, 1, true]} /><Mat color={color} rough={0.45} metal={0.7} emissive={emissive} ei={ei} opacity={opacity} /></mesh>
      {/* the lower limb (below the hole): drawn as its own block so it can split */}
      <group position={[0, -(HOLE_R + EYE_R) / 2 - lower * 0.25, 0]} rotation={[0, 0, lower * 0.3]}>
        <mesh {...sh}><boxGeometry args={[0.9, EYE_R - HOLE_R, BAR_T * 1.02]} /><Mat color={color} rough={0.45} metal={0.7} emissive={emissive} ei={ei} opacity={opacity} /></mesh>
      </group>
      {crack > 0.02 && lower < 0.05 && (
        <mesh position={[-0.05, -HOLE_R - (EYE_R - HOLE_R) * 0.5 * crack, BAR_T * 0.52]}><boxGeometry args={[0.05, (EYE_R - HOLE_R) * crack, 0.02]} /><meshBasicMaterial color="#ff2a1a" /></mesh>
      )}
      {crack > 0.02 && lower < 0.05 && (
        <mesh position={[-0.05, -HOLE_R - (EYE_R - HOLE_R) * 0.5 * crack, -BAR_T * 0.52]}><boxGeometry args={[0.05, (EYE_R - HOLE_R) * crack, 0.02]} /><meshBasicMaterial color="#ff2a1a" /></mesh>
      )}
    </group>
  );
};

/** Joint C13N: four eyebars on one pin (west link: bars W1, W2; east link: E1, E2), interleaved across z, a hanger
 * below, the pin's nut and cap plates over both faces. Eyebar 330 is W2 (an inner bar of the west link). */
export const EyebarJoint: React.FC<JointState & { dusk?: boolean; winter?: boolean }> = ({
  crack = 0, split = 0, tear = 0, slip = 0, twist = 0, open = 0, stress = 0, xray = 0, cover = [0, 0, 0], pair = 0, tag330 = 0, pulse = 0, inspTag = 0, winter,
}) => {
  const steel = winter ? "#9aa1a8" : "#c3c8cd";
  const hot = stress > 0.05 ? rampHex(stress) : undefined;
  const coverOp = 1 - 0.78 * xray;
  const lit = (k: number) => (k > 0.05 ? { emissive: "#ffd400", ei: 0.5 * k } : {});
  const spread = open * 1.4;
  return (
    <group>
      {/* the pin through all four eyes */}
      <mesh rotation={[Math.PI / 2, 0, 0]} {...sh}><cylinderGeometry args={[HOLE_R * 0.96, HOLE_R * 0.96, 2.2, 28]} /><Mat color="#8c9298" rough={0.35} metal={0.85} /></mesh>
      {/* west link: W1 outer (z -0.66), W2 = eyebar 330 inner (z 0.22) */}
      <EyeBar ang={Math.PI + ANG_W} z={-0.66 - spread} color={steel} {...lit(Math.max(pair, cover[0] ?? 0))} twist={twist} slip={open} opacity={xray > 0.05 ? coverOp : undefined} />
      <EyeBar ang={Math.PI + ANG_W} z={0.22} color={hot ?? steel} emissive={hot ?? (pair > 0.05 || tag330 > 0.05 ? "#ffd400" : undefined)} ei={hot ? 0.6 * stress + 0.4 * pulse : 0.5 * Math.max(pair, tag330)}
        lower={split} upper={tear} crack={crack} slip={slip} />
      {/* east link: E1 (z -0.22), E2 outer (z 0.66) */}
      <EyeBar ang={ANG_E} z={-0.22} color={steel} slip={open * 0.6} {...lit(cover[0] ?? 0)} opacity={xray > 0.05 ? coverOp : undefined} />
      <EyeBar ang={ANG_E} z={0.66 + spread} color={steel} slip={open * 0.8} {...lit(cover[0] ?? 0)} opacity={xray > 0.05 ? coverOp : undefined} />
      {/* the nut and the cap plates on both faces */}
      {[1, -1].map((s) => (
        <group key={s} position={[0, 0, s * (1.0 + spread)]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} {...sh}><cylinderGeometry args={[EYE_R * 1.05, EYE_R * 1.05, 0.12, 32]} />
            <Mat color={steel} rough={0.45} metal={0.7} emissive={(cover[2] ?? 0) > 0.05 ? "#ffd400" : undefined} ei={0.5 * (cover[2] ?? 0)} opacity={xray > 0.05 ? coverOp : undefined} /></mesh>
          <mesh position={[0, 0, s * 0.16]} rotation={[Math.PI / 2, 0, 0]} {...sh}><cylinderGeometry args={[0.62, 0.62, 0.24, 6]} />
            <Mat color="#7b8288" rough={0.4} metal={0.8} emissive={(cover[1] ?? 0) > 0.05 ? "#ffd400" : undefined} ei={0.5 * (cover[1] ?? 0)} opacity={xray > 0.05 ? coverOp : undefined} /></mesh>
        </group>
      ))}
      {/* the hanger below the pin */}
      <mesh position={[0, -5.5, 0]} {...sh}><boxGeometry args={[0.35, 9, 0.35]} /><Mat color={steel} rough={0.5} metal={0.6} /></mesh>
      {/* the load pulse: a glowing arrow down the hanger */}
      {pulse > 0.05 && <mesh position={[0, -3 - 2 * pulse, 0.4]} material={glow("#ffd400", Math.round(pulse * 9) / 10)}><coneGeometry args={[0.35, 0.8, 12]} /></mesh>}
      {inspTag > 0.05 && (
        <group position={[1.6, -1.6 + (1 - inspTag) * 1.5, 0.7]} rotation={[0, 0, 0.1]}>
          <mesh material={glow("#ffd400", 0.9)}><boxGeometry args={[0.9, 1.2, 0.04]} /></mesh>
          <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.02, 0.02, 0.6, 6]} /><Mat color="#222222" /></mesh>
        </group>
      )}
    </group>
  );
};

/** What lies behind joint C13N up close: the chain running on in both directions (the west link down toward the
 * anchorage, the east link up to the tower top), the tower beside it, and far below the river and the deck's
 * headlights (or the day's ground). Joint scale (1 unit ≈ 1 ft). */
export const JointBackdrop: React.FC<{ dusk?: boolean }> = ({ dusk }) => {
  const steel = "#aeb4ba";
  const along = (ang: number, k: number): V3 => [Math.cos(ang) * k, Math.sin(ang) * k, 0];
  return (
    <group>
      {[Math.PI + ANG_W, ANG_E].map((ang, i) => (
        <group key={i}>
          {[1, 2, 3].map((n) => {
            const c = along(ang, n * 11);
            return (
              <group key={n} position={c}>
                <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[HOLE_R, HOLE_R, 2.2, 20]} /><Mat color="#8c9298" rough={0.4} metal={0.8} /></mesh>
                {[-0.66, -0.22, 0.22, 0.66].map((z) => <mesh key={z} position={[0, 0, z]} rotation={[0, 0, ang]}><boxGeometry args={[11, BAR_W, BAR_T]} /><Mat color={steel} rough={0.45} metal={0.7} /></mesh>)}
                <mesh position={[0, -5.5 - n * 2, 0]}><boxGeometry args={[0.3, 9 + n * 4, 0.3]} /><Mat color={steel} rough={0.5} metal={0.6} /></mesh>
              </group>
            );
          })}
        </group>
      ))}
      {/* the Ohio tower beside the joint */}
      <group position={[Math.cos(ANG_E) * 50, Math.sin(ANG_E) * 50 - 10, -4]}>
        {[-12, 12].map((z) => <mesh key={z} position={[0, -30, z]}><boxGeometry args={[7, 80, 7]} /><Mat color={steel} rough={0.5} metal={0.6} /></mesh>)}
        <mesh position={[0, 6, 0]}><boxGeometry args={[5, 4, 30]} /><Mat color={steel} rough={0.5} metal={0.6} /></mesh>
      </group>
      <group position={[0, -40, -60]}><Clouds f={0} color={dusk ? "#c98a86" : "#f4f6f8"} shade={dusk ? "#6d5a73" : "#d5dde5"} n={60} /></group>
      {/* far below: the deck and its traffic, the river, the far bank */}
      <mesh position={[0, -95, -10]}><boxGeometry args={[400, 2, 26]} /><Mat color="#4a4d50" rough={0.9} metal={0} /></mesh>
      {Array.from({ length: 40 }, (_, i) => (
        <mesh key={i} position={[-160 + i * 8, -93.6, -10 + (i % 2 ? 5 : -5)]} material={glow(dusk ? (i % 2 ? "#fff2c6" : "#ff3020") : "#5a6470", dusk ? 1 : 0.4)}><boxGeometry args={[4, 1.4, 2.5]} /></mesh>
      ))}
      <mesh position={[0, -110, -120]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[900, 400]} /><Mat color={dusk ? "#26324a" : "#3f5f73"} rough={0.2} metal={0.3} /></mesh>
      {Array.from({ length: 30 }, (_, i) => (
        <mesh key={`t${i}`} position={[-200 + i * 14, -100 + (i % 3) * 3, -260]} material={dusk ? glow("#ffd38a", 0.8) : undefined}><boxGeometry args={[8, 8 + (i % 4) * 5, 6]} />{!dusk && <Mat color="#8a7f70" />}</mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- the investigators' hangar (1 unit ≈ 1 m)
export const Hangar: React.FC<{ lamps: number; dim: number; crane: number; tagBar: number; f: number; people: boolean }> = ({ lamps, dim, crane, tagBar, f, people }) => {
  const { paint } = useDLook();
  const floor = paint("concrete", "#55575a");
  return (
    <group>
      <mesh position={[0, -0.05, 0]} material={floor} receiveShadow><boxGeometry args={[80, 0.1, 50]} /></mesh>
      <mesh position={[0, 9, -20]} material={paint("dark", "#4a5058")}><boxGeometry args={[80, 18, 0.4]} /></mesh>
      {Array.from({ length: 10 }, (_, i) => <mesh key={`win${i}`} position={[-36 + i * 8, 13, -19.7]} material={glow("#cfe0f4", 0.5)}><boxGeometry args={[5, 3, 0.1]} /></mesh>)}
      {Array.from({ length: 21 }, (_, i) => <mesh key={`r${i}`} position={[-40 + i * 4, 9, -19.6]} material={paint("steel", "#4a4f56")}><boxGeometry args={[0.35, 18, 0.4]} /></mesh>)}
      {Array.from({ length: 5 }, (_, i) => <mesh key={`w${i}`} position={[0, 3 + i * 3.4, -19.5]} material={paint("steel", "#3c4148")}><boxGeometry args={[80, 0.18, 0.3]} /></mesh>)}
      {Array.from({ length: 20 }, (_, i) => <mesh key={`g${i}`} position={[-38 + i * 4, 0.006, 0]} material={paint("dark", "#3d4043")}><boxGeometry args={[0.08, 0.01, 50]} /></mesh>)}
      {Array.from({ length: 12 }, (_, i) => <mesh key={`h${i}`} position={[0, 0.006, -22 + i * 4]} material={paint("dark", "#3d4043")}><boxGeometry args={[80, 0.01, 0.08]} /></mesh>)}
      {Array.from({ length: 8 }, (_, i) => <mesh key={`y${i}`} position={[-14 + i * 4, 0.008, 10]} material={glow("#e8c21c", 0.6)}><boxGeometry args={[2, 0.01, 0.25]} /></mesh>)}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[-15 + i * 6, 9.5, -4]} material={glow("#f3f6ff", Math.round((0.2 + 0.8 * lamps) * (1 - 0.6 * dim) * 10) / 10)}><boxGeometry args={[3.5, 0.12, 0.6]} /></mesh>
      ))}
      {/* rows of recovered chain pieces */}
      {Array.from({ length: 18 }, (_, i) => {
        const row = Math.floor(i / 6), col = i % 6;
        const bent = rnd("hang", i) * 0.4 - 0.2;
        const isBar = i === 8;
        return (
          <group key={i} position={[-14 + col * 5.6, 0.12, -8 + row * 4.5]} rotation={[0, bent, 0]}>
            <mesh position={[0, 0, 0]} {...sh}><boxGeometry args={[4.4, 0.12, 0.5]} /><Mat color={isBar && tagBar > 0.05 ? "#e0902a" : "#7c6a58"} rough={0.75} metal={0.4} emissive={isBar && tagBar > 0.05 ? "#ff8a1a" : undefined} ei={isBar ? 0.4 * tagBar : 0} /></mesh>
            {[-2.2, 2.2].map((x) => <mesh key={x} position={[x, 0, 0]} {...sh}><cylinderGeometry args={[0.55, 0.55, 0.12, 20]} /><Mat color="#7c6a58" rough={0.75} metal={0.4} /></mesh>)}
            <mesh position={[2.6, 0.02, 0.4]} material={paint("body", "#f1ede2")}><boxGeometry args={[0.5, 0.02, 0.35]} /></mesh>
          </group>
        );
      })}
      {/* the crane hook lowering one more piece */}
      <group position={[12, 12 - 10 * crane, 6]}>
        <mesh position={[0, 6, 0]}><cylinderGeometry args={[0.04, 0.04, 12, 6]} /><Mat color="#222222" /></mesh>
        <mesh position={[0, -0.4, 0]} {...sh}><boxGeometry args={[4, 0.12, 0.5]} /><Mat color="#6a5a48" rough={0.75} metal={0.4} /></mesh>
      </group>
      {people && [[-6, 0, -3.5], [1, 0, 1], [6.5, 0, -1.5]].map((p, i) => (
        <Person3D key={i} position={[p[0]! + Math.sin(f * 0.01 + i) * 0.6, 0, p[2]!]} h={1.75} vest={i === 1} yaw={i * 1.3} color={["#2f3b4c", "#3e4a5c", "#4a3e36"][i]} arm={i === 0 ? 0.7 : 0} />
      ))}
    </group>
  );
};

/** The split eye on the bench: eyebar 330's eye lying flat, its lower limb broken off and set beside it on end, the
 * fracture face turned up: a small dark old crack zone at the hole's edge, the rest bright fresh steel. Joint scale. */
export const SplitEye: React.FC<{ mag: number; bright: number; f: number }> = ({ mag, bright, f }) => {
  const { paint } = useDLook();
  return (
    <group>
      <mesh position={[2, -0.5, 0.5]} material={paint("dark", "#5a4a3a")} {...sh}><boxGeometry args={[14, 1, 6]} /></mesh>
      {/* the bar and its eye, lying on the bench, the lower limb gone */}
      <group position={[0, 0.1, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh position={[BAR_L / 2 + EYE_R * 0.6, 0, 0]} {...sh}><boxGeometry args={[BAR_L, BAR_W, BAR_T]} /><Mat color="#6f6458" rough={0.75} metal={0.5} /></mesh>
        <mesh {...sh}><ringGeometry args={[HOLE_R, EYE_R, 32, 1, 0, Math.PI]} /><Mat color="#6f6458" rough={0.75} metal={0.5} /></mesh>
        <mesh position={[0, 0, BAR_T / 2]} {...sh}><ringGeometry args={[HOLE_R, EYE_R, 32, 1, 0, Math.PI]} /><Mat color="#6f6458" rough={0.75} metal={0.5} /></mesh>
      </group>
      {/* the broken-off lower limb, stood on end, its fracture face up to the lamp */}
      <group position={[0.2, 0.45, 1.6]} rotation={[0, 0.3, 0]}>
        <mesh {...sh}><boxGeometry args={[1.5, 0.9, 0.5]} /><Mat color="#6f6458" rough={0.75} metal={0.5} /></mesh>
        <mesh position={[0, 0.451, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.5, 0.5]} />
          <Mat color="#dfe3e8" rough={0.25} metal={0.9} emissive="#ffffff" ei={0.3 * bright * (0.75 + 0.25 * Math.sin(f * 0.2))} /></mesh>
        <mesh position={[-0.75, 0.453, 0.25]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.34, 24, 0, Math.PI / 2]} />
          <Mat color="#3a1e10" rough={0.9} metal={0.1} emissive="#ff2a1a" ei={1.2 * mag} /></mesh>
      </group>
      {/* a magnifier on a stand over the face */}
      <group position={[0.2, 1.6, 1.6]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.5, 0.05, 10, 32]} /><Mat color="#2a2a2a" rough={0.4} metal={0.6} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.48, 32]} /><meshStandardMaterial color="#cfe8ff" transparent opacity={0.15} roughness={0} /></mesh>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- another bridge (winter): a pin-connected truss
export const TrussBridge2: React.FC<{ hot?: number }> = ({ hot = 0 }) => {
  const { paint } = useDLook();
  const steel = paint("metal", "#7f8a93");
  const red = paint("steel", "#ff2a1a");
  const panels = 10, L = 50, Ht = 6, y0 = 6;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Member a={[-L / 2, y0, s * 2]} b={[L / 2, y0, s * 2]} t={0.4} material={steel} />
          <Member a={[-L / 2 + L / panels, y0 + Ht, s * 2]} b={[L / 2 - L / panels, y0 + Ht, s * 2]} t={0.5} material={steel} />
          <Member a={[-L / 2, y0, s * 2]} b={[-L / 2 + L / panels, y0 + Ht, s * 2]} t={0.5} material={steel} />
          <Member a={[L / 2, y0, s * 2]} b={[L / 2 - L / panels, y0 + Ht, s * 2]} t={0.5} material={steel} />
          {Array.from({ length: panels - 1 }, (_, i) => {
            const x = -L / 2 + ((i + 1) * L) / panels;
            return (
              <group key={i}>
                <Member a={[x, y0, s * 2]} b={[x, y0 + Ht, s * 2]} t={0.25} material={steel} />
                {i < panels - 2 && <Member a={[x, y0 + Ht, s * 2]} b={[x + L / panels, y0, s * 2]} t={0.22} material={i === 3 && s === 1 && hot > 0.05 ? red : steel} />}
              </group>
            );
          })}
        </group>
      ))}
      <mesh position={[0, y0 - 0.2, 0]} material={paint("concrete", "#55585c")} {...sh}><boxGeometry args={[L, 0.3, 4]} /></mesh>
      {[-L / 2, L / 2].map((x) => <mesh key={x} position={[x, y0 / 2 - 1, 0]} material={paint("concrete", "#9c978c")} {...sh}><boxGeometry args={[2, y0 + 2, 5]} /></mesh>)}
    </group>
  );
};

export const sstepK = sstep;
export default SilverBridge;
