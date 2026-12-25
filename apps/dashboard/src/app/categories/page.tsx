"use client";

import { Shapes } from "lucide-react";

import { Badge, Card, Empty, ErrorNote, Loading, Meter, PageHeader, Stagger } from "@/components/ui";
import { MIX_WINDOW, nameDetail, shortName } from "@/lib/categories";
import { fmtDayKey } from "@/lib/format";
import { useCategories } from "@/lib/queries";

/* Categories (owner, 2026-12-25): only the channel's fixed mix, from its research/formats.json (lib/categories.ts). */

export default function CategoriesPage() {
  const q = useCategories();
  const d = q.data;
  const header = <PageHeader title="Categories" sub={`The fixed mix: how many of every ${MIX_WINDOW} Shorts each category gets.`} />;
  if (q.isLoading) return <>{header}<Loading rows={5} /></>;
  if (q.error) return <>{header}<ErrorNote error={q.error} /></>;
  if (!d) return null;
  if (!d.rows.length) return <>{header}<Card><Empty icon={Shapes} title="No fixed mix">This channel has no fixed share per category.</Empty></Card></>;

  const total = d.rows.reduce((a, r) => a + r.mix, 0);
  return (
    <Stagger>
      {header}
      <Card title="Fixed mix" icon={Shapes} accent="sky" description={d.since ? `Set ${fmtDayKey(d.since)}` : undefined}>
        {d.reelJudge && (
          <p data-testid="categories-judge" className="mb-4 text-[13px] leading-relaxed text-ink2">
            On this Page the Reel judge picks topics by what works on Facebook, so the Shorts made can differ from these shares.
          </p>
        )}
        <ul data-testid="categories-mix" className="space-y-4">
          {d.rows.map((r) => {
            const detail = nameDetail(r.name);
            return (
              <li key={r.id} className="grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-2 text-[13px]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-medium text-ink">{shortName(r.name)}</span>
                    {r.group && <Badge tone="violet">{r.group}</Badge>}
                  </div>
                  {detail && <p data-testid="category-detail" className="mt-0.5 line-clamp-2 text-[12px] text-muted" title={r.name}>{detail}</p>}
                </div>
                <span className="tabular-nums text-ink2"><span className="font-semibold text-ink">{r.mix}</span> of {MIX_WINDOW} Shorts</span>
                <div className="col-span-2"><Meter value={r.mix} max={MIX_WINDOW} label={`Share of ${shortName(r.name)}`} /></div>
              </li>
            );
          })}
        </ul>
        <p data-testid="categories-total" className="mt-4 flex justify-between border-t border-line pt-3 text-[13px] font-medium">
          <span>Total</span><span className="tabular-nums">{total} of {MIX_WINDOW} Shorts</span>
        </p>
      </Card>
    </Stagger>
  );
}
