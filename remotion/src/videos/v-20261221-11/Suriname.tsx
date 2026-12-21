// Turn: "So the last is South America's. Its smallest? Suriname, {fact6} of jungle." South America from above: the
// continent's countries trace round and tint on "South", the camera pushes in on the north coast, Suriname traces and
// paints in its flag as its area rolls up to a big figure, and on "jungle" trees spring up across it; the shelf of
// five small chips waits at the top.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage } from "../../flat/kit";
import { Alive, Ring, Sign } from "../../flat/life";
import { MapRoute, country } from "../../flat/map";
import { On, SEA, Spot, type LL } from "./props";

// the jungle: trees on a loose grid over Suriname's own outline, springing up in a wave from the coast inland
const TREES: LL[] = (() => {
  const g = country("Suriname")?.geometry;
  const ring = g && g.type === "Polygon" ? (g.coordinates[0] as number[][]) : [];
  const ins = (p: LL) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i]!, [xj, yj] = ring[j]!; if ((yi! > p[1]) !== (yj! > p[1]) && p[0] < ((xj! - xi!) * (p[1] - yi!)) / (yj! - yi!) + xi!) c = !c; } return c; };
  const out: LL[] = [];
  for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const p: LL = [-57.8 + i * 0.47 + (j % 2) * 0.23, 5.7 - j * 0.46]; if (ins(p)) out.push(p); }
  return out;
})();

const Suriname: React.FC<SceneProps> = (p) => (
  <Stage p={p} bg={SEA} vignette={0.3}>
    <Spot p={p} c={{
      from: { center: [-59, -14], scale: 760 }, to: { center: [-55.9, 3.7], scale: 5600 }, zoomAt: "smallest", zoomDur: 50,
      name: "Suriname", flag: "Suriname", fill: "#377e3f", nameAt: "suriname", contAt: "south", cont: ["Brazil", "Argentina", "Peru", "Colombia", "Bolivia", "Venezuela", "Chile", "Ecuador", "Paraguay", "Uruguay", "Guyana"], contFill: "#6aa35a",
      mid: [-55.9, 4.0], label: "SURINAME", labelAt: [-55.9, 4.0], signX: 330, signY: 600, shelf: ["Vatican", "Nauru", "St. Kitts and Nevis", "Maldives", "Seychelles"],
      extra: (m) => {
        const j = m.at("jungle", 80), of = m.at("of", 70), it = m.at("its", 30), sr = m.at("suriname", 50), ac = m.at("across", 110), dn = m.at("down", 126);
        return <g><On at={[-55.6, 6.9]} draw={(x, y) => <Sign x={x} y={y} text="?" size={120} w={160} h={160} pole={110} k={m.pop(it)} hit={it + 10} out={sr} seed="sq" color="#ffe46b" />} /><MapRoute via={[[-58.0, 4.2], [-54.0, 4.2]]} k={m.lerp([ac, ac + 18], [0, 1])} color="#ffffff" width={10} dash /><MapRoute via={[[-55.5, 5.9], [-55.5, 1.9]]} k={m.lerp([dn, dn + 18], [0, 1])} color="#ffffff" width={10} dash /><On at={[-55.9, 4.0]} draw={(x, y) => <Ring x={x} y={y} r={270} k={m.lerp([of, of + 14], [0, 1])} hit={j} color="#ffffff" width={9} seed="sr" />} />{TREES.map((tp, i) => <On key={i} at={tp} draw={(x, y) => (
          <Alive x={x} y={y} k={m.pop(j - 6 + (5.8 - tp[1]) * 4 + (i % 3))} seed={`tr${i}`} shadow={26} idle={1.4}>
            <rect x={x - 6} y={y - 30} width={12} height={34} fill="#6b4a2a" stroke={INK} strokeWidth={3} />
            <circle cx={x} cy={y - 50} r={30 + (i % 4) * 4} fill={i % 3 ? "#2f7d3a" : "#276b31"} stroke={INK} strokeWidth={4} />
            <circle cx={x - 16} cy={y - 34} r={20} fill="#3d9447" stroke={INK} strokeWidth={4} />
            <circle cx={x + 14} cy={y - 38} r={16} fill="#4aa553" stroke={INK} strokeWidth={3} />
            <circle cx={x - 6} cy={y - 62} r={9} fill="#7cc77f" opacity={0.7} />
          </Alive>
        )} />)}</g>;
      },
    }} />
  </Stage>
);
export default Suriname;
