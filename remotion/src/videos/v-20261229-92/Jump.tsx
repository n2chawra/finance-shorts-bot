// Jump: "and that magnet shoves a small coil's own electrons, at 240 volts."
// Same can: "magnet" the camera eases across the gap to the small coil (the iron throbbing blue); "shoves" a blue ring
// slams into the small coil and its own electrons, sitting on its thick turns, jolt and start riding round it; "small" the
// small coil lights; "electrons" they stream up its lead and out toward the house; "volts" the camera pulls back and the
// TO YOUR HOUSE display counts up to the figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Display, INK, Stage, View, countText, motion } from "../../flat/kit";
import { CORE, CanWorld, Pulse, cam } from "./props";

type Params = { fig?: { volts?: string } };

const Jump: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const mg = m.at("magnet", 4), sh = m.at("shoves", 16), sm = m.at("small", 26), el = m.at("electrons", 40), vo = m.at("volts", 66);
  const c = cam(m, [{ f: 0, z: 1.22, cx: CORE.x - 90, cy: CORE.y - 10 }, { f: mg - 6, z: 1.22, cx: CORE.x + 120, cy: CORE.y - 20 }, { f: vo - 4, z: 1.0, cx: 560, cy: 900 }], 32);
  const L = CORE.x - CORE.s / 2, leg = CORE.s * 0.2, W = CORE.s, H = CORE.s * 1.15, T = CORE.y - H / 2;
  const sx = L + W - leg / 2, y0 = T + leg + 20, y1 = T + H - leg - 20, rx = leg * 0.95;
  const go = f > sh ? (f - sh) : 0;
  const jolt = m.pulse(sh + 2, 6);
  const out = m.lerp([el, el + 24], [0, 1]);
  const x0 = CORE.x + CORE.s / 2 + CORE.s * 0.4, y0l = CORE.y - CORE.s * 0.62;
  return (
    <Stage p={p} bg="#1b2340">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <CanWorld t={f} primary={1} magnet={1} reach={1} secondary={m.lerp([sh, sh + 6], [0, 0.6]) + 0.4 * m.lerp([sm, sm + 6], [0, 1])}>
          <Alive x={sx} y={CORE.y} hit={sh} ring="#59b8ff" ringR={120}><g /></Alive>
          {Array.from({ length: 6 }, (_, i) => {
            const base = y0 + i * ((y1 - y0) / 5);
            const th = i * 1.7 + go * 0.35;
            const x = sx + (f > sh ? rx * Math.sin(th) : 6 * Math.sin(f / 2.2 + i)) - 30 * jolt;
            const y = base + (f > sh ? 10 * Math.cos(th) : 0);
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={16} fill="#ffd23a" stroke={INK} strokeWidth={4} />
                <line x1={x - 8} y1={y} x2={x + 8} y2={y} stroke={INK} strokeWidth={4} strokeLinecap="round" />
              </g>
            );
          })}
          {out > 0 && out < 1 ? [0, 0.12, 0.24].map((d) => { const u = Math.max(0, Math.min(1, out - d)); return u > 0 ? <Pulse key={d} x={sx + (x0 + 160 - sx) * u} y={y0 + (y0l - 160 - y0) * u} r={18} /> : null; }) : null}
        </CanWorld>
        <Display x={170} y={1180} w={420} h={170} label="TO YOUR HOUSE" value={countText(fig.volts ?? "", m.lerp([vo, vo + 16], [0, 1]))} k={m.pop(vo - 6)} hit={vo + 18} />
      </View>
    </Stage>
  );
};
export default Jump;
