// Salt (flat, on the map table): what ammonium nitrate is and how it fails. Modes: what (a scoop of prills, one
// magnified, nitrogen for the crops), heat (prills on a hot plate melt and give off gas), mix (soot, plastic and tar
// fall into the hot melt: detonable), detonate (a fire creeping along one strip, a shock front racing along the other),
// other (a Texas map: Bryan and Athens burned with pale smoke and no blast; West's smoke was black).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { AMBER, ANTON, ChapterCard, clamp, DIM, hrnd, INK, momentList, MONO, PArrow, PLine, PText, ramp, RED, Screen, sm, Stamp } from "./ui";


type At = (i: number) => number;
const WHITE = "#f4f1e6", CROP = "#8fc56a", GAS = "#c8794a", SKYB = "#7fd1ff";

const Salt: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const P = p.beat.params as { mode?: string; chapter?: string; tag?: string };
  const mode = P.mode ?? "what";
  const ms = momentList(p, m.at, m.end);
  const at: At = (i) => ms[i] ?? 1e9;
  const zoom = 1 + 0.06 * sm(t / Math.max(1, m.end)) + (mode === "detonate" ? 0.04 * ramp(t, at(4), 20) : 0);
  return (
    <Screen t={t} zoom={zoom} cx={960} cy={540} title={TITLE[mode] ?? "AMMONIUM NITRATE"} tag={P.tag}
      html={<>{P.chapter && <ChapterCard t={t} text={P.chapter} top={170} />}<SourceLine p={p} y={980} /></>}>
      {mode === "what" && <What t={t} at={at} />}
      {(mode === "heat" || mode === "mix") && <Heat t={t} at={at} mix={mode === "mix"} />}
      {mode === "detonate" && <Detonate t={t} at={at} />}
      {mode === "other" && <Other t={t} at={at} />}
    </Screen>
  );
};

const TITLE: Record<string, string> = { what: "AMMONIUM NITRATE · WHAT IT IS", heat: "IN A FIRE", mix: "HOT + FUEL", detonate: "FIRE vs DETONATION", other: "OTHER TEXAS FIRES" };

/** a prill: a white bead with a highlight */
const Prill: React.FC<{ x: number; y: number; r: number; dirt?: number }> = ({ x, y, r, dirt = 0 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={dirt > 0 ? `rgb(${244 - 170 * dirt},${241 - 175 * dirt},${230 - 170 * dirt})` : WHITE} stroke="#b9b2a0" strokeWidth={Math.max(1, r * 0.08)} />
    <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.28} fill="#ffffff" opacity={0.8 * (1 - dirt)} />
  </g>
);

const What: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const pour = ramp(t, at(0) - 6, 30);
  const mag = ramp(t, at(1), 16);
  const fld = ramp(t, at(2), 20);
  const nit = ramp(t, at(3), 16);
  return (
    <g>
      {/* the bench and the scoop */}
      <rect x={140} y={720} width={760} height={30} rx={6} fill="#6b5a3a" />
      <g transform={`translate(${520} ${300 + 30 * (1 - pour)}) rotate(${-20 + 55 * pour})`}>
        <path d="M -120 -40 L 120 -40 L 100 40 L -100 40 Z" fill="#9aa3a8" stroke="#dfe5e8" strokeWidth={5} />
        <rect x={120} y={-14} width={140} height={28} rx={10} fill="#6d7579" />
      </g>
      {/* the heap growing on the bench, prills falling */}
      {Array.from({ length: 90 }, (_, i) => {
        const delay = (i / 90) * 26;
        const k = clamp((t - at(0) - delay) / 14);
        if (k <= 0) return null;
        const row = Math.floor(Math.sqrt(i * 2.2)), x0 = 520 + (hrnd("px", i) - 0.5) * (240 - row * 18), y0 = 712 - row * 15;
        return <Prill key={i} x={x0} y={340 + (y0 - 340) * sm(k)} r={11} />;
      })}
      {/* one prill magnified */}
      {mag > 0 && (
        <Alive x={1300} y={420} hit={at(1)} ring={AMBER} ringR={190}>
          <g opacity={mag}>
            <PLine x1={600} y1={640} x2={1150} y2={470} k={mag} color={DIM} w={4} dash="10 10" />
            <circle cx={1300} cy={420} r={175 * mag} fill={WHITE} stroke="#b9b2a0" strokeWidth={8} />
            <circle cx={1240} cy={360} r={50 * mag} fill="#ffffff" opacity={0.7} />
            {nit > 0 && [[1250, 450], [1340, 380], [1360, 480], [1280, 520]].map(([x, y], i) => (
              <g key={i} opacity={ramp(t, at(3) + i * 4, 8)}><circle cx={x} cy={y} r={30} fill={SKYB} stroke="#2a5d7a" strokeWidth={5} /><text x={x} y={(y ?? 0) + 13} textAnchor="middle" fontFamily={ANTON} fontSize={38} fill="#0d2230">N</text></g>
            ))}
          </g>
        </Alive>
      )}
      <PText x={1110} y={680} t={t} at={at(1) + 6} text="AMMONIUM NITRATE" size={50} color={AMBER} glow={false} />
      {nit > 0 && <PText x={1110} y={740} t={t} at={at(3) + 4} text="RICH IN NITROGEN" size={44} color={SKYB} glow={false} />}
      {/* the field strip with sprouts */}
      {fld > 0 && (
        <g opacity={fld}>
          <rect x={140} y={830} width={1640} height={70} rx={8} fill="#4b3a26" />
          {Array.from({ length: 24 }, (_, i) => {
            const x = 190 + i * 68, g = ramp(t, at(3) + i * 1.5, 20);
            return <g key={i}><circle cx={x} cy={840} r={6} fill={WHITE} opacity={fld} />{g > 0 && <path d={`M ${x} 836 Q ${x - 6} ${830 - 30 * g} ${x} ${826 - 56 * g} M ${x} ${826 - 40 * g} Q ${x + 22 * g} ${818 - 50 * g} ${x + 28 * g} ${808 - 40 * g}`} stroke={CROP} strokeWidth={6} fill="none" strokeLinecap="round" />}</g>;
          })}
        </g>
      )}
    </g>
  );
};

const Heat: React.FC<{ t: number; at: At; mix: boolean }> = ({ t, at, mix }) => {
  const flame = mix ? 1 : ramp(t, at(0), 14);
  const temp = mix ? 1 : ramp(t, at(1), 40);
  const melt = mix ? 1 : ramp(t, at(2), 30);
  const gas = mix ? 0.5 : ramp(t, at(3), 20);
  const soot = mix ? ramp(t, at(1), 20) : 0, plastic = mix ? ramp(t, at(2), 20) : 0, tar = mix ? ramp(t, at(3), 20) : 0;
  const det = mix ? ramp(t, at(4), 10) : 0;
  const dirt = Math.min(1, 0.35 * soot + 0.3 * plastic + 0.35 * tar);
  return (
    <g>
      {/* the hot plate and its flame */}
      <rect x={520} y={700} width={880} height={50} rx={10} fill="#3d4246" stroke="#8d9396" strokeWidth={4} />
      {Array.from({ length: 9 }, (_, i) => {
        const h = (50 + 30 * Math.abs(Math.sin(t / 4 + i))) * flame;
        return <path key={i} d={`M ${560 + i * 100} 830 Q ${540 + i * 100} ${830 - h * 0.6} ${560 + i * 100} ${830 - h} Q ${580 + i * 100} ${830 - h * 0.6} ${560 + i * 100} 830`} fill={i % 2 ? "#ff9a2a" : "#ffd25a"} opacity={0.9} transform="translate(0 -60)" />;
      })}
      {/* the prills slumping into a puddle */}
      {Array.from({ length: 40 }, (_, i) => {
        const x = 640 + (i % 10) * 64, y = 680 - Math.floor(i / 10) * 50;
        const yy = y + (690 - y) * melt;
        return melt < 0.95 ? <g key={i} transform={`translate(${x} ${yy}) scale(${1 + 0.6 * melt} ${1 - 0.7 * melt})`}><Prill x={0} y={0} r={24} dirt={dirt} /></g> : null;
      })}
      {melt > 0.3 && <Alive x={960} y={680} hit={mix ? at(4) : at(2)} ring={det > 0 ? RED : AMBER} ringR={300}>
        <ellipse cx={960} cy={688} rx={330 * melt} ry={26 * melt} fill={det > 0 ? RED : `rgb(${255 - 160 * dirt},${226 - 180 * dirt},${170 - 140 * dirt})`} opacity={0.95} />
        {det > 0 && <ellipse cx={960} cy={688} rx={360} ry={50} fill={RED} opacity={0.4 * (0.6 + 0.4 * Math.sin(t / 2))} />}
      </Alive>}
      {/* the thermometer */}
      <g transform="translate(1560 260)">
        <rect x={-26} y={0} width={52} height={420} rx={26} fill="#1f2a22" stroke={INK} strokeWidth={5} />
        <rect x={-14} y={400 - 380 * (0.15 + 0.85 * temp)} width={28} height={380 * (0.15 + 0.85 * temp)} rx={14} fill={temp > 0.7 ? RED : AMBER} />
        <circle cx={0} cy={430} r={44} fill={temp > 0.7 ? RED : AMBER} stroke={INK} strokeWidth={5} />
        <text x={70} y={60} fontFamily={MONO} fontWeight={700} fontSize={36} fill={INK}>HOT</text>
        <text x={70} y={400} fontFamily={MONO} fontWeight={700} fontSize={36} fill={DIM}>COLD</text>
      </g>
      {/* gas curling off */}
      {gas > 0 && Array.from({ length: 10 }, (_, i) => {
        const k = ((t * 0.012 + i / 10) % 1);
        const x = 700 + i * 55 + Math.sin(t / 10 + i) * 30, y = 640 - 380 * k;
        return <circle key={i} cx={x} cy={y} r={30 + 50 * k} fill={GAS} opacity={0.45 * gas * (1 - k)} />;
      })}
      {!mix && <PText x={240} y={420} t={t} at={at(3)} text="TOXIC GASES" size={52} color={GAS} glow={false} />}
      {!mix && <PText x={240} y={600} t={t} at={at(2)} text="MELTS" size={52} color={AMBER} glow={false} />}
      {/* the fuels falling in */}
      {mix && <>
        {Array.from({ length: 22 }, (_, i) => { const k = ((t - at(1)) * 0.02 + i / 22) % 1; return t > at(1) ? <rect key={i} x={760 + (i * 37) % 400} y={260 + 420 * k} width={20} height={8} fill="#141414" transform={`rotate(${k * 300} ${770 + (i * 37) % 400} ${264 + 420 * k})`} /> : null; })}
        {t > at(2) && <path d={`M 1100 ${280 + 380 * clamp((t - at(2)) / 24)} q 18 30 0 50 q -18 -20 0 -50`} fill="#e8e0cc" stroke="#8a8270" strokeWidth={3} />}
        {t > at(3) && <circle cx={860} cy={280 + 400 * clamp((t - at(3)) / 22)} r={22} fill="#0e0b08" />}
        <PText x={220} y={300} t={t} at={at(1)} text="SOOT" size={50} color={INK} glow={false} />
        <PText x={220} y={380} t={t} at={at(2)} text="MELTED PLASTIC" size={50} color={INK} glow={false} />
        <PText x={220} y={460} t={t} at={at(3)} text="TAR" size={50} color={INK} glow={false} />
        <Stamp x={1420} y={200} t={t} at={at(4)} text="DETONABLE" size={72} />
      </>}
    </g>
  );
};

const Detonate: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const fireX = 260 + 1300 * clamp((t - at(1)) / 900);
  const shockK = clamp((t - at(2)) / 28);
  const shockX = 260 + 1400 * shockK;
  const soundX = 260 + 1400 * clamp((t - at(2)) / 70) * 0.55;
  const goneK = ramp(t, at(4), 6);
  return (
    <g>
      <PText x={260} y={250} t={t} at={at(0)} text="FIRE · BURNS ACROSS" size={46} color={AMBER} glow={false} />
      <PText x={260} y={600} t={t} at={at(0) + 6} text="DETONATION · SHOCK WAVE" size={46} color={RED} glow={false} />
      {/* the top strip, burning slowly */}
      <rect x={260} y={300} width={1400} height={110} rx={10} fill="#d8d2c2" />
      <rect x={260} y={300} width={Math.max(0, fireX - 260)} height={110} rx={10} fill="#2a241e" />
      {t > at(1) && Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${fireX - 20 + i * 8} 300 q -12 ${-40 - 20 * Math.abs(Math.sin(t / 3 + i))} 6 ${-80 - 30 * Math.abs(Math.sin(t / 4 + i))} q 18 40 6 80`} fill={i % 2 ? "#ff9a2a" : "#ffd25a"} />)}
      {/* the bottom strip and its shock front */}
      <Alive x={960} y={700} hit={at(2)} ring={RED} ringR={200}>
        <rect x={260} y={650} width={1400} height={110} rx={10} fill="#d8d2c2" opacity={1 - goneK} />
      </Alive>
      {t > at(2) && goneK < 1 && <>
        <rect x={260} y={650} width={Math.max(0, shockX - 260)} height={110} rx={10} fill="#fff3d0" opacity={0.95} />
        {shockK < 1 && <rect x={shockX - 14} y={630} width={28} height={150} fill="#ffffff" style={{ filter: "drop-shadow(0 0 18px #ffffff)" }} />}
      </>}
      {goneK > 0 && <rect x={200} y={600} width={1520} height={210} fill="#fff3d0" opacity={0.9 * (1 - ramp(t, at(4) + 6, 20))} />}
      {/* the speed-of-sound marker, left behind */}
      {t > at(3) - 10 && <g opacity={ramp(t, at(3) - 10, 8)}>
        <line x1={soundX} y1={820} x2={soundX} y2={880} stroke={SKYB} strokeWidth={6} />
        <PArrow x={soundX - 90} y={850} dx={80} dy={0} color={SKYB} w={6} />
        <text x={soundX + 16} y={866} fontFamily={MONO} fontWeight={700} fontSize={38} fill={SKYB}>SPEED OF SOUND</text>
      </g>}
    </g>
  );
};

// Texas outline (simplified) in map pixels: x = (lon + 107) * 70 + 280, y = (37 - lat) * 72 + 140
const TX: [number, number][] = [[-103, 36.5], [-100, 36.5], [-100, 34.56], [-98.5, 34.1], [-96.5, 33.8], [-94.04, 33.6], [-94.04, 31.0], [-93.5, 30.0], [-94.7, 29.4], [-96.3, 28.4],
  [-97.2, 27.6], [-97.4, 26.0], [-98.3, 26.1], [-99.5, 27.5], [-100.3, 28.3], [-101.0, 29.4], [-102.4, 29.8], [-103.2, 29.0], [-104.5, 29.6], [-106.6, 31.8], [-106.6, 32.0], [-103.06, 32.0]];
export const txp = (lon: number, lat: number): [number, number] => [(lon + 107) * 70 + 280, (37 - lat) * 72 + 140];
export const TexasShape: React.FC<{ k: number; fill?: string }> = ({ k, fill = "#2c3a2f" }) => {
  const d = TX.map(([lo, la], i) => { const [x, y] = txp(lo, la); return `${i ? "L" : "M"} ${x} ${y}`; }).join(" ") + " Z";
  return <path d={d} fill={fill} stroke="#ffe7a3" strokeWidth={5} strokeDasharray={`${5000 * k} 5000`} opacity={0.4 + 0.6 * k} />;
};

const Other: React.FC<{ t: number; at: At }> = ({ t, at }) => {
  const sites = [{ n: "BRYAN", lon: -96.37, lat: 30.67, i: 1, black: false }, { n: "ATHENS", lon: -95.85, lat: 32.2, i: 2, black: false }, { n: "WEST", lon: -97.09, lat: 31.8, i: 4, black: true }];
  return (
    <g>
      <TexasShape k={ramp(t, at(0) - 10, 30)} />
      {sites.map((s) => {
        const [x, y] = txp(s.lon, s.lat);
        const k = ramp(t, s.black ? at(0) : at(s.i), 12);
        const smokeK = s.black ? ramp(t, at(4), 20) : k;
        return (
          <Alive key={s.n} x={x} y={y} hit={s.black ? at(4) : at(s.i)} ring={s.black ? RED : AMBER} ringR={60}>
            <g opacity={Math.max(0.3, k)}>
              {smokeK > 0 && Array.from({ length: 8 }, (_, j) => { const u = ((t * 0.01 + j / 8) % 1); return <circle key={j} cx={x + 60 * u + 10 * Math.sin(t / 9 + j)} cy={y - 30 - 260 * u} r={14 + 34 * u} fill={s.black ? "#111111" : "#e8e4da"} opacity={0.7 * smokeK * (1 - u)} />; })}
              <circle cx={x} cy={y} r={16} fill={s.black ? RED : AMBER} stroke="#0d130f" strokeWidth={4} />
              <text x={s.n === "WEST" ? x - 150 : x + 26} y={s.n === "ATHENS" ? y - 24 : s.n === "WEST" ? y - 24 : y + 54} fontFamily={MONO} fontWeight={700} fontSize={40} fill={INK}>{s.n}</text>
            </g>
          </Alive>
        );
      })}
      <Stamp x={1480} y={420} t={t} at={at(3)} text="NO BLAST" color="#7fd1ff" size={58} rot={-6} />
      <PText x={1300} y={560} t={t} at={at(3) + 4} text="BRYAN · ATHENS" size={42} color={DIM} glow={false} />
      <PText x={1300} y={700} t={t} at={at(4)} text="CLEANER SMOKE" size={46} color={AMBER} glow={false} />
      <PText x={1300} y={300} t={t} at={at(5)} text="YES" size={64} color="#7fd1ff" glow={false} />
      <PText x={1300} y={360} t={t} at={at(6)} text="TWO TEXAS SITES" size={42} color={INK} glow={false} />
    </g>
  );
};

export default Salt;
