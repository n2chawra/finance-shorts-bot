// Hook: "Merge every country that shares one language," Frame 0: close on the South Atlantic, Brazil green with its
// flag, a thick river of green paint already pouring off its coast and rolling across the ocean toward Angola, drops
// flying ahead of it, the crown sign's "?" overhead. On "Merge" Brazil rises and the borders darken; on "shares" Brazil
// traces round in white; the paint keeps rolling and on "language" its head splashes onto Angola's coast and Angola
// starts to turn green from the shore, as the rule sign drops in. The camera pushes slowly toward the splash.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { ImpactRing, Sign } from "../../flat/life";
import { BLOCK_COL, CrownSign, Map, On, SEA, mixF, type Frame, type LL } from "./props";

const G = BLOCK_COL.portuguese!;
export const FROM: LL = [-35.5, -7.5], TO: LL = [12.6, -10.8];
export const HOOK_A: Frame = { center: [-18, -10], scale: 770 };
export const HOOK_B: Frame = { center: [-16, -10.5], scale: 820 };

/** The paint river: a fat green ribbon off Brazil's coast whose head (k 0..1 along the arc) rolls toward Angola, its
 * edge wobbling, a white sheen flowing along it, drops thrown ahead of the head; `splash` (0..1) bursts it on the coast. */
export const Stream: React.FC<{ k: number; t: number; splash?: number }> = ({ k, t, splash = 0 }) => (
  <On at={FROM} draw={(x1, y1) => <On at={TO} draw={(x2, y2) => {
    const kk = Math.max(0, Math.min(1, k));
    const cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - 110;
    const pt = (s: number): [number, number] => {
      const u = 1 - s;
      return [u * u * x1 + 2 * u * s * cx + s * s * x2, u * u * y1 + 2 * u * s * cy + s * s * y2];
    };
    const N = 28;
    const top: string[] = [], bot: string[] = [];
    for (let i = 0; i <= N; i++) {
      const s = (kk * i) / N;
      const [x, y] = pt(s);
      const [xa, ya] = pt(Math.min(1, s + 0.01));
      const ang = Math.atan2(ya - y, xa - x);
      // wide where it leaves the coast, narrowing a little toward the head, the edge rippling as it flows
      const wdt = 78 - 18 * (i / N) + Math.sin(i * 1.7 - t / 3) * 5;
      const nx = -Math.sin(ang) * wdt, ny = Math.cos(ang) * wdt;
      top.push(`${x + nx},${y + ny}`);
      bot.unshift(`${x - nx},${y - ny}`);
    }
    const [hx, hy] = pt(kk);
    const drops = [0.04, 0.08, 0.13].map((d, i) => {
      const s = kk + d + ((t / 9 + i * 0.33) % 1) * 0.02;
      if (s > 1 || kk >= 0.999) return null;
      const [x, y] = pt(s);
      return <circle key={i} cx={x} cy={y - 10 - i * 6 + Math.sin(t / 4 + i) * 5} r={13 - i * 3} fill={G} stroke={INK} strokeWidth={3} />;
    });
    const sheen = Array.from({ length: N }, (_, i) => i).filter((i) => (i + Math.floor(t / 4)) % 5 === 0).map((i) => {
      const s0 = (kk * i) / N, s1 = Math.min(kk, s0 + 0.04);
      const [a, b] = pt(s0), [c, d] = pt(s1);
      return <line key={i} x1={a} y1={b - 8} x2={c} y2={d - 8} stroke="#ffffff" strokeWidth={7} strokeLinecap="round" opacity={0.55} />;
    });
    return (
      <g>
        <polygon points={[...top, ...bot].join(" ")} fill="#1d1a2b" opacity={0.25} transform="translate(8 12)" />
        <polygon points={[...top, ...bot].join(" ")} fill={G} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        {sheen}
        {/* the rolling head: a bulging blob that breathes as it pushes forward */}
        <circle cx={hx} cy={hy} r={(70 + Math.sin(t / 2.5) * 6) * (1 - 0.5 * splash)} fill={G} stroke={INK} strokeWidth={4} />
        <circle cx={hx - 12} cy={hy - 14} r={10} fill="#ffffff" opacity={0.45 * (1 - splash)} />
        {drops}
        {splash > 0 && splash < 1 ? [0, 1, 2, 3, 4, 5, 6].map((i) => {
          const a = -Math.PI * (0.15 + (i / 6) * 0.7), r = 30 + splash * 150;
          return <circle key={`s${i}`} cx={hx + Math.cos(a) * r} cy={hy + Math.sin(a) * r * 0.8 + splash * splash * 60} r={14 * (1 - splash) + 3} fill={G} stroke={INK} strokeWidth={3} />;
        }) : null}
      </g>
    );
  }} />} />
);

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const me = m.at("merge", 14), sh = m.at("shares", 56), la = m.at("language", 77);
  const f = mixF(HOOK_A, HOOK_B, m.lerp([0, m.end], [0, 1]));
  const head = m.lerp([0, la], [0.5, 1], (x) => x);   // the paint rolls steadily and lands on "language"
  const splash = m.lerp([la, la + 14], [0, 1]);
  const colors = {
    Brazil: { fill: G, k: 1, trace: m.lerp([sh, sh + 16], [0, 1]), traceColor: "#ffffff", flag: "Brazil", lift: 0.35 * m.pulse(me + 5, 10) + 0.25 * m.pulse(sh + 8, 10) },
    Angola: { fill: G, k: 0.2 + m.lerp([la, m.end + 4], [0, 0.3]), lift: 0.3 * m.pulse(la + 4, 8) },
  };
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01)}>
        <Map f={f} colors={colors} political={m.lerp([me, me + 10], [0.12, 0.24])}>
          <Stream k={head} t={m.t} splash={splash} />
          <MapLabel at={[-46, -9]} text="BRAZIL" size={76} hit={sh} />
          <MapLabel at={[17.5, -12.5]} text="ANGOLA" size={62} hit={la + 4} />
          <On at={TO} draw={(x, y) => <ImpactRing x={x} y={y} r={120} p={m.lerp([la, la + 18], [0, 1])} color="#ffffff" />} />
        </Map>
      </View>
      <CrownSign t={m.t} k={1} hit={me} />
      <Sign x={520} y={1220} text="SAME LANGUAGE = ONE COUNTRY" w={790} h={110} size={48} pole={120} k={m.lerp([la - 4, la + 6], [0, 1])} hit={la + 4} seed="rule" />
    </Stage>
  );
};
export default Hook;
