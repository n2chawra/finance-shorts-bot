// Report (doc kit, pinned on the site hut board): the NTSB's own words on the Silver Bridge (Highway Accident Report,
// public domain), set as a page with the spoken line highlighted. Modes: access (inaccessible to visual inspection),
// cause (the probable cause), detect (could not have been detected without taking the joint apart).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DisasterLookProvider, LookBackground, ReportPage, Texture } from "../../disaster/index";
import { FlatTag, MONO, moments, ramp, RECIPE, RED } from "./ui";

type Page = { lines: string[]; hi: number; phrase: string; quote: string; first: string; hiAt: string; underAt: string; quoteAt: string };
const REPORT = "Collapse of U.S. 35 Highway Bridge, Point Pleasant, West Virginia";
const PAGES: Record<string, Page> = {
  access: {
    lines: ["The collapse began in the Ohio side span.", "The failure was caused by a flaw that grew", "over the 40-year life of the structure.",
      "The location of the flaw was inaccessible to visual inspection."],
    hi: 3, phrase: "inaccessible to visual inspection", quote: "inaccessible to visual inspection", first: "investigators", hiAt: "location", underAt: "inaccessible", quoteAt: "inspection",
  },
  cause: {
    lines: ["The Board determines that the cause of the bridge collapse", "was the cleavage fracture in the lower limb of the eye", "of eyebar 330 at joint C13N of the north eyebar",
      "suspension chain in the Ohio side span."],
    hi: 1, phrase: "cleavage fracture in the lower limb of the eye", quote: "eyebar 330 · joint C13N · north chain", first: "finding", hiAt: "cleavage", underAt: "lower", quoteAt: "joint",
  },
  detect: {
    lines: ["The flaw could not have been detected by any", "inspection method known in the state of the art today", "without disassembly of the eyebar joint."],
    hi: 1, phrase: "inspection method known in the state of the art today", quote: "without disassembly of the eyebar joint", first: "caught", hiAt: "found", underAt: "method", quoteAt: "apart",
  },
};

const Report: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const P = p.beat.params as { mode?: string };
  const ev = moments(p, m.at, m.end);
  const e = (n?: string) => (n ? ev[n] ?? m.at(n, 1e9) : 1e9);
  const pg = PAGES[P.mode ?? "cause"] ?? PAGES.cause!;
  const fa = e(pg.first), ha = e(pg.hiAt), qa = e(pg.quoteAt);
  return (
    <DisasterLookProvider value={RECIPE}>
      <LookBackground />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs><pattern id="rp-grid" width={40} height={40} patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="#eceae4" strokeOpacity={0.3} strokeWidth={4} /></pattern></defs>
        <rect x={0} y={0} width={1920} height={1080} fill="url(#rp-grid)" />
        {[0, 1, 2].map((i) => <rect key={i} x={1360 + i * 40} y={640 + i * 30} width={420} height={280} rx={6} fill="rgba(236,234,228,0.10)" stroke="#eceae4" strokeOpacity={0.3} strokeWidth={4} transform={`rotate(${-4 + i * 3} 1570 780)`} />)}
      </svg>
      <div style={{ position: "absolute", inset: 0, transform: "translate(-290px, 24px)" }}>
        <ReportPage t={t} end={m.end} lines={pg.lines} hi={pg.hi} phrase={pg.phrase} focusAt={(fa < 1e8 ? fa : 4) + 4} hiAt={ha < 1e8 ? ha : 24}
          underAt={e(pg.underAt) < 1e8 ? e(pg.underAt) : undefined}
          agency="National Transportation Safety Board" report={REPORT} page={1} date="1970-12-16" kind="Highway Accident Report" push={1.3} />
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 78%, rgba(8,9,10,0.6) 88%, rgba(8,9,10,0.75) 100%)" }} />
      <div style={{ position: "absolute", left: 1330, top: 250, width: 540, display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ alignSelf: "flex-start", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: "#f6f1e4", background: "rgba(10,12,14,0.85)", padding: "6px 14px", borderRadius: 4 }}>SOURCE · NTSB</div>
        {t >= qa - 4 && (
          <div style={{ background: "rgba(250,246,236,0.97)", borderLeft: `12px solid ${RED}`, padding: "16px 22px", opacity: ramp(t, qa - 4, 8), boxShadow: "0 16px 40px rgba(0,0,0,0.45)" }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, lineHeight: 1.3, color: "#111111" }}>“{pg.quote.slice(0, Math.max(0, Math.floor((t - qa) * 2.2)))}”</div>
          </div>
        )}
      </div>
      <FlatTag t={t} tag="the real report" at={0} />
      <Texture t={t} />
    </DisasterLookProvider>
  );
};

export default Report;
