// Full: "Because full, it's pinned down: what's inside weighs about as much as the water it pushes aside."
// Under the lawn, the ground cut open, the water table high round the tank: "full" sewage pours in from the house pipe
// and its brown-green contents rise to stand level with the groundwater outside; "pinned" it settles hard onto its gravel
// bed, grit puffing from under it; "weighs" the heavy contents slosh and press it down; "about as much" one bright line
// runs across the level inside and the water table outside (the same height); "water ... aside" the camera pulls back on
// the groundwater pressing in on it from every side, ripples pushed off its walls.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { CUT, GroundCut, cam } from "./props";
import { septicGeo } from "../../flat/home/septic";

const TABLE = 115;
const Full: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fu = m.at("full", 16), pi = m.at("pinned", 36), we = m.at("weighs", 89), wa = m.at("water", 128);
  const g = septicGeo(CUT.x, CUT.y, CUT.w);
  const hw = CUT.w / 2, wall = Math.max(18, CUT.w * 0.05);
  const settle = m.lerp([pi - 2, pi + 10], [10, 0], (x) => 1 - Math.pow(1 - x, 3)) - m.pulse(pi + 11, 4) * 4 - m.pulse(we + 8, 8) * 5;
  const level = m.lerp([fu - 4, fu + 24], [0.5, 0.93]);
  const pour = m.lerp([fu - 6, fu], [0, 1]) * m.lerp([fu + 24, fu + 34], [1, 0]);
  const sway = Math.max(m.lerp([fu, fu + 10], [0.2, 0.6]) * m.lerp([pi, pi + 20], [1, 0.3]), m.lerp([we - 2, we + 10], [0, 1]));
  const press = m.lerp([wa - 4, wa + 12], [0, 1]);
  const same = m.lerp([we + 12, we + 22], [0, 1]) * m.lerp([wa + 14, wa + 30], [1, 0.35]);
  const c = cam(m, [{ f: 0, z: 1.24, cx: 540, cy: 1010 }, { f: wa, z: 1.04, cx: 760, cy: 1040 }], 34);
  const puff = m.lerp([pi + 4, pi + 30], [0, 1]);
  const inX = CUT.x - hw + wall + 30, inY = g.inlet - settle + 20;
  const inner = { y: g.top + wall, h: g.H - wall * 2 };
  const liq = inner.y + inner.h * (1 - level) - settle;
  const wy = CUT.y + TABLE;
  return (
    <Stage p={p} bg="#5a3e2a">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <GroundCut t={f} rain={0.55} section={{ table: TABLE, level, sway, lift: settle, press, waves: 0.4 + 0.6 * press }}>
          {/* "full": what the house sends pours out of the inlet tee into the tank */}
          {pour > 0.01 ? (
            <g data-probe="skip">
              <path d={`M${inX},${inY} Q${inX + 14},${(inY + liq) / 2} ${inX + 8},${liq}`} fill="none" stroke="#5f5a2e" strokeWidth={26 * pour + 4} strokeLinecap="round" />
              <path d={`M${inX},${inY} Q${inX + 14},${(inY + liq) / 2} ${inX + 8},${liq}`} fill="none" stroke="#8f8a4c" strokeWidth={16 * pour} strokeLinecap="round" strokeDasharray="18 14" strokeDashoffset={-f * 5} />
              {[0, 1, 2].map((i) => { const u = ((f / 10) + i / 3) % 1; return <ellipse key={i} cx={inX + 8} cy={liq + 4} rx={20 + 60 * u} ry={5 + 8 * u} fill="none" stroke="#d6cf8a" strokeWidth={4} opacity={pour * (1 - u)} />; })}
            </g>
          ) : null}
          {/* "pinned": grit puffs out from under it as it lands on the bed */}
          {puff > 0 && puff < 1 ? [-1, 1].map((s) => <Alive key={s} x={CUT.x + s * (CUT.w / 2 + 30)} y={g.bottom + 16} hit={pi + 4}>
            {[0, 1, 2, 3].map((i) => <circle key={i} cx={CUT.x + s * (CUT.w / 2 + 10 + 90 * puff + i * 22)} cy={g.bottom + 14 - 40 * puff * (1 - i * 0.2) - i * 6} r={12 + 10 * puff} fill="#d8d0c2" opacity={0.85 * (1 - puff)} />)}
          </Alive>) : null}
          {/* "about as much": one bright line across the level inside and the water table outside */}
          {same > 0.01 ? (
            <g data-probe="skip">
              <line x1={CUT.x - hw - 300} y1={wy} x2={CUT.x - hw - 300 + (CUT.w + 600) * same} y2={wy} stroke="#ffe7a0" strokeWidth={8} strokeLinecap="round" opacity={0.9} />
              <line x1={CUT.x - hw + wall} y1={liq} x2={CUT.x - hw + wall + (CUT.w - wall * 2) * same} y2={liq} stroke="#ffe7a0" strokeWidth={8} strokeLinecap="round" opacity={0.9} />
            </g>
          ) : null}
          {/* "pushes aside": a tank's worth of groundwater, the water it shoves out of its way, slides out from behind it */}
          {(() => {
            const k = m.lerp([wa + 8, wa + 34], [0, 1]);
            if (k <= 0.01) return null;
            const gx = CUT.x - hw + (CUT.w + 60) * k, gy = Math.max(wy, g.top), gh = g.bottom - gy;
            return (
              <g data-probe="skip">
                <rect x={gx} y={gy} width={CUT.w} height={gh} rx={10} fill="#5fb4ff" opacity={0.42 * Math.min(1, k * 2)} stroke="#e6f6ff" strokeWidth={6} />
                <path d={`M${gx},${gy + 6} ${Array.from({ length: 11 }, (_, i) => `L${gx + (i * CUT.w) / 10},${gy + 6 + Math.sin(f / 4 + i) * 6}`).join(" ")}`} fill="none" stroke="#e6f6ff" strokeWidth={5} opacity={0.9} />
              </g>
            );
          })()}
          {/* "aside": ripples pushed off its walls into the groundwater */}
          {press > 0.01 ? [-1, 1].map((s) => (
            <g key={s} data-probe="skip">
              {[0, 1, 2].map((i) => { const u = ((f / 26) + i / 3) % 1; const xx = CUT.x + s * (hw + 30 + 220 * u); return <path key={i} d={`M${xx},${wy + 60} Q${xx + s * 30},${(wy + g.bottom) / 2} ${xx},${g.bottom - 20}`} fill="none" stroke="#dff2ff" strokeWidth={6} strokeLinecap="round" opacity={press * 0.8 * (1 - u)} />; })}
            </g>
          )) : null}
        </GroundCut>
      </View>
    </Stage>
  );
};
export default Full;
