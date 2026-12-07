// Report (doc kit, on the map table): the CSB final report's own words on its page, the spoken line highlighted.
// Pages: cover (the report), cause (finding 1: combustible construction and storage), sprink (finding 2: no detection,
// no sprinklers), rules (findings 4 and 5: OSHA fell short; ammonium nitrate not on the EPA list), fire (finding 7:
// no pre-incident planning or training), recs (the recipients and the count of recommendations), adequate (the
// report on the new Texas rules). Each page's steps land on the beat's moments in order.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Alive, ClockCtx } from "../../flat/life";
import { DisasterLookProvider, LookBackground, ReportPage, Texture } from "../../disaster/index";
import { AMBER, ANTON, ChapterCard, figOf, momentList, MONO, Patchwork, ramp, RECIPE, RED, sm, StampHtml } from "./ui";

type Page = { lines: string[]; hi: number; phrase: string; quote: string; page: number };
const REPORT = "West Fertilizer Company Fire and Explosion";
const PAGES: Record<string, Page> = {
  cover: { lines: ["U.S. Chemical Safety and Hazard Investigation Board", "Investigation Report · Final", "West Fertilizer Company", "Fire and Explosion", "West, Texas"], hi: 2, phrase: "West Fertilizer Company", quote: "", page: 1 },
  cause: { lines: ["The presence of combustible materials used for construction of the", "facility and the fertilizer grade ammonium nitrate (FGAN) storage bins,", "in addition to the West Fertilizer Company (WFC) practice of storing",
    "combustibles near the FGAN pile, contributed to the progression and", "intensity of the fire and likely resulted in the detonation."], hi: 0, phrase: "The presence of combustible materials used for construction of the",
    quote: "contributed to the progression and intensity of the fire and likely resulted in the detonation", page: 240 },
  sprink: { lines: ["The WFC facility did not have a fire detection system to alert", "emergency responders or an automatic sprinkler system to", "extinguish the fire at an earlier stage of the incident."], hi: 0,
    phrase: "The WFC facility did not have a fire detection system to alert", quote: "did not have a fire detection system ... or an automatic sprinkler system", page: 240 },
  rules: { lines: ["Occupational Safety and Health Administration (OSHA) efforts to", "oversee facilities that store and handle FGAN fell short at the time", "of the incident ... AN is not on the EPA Risk Management Program",
    "list of chemicals, so the WFC was not required to take safety", "measures for FGAN similar to those for ammonia."], hi: 1, phrase: "oversee facilities that store and handle FGAN fell short at the time",
    quote: "AN is not on the EPA Risk Management Program list of chemicals", page: 240 },
  fire: { lines: ["The West Volunteer Fire Department (WVFD) did not conduct", "pre-incident planning or response training at the WFC facility to", "address FGAN-related incidents ... Thus, the firefighters who",
    "responded to the WFC fire did not have sufficient information to", "make an informed decision on how best to respond to the fire."], hi: 3, phrase: "responded to the WFC fire did not have sufficient information to",
    quote: "did not have sufficient information to make an informed decision on how best to respond", page: 241 },
  recs: { lines: ["Environmental Protection Agency (EPA)", "Occupational Safety and Health Administration (OSHA)", "Federal Emergency Management Agency (FEMA)", "Texas Department of Insurance",
    "El Dorado Chemical Company (EDC)", "West Volunteer Fire Department (WVFD)"], hi: 5, phrase: "West Volunteer Fire Department (WVFD)", quote: "", page: 15 },
  adequate: { lines: ["These efforts represent important first steps in recognizing the", "potential catastrophic hazards of FGAN under certain conditions.", "However, they are not entirely adequate."], hi: 2,
    phrase: "However, they are not entirely adequate.", quote: "important first steps ... not entirely adequate", page: 213 },
};

const Report: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const P = p.beat.params as { mode?: string; chapter?: string };
  const ms = momentList(p, m.at, m.end);
  const at = (i: number) => ms[Math.min(i, ms.length - 1)] ?? 24;
  const mode = P.mode ?? "cause";
  const pg = PAGES[mode] ?? PAGES.cause!;
  const fa = at(0), ha = at(1), ua = at(2), qa = at(3);
  const recs = figOf(p, "recs"), year = figOf(p, "year");
  return (
    <DisasterLookProvider value={RECIPE}>
      <LookBackground />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs><radialGradient id="wf-desk" cx="0.4" cy="0.4" r="0.8"><stop offset="0" stopColor="#3a4734" /><stop offset="1" stopColor="#0d130f" /></radialGradient></defs>
        <rect x={0} y={0} width={1920} height={1080} fill="url(#wf-desk)" />
        <Patchwork o={0.8} />
        <rect x={0} y={0} width={1920} height={1080} fill="url(#wf-desk)" opacity={0.55} />
        <ClockCtx.Provider value={{ t, fps: 30 }}><Alive x={1580} y={800} hit={ha} idle={0.3}>{[0, 1, 2].map((i) => <rect key={i} x={1380 + i * 36} y={680 + i * 24} width={400} height={240} rx={6} fill="rgba(244,241,230,0.08)" stroke="#ffe7a3" strokeOpacity={0.25} strokeWidth={3} transform={`rotate(${-4 + i * 3} 1580 800)`} />)}</Alive></ClockCtx.Provider>
      </svg>
      <div style={{ position: "absolute", inset: 0, transform: "translate(-290px, 24px)" }}>
        <ReportPage t={t} end={m.end} lines={pg.lines} hi={pg.hi} phrase={pg.phrase} focusAt={fa + 4} hiAt={ha} underAt={mode === "cover" ? undefined : ua}
          agency="U.S. Chemical Safety and Hazard Investigation Board" report={REPORT} page={pg.page} chips={false} date="2016-01-28" kind="Investigation Report" push={1.3} />
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 78%, rgba(8,12,9,0.6) 88%, rgba(8,12,9,0.75) 100%)" }} />
      <div style={{ position: "absolute", left: 1330, top: 250, width: 540, display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ alignSelf: "flex-start", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#f4f1e6", background: "rgba(12,18,14,0.88)", padding: "6px 14px", borderRadius: 4, border: `2px solid ${AMBER}` }}>SOURCE · CSB</div>
        {pg.quote && t >= qa - 4 && (
          <div style={{ background: "rgba(250,246,236,0.97)", borderLeft: `12px solid ${RED}`, padding: "16px 22px", opacity: ramp(t, qa - 4, 8), boxShadow: "0 16px 40px rgba(0,0,0,0.45)" }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, lineHeight: 1.3, color: "#111111" }}>“{pg.quote.slice(0, Math.max(0, Math.floor((t - qa) * 2.2)))}”</div>
          </div>
        )}
        {mode === "recs" && t >= at(1) && (
          <div style={{ background: "rgba(12,18,14,0.94)", border: `4px solid ${AMBER}`, padding: "16px 26px", opacity: ramp(t, at(1), 8) }}>
            <div style={{ fontFamily: ANTON, fontSize: 150, lineHeight: 1, color: AMBER }}>{countText(recs, sm((t - at(1)) / 18))}</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, color: "#f4f1e6" }}>RECOMMENDATIONS</div>
          </div>
        )}
      </div>
      {mode === "cover" && year && <StampHtml t={t} at={at(2)} text={`FINAL REPORT · ${year}`} x={1300} y={720} size={50} color={AMBER} />}
      {P.chapter && <ChapterCard t={t} text={P.chapter} top={236} />}
      <div style={{ position: "absolute", left: 1330, top: 180, fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: "#f4f1e6", background: "rgba(12,18,14,0.88)", padding: "6px 14px", borderLeft: `6px solid ${RED}` }}>THE REAL REPORT</div>
      <SourceLine p={p} y={980} />
      <Texture t={t} />
    </DisasterLookProvider>
  );
};

export default Report;
