// Report (doc kit, on the drafting sheet): the NTSB highway accident report's own words on its page, the spoken line
// highlighted. Pages: cover, cause (the probable cause), contrib (the contributing factors), under (the FHWA slow on
// underwater inspection), finding (finding twenty, its figures from params.fig), recs (the three recipients and the count).
// Each page's steps land on the beat's moments in order.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Alive, ClockCtx } from "../../flat/life";
import { DisasterLookProvider, LookBackground, ReportPage, Texture } from "../../disaster/index";
import { AMBER, ANTON, ChapterCard, figOf, LINE, momentList, MONO, ramp, RECIPE, RED, sm, StampHtml } from "./ui";

type Page = { lines: string[]; hi: number; phrase: string; quote: string; page: number };
const REPORT = "Collapse of New York Thruway Bridge over the Schoharie Creek";

const pages = (lb: string, yr: string, fl: string): Record<string, Page> => ({
  cover: { lines: ["National Transportation Safety Board", "Highway Accident Report", "Collapse of New York Thruway", "Bridge over the Schoharie Creek", "near Amsterdam, New York"], hi: 3, phrase: "Bridge over the Schoharie Creek", quote: "", page: 1 },
  cause: { lines: ["the probable cause of the collapse of the Schoharie Creek Bridge", "was the failure of the New York State Thruway Authority to", "maintain adequate riprap around the bridge piers, which led to", "severe erosion in the soil beneath the spread footings."], hi: 2,
    phrase: "maintain adequate riprap around the bridge piers, which led to", quote: "maintain adequate riprap around the bridge piers, which led to severe erosion in the soil beneath the spread footings", page: 5 },
  contrib: { lines: ["Contributing to the accident were ambiguous plans and", "specifications used for construction of the bridge, an inadequate", "NYSTA bridge inspection program, and inadequate oversight by the", "New York State Department of Transportation and the Federal", "Highway Administration."], hi: 0,
    phrase: "Contributing to the accident were ambiguous plans and", quote: "an inadequate NYSTA bridge inspection program, and inadequate oversight", page: 5 },
  under: { lines: ["Moreover, the FHWA has been particularly slow to encourage the", "States to adopt comprehensive underwater inspection programs and", "to provide guidance on the proper inspection techniques and", "procedures that should be employed."], hi: 0,
    phrase: "Moreover, the FHWA has been particularly slow to encourage the", quote: "particularly slow to encourage the States to adopt comprehensive underwater inspection programs", page: 129 },
  finding: { lines: ["If the New York State Thruway Authority had replaced the", `missing riprap with ${lb}-pound stones as recommended in ${yr}`, "by the consultant engineering firm, the bridge probably", `would not have collapsed during the April ${fl} flood.`], hi: 1,
    phrase: `missing riprap with ${lb}-pound stones as recommended in ${yr}`, quote: "the bridge probably would not have collapsed", page: 135 },
  recs: { lines: ["--to the Federal Highway Administration:", "--to the U.S. Department of Transportation:", "--to the New York State Department of Transportation:", "--to the American Association of State Highway and Transportation Officials:"], hi: 0, phrase: "--to the Federal Highway Administration:", quote: "", page: 136 },
});

const Report: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const P = p.beat.params as { mode?: string; chapter?: string };
  const ms = momentList(p, m.at, m.end);
  const at = (i: number) => ms[Math.min(i, ms.length - 1)] ?? 24;
  const mode = P.mode ?? "cause";
  const lb = figOf(p, "lb"), yr = figOf(p, "year"), recs = figOf(p, "recs");
  const PAGES = pages(lb, yr, figOf(p, "flood"));
  const pg = PAGES[mode] ?? PAGES.cause!;
  const fa = at(0), ha = at(1), ua = at(2), qa = at(3);
  return (
    <DisasterLookProvider value={RECIPE}>
      <LookBackground />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="sc-desk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e9edf2" /><stop offset="1" stopColor="#c9d0d8" /></linearGradient>
          <pattern id="sc-dg" width={40} height={40} patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke={LINE} strokeOpacity={0.12} strokeWidth={1.5} /></pattern>
        </defs>
        <rect x={0} y={0} width={1920} height={1080} fill="url(#sc-desk)" />
        <rect x={0} y={0} width={1920} height={1080} fill="url(#sc-dg)" />
        <ClockCtx.Provider value={{ t, fps: 30 }}><Alive x={1580} y={820} hit={ha} idle={0.3}>{[0, 1, 2].map((i) => <rect key={i} x={1380 + i * 36} y={700 + i * 24} width={400} height={240} rx={4} fill="#ffffff" stroke={LINE} strokeOpacity={0.35} strokeWidth={3} transform={`rotate(${-4 + i * 3} 1580 820)`} />)}</Alive></ClockCtx.Provider>
      </svg>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${-290 + 24 * Math.sin(t / 34)}px, ${24 + 12 * Math.cos(t / 46)}px) scale(${1 + 0.015 * Math.sin(t / 52)})` }}>
        <ReportPage t={t} end={m.end} lines={pg.lines} hi={pg.hi} phrase={pg.phrase} focusAt={fa + 4} hiAt={ha} underAt={mode === "cover" ? undefined : ua}
          agency="National Transportation Safety Board" report={REPORT} page={pg.page} chips={false} date="1988-04-26" kind="Highway Accident Report" push={1.3} />
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 78%, rgba(20,28,36,0.35) 88%, rgba(20,28,36,0.55) 100%)" }} />
      <div style={{ position: "absolute", left: 1330, top: 250, width: 540, display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ alignSelf: "flex-start", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#ffffff", background: "#111111", padding: "6px 14px", borderRadius: 4, borderLeft: `6px solid ${LINE}` }}>SOURCE · NTSB</div>
        {pg.quote && t >= qa - 4 && (
          <div style={{ background: "rgba(255,255,255,0.98)", borderLeft: `12px solid ${RED}`, padding: "16px 22px", opacity: ramp(t, qa - 4, 8), boxShadow: "0 16px 40px rgba(0,0,0,0.25)" }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, lineHeight: 1.3, color: "#111111" }}>“{pg.quote.slice(0, Math.max(0, Math.floor((t - qa) * 2.2)))}”</div>
          </div>
        )}
        {mode === "recs" && t >= at(0) && (
          <div style={{ background: "rgba(14,18,24,0.94)", border: `4px solid ${AMBER}`, padding: "16px 26px", opacity: ramp(t, at(0), 8) }}>
            <div style={{ fontFamily: ANTON, fontSize: 150, lineHeight: 1, color: AMBER }}>{countText(recs, sm((t - at(0)) / 18))}</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, color: "#f4f1e6" }}>RECOMMENDATIONS</div>
          </div>
        )}
        {mode === "finding" && t >= at(2) && (
          <div style={{ display: "flex", gap: 18 }}>
            <div style={{ background: "rgba(14,18,24,0.94)", border: `4px solid ${AMBER}`, padding: "10px 20px", opacity: ramp(t, at(2), 8) }}>
              <div style={{ fontFamily: ANTON, fontSize: 96, lineHeight: 1, color: AMBER }}>{countText(lb, sm((t - at(2)) / 16))}</div>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#f4f1e6" }}>LB A STONE</div>
            </div>
            {t >= at(3) - 6 && <div style={{ background: "rgba(14,18,24,0.94)", border: `4px solid ${RED}`, padding: "10px 20px", opacity: ramp(t, at(3) - 6, 8) }}>
              <div style={{ fontFamily: ANTON, fontSize: 96, lineHeight: 1, color: RED }}>{yr}</div>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#f4f1e6" }}>ADVISED</div>
            </div>}
          </div>
        )}
      </div>
      {mode === "cover" && yr && <StampHtml t={t} at={at(3)} text={`ADOPTED · ${yr}`} x={1300} y={720} size={54} color={LINE} />}
      {P.chapter && <ChapterCard t={t} text={P.chapter} top={236} />}
      <div style={{ position: "absolute", left: 1330, top: 180, fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: "#ffffff", background: "#111111", padding: "6px 14px", borderLeft: `6px solid ${RED}` }}>THE REAL REPORT</div>
      <SourceLine p={p} y={980} />
      <Texture t={t} />
    </DisasterLookProvider>
  );
};

export default Report;
