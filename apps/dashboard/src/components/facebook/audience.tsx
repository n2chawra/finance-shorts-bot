"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown, Globe2, MapPin, UserPlus, Users } from "lucide-react";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";

import { GainLossBars } from "@/components/facebook/gain-loss";
import { totalOf, type Window } from "@/components/facebook/range";
import { CountryChip, Donut } from "@/components/studio-charts";
import { Skeleton } from "@/components/studio-parts";
import { Button, Card, Empty } from "@/components/ui";
import type { Facebook, FbAudience } from "@/lib/facebook";
import { fmtDayKey, fmtNum } from "@/lib/format";

const WorldMap = dynamic(() => import("@/components/facebook/world-map"), { ssr: false, loading: () => <Skeleton className="h-60" /> });

const names = new Intl.DisplayNames(["en"], { type: "region" });
const countryName = (code: string) => { try { return names.of(code) ?? code; } catch { return code; } };

/** Rows shown before "Show all". */
const SHOWN = 10;

type Place = { key: string; label: string; code?: string; followers: number; share?: number; change: number | null };
type Sort = { by: "followers" | "change"; down: boolean };

function Change({ v }: { v: number | null }) {
  if (v === null) return <span className="text-muted" title="Not known for the earlier day">—</span>;
  return <span className={v > 0 ? "text-good-text" : v < 0 ? "text-critical-text" : "text-muted"}>{v > 0 ? "+" : v < 0 ? "−" : ""}{fmtNum(Math.abs(v))}</span>;
}

/** Countries or cities with their followers; click Followers or Change to sort, again to turn the order round. */
function Places({ rows, head, days }: { rows: Place[]; head: string; days: number }) {
  const [sort, setSort] = useState<Sort>({ by: "followers", down: true });
  const [all, setAll] = useState(false);
  const sorted = useMemo(() => [...rows].sort((a, b) => {
    const x = a[sort.by], y = b[sort.by];
    // unknown changes stay at the end either way
    if (x === null || y === null) return Number(x === null) - Number(y === null) || b.followers - a.followers;
    return (sort.down ? y - x : x - y) || b.followers - a.followers;
  }), [rows, sort]);
  const most = Math.max(...rows.map((r) => r.followers), 1), shares = rows.some((r) => r.share !== undefined);
  const column = (by: Sort["by"], label: React.ReactNode) => {
    const on = sort.by === by, Icon = !on ? ChevronsUpDown : sort.down ? ArrowDown : ArrowUp;
    return (
      <th scope="col" aria-sort={!on ? "none" : sort.down ? "descending" : "ascending"} className="px-2 py-2 text-right">
        <button type="button" onClick={() => setSort({ by, down: on ? !sort.down : true })} className={`inline-flex items-center gap-1 whitespace-nowrap rounded hover:text-ink ${on ? "text-ink" : ""}`}>
          {label}<Icon aria-hidden className="size-3" />
        </button>
      </th>
    );
  };
  return (
    <>
      <table className="w-full text-left text-[13px]">
        <thead className="border-b border-line text-[11.5px] font-medium text-muted">
          <tr>
            <th scope="col" className="py-2 pl-5 pr-2">{head}</th>
            {column("followers", "Followers")}
            {shares && <th scope="col" className="px-2 py-2 text-right">Share</th>}
            {column("change", <>{days}-day change</>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {(all ? sorted : sorted.slice(0, SHOWN)).map((r) => (
            <tr key={r.key}>
              <td className="w-full max-w-0 py-2 pl-5 pr-2">
                <span className="flex items-center gap-2">{r.code && <CountryChip code={r.code} />}<span className="min-w-0 truncate font-medium" title={r.label}>{r.label}</span></span>
                <span aria-hidden className="mt-1 block h-1 rounded-full bg-[var(--c1)]" style={{ width: `${Math.max(1.5, (r.followers / most) * 100)}%` }} />
              </td>
              <td className="px-2 py-2 text-right font-semibold tabular-nums">{fmtNum(r.followers)}</td>
              {shares && <td className="px-2 py-2 text-right tabular-nums text-ink2">{((r.share ?? 0) * 100).toFixed(1)}%</td>}
              <td className="py-2 pl-2 pr-5 text-right tabular-nums"><Change v={r.change} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > SHOWN && (
        <div className="flex justify-center border-t border-line px-5 py-3">
          <Button size="sm" tone="ghost" onClick={() => setAll((a) => !a)}>{all ? "Show fewer" : `Show all ${rows.length}`}</Button>
        </div>
      )}
    </>
  );
}

const change = (x: { followers: number; prev: number | null }) => (x.prev === null ? null : x.followers - x.prev);

function Where({ a }: { a: FbAudience }) {
  const countries = useMemo(() => {
    const all = a.countries.reduce((n, c) => n + c.followers, 0) || 1;
    return a.countries.map((c) => ({ key: c.code, code: c.code, label: countryName(c.code), followers: c.followers, share: c.followers / all, change: change(c) }));
  }, [a.countries]);
  const cities = useMemo(() => a.cities.map((c) => ({ key: c.name, label: c.name, followers: c.followers, change: change(c) })), [a.cities]);
  return (
    <>
      <Card title="Where followers live" icon={Globe2} description="Darker means more followers">
        {countries.length ? <WorldMap countries={countries} /> : <p className="text-[13px] text-muted">Facebook gave no countries in the last reading.</p>}
      </Card>
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <Card flush title="Countries" icon={Globe2} description="Share of the followers whose country Facebook gives">
          {countries.length ? <Places rows={countries} head="Country" days={a.days} /> : <p className="px-5 py-4 text-[13px] text-muted">None given.</p>}
        </Card>
        <Card flush title="Cities" icon={MapPin} accent="mint" description="The cities with the most followers">
          {cities.length ? <Places rows={cities} head="City" days={a.days} /> : <p className="px-5 py-4 text-[13px] text-muted">None given.</p>}
        </Card>
      </div>
    </>
  );
}

function WhoWatches({ w }: { w: Window }) {
  const rows = w.now.filter((d) => d.views !== null && d.followerViews !== null);
  const views = rows.reduce((n, d) => n + d.views!, 0), mine = Math.min(views, rows.reduce((n, d) => n + d.followerViews!, 0));
  const slice = (key: string, label: string, v: number) => ({ key, label, views: v, share: v / views, watchMinutes: 0, avgViewPct: null });
  return (
    <Card title="Followers and everyone else" icon={Users} accent="grape" description="Who the Page's views come from">
      {views > 0 ? <Donut size={150} slices={[slice("others", "Not followers", views - mine), slice("followers", "Followers", mine)]} />
        : <p className="text-[13px] text-muted">Facebook gave no split for these days.</p>}
    </Card>
  );
}

function FollowsCard({ w }: { w: Window }) {
  const rows = w.now.filter((d) => d.follows !== null || d.unfollows !== null);
  const gained = totalOf(w, (d) => d.follows).now ?? 0, lost = totalOf(w, (d) => d.unfollows).now ?? 0;
  const words = `${fmtNum(gained)} followed, ${fmtNum(lost)} unfollowed`;
  return (
    <Card title="Follows and unfollows" icon={UserPlus} accent="lime" description={rows.length ? `${words} in these days` : "Per day"}>
      {rows.length ? (
        <GainLossBars height={190} data={rows.map((d) => ({ day: d.day, up: d.follows ?? 0, down: d.unfollows ?? 0 }))}
          ariaLabel={`Follows and unfollows per day, ${fmtDayKey(w.from)} to ${fmtDayKey(w.to)}: ${words}`}
          detail={(i) => <div className="mt-0.5 tabular-nums text-ink"><div>{rows[i]!.follows ?? "—"} followed</div><div>{rows[i]!.unfollows ?? "—"} unfollowed</div></div>} />
      ) : <p className="text-[13px] text-muted">Facebook gave no follows for these days.</p>}
    </Card>
  );
}

export function Audience({ d, w }: { d: Facebook; w: Window | null }) {
  return (
    <>
      <p className="text-[12.5px] text-ink2">Facebook shares where a Page&apos;s followers live. It does not share where viewers are, their age or gender, or how they found a Reel.</p>
      {w && <div className="grid grid-cols-1 gap-5 lg:grid-cols-2"><WhoWatches w={w} /><FollowsCard w={w} /></div>}
      {d.audience ? <Where a={d.audience} /> : (
        <Card title="Where followers live" icon={Globe2}><Empty icon={Globe2} title="No countries or cities yet">Facebook shares this once a Page has about 100 followers.</Empty></Card>
      )}
    </>
  );
}
