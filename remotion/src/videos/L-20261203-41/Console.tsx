// Console (the reference box's own status screen, green phosphor on the control-room CRT): the alignment job's timer,
// BH and the sideways speed, the long number squeezed into a sixteen-cell box, the overflow and the operand error, the
// variable cards with their guards, the workload gauge, Ariane 4's value staying inside its box, and the telemetry
// traces going flat. Counts come from params.fig (the variables, the guarded ones); nothing is typed here.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AMBER, ANTON, ChapterCard, DIM, figOf, INK, momentList, MONO, num, PArrow, PHOS, PLine, PText, ramp, RED, Screen, Stamp } from "./ui";

type Params = { mode?: string; chapter?: string };

const Console: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const P = p.beat.params as Params;
  const ms = momentList(p, m.at, m.end);
  const at = (i: number) => ms[i] ?? 1e9;
  const mode = P.mode ?? "bh";
  const fig = (n: string) => figOf(p, n);
  const zoomFor = (k: number, z0 = 1, z1 = 1.08) => z0 + (z1 - z0) * k;
  let body: React.ReactNode = null;
  let zoom = 1, cx = 960, cy = 520, red = 0, flicker = 0;
  let title = "SRI · STATUS";

  if (mode === "timer") {
    title = "SRI · FLIGHT MODE · ALIGNMENT JOB";
    const secs = num(fig("secs"));
    const run = Math.max(0, Math.min(1, (t - at(1)) / Math.max(30, m.end - at(1) - 10)));
    const x0 = 260, x1 = 1660, y = 560;
    const fmX = x0, loX = x0 + (x1 - x0) * 0.12;
    body = (
      <g>
        <rect x={230} y={250} width={1460} height={120} rx={10} fill="rgba(57,255,154,0.08)" stroke={PHOS} strokeWidth={4} opacity={ramp(t, at(0), 8)} />
        <PText x={270} y={330} t={t} at={at(0)} text="ALIGNMENT JOB" size={56} color={AMBER} />
        <text x={1650} y={334} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={64} fill={PHOS} opacity={ramp(t, at(1), 6)}>{`${(secs * run).toFixed(1)} s`}</text>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={DIM} strokeWidth={6} />
        <rect x={x0} y={y - 26} width={(x1 - x0) * run} height={52} fill={AMBER} opacity={0.85} />
        {t >= at(2) && <g opacity={ramp(t, at(2), 8)}><line x1={fmX} y1={y - 120} x2={fmX} y2={y + 90} stroke={PHOS} strokeWidth={6} /><text x={fmX + 14} y={y - 80} fontFamily={MONO} fontWeight={700} fontSize={40} fill={PHOS}>FLIGHT MODE</text></g>}
        {t >= at(3) && <g opacity={ramp(t, at(3), 8)}><line x1={loX} y1={y - 40} x2={loX} y2={y + 160} stroke={RED} strokeWidth={6} /><text x={loX + 14} y={y + 150} fontFamily={MONO} fontWeight={700} fontSize={40} fill={RED}>LIFT-OFF</text></g>}
        <text x={x1} y={y + 110} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={40} fill={INK} opacity={ramp(t, at(1), 8)}>{`RUNS FOR ${fig("secs")}`}</text>
        <PText x={260} y={820} t={t} at={at(3) + 10} text="STILL RUNNING IN FLIGHT" size={50} color={RED} />
      </g>
    );
    zoom = zoomFor(ramp(t, at(3), 30));
  }

  if (mode === "bh") {
    title = "SRI · ALIGNMENT VALUES";
    const rows = ["ATTITUDE", "DRIFT", "BH · HORIZONTAL BIAS", "GRAVITY", "HEADING"];
    const sideways = ramp(t, at(3), 30);
    body = (
      <g>
        {rows.map((r, i) => {
          const isBH = i === 2, lit = isBH ? ramp(t, at(1), 8) : 0;
          return (
            <g key={r} opacity={ramp(t, at(0) + i * 4, 8)}>
              <rect x={220} y={300 + i * 112} width={1000} height={88} rx={8} fill={isBH && lit > 0 ? "rgba(255,176,0,0.18)" : "rgba(57,255,154,0.06)"} stroke={isBH && lit > 0 ? AMBER : PHOS} strokeWidth={isBH ? 6 : 3} />
              <text x={250} y={358 + i * 112} fontFamily={MONO} fontWeight={700} fontSize={isBH ? 46 : 40} fill={isBH && lit > 0 ? AMBER : INK}>{r}</text>
              {Array.from({ length: 5 }, (_, j) => <rect key={j} x={1020 + j * 36} y={326 + i * 112} width={22} height={36} fill={PHOS} opacity={0.2 + 0.6 * Math.abs(Math.sin(t * 0.11 + i * 1.7 + j))} />)}
            </g>
          );
        })}
        <PLine x1={1220} y1={568} x2={1340} y2={568} k={ramp(t, at(2), 12)} color={AMBER} />
        <g transform="translate(1440 560)" opacity={ramp(t, at(2), 10)}>
          <path d="M -30 120 L -30 -110 Q 0 -190 30 -110 L 30 120 Z" fill="#d9ffe8" stroke={PHOS} strokeWidth={5} />
          <path d="M -30 120 L -60 170 L -30 150 Z M 30 120 L 60 170 L 30 150 Z" fill={PHOS} />
        </g>
        <PArrow x={1510} y={560} dx={260} dy={0} k={sideways} color={AMBER} w={16} />
        <PText x={1500} y={700} t={t} at={at(3)} text="SIDEWAYS SPEED" size={40} color={AMBER} />
      </g>
    );
    zoom = zoomFor(ramp(t, at(1), 20), 1, 1.06); cx = 1000;
  }

  if (mode === "squeeze" || mode === "overflow") {
    title = mode === "squeeze" ? "SRI · CONVERSION" : "SRI · CONVERSION · RANGE";
    const slide = mode === "squeeze" ? ramp(t, at(1), 30) : 1;
    const boxIn = mode === "squeeze" ? ramp(t, at(2), 12) : 1;
    const drop = mode === "squeeze" ? ramp(t, at(3), 12) : 1;
    const cells = mode === "squeeze" ? Math.floor(16 * Math.max(0, Math.min(1, (t - at(4)) / 30))) : 16;
    const bx = 610, by = 520, cw = 44, bw = cw * 16;
    // the value's fill in the box (overflow mode climbs past the ceiling)
    const climb = mode === "overflow" ? Math.max(0, Math.min(1.35, (t - at(1)) / Math.max(30, at(2) - at(1)) * 1.0 + (t > at(2) ? (t - at(2)) / 40 : 0))) : 0;
    const over = mode === "overflow" && t >= at(2);
    red = over ? ramp(t, at(2), 10) : 0;
    flicker = mode === "overflow" && t >= at(3) ? 1 : 0;
    body = (
      <g>
        {mode === "squeeze" && (
          <g transform={`translate(${-260 * slide} 0)`} opacity={1 - 0.8 * drop * slide}>
            <rect x={360} y={300} width={1200} height={100} rx={8} fill="rgba(57,255,154,0.1)" stroke={PHOS} strokeWidth={4} opacity={ramp(t, at(0), 8)} />
            {Array.from({ length: 40 }, (_, i) => <rect key={i} x={380 + i * 29} y={322} width={18} height={56} fill={i > 26 ? AMBER : PHOS} opacity={(0.35 + 0.5 * Math.abs(Math.sin(i * 1.3 + t * 0.05))) * ramp(t, at(0) + i * 0.5, 6)} />)}
            <PText x={380} y={460} t={t} at={at(0)} text="LONG · PRECISE · WITH DECIMALS" size={38} color={INK} />
          </g>
        )}
        <g opacity={boxIn}>
          <rect x={bx - 12} y={by - 12} width={bw + 24} height={124} rx={10} fill="none" stroke={over ? RED : AMBER} strokeWidth={8} />
          {Array.from({ length: 16 }, (_, i) => (
            <rect key={i} x={bx + i * cw + 4} y={by + 4} width={cw - 8} height={92} rx={4}
              fill={over ? RED : i < cells ? (mode === "overflow" && i / 16 < Math.min(1, climb) ? AMBER : PHOS) : "rgba(57,255,154,0.08)"}
              opacity={mode === "overflow" ? (i / 16 < Math.min(1, climb) ? 0.95 : 0.25) : i < cells ? 0.8 : 0.4} />
          ))}
          <PText x={bx} y={by + 190} t={t} at={mode === "squeeze" ? at(3) : at(0)} text={mode === "squeeze" ? "WHOLE NUMBER · SIXTEEN BINARY DIGITS" : "SIXTEEN-DIGIT BOX"} size={40} color={INK} />
          {mode === "overflow" && <g opacity={ramp(t, at(0), 10)}>
            <line x1={bx + bw + 4} y1={by - 70} x2={bx + bw + 4} y2={by + 170} stroke={RED} strokeWidth={8} strokeDasharray="18 12" />
            <text x={bx + bw + 24} y={by - 30} fontFamily={MONO} fontWeight={700} fontSize={42} fill={RED}>CEILING</text>
          </g>}
          {over && Array.from({ length: 10 }, (_, i) => {
            const k = Math.min(1, (t - at(2) - i * 2) / 20);
            return k > 0 ? <rect key={i} x={bx + bw + 20 + k * (60 + i * 22)} y={by + 10 + (i % 5) * 18 + k * k * 120} width={30} height={30} fill={RED} opacity={1 - k * 0.6} /> : null;
          })}
          {mode === "squeeze" && drop > 0 && Array.from({ length: 6 }, (_, i) => <rect key={i} x={bx + bw + 40 + i * 30} y={by + 30 + drop * (120 + i * 30)} width={18} height={40} fill={AMBER} opacity={1 - drop * 0.8} />)}
        </g>
        {mode === "overflow" && t >= at(3) && (
          <g opacity={ramp(t, at(3), 6)}>
            <rect x={460} y={250} width={1000} height={130} rx={10} fill="rgba(70,8,6,0.92)" stroke={RED} strokeWidth={8} />
            <text x={960} y={340} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={78} letterSpacing={10} fill="#ffd6d2">{"OPERAND ERROR".slice(0, Math.max(0, Math.floor((t - at(3)) * 1.2)))}</text>
          </g>
        )}
      </g>
    );
    zoom = mode === "squeeze" ? zoomFor(ramp(t, at(2), 24), 1, 1.1) : zoomFor(ramp(t, at(3), 20), 1.06, 1.0);
    cy = 560;
  }

  if (mode === "seven" || mode === "guard" || mode === "bare") {
    title = "SRI · CONVERSIONS AT RISK";
    const n = Math.max(1, Math.round(num(fig("n")))), g = Math.round(num(fig("g")));
    const bhIdx = n - 2;
    const cw = Math.min(200, 1500 / n), gap = 18, x0 = 960 - (n * cw + (n - 1) * gap) / 2;
    const plate = mode === "seven" ? ramp(t, at(2), 10) : mode === "guard" ? ramp(t, at(3), 10) : 0;
    body = (
      <g>
        {Array.from({ length: n }, (_, i) => {
          const drop = mode === "seven" ? ramp(t, at(1) + i * 5, 10) : 1;
          const guarded = i < g && mode !== "seven";
          const shieldK = mode === "guard" ? ramp(t, at(0) + i * 8, 10) : mode === "bare" ? 1 : 0;
          const bare = !guarded && mode !== "seven";
          const pulse = bare ? 0.6 + 0.4 * Math.abs(Math.sin(t * 0.15 + i)) : 1;
          const x = x0 + i * (cw + gap), y = 380 - (1 - drop) * 80;
          const isBH = i === bhIdx;
          const ringK = mode === "bare" && isBH ? ramp(t, at(2), 10) : 0;
          return (
            <g key={i} opacity={drop}>
              <rect x={x} y={y} width={cw} height={260} rx={10} fill="rgba(57,255,154,0.07)" stroke={bare && mode === "bare" ? AMBER : PHOS} strokeWidth={4} opacity={pulse} />
              <text x={x + cw / 2} y={y + 70} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={isBH ? 54 : 40} fill={isBH ? AMBER : INK}>{isBH ? "BH" : "VAR"}</text>
              <rect x={x + 24} y={y + 110} width={cw - 48} height={60} rx={4} fill="none" stroke={mode === "seven" && t > at(3) ? AMBER : DIM} strokeWidth={4} />
              <rect x={x + 30} y={y + 116} width={(cw - 60) * (0.4 + 0.3 * Math.abs(Math.sin(t * 0.07 + i)))} height={48} fill={PHOS} opacity={0.6} />
              {guarded && shieldK > 0 && (
                <g transform={`translate(${x + cw / 2} ${y + 215 - (1 - shieldK) * 60}) scale(${shieldK})`}>
                  <path d="M 0 -40 L 34 -26 L 30 14 Q 0 42 -30 14 L -34 -26 Z" fill="rgba(57,255,154,0.25)" stroke={PHOS} strokeWidth={5} />
                  <path d="M -12 0 L -2 10 L 14 -10" fill="none" stroke={PHOS} strokeWidth={6} />
                </g>
              )}
              {bare && mode === "bare" && <rect x={x + cw / 2 - 34} y={y + 180} width={68} height={70} rx={8} fill="none" stroke={AMBER} strokeWidth={4} strokeDasharray="10 8" opacity={ramp(t, at(1), 8)} />}
              {ringK > 0 && <ellipse cx={x + cw / 2} cy={y + 130} rx={(cw / 2 + 40) * ringK} ry={190 * ringK} fill="none" stroke={RED} strokeWidth={8} />}
            </g>
          );
        })}
        {plate > 0 && (
          <g opacity={plate}>
            <rect x={680} y={720} width={560} height={130} rx={10} fill="rgba(4,8,6,0.9)" stroke={mode === "guard" ? PHOS : AMBER} strokeWidth={5} />
            <text x={710} y={772} fontFamily={MONO} fontWeight={700} fontSize={34} fill={DIM}>{mode === "guard" ? "GUARDED" : "COULD OVERFLOW"}</text>
            <text x={1210} y={830} textAnchor="end" fontFamily={ANTON} fontSize={72} fill={mode === "guard" ? PHOS : AMBER}>{mode === "guard" ? `${fig("g")} OF ${fig("n")}` : fig("n")}</text>
          </g>
        )}
      </g>
    );
    zoom = mode === "bare" ? zoomFor(ramp(t, at(2), 20), 1, 1.12) : zoomFor(ramp(t, at(1), 40), 1, 1.04);
    cx = mode === "bare" ? x0 + bhIdx * (cw + gap) + cw / 2 : 960; cy = 520;
    if (mode === "bare") cx = 960 + (cx - 960) * 0.5;
  }

  if (mode === "load") {
    title = "SRI · PROCESSOR WORKLOAD";
    const lim = ramp(t, at(2), 12);
    const checks = Math.max(0, Math.min(4, Math.floor((t - at(3)) / 10)));
    const needle = Math.min(0.9, 0.55 + 0.08 * checks + 0.05 * ramp(t, at(1), 20));
    const a = -Math.PI * 0.85 + needle * Math.PI * 0.7;
    body = (
      <g>
        <g transform="translate(700 640)">
          <path d={`M ${-420} 0 A 420 420 0 0 1 420 0`} fill="none" stroke={DIM} strokeWidth={26} opacity={ramp(t, at(1), 10)} />
          <path d={`M ${-420} 0 A 420 420 0 0 1 ${420 * Math.cos(Math.PI - needle * Math.PI)} ${-420 * Math.sin(Math.PI - needle * Math.PI)}`} fill="none" stroke={needle > 0.82 ? AMBER : PHOS} strokeWidth={26} opacity={ramp(t, at(1), 10)} />
          {lim > 0 && <line x1={420 * Math.cos(Math.PI - 0.9 * Math.PI) * 0.82} y1={-420 * Math.sin(Math.PI - 0.9 * Math.PI) * 0.82} x2={420 * Math.cos(Math.PI - 0.9 * Math.PI) * 1.12} y2={-420 * Math.sin(Math.PI - 0.9 * Math.PI) * 1.12} stroke={RED} strokeWidth={10} opacity={lim} />}
          {lim > 0 && <text x={330} y={-200} fontFamily={MONO} fontWeight={700} fontSize={42} fill={RED} opacity={lim}>LIMIT</text>}
          <line x1={0} y1={0} x2={Math.cos(a + Math.PI / 2 - Math.PI / 2) * 0 + 360 * Math.cos(Math.PI - needle * Math.PI)} y2={-360 * Math.sin(Math.PI - needle * Math.PI)} stroke={INK} strokeWidth={12} strokeLinecap="round" />
          <circle r={26} fill={INK} />
          <PText x={-200} y={120} t={t} at={at(1)} text="WORKLOAD" size={50} color={INK} />
        </g>
        {Array.from({ length: 4 }, (_, i) => (
          <g key={i} opacity={i < checks ? 1 : 0.15} transform={`translate(${1260} ${300 + i * 120})`}>
            <rect width={420} height={90} rx={8} fill="rgba(57,255,154,0.08)" stroke={PHOS} strokeWidth={4} />
            <text x={24} y={60} fontFamily={MONO} fontWeight={700} fontSize={40} fill={INK}>+ RANGE CHECK</text>
          </g>
        ))}
        <PText x={1260} y={260} t={t} at={at(0)} text="EVERY CHECK COSTS TIME" size={36} color={AMBER} />
      </g>
    );
    zoom = zoomFor(ramp(t, at(4), 20), 1, 1.06); cx = 900;
  }

  if (mode === "ok") {
    title = "ARIANE 4 · FLIGHT ENVELOPE";
    const rise = ramp(t, at(1), 50);
    body = (
      <g>
        <rect x={240} y={260} width={300} height={560} rx={10} fill="rgba(57,255,154,0.06)" stroke={AMBER} strokeWidth={6} />
        <line x1={240} y1={300} x2={540} y2={300} stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
        <text x={560} y={312} fontFamily={MONO} fontWeight={700} fontSize={36} fill={RED}>CEILING</text>
        <rect x={270} y={790 - 300 * rise} width={240} height={300 * rise} fill={PHOS} opacity={0.75} />
        <g transform={`translate(${740} ${760 - 380 * ramp(t, at(0), 60)})`} opacity={ramp(t, at(0), 8)}>
          <path d="M -24 90 L -24 -80 Q 0 -150 24 -80 L 24 90 Z" fill="#d9ffe8" stroke={PHOS} strokeWidth={4} />
          <text x={50} y={0} fontFamily={MONO} fontWeight={700} fontSize={38} fill={INK}>ARIANE 4</text>
        </g>
        {t >= at(2) && (
          <g transform={`translate(1140 300) rotate(2)`} opacity={ramp(t, at(2), 10)}>
            <rect width={560} height={420} fill="#f3efe2" />
            <rect width={560} height={60} fill="#d9d2bb" />
            <text x={24} y={42} fontFamily={MONO} fontWeight={700} fontSize={32} fill="#222">JUSTIFICATION NOTE</text>
            {["ON ARIANE 4'S PATH", "THESE VALUES STAY", "PHYSICALLY LIMITED.", "NO GUARD NEEDED."].map((l, i) => (
              <text key={l} x={30} y={130 + i * 70} fontFamily={MONO} fontWeight={700} fontSize={36} fill="#1a1a1a">{l.slice(0, Math.max(0, Math.floor((t - at(2) - i * 8) * 2)))}</text>
            ))}
          </g>
        )}
        <Stamp x={1580} y={680} t={t} at={at(3)} text="RIGHT · FOR ARIANE 4" color={PHOS} size={46} rot={-6} />
      </g>
    );
    zoom = zoomFor(ramp(t, at(2), 30), 1, 1.05);
  }

  if (mode === "telemetry") {
    title = "KOUROU · TELEMETRY";
    const flat = t >= at(3);
    body = (
      <g>
        {["ATTITUDE", "ACCELERATION", "NOZZLES", "PRESSURE"].map((r, i) => {
          const y0 = 280 + i * 160;
          const pts = Array.from({ length: 80 }, (_, j) => {
            const x = 520 + j * 15;
            const age = (79 - j) * 1.2;
            const tt = t - age;
            const wild = tt > at(1) ? Math.min(1, (tt - at(1)) / 20) : 0;
            const noise = tt > at(2) ? 1 : 0;
            let y = y0 + Math.sin(tt * 0.12 + i) * (10 + 70 * wild) + (noise ? (((j * 7919 + i * 13) % 17) - 8) * 7 : 0);
            if (tt > at(3)) y = y0 + 50;
            return `${x},${y}`;
          }).join(" ");
          return (
            <g key={r} opacity={ramp(t, at(0) + i * 3, 8)}>
              <text x={170} y={y0 + 14} fontFamily={MONO} fontWeight={700} fontSize={40} fill={INK}>{r}</text>
              <polyline points={pts} fill="none" stroke={flat ? RED : PHOS} strokeWidth={6} />
            </g>
          );
        })}
        {flat && <g opacity={ramp(t, at(3), 6)}>
          <rect x={560} y={760} width={800} height={110} rx={10} fill="rgba(70,8,6,0.92)" stroke={RED} strokeWidth={6} />
          <text x={960} y={838} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={60} letterSpacing={8} fill="#ffd6d2">{"LOSS OF SIGNAL".slice(0, Math.max(0, Math.floor((t - at(3)) * 1.2)))}</text>
        </g>}
      </g>
    );
    zoom = zoomFor(ramp(t, at(3), 20), 1, 1.06);
    red = flat ? 0.4 * ramp(t, at(3), 10) : 0;
  }

  return (
    <Screen t={t} zoom={zoom} cx={cx} cy={cy} title={title} red={red} flicker={flicker} tag="general principle"
      html={P.chapter ? <ChapterCard t={t} text={P.chapter} top={236} /> : undefined}>
      {body}
    </Screen>
  );
};

export default Console;
