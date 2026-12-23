"use client";

import { Target } from "lucide-react";

import { Card, Meter, Why } from "@/components/ui";
import { BREAKOUT_PLAYS, type Facebook, type Group, MIN_GROUP, SETTLED_HOURS } from "@/lib/facebook";
import { fmtNum } from "@/lib/format";

/** Rows shown before the rest folds away. */
const SHOWN = 5;

function Rows({ title, groups }: { title: string; groups: Group[] }) {
  return (
    <ul className="space-y-2.5">
      {groups.map((g) => (
        <li key={g.key} className={`text-[12.5px] ${g.early ? "text-muted" : "text-ink"}`}>
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <span className="min-w-0 break-words leading-snug">{g.label}</span>
            <span className="shrink-0 whitespace-nowrap tabular-nums">{g.early && <span className="mr-1.5 text-[11.5px]">too early ·</span>}{g.rate.out} of {g.rate.of}</span>
          </div>
          <div className={g.early ? "opacity-45" : undefined}>
            <Meter value={g.rate.out} max={g.rate.of} label={`${title}, ${g.label}: ${g.rate.out} of ${g.rate.of} broke out${g.early ? ", too early to call" : ""}`} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Which story formats, posting hours and lengths break out (Shorts of the last 60 days). */
export function WorksCard({ d }: { d: Facebook }) {
  const columns: { title: string; groups: Group[] }[] = [
    { title: "Story format", groups: d.works.story },
    { title: "Posting hour (IST)", groups: d.works.time },
    { title: "Length", groups: d.works.length },
  ];
  const any = columns.some((c) => c.groups.length > 0);
  return (
    <Card title="What breaks out" icon={Target} accent="tang"
      description={`Shorts of the last 60 days that passed ${fmtNum(BREAKOUT_PLAYS)} plays. Under ${MIN_GROUP} Shorts in a group is too early to call.`}>
      {any ? (
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-3">
          {columns.map((c) => (
            <section key={c.title} className="min-w-0">
              <h3 className="mb-2.5 text-[12.5px] font-semibold text-ink2">{c.title}</h3>
              {c.groups.length ? <Rows title={c.title} groups={c.groups.slice(0, SHOWN)} /> : <p className="text-[12.5px] text-muted">Nothing to judge yet.</p>}
              {c.groups.length > SHOWN && (
                <Why className="mt-2.5" label={`${c.groups.length - SHOWN} more`}><Rows title={c.title} groups={c.groups.slice(SHOWN)} /></Why>
              )}
            </section>
          ))}
        </div>
      ) : <p className="text-[13px] text-muted">No Short is old enough to judge yet. Each one counts after {SETTLED_HOURS} hours, or as soon as it breaks out.</p>}
    </Card>
  );
}
