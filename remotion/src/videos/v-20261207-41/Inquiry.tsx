// Inquiry (doc, archive-rebuild): the provincial inquiry's finding on an archive desk, as reported (a summary of
// what the published sources say it found, not a facsimile). The page slides in with a drawing of the wheel set
// clipped to it; the drawing's bolts are ringed in amber, PROVINCIAL INQUIRY types on, the finding's line is
// highlighted, then DESIGN and MANUFACTURE are stamped on in red.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DisasterLookProvider, HonestyTag, ReportPage, Texture } from "../../disaster/index";
import { AMBER, Chip, INK, moments, punch, ramp, RECIPE, RED, StampHtml } from "./ui";

/** The wheel-set sketch clipped to the page: rail, three wheels, the plate and its four bolts. */
const Sketch: React.FC<{ t: number; ring: number; hit?: number }> = ({ t, ring, hit }) => (
  <svg width={420} height={420} viewBox="0 0 420 420" style={{ position: "absolute", left: 610, top: 760, transform: `rotate(${4 + Math.sin(t / 40)}deg) scale(${1 + 0.06 * punch(t, hit)})`, background: "#efe3c6", border: "3px solid #5a4b36", boxShadow: "0 18px 40px rgba(0,0,0,0.45)" }}>
    <rect x={60} y={40} width={300} height={34} fill="#8a7a5c" />
    <rect x={110} y={84} width={200} height={20} fill="#b6a684" stroke="#3a3025" strokeWidth={2} />
    {[140, 180, 220, 260].map((x) => <rect key={x} x={x - 6} y={60} width={12} height={60} fill="#5a4b36" />)}
    <rect x={300} y={104} width={22} height={260} fill="#b6a684" stroke="#3a3025" strokeWidth={2} />
    <circle cx={190} cy={250} r={40} fill="#c4402f" stroke="#3a3025" strokeWidth={3} />
    <circle cx={190} cy={170} r={36} fill="#4a443a" stroke="#3a3025" strokeWidth={3} />
    <circle cx={190} cy={322} r={28} fill="#4a443a" stroke="#3a3025" strokeWidth={3} />
    <circle cx={258} cy={250} r={26} fill="#4a443a" stroke="#3a3025" strokeWidth={3} />
    {ring > 0 && (
      <ellipse cx={200} cy={92} rx={92} ry={44} fill="none" stroke={AMBER} strokeWidth={7}
        strokeDasharray={`${ring * 450} 450`} transform="rotate(-4 200 92)" />
    )}
  </svg>
);

const Inquiry: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const slide = ramp(t, 0, 14);
  return (
    <DisasterLookProvider value={RECIPE}>
      <AbsoluteFill style={{ transform: `translateY(${(1 - slide) * 260}px)`, opacity: slide }}>
        <ReportPage t={t} end={Math.max(30, m.end)}
          lines={["Province of Alberta", "Inquiry into the Mindbender roller coaster accident", "West Edmonton Mall, Edmonton", "Findings", "A wheel assembly came off after its bolts worked loose", "Flaws in the ride's design and manufacture"]}
          hi={5} focusAt={Math.max(0, e("maker's") - 10)} hiAt={e("maker's")} agency="Province of Alberta" report="the Mindbender accident" page={1} date="1986-06-14" kind="Inquiry" push={1.5} chips={false} credit={false} />
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: `radial-gradient(circle at 30% 18%, rgba(255,214,150,${0.18 + 0.04 * Math.sin(t / 9)}), rgba(0,0,0,0) 55%)` }} />
        <Sketch t={t} ring={ramp(t, e("loose"), 14)} hit={e("loose")} />
        <Chip t={t} at={e("inquiry")} text="PROVINCIAL INQUIRY" top={1010} left={50} size={46} color={INK} border={AMBER} />
        {t >= e("design") && <StampHtml t={t} at={e("design")} text="DESIGN" x={70} y={1110} size={80} color={RED} rot={-8} />}
        {t >= e("manufacture") && <StampHtml t={t} at={e("manufacture")} text="MANUFACTURE" x={90} y={1260} size={72} color={RED} rot={5} />}
      </AbsoluteFill>
      <HonestyTag t={t} tag="reported" at={0} />
      <Texture t={t} />
    </DisasterLookProvider>
  );
};
export default Inquiry;
