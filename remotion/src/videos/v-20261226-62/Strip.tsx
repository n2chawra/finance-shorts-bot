// Strip: "तो बाहर का अकेला रास्ता, भारत की एक पतली पट्टी, तीन बीघा, जिसका सौदा हमेशा के लिए हुआ।" The camera slides to
// the pocket's south edge on "रास्ता" where the walkers wait; the thin saffron strip draws to mainland Bangladesh on
// "पतली" and its road paints; the "तीन बीघा" road sign swings in on "बीघा"; on "सौदा" a deal paper drops onto a post with
// its terms hidden under a "?".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { GOLD, Near, POCKET, Paper, Plan, SAFFRON, STRIP, Walker } from "./props";

const Strip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ak = m.at("s_", 16), ra = m.at("s0", 24), bh = m.at("s0b", 48), pa = m.at("s1", 64), bi = m.at("s2", 104), so = m.at("s3", 146), ha = m.at("s4", 162);
  const mx = (STRIP.x0 + STRIP.x1) / 2, my = (STRIP.y0 + STRIP.y1) / 2;
  const { x, y } = POCKET;
  // from the pocket's framing the camera glides to its south edge on "रास्ता" and the place is drawn close
  const go = m.lerp([ra - 6, ra + 20], [0, 1]);
  const near = 1 + 0.45 * go;
  const walkK = m.lerp([pa + 18, pa + 30], [0, 1]);
  const ang = (Math.atan2(STRIP.y1 - STRIP.y0, STRIP.x1 - STRIP.x0) * 180) / Math.PI;
  const len = Math.hypot(STRIP.x1 - STRIP.x0, STRIP.y1 - STRIP.y0);
  const patch = m.lerp([bh - 2, bh + 8], [0, 1]) * (1 - m.lerp([pa + 4, pa + 14], [0, 1]));
  return (
    <Stage p={p} bg="#cfe3a0" vignette={0.3}>
      <View zoom={1.08 + 0.12 * go + 0.03 * m.pulse(so + 3, 8)} cx={x + (mx - x) * go} cy={y + 30 + (my - 40 - y - 30) * go}>
        <Near s={near} cx={mx} cy={my}>
          <Plan t={m.t} q={1} tint={1} stripK={m.lerp([pa - 2, pa + 16], [0, 1])} roadK={m.lerp([pa + 8, pa + 22], [0, 1])} walk={walkK} walkS={1.6} glow={Math.max(m.pulse(pa + 10, 10), m.pulse(bi + 4, 10))} />
          {/* "भारत": the patch of Indian land between the pocket and the mainland lights up before the strip is drawn */}
          {patch > 0 ? (
            <g transform={`translate(${STRIP.x0} ${STRIP.y0}) rotate(${ang})`} opacity={patch}>
              <rect x={-10} y={-STRIP.w / 2 - 16} width={len + 20} height={STRIP.w + 32} fill={SAFFRON} opacity={0.35 + 0.25 * m.wave(10, 1)} />
              <rect x={-24} y={-STRIP.w / 2 - 30} width={len + 48} height={STRIP.w + 60} fill="none" stroke={GOLD} strokeWidth={8} strokeDasharray="22 14" strokeDashoffset={-m.t * 2} />
            </g>
          ) : null}
          {/* the walkers bunch up at the pocket's edge on "बाहर", waiting, then set off down the new road */}
          {[0, 1, 2, 3].map((i) => {
            const k = m.pop(ak + i * 3, 12) * (1 - walkK);
            if (k <= 0) return null;
            const wx = STRIP.x0 - 40 + (i % 2) * 34 - Math.floor(i / 2) * 26, wy = STRIP.y0 - 34 - Math.floor(i / 2) * 30 + (i % 2) * 10;
            return <g key={i} opacity={Math.min(1, k * 2)} transform={`translate(0 ${(1 - Math.min(1, k)) * -30})`}><Walker x={wx} y={wy} t={6 + i * 4 + m.wave(24, 1.5, i)} s={1.6} c={["#e0812f", "#2f5fb3", "#d8323c", "#7a4fc9"][i]} /></g>;
          })}
        </Near>
        <Sign x={mx - 300} y={my + 70} text="तीन बीघा" size={56} color="#f2a33a" fg="#ffffff" k={m.pop(bi, 10)} hit={so + 2} />
        <Paper x={mx + 210} y={my - 340} k={m.pop(so, 10)} title="सौदा" hide={1 + 0.3 * m.pulse(ha + 4, 8)} w={300} hit={ha} />
      </View>
    </Stage>
  );
};
export default Strip;
