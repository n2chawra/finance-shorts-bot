// "दिल्ली मॉस्को पर पहुँचेगी, तो दिसंबर का दिन रह जाएगा बस {fact8} घंटे का, मॉस्को जितना!" Picks up the hook's lifted
// India. "दिल्ली": India slides straight north (its home a dashed ghost), the camera riding with it and pushing in on Delhi.
// "पहुँचेगी": it sets down with a bump, Delhi's pin on Moscow's gold line, which glows. "दिसंबर": a December sky dial rises
// over the moved Delhi, the sun running a wide day arc. "बस": the arc squeezes short, the dial's sky darkens to a long night and the hours sign drops on its post.
// "मॉस्को": the camera eases back west until Moscow is in frame on the same gold line; "जितना!": both pins and the line flash.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, Txt, View, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { Alive, Sign } from "../../flat/life";
import { LatRing } from "../../flat/polar";
import { Arctic, DELHI, F, GOLD, HOOK_K, MOSCOW, Moved, OnMap, RUS, Tag, lerpFrame, moved } from "./props";

type Params = { fig?: { hours?: string } };
const smooth = (x: number) => x * x * (3 - 2 * x);

const Day: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const hours = (p.beat.params as Params).fig?.hours ?? "";
  const de = m.at("delhi", 10), pa = m.at("pahunchegi", 36), dc = m.at("december", 65), bs = m.at("bas", 117), mo = m.at("jitna", 171), m2 = m.at("moscow2", 158);
  const k = HOOK_K + (1 - HOOK_K) * m.lerp([de, pa + 2], [0, 1], smooth);
  const frame = lerpFrame(lerpFrame(F.hookEnd, F.day, m.lerp([de, dc + 4], [0, 1], smooth)), F.dayWide, m.lerp([m2 - 14, mo + 14], [0, 1], smooth));
  const land = Math.max(0, m.t - pa);
  const bump = m.t >= pa && land < 14 ? Math.sin((land / 14) * Math.PI) : 0;
  const span = 1 - 0.6 * m.lerp([bs, bs + 16], [0, 1], (x) => 1 - (1 - x) ** 3);
  const sky = m.pop(dc, 12);
  const flash = m.pulse(mo + 2, 12) + m.pulse(pa + 2, 10);
  // the sun runs the day arc again and again, faster once the day is short
  const sunU = ((m.t - dc) / (m.t < bs ? 48 : 30)) % 1;
  return (
    <>
    <Stage p={p} bg="#2a5677" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.012 * bump}>
        <Arctic frame={frame} home={0.25} colors={{ Russia: { fill: RUS, flag: "Russia", k: 1 } }}>
          <LatRing lat={55.75} from={20} k={0.4 + 0.6 * m.lerp([pa, pa + 30], [0, 1])} color={GOLD} width={11 + 7 * flash} />
          <Moved k={k} lift={1 - m.lerp([pa, pa + 8], [0, 1]) * 0.8} ghost={0.9} />
          <MapPin at={MOSCOW} k={1} hit={mo} color={GOLD} r={26} />
          <MapPin at={moved(DELHI, k)} k={1} hit={pa} color="#e8453c" r={26} />
          <OnMap at={moved(DELHI, k)}>{(x, y) => <Alive x={x + 150} y={y + 75} k={1} hit={mo} idle={0.6}><Tag x={x + 150} y={y + 75} k={1} text="दिल्ली" size={58} /></Alive>}</OnMap>
          <OnMap at={MOSCOW}>{(x, y) => <Alive x={x} y={y + 95} k={m.pop(m2, 9)} hit={mo} idle={0.6}><Tag x={x} y={y + 95} k={1} text="मॉस्को" bg="#ffffff" size={58} /></Alive>}</OnMap>
          <OnMap at={moved(DELHI, 1)}>{(x, y) => (
            sky > 0 ? (
              <g transform={`translate(${Math.min(Math.max(x, 340), 690)} ${y - 470}) scale(${sky})`}>
                <rect x={-320} y={-250} width={640} height={340} rx={36} fill="#3f6f99" stroke={INK} strokeWidth={8} opacity={0.94} />
                <rect x={-320} y={-250} width={640} height={340} rx={36} fill="#081a2c" opacity={0.85 * (1 - span) / 0.6} />
                <rect x={-320} y={40} width={640} height={64} fill="#0d2033" opacity={0.9} />
                <path d="M -250 40 A 250 220 0 0 1 250 40" fill="none" stroke="#5b7fa3" strokeWidth={10} strokeDasharray="14 12" />
                <path d={`M ${-250 * span} 40 A ${250 * span} ${220 * span} 0 0 1 ${250 * span} 40`} fill="none" stroke={GOLD} strokeWidth={16} strokeLinecap="round" />
                {(() => { const a = Math.PI * (1 - sunU); return (
                  <g>
                    <circle cx={250 * span * Math.cos(a)} cy={40 - 220 * span * Math.sin(a)} r={46} fill="#ffb347" opacity={0.35} />
                    <circle cx={250 * span * Math.cos(a)} cy={40 - 220 * span * Math.sin(a)} r={30} fill={GOLD} stroke={INK} strokeWidth={5} />
                  </g>); })()}
                <line x1={-300} y1={40} x2={300} y2={40} stroke="#cfe3f5" strokeWidth={6} />
                <Txt x={0} y={74} size={54} fill="#cfe3f5" weight={800}>दिसंबर</Txt>
              </g>
            ) : null
          )}</OnMap>
          <OnMap at={moved(DELHI, 1)}>{(x, y) => <Sign x={Math.min(Math.max(x - 330, 250), 760)} y={y + 430} text={`${hours} घंटे`} h={150} k={m.pop(bs, 10)} hit={mo} color={GOLD} />}</OnMap>
        </Arctic>
      </View>
    </Stage>
    <SourceLine p={p} y={120} />
    </>
  );
};

export default Day;
