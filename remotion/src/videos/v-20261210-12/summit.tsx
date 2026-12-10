// The summit shot every continent beat shares: a close regional map, the country (or countries) traced in its flag on
// its word, the mountain rising big on its real spot, its name on a label, the height on a sign from params.fig that
// drops and pulses on its word, a climber on the slope, and beat-specific extras drawn on top.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion, type Motion } from "../../flat/kit";
import { MapLabel, type Fill } from "../../flat/map";
import { Sign } from "../../flat/life";
import { Climber, Map, Mountain, On, mix, type Frame, type LL } from "./props";

export type SummitCfg = {
  from: Frame; to: Frame; zoomAt: string;
  kind?: "flat" | "polar";
  flags: { name: string; flag: string; fill: string; at: string }[];
  peak: LL; label: string; labelAt?: LL; riseAt: string; h: number; twin?: boolean; color?: string;
  growAt?: string; climbAt?: string; climbFlag?: boolean; climbDelay?: number;
  extras?: (m: Motion, x: number, y: number) => React.ReactNode;
  under?: (m: Motion) => React.ReactNode;
};

const Summit: React.FC<{ p: SceneProps; c: SummitCfg }> = ({ p, c }) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { height?: string } }).fig ?? {};
  const f = mix(c.from, c.to, m.lerp([m.at(c.zoomAt, 40) - 2, m.at(c.zoomAt, 40) + 22], [0, 1]));
  const colors: Record<string, Fill> = {};
  for (const fl of c.flags) {
    const a = m.at(fl.at, 6);
    colors[fl.name] = { fill: fl.fill, k: 1, flag: fl.flag, trace: m.lerp([a, a + 22], [0, 1]), lift: 0.25 * m.pulse(a + 12, 12) };
  }
  const ga = c.growAt ? m.at(c.growAt, 30) : -1;
  const grow = ga >= 0 ? m.lerp([ga, ga + 24], [0, 1]) : 1;
  const rise = m.lerp([0, m.at(c.riseAt, 12) + 10], [0.25, ga >= 0 ? 0.55 : 1]) + (ga >= 0 ? 0.45 * grow : 0);
  const sa = ga;
  const ca = c.climbAt ? m.at(c.climbAt, 40) + (c.climbDelay ?? 0) : -1;
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} kind={c.kind} colors={colors}>
          {c.under ? c.under(m) : null}
          <On at={c.peak} draw={(x, y) => (
            <g>
              <Mountain x={x} y={y + c.h * 0.15} h={c.h} k={rise} twin={c.twin} color={c.color} hit={m.at(c.riseAt, 12) + 10} seed={c.label} />
              {ca >= 0 ? <Climber x0={x - c.h * 0.6} y0={y + c.h * 0.12} x1={x - c.h * 0.05} y1={y - c.h * 0.8} k={m.lerp([ca, m.end - 8], [0, 1])} s={56} flag={!!c.climbFlag && m.t > m.end - 10} t={m.t} o={m.lerp([ca - 6, ca], [0, 1])} /> : null}
              {fig.height && sa >= 0 ? <Sign x={x > 540 ? Math.max(x - c.h * 0.95, 250) : Math.min(x + c.h * 0.95, 760)} y={Math.min(Math.max(y + c.h * 0.1, 520), 1280)} text={countText(fig.height, grow)} size={64} h={124} pole={150} k={m.pop(sa - 2)} hit={sa + 14} /> : null}
              {c.extras ? c.extras(m, x, y) : null}
            </g>
          )} />
          <MapLabel at={c.labelAt ?? [c.peak[0], c.peak[1] - 1]} text={c.label} size={54} k={m.pop(m.at(c.riseAt, 12) + 4)} />
        </Map>
      </View>
    </Stage>
  );
};
export { Summit };
export default Summit;
