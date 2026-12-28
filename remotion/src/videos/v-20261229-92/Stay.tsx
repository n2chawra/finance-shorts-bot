// Stay: "The pole's electrons never leave the pole."
// Close on the big coil in the cut can: "electrons" the coil's own electrons sit on its turns, rocking on their spots;
// "never" one is ringed; "leave" a ghost of it tries to cross the gap to the small coil, stops at the gap's middle and
// springs back; "pole" cut wide with a flash to the pole at night, a ring drawn round its can: they stay up there.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, INK, Ring, Stage, View, motion } from "../../flat/kit";
import { CORE, CanWorld, LineWorld, PG, cam } from "./props";

const Stay: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const el = m.at("electrons", 6), nv = m.at("never", 22), lv = m.at("leave", nv + 8), po = m.at("pole", 40);
  const L = CORE.x - CORE.s / 2, leg = CORE.s * 0.2;
  const cx = L + leg / 2;
  const c1 = cam(m, [{ f: 0, z: 1.05, cx: 560, cy: 860 }, { f: el - 8, z: 1.28, cx: cx + 140, cy: CORE.y }], 30);
  const c2 = cam(m, [{ f: po, z: 1.0, cx: 360, cy: PG.top + 460 }, { f: po + 1, z: 1.08, cx: 340, cy: PG.top + 420 }], 24);
  const dots = Array.from({ length: 10 }, (_, i) => ({ y: CORE.y - CORE.s * 0.4 + i * CORE.s * 0.09, ph: i * 1.3 }));
  const d4 = dots[4]!;
  const ex = (i: number) => cx - leg * 0.6 + 8 * Math.sin(f / 2.2 + dots[i]!.ph);
  // the ghost: out toward the gap, stopped, back (an eased out-and-back)
  const tryK = m.lerp([lv, lv + 10], [0, 1]) - m.lerp([lv + 14, lv + 24], [0, 1]);
  const gx = ex(4) + 260 * tryK, gy = d4.y - 40 * Math.sin(Math.PI * Math.max(0, tryK));
  return (
    <Stage p={p} bg="#1b2340">
      {f < po ? (
        <View zoom={c1.zoom} cx={c1.cx} cy={c1.cy}>
          <CanWorld t={f} primary={1} magnet={0.6} gap={m.lerp([nv, nv + 8], [0, 1])}>
            {dots.map((d, i) => (
              <Alive key={i} x={cx} y={d.y} k={m.pop(el + i)}>
                <circle cx={ex(i)} cy={d.y} r={15} fill="#ffd23a" stroke={INK} strokeWidth={3} />
                <line x1={ex(i) - 7} y1={d.y} x2={ex(i) + 7} y2={d.y} stroke={INK} strokeWidth={4} strokeLinecap="round" />
              </Alive>
            ))}
            {tryK > 0.01 ? <g opacity={0.75}><circle cx={gx} cy={gy} r={15} fill="#ffd23a" stroke={INK} strokeWidth={3} strokeDasharray="6 5" /><line x1={gx - 7} y1={gy} x2={gx + 7} y2={gy} stroke={INK} strokeWidth={4} /></g> : null}
            <Ring x={ex(4)} y={d4.y} r={36} k={m.lerp([nv, nv + 10], [0, 1])} hit={lv + 12} color="#ffffff" />
          </CanWorld>
        </View>
      ) : (
        <View zoom={c2.zoom} cx={c2.cx} cy={c2.cy}>
          <LineWorld t={f} hum={1} live={1} />
          <Ring x={PG.can.x + PG.can.w / 2} y={PG.can.y + PG.can.h / 2} r={130} k={m.lerp([po + 4, po + 16], [0, 1])} hit={po + 18} color="#ffffff" />
        </View>
      )}
      <Flash k={m.pulse(po, 4) * 0.5} />
    </Stage>
  );
};
export default Stay;
