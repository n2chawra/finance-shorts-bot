// Payoff: "And the one you can walk up? Mainland Australia's peak, Mount Kosciuszko, with a path right to the top."
// South-east Australia: the hook's question mark drops onto it, a MAINLAND AUSTRALIA tag lands, Australia traces in its
// flag, a gentle green hump rises with its name, a footpath draws up it and a hiker strolls to the top and waves.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Char } from "../../flat/cast";
import { Stamp } from "../../flat/life";
import { QMark } from "./props";
import { Summit } from "./summit";

const Kosci: React.FC<SceneProps> = (p) => (
  <Summit p={p} c={{
    from: { center: [146.5, -35.2], scale: 2200 }, to: { center: [148.0, -36.0], scale: 3400 }, zoomAt: "kosciuszko",
    flags: [{ name: "Australia", flag: "Australia", fill: "#012169", at: "australias" }], peak: [148.26, -36.46], label: "MOUNT KOSCIUSZKO", labelAt: [147.4, -37.6],
    riseAt: "kosciuszko", h: 150, color: "#6fa35a",
    extras: (m, x, y) => {
      const w = m.at("walk", 4), ml = m.at("mainland", 20), pa = m.at("path", 60), tp = m.at("top", 90);
      const pk = m.lerp([pa - 2, pa + 14], [0, 1]);
      const hk = m.lerp([pa, tp], [0, 1]);
      const pts: [number, number][] = [[x - 200, y + 40], [x - 120, y - 10], [x - 140, y - 60], [x - 60, y - 90], [x - 10, y - 125]];
      const d = pts.map((q, i) => `${i ? "L" : "M"}${q[0]},${q[1]}`).join(" ");
      const seg = Math.min(pts.length - 2, Math.floor(hk * (pts.length - 1)));
      const u = hk * (pts.length - 1) - seg;
      const hx = pts[seg]![0] + (pts[seg + 1]![0] - pts[seg]![0]) * u, hy = pts[seg]![1] + (pts[seg + 1]![1] - pts[seg]![1]) * u;
      const wave = m.t > tp ? 160 + 20 * Math.sin(m.t / 3) : 30 + 20 * Math.sin(m.t / 3);
      return (
        <g>
          <path d={d} fill="none" stroke="#f4e9cf" strokeWidth={10} strokeDasharray="18 12" pathLength={1} strokeLinecap="round" opacity={pk} />
          <Char x={hx} y={hy} s={70} outfit="tee" top="#f2c14e" face="happy" armR={[wave, 10]} armL={[20, 10]} />
          <QMark x={x} y={y - 330} k={m.pop(w - 2)} t={m.t} size={170} />
          <Stamp x={Math.min(Math.max(x - 120, 300), 720)} y={y + 260} text="MAINLAND AUSTRALIA" size={50} k={m.pop(ml)} rot={-4} hit={tp} />
        </g>
      );
    },
  }} />
);
export default Kosci;
