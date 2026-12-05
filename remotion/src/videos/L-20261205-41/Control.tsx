// Control (flat, on the rain-streaked case board): route control's schematic of Scotland's railway and the line around
// Carmont. Modes: coast (the line along the east coast), scotland (overnight closures), open (the one route still
// running), dundee (the express cut short), four (the blockages reported by nine), return (the wait and the route back),
// phone (the signaller's word as text), rule (no slow-speed rule), pressure (the control room under load), tool (the
// weather service nobody used), risk (the high-risk list), limits (rainfall limits that now slow trains).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { MissionClock, WaterLevel } from "../../disaster/index";
import { Alive, ClockCtx } from "../../flat/life";
import { AMBER, ANTON, BLUE, ChapterCard, clamp, DIM, figOf, INK, momentList, MONO, num, PArrow, PLine, PText, ramp, RED, Screen, sm, Stamp } from "./ui";

type Pt = [number, number];
const ST: Record<string, Pt> = {
  Inverness: [430, 190], Aberdeen: [1250, 300], Newtonhill: [1236, 362], Stonehaven: [1214, 420], Carmont: [1170, 484], Ironies: [1150, 512],
  Laurencekirk: [1080, 600], Montrose: [1110, 668], Arbroath: [1030, 760], Dundee: [900, 830], Perth: [720, 820], Glasgow: [330, 905], Edinburgh: [660, 965],
};
const COAST = "M 1500 -100 L 1460 120 L 1330 250 L 1290 300 L 1262 380 L 1236 460 L 1190 560 L 1150 640 L 1140 700 L 1080 780 L 990 820 L 960 860 L 1000 900 L 900 960 L 800 1010 L 760 1200 L 2200 1200 L 2200 -100 Z";
const LINES: { id: string; pts: string[] }[] = [
  { id: "north", pts: ["Inverness", "Aberdeen"] },
  { id: "coast", pts: ["Aberdeen", "Newtonhill", "Stonehaven", "Carmont", "Ironies", "Laurencekirk", "Montrose", "Arbroath", "Dundee"] },
  { id: "perth", pts: ["Dundee", "Perth", "Glasgow"] },
  { id: "fife", pts: ["Dundee", "Edinburgh"] },
  { id: "belt", pts: ["Glasgow", "Edinburgh"] },
  { id: "highland", pts: ["Inverness", "Perth"] },
];
const path = (pts: string[]) => pts.map((n, i) => `${i ? "L" : "M"} ${ST[n]![0]} ${ST[n]![1]}`).join(" ");
const len = (pts: string[]) => pts.slice(1).reduce((s, n, i) => s + Math.hypot(ST[n]![0] - ST[pts[i]!]![0], ST[n]![1] - ST[pts[i]!]![1]), 0);

type Params = { mode?: string; chapter?: string; clock?: { at: string; from: number; rate?: number }; gauge?: { at: string; fig: string; limit?: boolean } };

const Control: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const P = p.beat.params as Params;
  const mode = P.mode ?? "coast";
  const ms = momentList(p, m.at, m.end);
  const at = (i: number) => ms[i] ?? 1e9;
  const k = (i: number, l = 12) => ramp(t, at(i), l);
  const fig = (n: string) => figOf(p, n);
  const local = ["four", "return", "dundee"].includes(mode);
  // the camera: the whole country, or pushed in on the coast around Carmont
  const zoom = mode === "coast" ? 1 + 0.9 * sm((t - at(3) + 10) / 40) : mode === "open" ? 1 + 0.5 * k(3, 30) : local ? 2.1 + 0.08 * (t / Math.max(1, m.end)) : mode === "risk" ? 1.15 : 1 + 0.04 * (t / Math.max(1, m.end));
  const cx = mode === "coast" || local || mode === "open" ? 1120 : mode === "phone" || mode === "rule" || mode === "tool" ? 960 : 900, cy = mode === "coast" || local || mode === "open" ? 520 : 560;
  const ck = P.clock;
  const ckS = ck ? ck.from + Math.max(0, t - m.at(ck.at, 0)) / 30 * (ck.rate ?? 1) : 0;
  const lit = (id: string) => (mode === "open" ? (id === "north" || id === "coast") : mode === "coast" ? id === "coast" : false);
  const dark = mode === "scotland" || mode === "open";
  const showMap = !["phone", "rule", "tool"].includes(mode);
  const s = 1 / Math.min(1.3, zoom);   // keep marks and text a constant size on screen (the board caps its zoom at 1.3)

  const pin = (name: string, kk: number, color = AMBER, label = true, dx = 26, hit?: number) => kk <= 0 ? null : (
    <Alive key={name} x={ST[name]![0]} y={ST[name]![1]} hit={hit} idle={0.4} ring={hit !== undefined ? color : false} ringR={30 * s}><g opacity={kk}>
      <circle cx={ST[name]![0]} cy={ST[name]![1]} r={14 * s * (0.6 + 0.4 * kk)} fill={color} stroke="#ffffff" strokeWidth={4 * s} />
      {label && <text x={ST[name]![0] + dx * s} y={ST[name]![1] + 14 * s} fontFamily={MONO} fontWeight={700} fontSize={40 * s} fill={INK} style={{ paintOrder: "stroke" }} stroke="#1c232a" strokeWidth={8 * s}>{name === "Ironies" ? "IRONIES BRIDGE" : name.toUpperCase()}</text>}
    </g></Alive>
  );

  return (
    <Screen t={t} zoom={zoom} cx={cx} cy={cy} title={TITLES[mode] ?? "ROUTE CONTROL"} tag={mode === "phone" ? "as reported" : mode === "limits" ? "general principle" : undefined}
      html={
        <>
          {P.chapter && <ChapterCard t={t} text={P.chapter} top={110} />}
          {(ck || P.gauge) && (
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              {ck && <g opacity={ramp(t, m.at(ck.at, 0) - 6, 8)}><MissionClock x={1420} y={170} size={420} seconds={ckS} label="local time" t={t} /></g>}
              {P.gauge && <g opacity={ramp(t, m.at(P.gauge.at, 0) - 6, 8)}><WaterLevel x={1540} y={mode === "rule" ? 200 : 260} size={430} value={num(fig(P.gauge.fig)) * (P.gauge.limit ? sm((t - m.at(P.gauge.at, 0)) / 70) : 1)} max={60} unit="" danger={P.gauge.limit ? num(fig(P.gauge.fig)) * 0.55 : undefined} label="rain gauge" t={t} /><text x={1540} y={(mode === "rule" ? 200 : 260) + 480} fontFamily={MONO} fontWeight={700} fontSize={34} fill="#f2f4f5">MM OF RAIN</text></g>}
            </svg>
          )}
          {mode === "four" && (
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><ClockCtx.Provider value={{ t, fps: 30 }}>
              <Alive x={380} y={730} hit={at(3)} idle={0.3}><g transform="translate(150 640)" opacity={k(3)}>
                <rect x={0} y={0} width={470} height={190} rx={12} fill="rgba(20,26,32,0.92)" stroke={RED} strokeWidth={4} />
                <text x={28} y={60} fontFamily={MONO} fontWeight={700} fontSize={36} fill={DIM}>BLOCKAGES REPORTED</text>
                <text x={28} y={160} fontFamily={ANTON} fontSize={96} fill={RED}>{fig("four")}</text>
              </g></Alive>
            </ClockCtx.Provider></svg>
          )}
          {mode === "return" && (
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <g transform="translate(150 660)">
                <text x={0} y={0} fontFamily={MONO} fontWeight={700} fontSize={36} fill={DIM} opacity={k(1)}>STOPPED · WAITING</text>
                <rect x={0} y={24} width={620} height={46} rx={8} fill="rgba(20,26,32,0.9)" stroke={DIM} strokeWidth={3} opacity={k(1)} />
                <rect x={6} y={30} width={608 * k(1, 50)} height={34} rx={6} fill={AMBER} opacity={0.9} />
                <text x={0} y={130} fontFamily={MONO} fontWeight={700} fontSize={44} fill="#3dff7a" opacity={k(2)}>CLEARED · BACK NORTH</text>
              </g>
            </svg>
          )}
          {mode === "limits" && t >= at(4) && <div style={{ position: "absolute", left: 150, top: 150, fontFamily: MONO, fontWeight: 700, fontSize: 40, color: AMBER, background: "rgba(20,26,32,0.9)", padding: "8px 18px", borderLeft: `6px solid ${AMBER}`, opacity: ramp(t, at(4), 8) }}>RAIN OVER THE LIMIT → PRECAUTIONS</div>}
          <SourceLine p={p} y={980} />
        </>
      }>
      {showMap && (
        <g>
          <path d={COAST} fill="#2d4a62" opacity={0.85} />
          {/* the land's relief: contour lines over the hills, a little tighter over the Grampians */}
          {Array.from({ length: 34 }, (_, i) => {
            const y0 = -60 + i * 38;
            const d = Array.from({ length: 30 }, (_, j) => { const x = -300 + j * 60; const y = y0 + 22 * Math.sin(x * 0.011 + i * 0.9) + 14 * Math.sin(x * 0.027 - i * 1.7); return `${j ? "L" : "M"} ${x} ${y}`; }).join(" ");
            return <path key={`ct${i}`} d={d} fill="none" stroke="#9fb6c8" strokeOpacity={0.22} strokeWidth={4} />;
          })}
          <path d={COAST} fill="#2d4a62" opacity={0.92} />
          <path d={COAST} fill="none" stroke={BLUE} strokeOpacity={0.6} strokeWidth={4 * s} />
          {mode !== "limits" && mode !== "four" && <text x={1330} y={760} fontFamily={MONO} fontWeight={700} fontSize={44 * s} fill={BLUE} opacity={0.7} letterSpacing={8 * s}>NORTH SEA</text>}
          {LINES.map((l) => {
            const L = len(l.pts);
            const draw = mode === "coast" ? (l.id === "coast" ? k(0, 30) : 0.999) : 1;
            const on = lit(l.id);
            const closed = (mode === "scotland" || mode === "open") && ["perth", "fife", "belt", "highland"].includes(l.id);
            const col = on ? BLUE : closed ? "#7b858e" : dark ? "#7b858e" : "#d6dde3";
            return (
              <g key={l.id}>
                <path d={path(l.pts)} fill="none" stroke="#1c232a" strokeWidth={18 * s} strokeLinecap="round" strokeLinejoin="round" opacity={0.6} />
                <path d={path(l.pts)} fill="none" stroke={col} strokeWidth={(on ? 11 : 8) * s} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L * draw} ${L}`}
                  style={on ? { filter: `drop-shadow(0 0 ${10 * s}px ${BLUE})` } : undefined} opacity={on && mode === "open" ? 0.75 + 0.25 * Math.abs(Math.sin(t * 0.12)) : 1} />
              </g>
            );
          })}
          {/* closures overnight */}
          {mode === "scotland" && [[520, 935], [690, 890], [780, 900], [560, 520], [810, 826]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${sm((t - at(1) - i * 5) / 8)})`}>
              <path d="M -22 -22 L 22 22 M 22 -22 L -22 22" stroke={RED} strokeWidth={10} strokeLinecap="round" />
            </g>
          ))}
          {/* rain bands sweeping across the map */}
          {(mode === "scotland" || mode === "pressure" || mode === "tool" || mode === "risk" || mode === "limits") && Array.from({ length: 3 }, (_, i) => {
            const x = -500 + ((t * 5 + i * 700) % 2600);
            return <ellipse key={i} cx={x} cy={650 + i * 90} rx={420} ry={170} fill={BLUE} opacity={0.12} />;
          })}
          {/* stations */}
          {mode === "coast" && <>{pin("Aberdeen", k(1), AMBER, true, 26, at(1))}{pin("Dundee", k(2), AMBER, true, -230, at(2))}{pin("Carmont", k(3), RED, true, 26, at(3))}</>}
          {mode === "open" && <>{pin("Inverness", k(1), AMBER, true, 26, at(1))}{pin("Aberdeen", k(2), AMBER, true, 26, at(2))}{pin("Dundee", k(2), AMBER, true, -230)}{pin("Carmont", k(3), RED, true, 26, at(3))}</>}
          {mode === "scotland" && <>{pin("Glasgow", 1, "#7b858e", true, 26, at(1))}{pin("Edinburgh", 1, "#7b858e")}{pin("Perth", 1, "#7b858e", true, -180)}{pin("Aberdeen", 1, "#7b858e")}</>}
          {(mode === "pressure" || mode === "risk" || mode === "limits") && <>{pin("Aberdeen", 1)}{pin("Dundee", 1, AMBER, true, -230)}{pin("Carmont", mode === "risk" ? 0 : 1, RED, true, 26, at(3))}</>}
          {mode === "dundee" && (
            <g>
              {pin("Aberdeen", 1)}{pin("Dundee", 1, AMBER, true, -230, at(1))}
              <path d={path(["Aberdeen", "Newtonhill", "Stonehaven", "Carmont", "Ironies", "Laurencekirk", "Montrose", "Arbroath", "Dundee"])} fill="none" stroke={AMBER} strokeWidth={10 * s} strokeDasharray={`${len(LINES[1]!.pts) * k(0, 30)} 4000`} />
              <line x1={ST.Dundee![0] - 30 * s} y1={ST.Dundee![1] - 30 * s} x2={ST.Dundee![0] + 30 * s} y2={ST.Dundee![1] + 30 * s} stroke={RED} strokeWidth={10 * s} opacity={k(1)} />
              <text x={ST.Dundee![0] - 120 * s} y={ST.Dundee![1] - 120 * s} fontFamily={MONO} fontWeight={700} fontSize={40 * s} fill="#ff8a80" opacity={k(1)} style={{ paintOrder: "stroke" }} stroke="#1c232a" strokeWidth={8 * s}>TERMINATES HERE</text>
              {[[ST.Perth!, 0], [[600, 900] as Pt, 1]].map(([pt, i]) => <g key={String(i)} opacity={k(2)} transform={`translate(${(pt as Pt)[0]} ${(pt as Pt)[1]})`}><path d={`M ${-20 * s} ${-20 * s} L ${20 * s} ${20 * s} M ${20 * s} ${-20 * s} L ${-20 * s} ${20 * s}`} stroke={RED} strokeWidth={9 * s} /></g>)}
            </g>
          )}
          {(mode === "four" || mode === "return") && (
            <g>
              {pin("Aberdeen", 1)}{pin("Stonehaven", 1, AMBER, true, 26, mode === "return" ? at(3) : undefined)}{pin("Newtonhill", 1)}{pin("Laurencekirk", 1, AMBER, true, -330)}{pin("Carmont", 1, "#d6dde3", true, 26, mode === "four" ? at(1) : at(2))}
              {mode === "four" && [["Ironies", "LANDSLIP", 0], ["Ironies", "FLOODING", 1], ["Newtonhill", "FLOODING", 2], ["Laurencekirk", "LANDSLIP", 3]].map(([n, what, i]) => {
                const kk = ramp(t, at(2) + (i as number) * 9, 8);
                const pt = ST[n as string]!;
                const tx = 1560, ty = 360 + (i as number) * 64 * s;
                return kk <= 0 ? null : (
                  <g key={String(i)} opacity={kk}>
                    <line x1={pt[0]} y1={pt[1]} x2={tx} y2={ty + 22 * s} stroke={RED} strokeWidth={3 * s} />
                    <circle cx={pt[0]} cy={pt[1]} r={9 * s} fill={RED} />
                    <rect x={tx} y={ty} width={210 * s} height={44 * s} rx={6 * s} fill="rgba(20,26,32,0.92)" stroke={RED} strokeWidth={3 * s} />
                    <text x={tx + 12 * s} y={ty + 32 * s} fontFamily={MONO} fontWeight={700} fontSize={30 * s} fill="#ffd6d2">{what as string}</text>
                  </g>
                );
              })}
              {mode === "return" && (
                <g>
                  {/* the halted express at Ironies Bridge, then the route back north */}
                  <rect x={ST.Ironies![0] - 30 * s} y={ST.Ironies![1] - 12 * s} width={60 * s} height={24 * s} rx={8 * s} fill="#24375e" stroke="#f0c419" strokeWidth={4 * s} />
                  <path d={path(["Ironies", "Carmont", "Stonehaven"])} fill="none" stroke={BLUE} strokeWidth={10 * s} strokeDasharray={`${len(["Ironies", "Carmont", "Stonehaven"]) * k(3, 30)} 4000`} style={{ filter: `drop-shadow(0 0 ${8 * s}px ${BLUE})` }} />
                  <circle cx={ST.Carmont![0] + 40 * s} cy={ST.Carmont![1] - 10 * s} r={12 * s} fill={t >= at(2) ? "#3dff7a" : RED} />
                </g>
              )}
            </g>
          )}
        </g>
      )}
      {mode === "phone" && <Phone t={t} at={at} />}
      {mode === "rule" && <RuleBook t={t} at={at} />}
      {mode === "pressure" && <Alerts t={t} at={at} />}
      {mode === "tool" && <Weather t={t} at={at} />}
      {mode === "risk" && <RiskList t={t} at={at} />}
      {mode === "limits" && (
        <g>
          <Alive x={ST.Carmont![0]} y={ST.Carmont![1] - 85} hit={at(5)}><g opacity={k(5)} transform={`translate(${ST.Carmont![0] - 210} ${ST.Carmont![1] - 120})`}>
            <rect x={0} y={0} width={420} height={70} rx={10} fill="rgba(70,40,8,0.92)" stroke={AMBER} strokeWidth={4} opacity={0.6 + 0.4 * Math.abs(Math.sin(t * 0.2))} />
            <text x={210} y={50} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={40} fill={AMBER}>SLOW ORDER</text>
          </g></Alive>
        </g>
      )}
      {void clamp}{void PArrow}{void PLine}{void Stamp}
    </Screen>
  );
};

const TITLES: Record<string, string> = {
  coast: "THE LINE · ABERDEEN TO DUNDEE", scotland: "OVERNIGHT · SCOTLAND'S RAILWAY", open: "EARLY MORNING · ROUTES OPEN", dundee: "THE EXPRESS · ITS ROUTE", four: "ROUTE CONTROL · REPORTS BY NINE",
  return: "THE RETURN · CLEARED", phone: "SIGNAL BOX → CAB", rule: "THE RULES IN FORCE", pressure: "ROUTE CONTROL · THAT MORNING", tool: "ROUTE CONTROL · WEATHER", risk: "EARTHWORKS · AT-RISK LIST", limits: "AFTER CARMONT · RAINFALL LIMITS",
};

type At = (i: number) => number;
const Phone: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const k = (i: number, l = 12) => ramp(t, at(i), l);
  return (
    <g>
      {/* the signal box and the cab, a phone line between them */}
      <g transform="translate(260 380)">
        <rect x={0} y={80} width={260} height={160} fill="#8a4a36" stroke="#1c232a" strokeWidth={4} />
        <rect x={-10} y={0} width={280} height={90} fill="#e9e4d8" stroke="#1c232a" strokeWidth={4} />
        {[20, 90, 160, 230].map((x) => <rect key={x} x={x - 6} y={16} width={52} height={56} fill="#ffd98a" />)}
        <path d="M -30 0 L 140 -60 L 310 0 Z" fill="#3a3f45" />
        <text x={130} y={300} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={36} fill={INK}>CARMONT BOX</text>
      </g>
      <g transform="translate(1260 400)">
        <path d="M 0 200 L 0 60 Q 0 0 60 0 L 300 0 Q 380 0 420 80 L 460 200 Z" fill="#24375e" stroke="#1c232a" strokeWidth={4} />
        <path d="M 300 20 Q 360 20 390 80 L 300 80 Z" fill="#141c26" />
        <rect x={0} y={200} width={460} height={30} fill="#f0c419" />
        <text x={230} y={-30} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={36} fill={INK}>THE EXPRESS · CAB</text>
      </g>
      <path d="M 560 520 C 800 440, 1000 600, 1250 520" fill="none" stroke={AMBER} strokeWidth={6} strokeDasharray={`${700 * k(0, 30)} 2000`} />
      {Array.from({ length: 4 }, (_, i) => { const x = 560 + ((t * 6 + i * 170) % 690); return <circle key={i} cx={x} cy={520 - 40 * Math.sin(((x - 560) / 690) * Math.PI)} r={8} fill={AMBER} opacity={k(0)} />; })}
      <Alive x={960} y={740} hit={at(2)} idle={0.3}><g opacity={k(1)} transform="translate(560 640)">
        <rect x={0} y={0} width={800} height={200} rx={12} fill="rgba(20,26,32,0.94)" stroke={AMBER} strokeWidth={4} />
        <text x={30} y={56} fontFamily={MONO} fontWeight={700} fontSize={32} fill={DIM}>SIGNALLER → DRIVER · AS REPORTED</text>
        <text x={30} y={150} fontFamily={MONO} fontWeight={700} fontSize={66} fill="#ffffff">THE LINE IS</text>
        <PText x={470} y={150} t={t} at={at(2)} text="'FINE'" size={74} color={AMBER} cps={1.5} glow={false} />
        <line x1={470} y1={170} x2={470 + 290 * k(2, 14)} y2={170} stroke={RED} strokeWidth={8} />
      </g></Alive>
      <g opacity={k(3)} transform="translate(1440 700)"><rect x={0} y={0} width={360} height={70} rx={10} fill="rgba(20,26,32,0.9)" stroke={BLUE} strokeWidth={4} /><text x={180} y={50} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={38} fill={BLUE}>NORMAL SPEED</text></g>
    </g>
  );
};

const RuleBook: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const k = (i: number, l = 12) => ramp(t, at(i), l);
  const rows = ["SIGNALS · OBEY", "OBSTRUCTION REPORTED · STOP", "LINE NOT KNOWN BLOCKED · NORMAL SPEED"];
  return (
    <g transform={`translate(220 ${170 + 20 * (1 - ramp(t, 0, 12))})`} opacity={ramp(t, 0, 12)}>
      <rect x={0} y={0} width={1100} height={720} rx={10} fill="#efe9dc" stroke="#1c232a" strokeWidth={4} />
      <rect x={0} y={0} width={1100} height={90} rx={10} fill="#1d3f78" />
      <text x={40} y={62} fontFamily={MONO} fontWeight={700} fontSize={42} fill="#ffffff">RULE BOOK · TRAIN MOVEMENTS</text>
      {rows.map((r, i) => <text key={r} x={50} y={180 + i * 90} fontFamily={MONO} fontWeight={700} fontSize={38} fill="#1c232a">{r}</text>)}
      <text x={50} y={470} fontFamily={MONO} fontWeight={700} fontSize={38} fill="#1c232a">AFTER EXTREME RAIN · SLOW DOWN</text>
      <line x1={40} y1={458} x2={40 + 760 * k(1, 16)} y2={458} stroke={RED} strokeWidth={8} />
      <rect x={40} y={500} width={1000} height={84} rx={8} fill="none" stroke={RED} strokeWidth={4} strokeDasharray="16 10" opacity={k(1)} />
      <text x={70} y={556} fontFamily={MONO} fontWeight={700} fontSize={38} fill={RED} opacity={k(1)}>NO WRITTEN RULE</text>
      <Alive x={800} y={630} hit={at(3)}><g opacity={k(3)} transform="translate(560 650) rotate(-6)"><rect x={-20} y={-56} width={520} height={80} rx={8} fill="rgba(70,10,8,0.92)" stroke={RED} strokeWidth={5} /><text x={240} y={0} textAnchor="middle" fontFamily={ANTON} fontSize={54} fill="#ffd6d2">LINE NOT EXAMINED</text></g></Alive>
    </g>
  );
};

const Alerts: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const items = ["FLOODING", "LANDSLIP", "SIGNAL FAILURE", "CANAL BREACH", "TRACK FLOODED", "LANDSLIP", "POWER FAILURE", "FLOODING", "LINE BLOCKED"];
  return (
    <g>
      {items.map((x, i) => {
        const kk = ramp(t, at(1) + i * 5, 8);
        return kk <= 0 ? null : (
          <Alive key={i} x={360} y={227 + i * 64} hit={at(1) + i * 5} idle={0.2}><g opacity={kk} transform={`translate(${150 + (i % 3) * 30} ${200 + i * 64 + (1 - kk) * -30})`}>
            <rect x={0} y={0} width={430} height={54} rx={6} fill="rgba(70,10,8,0.9)" stroke={RED} strokeWidth={3} />
            <text x={20} y={40} fontFamily={MONO} fontWeight={700} fontSize={32} fill="#ffd6d2">⚠ {x}</text>
          </g></Alive>
        );
      })}
      {/* the controllers' desks: one lit */}
      <g transform="translate(1250 760)">
        {Array.from({ length: 4 }, (_, i) => (
          <g key={i} transform={`translate(${i * 150} 0)`}>
            <rect x={0} y={40} width={130} height={60} rx={6} fill="#2a3138" stroke="#4d5660" strokeWidth={3} />
            <rect x={20} y={0} width={90} height={46} rx={4} fill={i === 0 ? "#9fd3ff" : "#1a2026"} opacity={i === 0 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 0.3)) : 1} />
          </g>
        ))}
        <text x={0} y={150} fontFamily={MONO} fontWeight={700} fontSize={34} fill={DIM} opacity={ramp(t, at(2), 10)}>NO EXTRA STAFF</text>
      </g>
    </g>
  );
};

const Weather: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const k = (i: number, l = 12) => ramp(t, at(i), l);
  const dim = 1 - 0.55 * k(3, 20);
  return (
    <g>
      <g transform="translate(980 170)" opacity={dim}>
        <rect x={0} y={0} width={760} height={520} rx={14} fill="#0e1419" stroke="#4d5660" strokeWidth={6} opacity={k(0)} />
        <path d="M 520 40 L 500 160 L 460 260 L 420 380 L 380 480" fill="none" stroke="#6c7782" strokeWidth={4} opacity={k(0)} />
        {k(1) > 0 && Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={430 + Math.sin(i * 2.1) * 60 + (t * 0.4) % 20} cy={250 + Math.cos(i * 1.7) * 50} rx={60 - i * 4} ry={40 - i * 3} fill={i < 3 ? "#3a8be0" : i < 6 ? "#f2d23a" : "#e0483e"} opacity={0.35 * k(1)} />)}
        <Alive x={440} y={260} hit={at(1)} ring={RED} ringR={40}><circle cx={440} cy={260} r={10} fill="#ffffff" opacity={k(1)} /></Alive>
        <text x={460} y={250} fontFamily={MONO} fontWeight={700} fontSize={32} fill="#ffffff" opacity={k(1)}>CARMONT</text>
        <text x={30} y={60} fontFamily={MONO} fontWeight={700} fontSize={34} fill={BLUE} opacity={k(0)}>WEATHER SERVICE · LIVE RAIN</text>
      </g>
      <g transform="translate(200 640)">
        {Array.from({ length: 3 }, (_, i) => <g key={i} transform={`translate(${i * 190} 0)`}><rect x={0} y={40} width={160} height={70} rx={6} fill="#2a3138" stroke="#4d5660" strokeWidth={3} /><rect x={25} y={0} width={110} height={50} rx={4} fill="#1a2026" /></g>)}
        <path d="M 520 60 C 640 0, 760 -40, 880 -120" fill="none" stroke={DIM} strokeWidth={5} strokeDasharray="14 12" opacity={k(2)} />
        <g opacity={k(2)} transform="translate(700 -40)"><path d="M -24 -24 L 24 24 M 24 -24 L -24 24" stroke={RED} strokeWidth={10} strokeLinecap="round" /></g>
        <text x={0} y={180} fontFamily={MONO} fontWeight={700} fontSize={38} fill={AMBER} opacity={k(2)}>NOT SET UP · NO TRAINING</text>
      </g>
    </g>
  );
};

const RiskList: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const k = (i: number, l = 12) => ramp(t, at(i), l);
  const sites: Pt[] = [[1236, 400], [1110, 560], [1060, 720], [960, 800], [1250, 330], [700, 600], [560, 300]];
  return (
    <g>
      {sites.map(([x, y], i) => <g key={i} opacity={ramp(t, at(1) + i * 4, 8)}><circle cx={x} cy={y} r={16} fill={AMBER} stroke="#ffffff" strokeWidth={4} /><circle cx={x} cy={y} r={30 + 6 * Math.sin(t * 0.2 + i)} fill="none" stroke={AMBER} strokeWidth={3} opacity={0.5} /></g>)}
      <Alive x={ST.Carmont![0]} y={ST.Carmont![1]} hit={at(3)}><g opacity={k(3)}>
        <circle cx={ST.Carmont![0]} cy={ST.Carmont![1]} r={18} fill="#1c232a" stroke={DIM} strokeWidth={4} strokeDasharray="6 6" />
        <rect x={ST.Carmont![0] - 520} y={ST.Carmont![1] - 34} width={470} height={60} rx={8} fill="rgba(20,26,32,0.92)" stroke={RED} strokeWidth={3} />
        <text x={ST.Carmont![0] - 500} y={ST.Carmont![1] + 8} fontFamily={MONO} fontWeight={700} fontSize={34} fill="#ffd6d2">CARMONT · NOT LISTED</text>
      </g></Alive>
      <g transform="translate(150 200)" opacity={k(2)}>
        <rect x={0} y={0} width={520} height={480} rx={10} fill="rgba(20,26,32,0.92)" stroke={AMBER} strokeWidth={3} />
        <text x={24} y={56} fontFamily={MONO} fontWeight={700} fontSize={36} fill={AMBER}>AT-RISK SITES</text>
        {Array.from({ length: 6 }, (_, i) => {
          const y = 110 + ((i * 64 - t * 1.2) % 384 + 384) % 384;
          return <g key={i}><rect x={24} y={y} width={470} height={46} rx={6} fill="rgba(255,157,46,0.12)" /><text x={40} y={y + 34} fontFamily={MONO} fontWeight={700} fontSize={30} fill={INK}>{["CUTTING · WATCHMAN", "EMBANKMENT · WATCH", "CUTTING · SLOW", "SLOPE · WATCHMAN", "CULVERT · WATCH", "CUTTING · WATCH"][i]}</text></g>;
        })}
      </g>
    </g>
  );
};

export default Control;
