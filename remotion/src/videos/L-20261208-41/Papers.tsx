// Papers (documents on the drafting sheet, drawn as our own case-file cards: the report's findings in our words, never
// a facsimile of the originals):
//   plans   — the foundation drawing: the riprap note with two readings, the stones drawn high, a red gap at the base;
//   consult — the consultants' inspection file for the Thruway Authority, piers two and three ringed: riprap missing;
//   deleted — the repair contract, its riprap item struck out and stamped DELETED;
//   state   — the second file, for the state's transport department: scour circled at the same two piers.
// Each mode's steps land on the beat's moments in order; the year comes from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { ANTON, figOf, LINE, momentList, MONO, PINK, ramp, RED, Screen, sm, Stamp } from "./ui";

const PIERS = ["ONE", "TWO", "THREE", "FOUR"];

/** Four piers in a row, as a sketch: `ring` names the piers ringed red, `k` how far the rings have drawn. */
const PierSketch: React.FC<{ x: number; y: number; k: number; ring?: number[]; gaps?: boolean }> = ({ x, y, k, ring = [1, 2], gaps }) => (
  <g transform={`translate(${x} ${y})`}>
    <line x1={-40} y1={0} x2={1040} y2={0} stroke={PINK} strokeWidth={5} />
    {PIERS.map((n, i) => {
      const cx = 120 + i * 260;
      const red = ring.includes(i);
      return (
        <g key={n}>
          <rect x={cx - 22} y={0} width={44} height={150} fill="#d7dade" stroke={PINK} strokeWidth={3} />
          <rect x={cx - 80} y={150} width={160} height={30} fill="#d7dade" stroke={PINK} strokeWidth={3} />
          {Array.from({ length: 8 }, (_, j) => (gaps && red && j % 3 !== 0 ? null : <circle key={j} cx={cx - 100 + j * 28} cy={190} r={11} fill="#9aa0a6" stroke={PINK} strokeWidth={2} />))}
          <text x={cx} y={250} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={34} fill={PINK}>{`PIER ${n}`}</text>
          {red && k > 0 && <ellipse cx={cx} cy={180} rx={120} ry={60} fill="none" stroke={RED} strokeWidth={8} strokeDasharray={`${760 * k} 800`} />}
        </g>
      );
    })}
  </g>
);

const Card: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; rot?: number; children: React.ReactNode }> = ({ t, at, x, y, w, h, rot = -1.5, children }) => {
  const k = sm((t - at) / 12);
  return (
    <g transform={`translate(${x + (1 - k) * 200} ${y}) rotate(${rot})`} opacity={k}>
      <rect x={8} y={10} width={w} height={h} fill="#000000" opacity={0.12} />
      <rect x={0} y={0} width={w} height={h} fill="#fbfbf8" stroke={PINK} strokeWidth={3} />
      {children}
    </g>
  );
};

const Papers: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const P = p.beat.params as { mode?: string; chapter?: string };
  const mode = P.mode ?? "plans";
  const ms = momentList(p, m.at, m.end);
  const at = (i: number) => ms[Math.min(i, ms.length - 1)] ?? 24;
  const r = (i: number, len = 14) => ramp(t, at(i), len);
  const year = figOf(p, "year");
  const head = (txt: string, sub: string) => (
    <g>
      <rect x={0} y={0} width={1500} height={90} fill={PINK} />
      <text x={36} y={60} fontFamily={MONO} fontWeight={700} fontSize={40} fill="#ffffff" letterSpacing={3}>{txt}</text>
      <text x={36} y={140} fontFamily={MONO} fontWeight={700} fontSize={32} fill={LINE}>{sub}</text>
    </g>
  );

  if (mode === "plans") {
    return (
      <Screen t={t} zoom={1 + 0.05 * r(4, 30)} cx={960} cy={560} title={P.chapter ? `${P.chapter} · THE PLANS` : "THE PLANS"} tag="reported">
        <Card t={t} at={-12} x={210} y={170} w={1500} h={760}>
          {head("FOUNDATION · PIER FOOTING", "PLANS AND SPECIFICATIONS")}
          <g opacity={r(1)}>
            <rect x={560} y={240} width={120} height={300} fill="#d7dade" stroke={PINK} strokeWidth={4} />
            <rect x={420} y={540} width={400} height={60} fill="#d7dade" stroke={PINK} strokeWidth={4} />
            <line x1={200} y1={600} x2={1300} y2={600} stroke={PINK} strokeWidth={3} strokeDasharray="14 10" />
          </g>
          {Array.from({ length: 12 }, (_, i) => {
            const side = i < 6 ? -1 : 1, j = i % 6;
            return <circle key={i} cx={620 + side * (240 + (j % 3) * 40)} cy={520 - Math.floor(j / 3) * 34} r={18} fill="#9aa0a6" stroke={PINK} strokeWidth={2.5} opacity={r(3, 10)} />;
          })}
          <g opacity={r(2, 10)}>
            <rect x={960} y={250} width={480} height={90} fill="#ffffff" stroke={LINE} strokeWidth={4} />
            <text x={990} y={308} fontFamily={MONO} fontWeight={700} fontSize={38} fill={PINK}>RIPRAP · HOW DEEP?</text>
            <path d="M 1000 340 L 820 500" stroke={RED} strokeWidth={6} fill="none" strokeDasharray={`${300 * r(2, 16)} 400`} />
            <path d="M 1200 340 L 840 590" stroke={LINE} strokeWidth={6} fill="none" strokeDasharray={`${500 * r(2, 20)} 600`} />
            <text x={1100} y={420} fontFamily={MONO} fontWeight={700} fontSize={34} fill={RED}>AMBIGUOUS · NTSB</text>
          </g>
          {r(4) > 0 && <Alive x={620} y={580} hit={at(4)}><g opacity={r(4, 8)}>
            {[-1, 1].map((s) => <rect key={s} x={620 + s * 200 - 14} y={540} width={28} height={60} fill={RED} />)}
            <text x={620} y={680} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={36} fill={RED}>NEVER PLACED DOWN TO HERE</text>
          </g></Alive>}
        </Card>
      </Screen>
    );
  }
  if (mode === "consult" || mode === "state") {
    const consult = mode === "consult";
    const o = consult ? 2 : 0; // the consult beat opens on two extra words ("notice", "Yes")
    const q = (i: number, len = 14) => r(i + o, len), aq = (i: number) => at(i + o);
    return (
      <Screen t={t} zoom={1 + 0.05 * q(3, 30)} cx={960} cy={560} title={consult ? "THE FIRST WARNING" : "THE SECOND WARNING"} tag="reported">
        {!consult && <Card t={t} at={-40} x={150} y={130} w={1500} h={760} rot={-4}>{head("BRIDGE INSPECTION", `FOR THE THRUWAY AUTHORITY`)}</Card>}
        <Card t={t} at={consult ? -12 : Math.min(at(0) - 6, 10)} x={consult ? 210 : 260} y={consult ? 160 : 200} w={1500} h={760} rot={consult ? -1.5 : 1.5}>
          {head(consult ? "BRIDGE INSPECTION · CONSULTANTS" : "BRIDGE INSPECTION · CONSULTANT", consult ? `FOR THE THRUWAY AUTHORITY · ${year}` : `FOR THE STATE DEPARTMENT OF TRANSPORTATION · ${year}`)}
          <g opacity={q(1, 10)}><rect x={36} y={170} width={520} height={10} fill={LINE} opacity={0.6} /></g>
          <g opacity={q(2, 10)}><PierSketch x={230} y={260} k={sm((t - aq(3)) / 16)} ring={[1, 2]} gaps={consult} /></g>
          {consult && q(3) > 0 && <text x={750} y={650} textAnchor="middle" fontFamily={ANTON} fontSize={72} fill={RED} opacity={q(3, 8)}>RIPRAP MISSING</text>}
          {!consult && q(2) > 0 && <g opacity={q(2, 8)}>
            <text x={750} y={660} textAnchor="middle" fontFamily={ANTON} fontSize={80} fill={PINK}>SCOUR</text>
            <ellipse cx={750} cy={634} rx={170} ry={70} fill="none" stroke={RED} strokeWidth={8} strokeDasharray={`${900 * sm((t - aq(2)) / 14)} 1000`} />
          </g>}
          {consult && t >= at(0) && <g opacity={1 - r(1, 10)}><text x={1300} y={300} textAnchor="middle" fontFamily={ANTON} fontSize={200} fill={RED} opacity={r(0, 8)}>?</text></g>}
          {consult && t >= at(1) && <g opacity={r(1, 8) * (1 - q(2, 10))}><text x={1300} y={300} textAnchor="middle" fontFamily={ANTON} fontSize={160} fill={LINE}>YES</text></g>}
        </Card>
      </Screen>
    );
  }
  // deleted
  const strike = sm((t - at(1)) / 10);
  const grey = sm((t - at(3)) / 14);
  return (
    <Screen t={t} zoom={1 + 0.06 * r(1, 30)} cx={960} cy={560} title="THE REPAIR CONTRACT" tag="reported">
      <Card t={t} at={-12} x={210} y={160} w={1500} h={760}>
        {head("BRIDGE REHABILITATION · CONTRACT", "FOR THE THRUWAY AUTHORITY")}
        {[0, 1, 3].map((i) => <rect key={i} x={70} y={230 + i * 120} width={900 - i * 90} height={26} fill="#c4c8cd" />)}
        <g opacity={1 - 0.55 * grey}>
          <rect x={60} y={440} width={1360} height={100} fill="#fff3d6" stroke="#ffb23e" strokeWidth={4} />
          <text x={90} y={506} fontFamily={MONO} fontWeight={700} fontSize={46} fill={PINK}>ITEM · RIPRAP · HEAVIER STONE</text>
          <line x1={70} y1={490} x2={70 + 1340 * strike} y2={490} stroke={RED} strokeWidth={12} />
        </g>
        {t >= at(2) && <Stamp x={1120} y={680} t={t} at={at(2)} text="DELETED" size={96} />}
      </Card>
    </Screen>
  );
};

export default Papers;
