// Rules (flat, on the map table): who could have seen it coming. Modes: osha (OSHA's list of highly hazardous
// chemicals, a gap where ammonium nitrate should be), oldrule (OSHA's older storage rule and the dealers who didn't
// know it), state (Texas judging the plant exempt), form (the chemical report it filed and the empty drill log),
// guide (three firefighting guides disagreeing; a line of past blasts that stops short of a small station), orders
// (two of the CSB's recommendations written in), usmap (sites storing the fertilizer across the US: dots illustrative),
// txmap (Texas sites near schools, hospitals and nursing homes: positions illustrative).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { AMBER, ANTON, ChapterCard, clamp, DIM, figOf, hrnd, INK, momentList, MONO, PLine, PText, ramp, RED, Screen, sm, Stamp } from "./ui";
import { TexasShape, txp } from "./Salt";

type At = (i: number) => number;
const SKYB = "#7fd1ff", PAPER = "#efe6cf", PINK = "#3b2e1c";

const Rules: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const P = p.beat.params as { mode?: string; chapter?: string };
  const mode = P.mode ?? "osha";
  const ms = momentList(p, m.at, m.end);
  const at: At = (i) => ms[i] ?? 1e9;
  const fig = (n: string) => figOf(p, n);
  const zoom = 1 + 0.05 * sm(t / Math.max(1, m.end)) + (mode === "txmap" ? 0.12 * ramp(t, at(0) - 10, 40) : 0);
  const cx = mode === "txmap" ? 900 : 960, cy = mode === "txmap" ? 560 : 540;
  const tag = mode === "usmap" ? "dots illustrative" : mode === "txmap" ? "positions illustrative" : "as reported";
  return (
    <Screen t={t} zoom={zoom} cx={cx} cy={cy} title={TITLE[mode] ?? "CASE TABLE"} tag={tag}
      html={<>{P.chapter && <ChapterCard t={t} text={P.chapter} top={110} />}<SourceLine p={p} y={980} /></>}>
      {mode === "osha" && <Osha t={t} at={at} />}
      {mode === "oldrule" && <OldRule t={t} at={at} />}
      {mode === "state" && <State t={t} at={at} />}
      {mode === "form" && <Form t={t} at={at} />}
      {mode === "guide" && <Guide t={t} at={at} />}
      {mode === "orders" && <Orders t={t} at={at} />}
      {mode === "usmap" && <UsMap t={t} at={at} sites={fig("sites")} />}
      {mode === "txmap" && <TxMap t={t} at={at} n={fig("tx")} />}
    </Screen>
  );
};

const TITLE: Record<string, string> = {
  osha: "OSHA · HIGHLY HAZARDOUS CHEMICALS", oldrule: "OSHA · STORAGE RULE", state: "TEXAS · COMMUNITY RIGHT-TO-KNOW", form: "THE PLANT'S CHEMICAL REPORT",
  guide: "FIREFIGHTING GUIDANCE", orders: "CSB RECOMMENDATIONS", usmap: "SITES STORING THIS FERTILIZER", txmap: "TEXAS · NEAR SCHOOLS AND CARE HOMES",
};

/** a folder sliding onto the table */
const Folder: React.FC<{ x: number; y: number; w: number; h: number; k: number; label: string; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, k, label, color = "#c9a56b", children }) => (
  <g transform={`translate(${x + (1 - k) * -300} ${y}) rotate(${-2 + 2 * k})`} opacity={k}>
    <rect x={0} y={-50} width={260} height={60} rx={10} fill={color} />
    <rect x={0} y={0} width={w} height={h} rx={10} fill={color} stroke="#5a4526" strokeWidth={4} />
    <rect x={20} y={20} width={w - 40} height={h - 40} rx={6} fill={PAPER} />
    <text x={24} y={-10} fontFamily={MONO} fontWeight={700} fontSize={34} fill={PINK}>{label}</text>
    {children}
  </g>
);

const Osha: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const k = ramp(t, at(0) - 8, 16);
  const NAMES = ["ACETALDEHYDE", "AMMONIA, ANHYDROUS", "CHLORINE", "HYDROGEN FLUORIDE", "", "NITRIC ACID", "PHOSGENE"];
  return (
    <g>
      <Folder x={300} y={210} w={900} h={700} k={k} label="OSHA · PSM LIST">
        {NAMES.map((n, i) => {
          const kk = ramp(t, at(1) + i * 4, 8);
          const y = 100 + i * 82;
          if (!n) return (
            <Alive key={i} x={450} y={y} hit={at(3)} ring={RED} ringR={120}><g opacity={ramp(t, at(3) - 4, 8)}>
              <rect x={50} y={y - 46} width={800} height={64} rx={6} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="16 12" />
              <text x={80} y={y} fontFamily={MONO} fontWeight={700} fontSize={40} fill={RED}>AMMONIUM NITRATE · NOT ON IT</text>
            </g></Alive>
          );
          return (
            <g key={i} opacity={kk}>
              <text x={80} y={y} fontFamily={MONO} fontWeight={700} fontSize={40} fill={PINK}>{n}</text>
              {ramp(t, at(2) + i * 3, 6) > 0 && <path d={`M 780 ${y - 14} l 16 18 l 30 -40`} stroke="#2e7d3a" strokeWidth={8} fill="none" strokeLinecap="round" />}
            </g>
          );
        })}
      </Folder>
      <Stamp x={1520} y={560} t={t} at={at(4)} text="LEFT OFF · BY MISTAKE" size={58} />
    </g>
  );
};

const OldRule: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const open = ramp(t, at(0) - 6, 20);
  const sec = ramp(t, at(1), 14);
  return (
    <g>
      {/* the rule book opening */}
      <g transform="translate(260 260)">
        <rect x={0} y={0} width={360 + 360 * open} height={460} rx={12} fill="#3b4a6b" stroke="#c9d3e8" strokeWidth={4} />
        <rect x={20} y={20} width={320 + 340 * open} height={420} rx={8} fill={PAPER} opacity={open} />
        {open > 0.5 && Array.from({ length: 8 }, (_, i) => <rect key={i} x={50} y={60 + i * 44} width={i === 3 || i === 4 ? 560 : 300 + (i * 53) % 260} height={16} rx={6} fill={i === 3 || i === 4 ? (sec > 0 ? AMBER : "#bdb3a0") : "#bdb3a0"} opacity={i === 3 || i === 4 ? 0.4 + 0.6 * sec : 0.8} />)}
        <text x={30} y={-20} fontFamily={MONO} fontWeight={700} fontSize={38} fill={INK}>OLDER RULE · STORAGE</text>
      </g>
      {/* the dealers' pins: most grey (didn't know), one lit */}
      {Array.from({ length: 18 }, (_, i) => {
        const x = 1100 + (i % 6) * 120, y = 360 + Math.floor(i / 6) * 150;
        const k = ramp(t, at(2) + i * 1.5, 8);
        const west = i === 8;
        const lit = west ? ramp(t, at(3), 10) : 0;
        return (
          <Alive key={i} x={x} y={y} hit={west ? at(3) : undefined} ring={AMBER} ringR={60}>
            <g opacity={k}>
              <path d={`M ${x} ${y + 40} l -26 -50 a 30 30 0 1 1 52 0 z`} fill={lit > 0 ? AMBER : "#5f665c"} stroke="#0d130f" strokeWidth={4} />
              <circle cx={x} cy={y - 18} r={10} fill="#0d130f" />
            </g>
          </Alive>
        );
      })}
      <PText x={1090} y={830} t={t} at={at(2)} text="FERTILIZER DEALERS" size={44} color={DIM} glow={false} />
      <PText x={1090} y={890} t={t} at={at(3)} text="FEW KNEW IT APPLIED" size={44} color={AMBER} glow={false} />
    </g>
  );
};

const State: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const k = ramp(t, at(0) - 8, 16);
  const map = ramp(t, at(2), 20);
  return (
    <g>
      <Folder x={220} y={220} w={720} h={600} k={k} label="TEXAS · STATE FILE" color="#b8865a">
        <text x={60} y={110} fontFamily={MONO} fontWeight={700} fontSize={38} fill={PINK}>WEST FERTILIZER CO.</text>
        <text x={60} y={170} fontFamily={MONO} fontWeight={700} fontSize={34} fill={PINK}>FARM-SUPPLY SITE</text>
        <rect x={60} y={210} width={600} height={14} rx={6} fill="#bdb3a0" />
        <rect x={60} y={250} width={480} height={14} rx={6} fill="#bdb3a0" />
      </Folder>
      <Stamp x={580} y={700} t={t} at={at(1)} text="EXEMPT" size={86} rot={-10} />
      {/* the community map with the plant greyed out */}
      {map > 0 && <g opacity={map}>
        <rect x={1080} y={250} width={640} height={540} rx={12} fill="#24301f" stroke={INK} strokeOpacity={0.4} strokeWidth={4} />
        {Array.from({ length: 30 }, (_, i) => <rect key={i} x={1110 + (i % 6) * 100} y={300 + Math.floor(i / 6) * 90} width={70} height={50} rx={6} fill={i === 2 ? "#5f665c" : "#c8b48a"} opacity={i === 2 ? 0.6 : 0.85} />)}
        <Alive x={1345} y={325} hit={at(3)} ring={RED} ringR={70}><rect x={1300} y={290} width={90} height={70} rx={6} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="10 8" /></Alive>
        <text x={1110} y={840} fontFamily={MONO} fontWeight={700} fontSize={38} fill={INK}>COMMUNITY · NOT TOLD</text>
      </g>}
    </g>
  );
};

const Form: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const k = ramp(t, at(0) - 8, 16);
  const hi = ramp(t, at(1), 14);
  const log = ramp(t, at(3) - 6, 16);
  return (
    <g>
      <Folder x={180} y={200} w={760} h={660} k={k} label="STATE CHEMICAL REPORT" color="#c9a56b">
        {["ANHYDROUS AMMONIA", "AMMONIUM NITRATE", "POTASH", "AMMONIUM SULFATE"].map((n, i) => (
          <g key={n}>
            {i === 1 && <rect x={46} y={70 + i * 90} width={660 * hi} height={60} rx={6} fill="#ffe36b" opacity={0.8} />}
            <text x={60} y={112 + i * 90} fontFamily={MONO} fontWeight={700} fontSize={40} fill={PINK}>{n}</text>
          </g>
        ))}
        {ramp(t, at(2), 10) > 0 && <text x={60} y={560} fontFamily={MONO} fontWeight={700} fontSize={36} fill={PINK} opacity={ramp(t, at(2), 10)}>FILED THE YEAR BEFORE</text>}
      </Folder>
      {log > 0 && <g opacity={log} transform={`translate(${1060} ${220 + (1 - log) * 40})`}>
        <rect x={0} y={0} width={680} height={620} rx={10} fill="#2b3a52" stroke="#c9d3e8" strokeWidth={4} />
        <text x={30} y={60} fontFamily={MONO} fontWeight={700} fontSize={38} fill={INK}>FIRE DEPT · DRILL LOG</text>
        {Array.from({ length: 5 }, (_, i) => <line key={i} x1={30} y1={130 + i * 90} x2={650} y2={130 + i * 90} stroke="#c9d3e8" strokeOpacity={0.4} strokeWidth={3} />)}
        <Alive x={340} y={300} hit={at(4)} ring={RED} ringR={120}>
          <rect x={24} y={240} width={630} height={84} rx={6} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="14 10" opacity={ramp(t, at(4), 8)} />
          <text x={40} y={296} fontFamily={MONO} fontWeight={700} fontSize={40} fill={RED} opacity={ramp(t, at(4), 8)}>AT THE PLANT · NONE</text>
        </Alive>
      </g>}
    </g>
  );
};

const Guide: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const books = ["GUIDE A", "GUIDE B", "GUIDE C"];
  const advice = ["FIGHT IT", "FLOOD IT", "PULL BACK"];
  const line = ramp(t, at(2), 40);
  return (
    <g>
      {books.map((b, i) => {
        const k = ramp(t, at(0) + i * 5, 12);
        const x = 220 + i * 420;
        return (
          <g key={b} opacity={k} transform={`translate(${x} ${200 + (1 - k) * 30})`}>
            <rect x={0} y={0} width={360} height={300} rx={10} fill={PAPER} stroke="#5a4526" strokeWidth={4} />
            <text x={24} y={60} fontFamily={MONO} fontWeight={700} fontSize={38} fill={PINK}>{b}</text>
            <Alive x={180} y={180} hit={at(1) + i * 4} ring={AMBER} ringR={90}><g opacity={ramp(t, at(1) + i * 4, 8)}>
              <rect x={20} y={140} width={320} height={70} rx={8} fill="#2b2216" />
              <text x={40} y={190} fontFamily={MONO} fontWeight={700} fontSize={40} fill={AMBER}>{advice[i]}</text>
            </g></Alive>
          </g>
        );
      })}
      {/* the line of earlier ammonium nitrate blasts, stopping short of a small station */}
      <PLine x1={220} y1={700} x2={1500} y2={700} k={line} color={SKYB} w={8} />
      {[260, 520, 780, 1040, 1300].map((x, i) => ramp(t, at(4) - 12 + i * 4, 8) > 0 ? <g key={x} opacity={ramp(t, at(4) - 12 + i * 4, 8)}><circle cx={x} cy={700} r={22} fill={RED} /><circle cx={x} cy={700} r={36} fill="none" stroke={RED} strokeWidth={4} /></g> : null)}
      <text x={220} y={780} fontFamily={MONO} fontWeight={700} fontSize={40} fill={SKYB} opacity={line}>EARLIER BLASTS · LESSONS</text>
      <Alive x={1700} y={680} hit={at(3)} ring={RED} ringR={80}><g opacity={ramp(t, at(3) - 10, 10)}>
        <rect x={1620} y={640} width={160} height={110} rx={6} fill="#b4513f" />
        <path d="M 1610 650 L 1700 590 L 1790 650 Z" fill="#4a4744" />
        <rect x={1650} y={680} width={100} height={70} fill="#e9e6de" />
        <text x={1560} y={810} fontFamily={MONO} fontWeight={700} fontSize={36} fill={INK}>VOLUNTEER DEPT</text>
      </g></Alive>
      {t > Math.min(at(3), at(5)) && <g opacity={ramp(t, Math.min(at(3), at(5)), 8)}><line x1={1510} y1={680} x2={1590} y2={720} stroke={RED} strokeWidth={8} /><line x1={1510} y1={720} x2={1590} y2={680} stroke={RED} strokeWidth={8} /></g>}
    </g>
  );
};

const Orders: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const k = ramp(t, at(0) - 8, 16);
  const write = clamp((t - at(1)) / 30);
  const book = ramp(t, at(2), 16);
  const line = "AMMONIUM NITRATE";
  return (
    <g>
      <Folder x={180} y={220} w={780} h={600} k={k} label="EPA · RISK RULE LIST" color="#8fb3c9">
        {["ANHYDROUS AMMONIA", "CHLORINE", "PROPANE"].map((n, i) => <text key={n} x={60} y={120 + i * 90} fontFamily={MONO} fontWeight={700} fontSize={40} fill={PINK}>{n}</text>)}
        <Alive x={300} y={390} hit={at(1)} ring={AMBER} ringR={100}><text x={60} y={400} fontFamily={MONO} fontWeight={700} fontSize={40} fill="#1f6fd1">{line.slice(0, Math.floor(line.length * write))}</text></Alive>
        <PLine x1={60} y1={420} x2={60 + 520 * write} y2={420} k={write} color="#1f6fd1" w={4} />
        <text x={60} y={520} fontFamily={MONO} fontWeight={700} fontSize={32} fill={PINK} opacity={write}>CSB · RECOMMENDED</text>
      </Folder>
      {book > 0 && <g opacity={book} transform={`translate(${1080} ${260})`}>
        <rect x={0} y={0} width={600} height={460} rx={12} fill="#3b4a6b" stroke="#c9d3e8" strokeWidth={4} />
        <rect x={20} y={20} width={560} height={420} rx={8} fill={PAPER} />
        <text x={40} y={90} fontFamily={MONO} fontWeight={700} fontSize={38} fill={PINK}>OSHA · STORAGE RULE</text>
        {Array.from({ length: 5 }, (_, i) => <rect key={i} x={40} y={130 + i * 50} width={300 + (i * 71) % 200} height={16} rx={6} fill="#bdb3a0" />)}
      </g>}
      <Stamp x={1400} y={760} t={t} at={at(3)} text="CLEAR · ENFORCED" color={AMBER} size={60} />
    </g>
  );
};

// the contiguous US (simplified) in map pixels
const US: [number, number][] = [[-124.6, 48.4], [-123, 49], [-95, 49], [-89.5, 48], [-84.5, 46.5], [-82.5, 45.3], [-82.4, 43], [-79, 43.4], [-76.5, 44.2], [-75, 45], [-71.5, 45], [-69.2, 47.4], [-67, 45], [-70.7, 43],
  [-70, 41.7], [-74, 40.5], [-75.5, 38.5], [-76, 36.9], [-75.5, 35.2], [-78, 33.9], [-81, 31.5], [-80.2, 27], [-80.4, 25.2], [-81.8, 26.1], [-82.8, 28], [-84.3, 30], [-86.5, 30.4], [-89.5, 30.2], [-89.6, 29.2],
  [-91, 29.3], [-93.8, 29.7], [-97.2, 27.6], [-97.4, 26], [-99.5, 27.5], [-101, 29.4], [-103.2, 29], [-104.5, 29.6], [-106.6, 31.8], [-111, 31.33], [-114.8, 32.5], [-117.1, 32.5], [-118.5, 34], [-120.6, 34.6],
  [-122.5, 37.5], [-124, 40.3], [-124.4, 42.5], [-124.6, 48.4]];
const usp = (lon: number, lat: number): [number, number] => [(lon + 126) * 27 + 180, (50 - lat) * 33 + 170];
function inPoly(x: number, y: number, poly: [number, number][]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!, [xj, yj] = poly[j]!;
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

const UsMap: React.FC<{ t: number; at: At; sites: string }> = ({ t, at, sites }) => {
  const k = ramp(t, at(0) - 10, 30);
  const d = US.map(([lo, la], i) => { const [x, y] = usp(lo, la); return `${i ? "L" : "M"} ${x} ${y}`; }).join(" ") + " Z";
  const westP = usp(-97.09, 31.8);
  const dots: [number, number][] = [];
  for (let i = 0; dots.length < 260 && i < 4000; i++) {
    // weighted to the Southeast and the Midwest, where the report says this fertilizer is most used
    const lon = -104 + 30 * Math.pow(hrnd("ul", i), 0.8), lat = 28 + 16 * hrnd("ua", i);
    if (!inPoly(lon, lat, US)) continue;
    if (Math.abs(lon + 97.09) < 0.6 && Math.abs(lat - 31.8) < 0.6) continue;
    dots.push(usp(lon, lat));
  }
  return (
    <g>
      <path d={d} fill="#2c3a2f" stroke="#ffe7a3" strokeWidth={5} strokeDasharray={`${9000 * k} 9000`} />
      <Alive x={westP[0]} y={westP[1]} hit={at(1)} ring={RED} ringR={50}><circle cx={westP[0]} cy={westP[1]} r={14} fill={RED} opacity={1 - ramp(t, at(1) + 10, 20) * 0.85} /></Alive>
      {dots.map(([x, y], i) => ramp(t, at(2) + (i / dots.length) * 40, 6) > 0 ? <circle key={i} cx={x} cy={y} r={7} fill={AMBER} opacity={0.85 * ramp(t, at(2) + (i / dots.length) * 40, 6)} /> : null)}
      {t >= at(3) - 4 && <g opacity={ramp(t, at(3) - 4, 8)}>
        <rect x={1340} y={760} width={420} height={190} rx={10} fill="rgba(12,18,14,0.9)" stroke={AMBER} strokeWidth={4} />
        <text x={1370} y={870} fontFamily={ANTON} fontSize={110} fill={AMBER}>{countText(sites, sm((t - at(3) + 4) / 20))}+</text>
        <text x={1370} y={930} fontFamily={MONO} fontWeight={700} fontSize={36} fill={INK}>SITES</text>
      </g>}
    </g>
  );
};

const TxMap: React.FC<{ t: number; at: At; n: string }> = ({ t, at, n }) => {
  const count = Math.round(parseFloat(n) || 0);
  const pts: [number, number][] = [];
  for (let i = 0; pts.length < count && i < 2000; i++) {
    const lon = -100 + 6 * hrnd("tl", i), lat = 28.6 + 5 * hrnd("ta", i);
    pts.push(txp(lon, lat));
  }
  return (
    <g>
      <TexasShape k={1} />
      {pts.map(([x, y], i) => {
        const pk = ramp(t, at(1) + i * 2, 8), rk = ramp(t, at(2) + i * 2, 12);
        return (
          <g key={i} opacity={pk}>
            {rk > 0 && <circle cx={x} cy={y} r={34 * rk} fill="none" stroke={RED} strokeWidth={4} opacity={0.8} />}
            <circle cx={x} cy={y} r={9} fill={AMBER} />
          </g>
        );
      })}
      {t >= at(3) - 4 && <g opacity={ramp(t, at(3) - 4, 8)}>
        <rect x={1240} y={560} width={500} height={220} rx={10} fill="rgba(12,18,14,0.9)" stroke={RED} strokeWidth={4} />
        <text x={1270} y={690} fontFamily={ANTON} fontSize={120} fill={RED}>{countText(n, sm((t - at(3) + 4) / 20))}</text>
        <text x={1270} y={750} fontFamily={MONO} fontWeight={700} fontSize={32} fill={INK}>WITHIN HALF A MILE</text>
      </g>}
      {void PLine}
    </g>
  );
};

export default Rules;
