"use client";

import { geoEqualEarth, geoPath } from "d3-geo";
import alpha2 from "i18n-iso-countries";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";

import { CountryChip, Tooltip, useWidth } from "@/components/studio-charts";
import { fmtNum } from "@/lib/format";

/* Loaded only when the Audience tab opens (next/dynamic): the country shapes weigh about 100 KB. */

const topo = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
const COUNTRIES = feature(topo, topo.objects.countries).features.filter((f) => f.properties.name !== "Antarctica");

export type MapCountry = { code: string; label: string; followers: number; share: number };

/** Followers by country, shaded light to dark in one hue; hover or tap for the numbers. The ranked list beside it says the same in text. */
export default function WorldMap({ countries }: { countries: MapCountry[] }) {
  const [ref, w] = useWidth();
  const [hover, setHover] = useState<{ code: string; x: number; y: number } | null>(null);
  const h = Math.min(Math.round(w * 0.47), 380);
  const byNumeric = useMemo(() => new Map(countries.flatMap((c) => { const n = alpha2.alpha2ToNumeric(c.code); return n ? [[n.padStart(3, "0"), c] as const] : []; })), [countries]);
  const max = Math.max(...countries.map((c) => c.followers), 1);
  const path = useMemo(() => (w ? geoPath(geoEqualEarth().fitSize([w, h], { type: "FeatureCollection", features: COUNTRIES })) : null), [w, h]);
  const c = hover ? countries.find((x) => x.code === hover.code) : null;
  return (
    <div ref={ref} className="relative w-full" style={{ height: h || 200 }} onPointerLeave={() => setHover(null)}>
      {path && (
        <svg width={w} height={h} role="img" aria-label={`Map of followers by country, most in ${countries.slice(0, 3).map((x) => x.label).join(", ")}`}>
          {COUNTRIES.map((f, i) => {
            const mine = byNumeric.get(String(f.id).padStart(3, "0"));
            const k = mine ? Math.sqrt(mine.followers / max) : 0;
            const show = (e: React.PointerEvent) => setHover(mine ? { code: mine.code, x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY } : null);
            return (
              <motion.path key={`${f.id}${i}`} d={path(f) ?? ""} stroke="var(--surface)" strokeWidth={0.5}
                fill={mine ? `color-mix(in oklab, var(--c1) ${Math.round(18 + k * 82)}%, var(--surface-2))` : "var(--wash-2)"}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}
                className={mine ? "hover:brightness-110" : ""} onPointerMove={show} onPointerDown={show} />
            );
          })}
        </svg>
      )}
      {hover && c && (
        <Tooltip x={hover.x} y={hover.y} width={w}>
          <div className="flex items-center gap-1.5 font-semibold text-ink"><CountryChip code={c.code} />{c.label}</div>
          <div className="mt-0.5 tabular-nums text-ink2">{fmtNum(c.followers)} followers · {(c.share * 100).toFixed(1)}%</div>
        </Tooltip>
      )}
    </div>
  );
}
