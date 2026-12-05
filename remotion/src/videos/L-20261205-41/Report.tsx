// Report (doc kit, on the case board): the RAIB report's own words on its page, the spoken line highlighted. Pages:
// cover (the report itself), told (the bank never notified), built (the finding: not built to the design), speed (no
// instruction to slow the train), recs (the conclusion and the count of recommendations).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Alive, ClockCtx } from "../../flat/life";
import { DisasterLookProvider, LookBackground, ReportPage, Texture } from "../../disaster/index";
import { AMBER, ANTON, ChapterCard, figOf, FlatTag, MONO, moments, ramp, RECIPE, RED, StampHtml } from "./ui";

type Page = { lines: string[]; hi: number; phrase: string; quote: string; first: string; hiAt: string; underAt: string; quoteAt: string };
const REPORT = "Derailment of a passenger train at Carmont, Aberdeenshire";
const PAGES: Record<string, Page> = {
  cover: {
    lines: ["Rail Accident Investigation Branch", "Rail Accident Report", "Derailment of a passenger train", "at Carmont, Aberdeenshire"],
    hi: 2, phrase: "Derailment of a passenger train", quote: "Derailment of a passenger train at Carmont", first: "Rail", hiAt: "Branch", underAt: "later", quoteAt: "later",
  },
  told: {
    lines: ["This bund, which was constructed outside Network Rail's land,", "had the effect of diverting a large amount of water into a gully", "so that it all reached the drain at the same location ...",
      "RAIB found no evidence that the construction of the bund", "was notified to Network Rail or the designer."],
    hi: 3, phrase: "RAIB found no evidence that the construction of the bund", quote: "no evidence that the construction of the bund was notified to Network Rail or the designer", first: "railway", hiAt: "evidence", underAt: "designer", quoteAt: "bank",
  },
  built: {
    lines: ["The drainage system at Carmont was constructed during", "2011 and 2012. The drainage system was not installed", "according to the design drawings and a low bund",
      "(artificial ridge) was constructed which was not", "part of the design."],
    hi: 1, phrase: "The drainage system was not installed", quote: "not installed according to the design drawings", first: "washout", hiAt: "built", underAt: "drawings", quoteAt: "design",
  },
  speed: {
    lines: ["Despite this, no instruction was given to the driver or", "Carmont signaller that train 1T08 should run at reduced", "speed or that it should be used to examine the line.",
      "At the time, there was no clearly defined process that", "required any such precaution in these circumstances."],
    hi: 0, phrase: "no instruction was given to the driver", quote: "no clearly defined process that required any such precaution", first: "speed", hiAt: "nothing", underAt: "slow", quoteAt: "nearby",
  },
  recs: {
    lines: ["RAIB's investigation concluded that had the drainage", "system been installed in accordance with the design,", "it is highly likely to have safely accommodated the flow",
      "of surface water on 12 August 2020."],
    hi: 1, phrase: "system been installed in accordance with the design,", quote: "highly likely to have safely accommodated the flow of surface water", first: "report", hiAt: "made", underAt: "recommendations", quoteAt: "made",
  },
};

const Report: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const P = p.beat.params as { mode?: string; chapter?: string };
  const ev = moments(p, m.at, m.end);
  const e = (n?: string) => (n ? ev[n] ?? m.at(n, 1e9) : 1e9);
  const mode = P.mode ?? "built";
  const pg = PAGES[mode] ?? PAGES.built!;
  const fa = e(pg.first), ha = e(pg.hiAt), qa = e(pg.quoteAt);
  const recs = figOf(p, "recs");
  return (
    <DisasterLookProvider value={RECIPE}>
      <LookBackground />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs><pattern id="cm-rp" width={60} height={60} patternUnits="userSpaceOnUse"><path d="M 60 0 L 0 0 0 60" fill="none" stroke="#9fd3ff" strokeOpacity={0.1} strokeWidth={2} /></pattern>
          <linearGradient id="cm-desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#46525d" /><stop offset="1" stopColor="#1c232a" /></linearGradient></defs>
        <rect x={0} y={0} width={1920} height={1080} fill="url(#cm-desk)" />
        <rect x={0} y={0} width={1920} height={1080} fill="url(#cm-rp)" />
        <ClockCtx.Provider value={{ t, fps: 30 }}><Alive x={1580} y={790} hit={ha < 1e8 ? ha : undefined} idle={0.3}>{[0, 1, 2].map((i) => <rect key={i} x={1380 + i * 36} y={660 + i * 26} width={400} height={260} rx={6} fill="rgba(242,244,245,0.07)" stroke="#9fd3ff" strokeOpacity={0.25} strokeWidth={3} transform={`rotate(${-4 + i * 3} 1580 790)`} />)}</Alive></ClockCtx.Provider>
      </svg>
      <div style={{ position: "absolute", inset: 0, transform: "translate(-290px, 24px)" }}>
        <ReportPage t={t} end={m.end} lines={pg.lines} hi={pg.hi} phrase={pg.phrase} focusAt={(fa < 1e8 ? fa : 4) + 4} hiAt={ha < 1e8 ? ha : 24}
          underAt={e(pg.underAt) < 1e8 ? e(pg.underAt) : undefined}
          agency="Rail Accident Investigation Branch" report={REPORT} page={1} chips={false} date="2022-03-10" kind="Rail Accident Report" push={1.3} />
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 78%, rgba(12,16,20,0.6) 88%, rgba(12,16,20,0.75) 100%)" }} />
      <div style={{ position: "absolute", left: 1330, top: 250, width: 540, display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ alignSelf: "flex-start", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#f2f4f5", background: "rgba(20,26,32,0.88)", padding: "6px 14px", borderRadius: 4, border: `2px solid ${AMBER}` }}>SOURCE · RAIB</div>
        {mode !== "recs" && t >= qa - 4 && (
          <div style={{ background: "rgba(250,246,236,0.97)", borderLeft: `12px solid ${RED}`, padding: "16px 22px", opacity: ramp(t, qa - 4, 8), boxShadow: "0 16px 40px rgba(0,0,0,0.45)" }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, lineHeight: 1.3, color: "#111111" }}>“{pg.quote.slice(0, Math.max(0, Math.floor((t - qa) * 2.2)))}”</div>
          </div>
        )}
        {mode === "recs" && t >= e("made") && (
          <div style={{ background: "rgba(20,26,32,0.94)", border: `4px solid ${AMBER}`, padding: "16px 26px", opacity: ramp(t, e("made"), 8) }}>
            <div style={{ fontFamily: ANTON, fontSize: 150, lineHeight: 1, color: AMBER }}>{recs}</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, color: "#f2f4f5" }}>RECOMMENDATIONS</div>
          </div>
        )}
      </div>
      {mode === "cover" && <StampHtml t={t} at={e("later")} text="PUBLISHED · MARCH 2022" x={1300} y={720} size={50} color={AMBER} />}
      {P.chapter && <ChapterCard t={t} text={P.chapter} top={236} />}
      <FlatTag t={t} tag="the real report" at={0} />
      <SourceLine p={p} y={980} />
      <Texture t={t} />
    </DisasterLookProvider>
  );
};

export default Report;
