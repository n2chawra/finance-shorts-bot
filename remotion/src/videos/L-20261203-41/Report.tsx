// Report (doc kit, on the lab desk): the Ariane 501 Inquiry Board's own words, set as a page with the spoken line
// highlighted. Pages: test (the turntable test would have exposed it), doc (the assumption obscured in documents),
// recs (fourteen recommendations), rule (recommendation one).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DisasterLookProvider, LookBackground, ReportPage, Texture } from "../../disaster/index";
import { AMBER, ChapterCard, DataBlocks, FlatTag, MONO, moments, ramp, RECIPE, RED } from "./ui";

type Page = { lines: string[]; hi: number; phrase: string; quote: string; first: string; hiAt: string; underAt: string; quoteAt: string };
const REPORT = "Ariane 5 Flight 501 Failure";
const PAGES: Record<string, Page> = {
  test: {
    lines: ["It is possible to do ground testing by injecting", "simulated accelerometric signals in accordance with", "predicted flight parameters, while also using a turntable.",
      "Had such a test been performed ... the failure", "mechanism would have been exposed."],
    hi: 3, phrase: "Had such a test been performed ...", quote: "... the failure mechanism would have been exposed", first: "report", hiAt: "test", underAt: "mechanism", quoteAt: "exposed",
  },
  doc: {
    lines: ["Three of the variables were left unprotected.", "No reference to justification of this decision", "was found directly in the source code.",
      "The assumption, although agreed, was essentially", "obscured, though not deliberately, from any external review."],
    hi: 3, phrase: "although agreed, was essentially", quote: "obscured, though not deliberately, from any external review", first: "reasoning", hiAt: "agreed", underAt: "documents", quoteAt: "see",
  },
  recs: {
    lines: ["On the basis of its analyses and conclusions,", "the Board makes the following recommendations.", "R1 Switch off the alignment function ...",
      "R2 Prepare a test facility ...", "R3 Do not allow any sensor to stop ..."],
    hi: 2, phrase: "R1 Switch off the alignment function", quote: "the Board makes the following recommendations", first: "changed", hiAt: "first", underAt: "fourteen", quoteAt: "first",
  },
  rule: {
    lines: ["R1 Switch off the alignment function of the", "inertial reference system immediately after lift-off.", "More generally, no software function should run",
      "during flight unless it is needed."],
    hi: 2, phrase: "no software function should run", quote: "no software function should run during flight unless it is needed", first: "Switch", hiAt: "generally", underAt: "immediately", quoteAt: "needed",
  },
};

const Report: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const P = p.beat.params as { mode?: string; chapter?: string };
  const ev = moments(p, m.at, m.end);
  const e = (n?: string) => (n ? ev[n] ?? m.at(n, 1e9) : 1e9);
  const pg = PAGES[P.mode ?? "rule"] ?? PAGES.rule!;
  const fa = e(pg.first), ha = e(pg.hiAt), qa = e(pg.quoteAt);
  const big = P.mode === "rule";
  return (
    <DisasterLookProvider value={RECIPE}>
      <LookBackground />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs><pattern id="ar-rp" width={48} height={48} patternUnits="userSpaceOnUse"><path d="M 48 0 L 0 0 0 48" fill="none" stroke="#39ff9a" strokeOpacity={0.1} strokeWidth={2} /></pattern></defs>
        <rect x={0} y={0} width={1920} height={1080} fill="#0b0e0d" />
        <rect x={0} y={0} width={1920} height={1080} fill="url(#ar-rp)" />
        <DataBlocks t={t} x0={20} y0={10} w={1880} h={1060} o={0.09} />
        {[0, 1, 2].map((i) => <rect key={i} x={1380 + i * 36} y={660 + i * 26} width={400} height={260} rx={6} fill="rgba(217,255,232,0.07)" stroke="#39ff9a" strokeOpacity={0.25} strokeWidth={3} transform={`rotate(${-4 + i * 3} 1580 790)`} />)}
      </svg>
      <div style={{ position: "absolute", inset: 0, transform: "translate(-290px, 24px)" }}>
        <ReportPage t={t} end={m.end} lines={pg.lines} hi={pg.hi} phrase={pg.phrase} focusAt={(fa < 1e8 ? fa : 4) + 4} hiAt={ha < 1e8 ? ha : 24}
          underAt={e(pg.underAt) < 1e8 ? e(pg.underAt) : undefined}
          agency="Inquiry Board (ESA / CNES)" report={REPORT} page={1} chips={false} date="1996-07-19" kind="Report by the Inquiry Board" push={1.3} />
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 78%, rgba(4,6,5,0.6) 88%, rgba(4,6,5,0.75) 100%)" }} />
      <div style={{ position: "absolute", left: 1330, top: 250, width: 540, display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ alignSelf: "flex-start", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#d9ffe8", background: "rgba(4,8,6,0.88)", padding: "6px 14px", borderRadius: 4, border: `2px solid ${AMBER}` }}>SOURCE · INQUIRY BOARD</div>
        {t >= qa - 4 && (
          <div style={{ background: "rgba(250,246,236,0.97)", borderLeft: `12px solid ${RED}`, padding: "16px 22px", opacity: ramp(t, qa - 4, 8), boxShadow: "0 16px 40px rgba(0,0,0,0.45)" }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: big ? 40 : 34, lineHeight: 1.3, color: "#111111" }}>“{pg.quote.slice(0, Math.max(0, Math.floor((t - qa) * 2.2)))}”</div>
          </div>
        )}
      </div>
      {P.chapter && <ChapterCard t={t} text={P.chapter} top={236} />}
      <FlatTag t={t} tag="the real report" at={0} />
      <Texture t={t} />
    </DisasterLookProvider>
  );
};

export default Report;
