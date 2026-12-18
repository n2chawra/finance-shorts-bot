// A conference hall at street height, where pieces of the map join or part (Malaysia formed in 1963; Singapore out in
// 1965). A long table, a delegate for each party (`params.parties`: [{title, top}], up to four) with a name card,
// a wall chart whose pieces slide together or apart, a tall door. On the beat's words (`params.acts`): the delegates
// walk to their seats ("walk"), the papers slide down the table ("papers"), pens move and signatures run across the
// papers ("sign"), table flags pop up (`params.flags`, "flags"), two delegates shake hands ("shake"), the wall chart's
// pieces slide together ("join") or one slides away ("part"), the last delegate stands and walks out through the door
// ("leave"), a flag runs up the pole by the door (`params.newflag`, "newflag"), a sign drops in with the year
// (`params.fig.sign`, "sign"), and the camera pushes in on the table ("push"). `params.banner` names the sides.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive, Sign } from "../../flat/life";
import { Char } from "../../flat/cast";
import { FlagArt, hasFlag } from "../../flat/flags";
import { Pole, acts, clamp01, ease, has, type Any } from "./pieces";

const FLOOR = 820;
const SEATS = [520, 820, 1120, 1420];
const PIECE = ["#e0623a", "#e8456a", "#e89a2a", "#3f9a6a"];

const Table: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const when = acts(p, m.at);
  const wa = when("walk"), pa = when("papers"), si = when("sign"), fl = when("flags"), sk = when("shake"), jo = when("join"), pt = when("part");
  const le = when("leave"), nf = when("newflag"), sg = when("signb"), pu = when("push"), bn = when("banner", 0);
  const parties: { title: string; top?: string }[] = (P.parties ?? []).slice(0, 4);
  const flags: string[] = P.flags ?? [];
  const push = has(p, "push") ? ease(m.lerp([pu, pu + 30], [0, 1])) : 0;
  const walkK = has(p, "walk") ? m.lerp([wa, wa + 50], [0, 1]) : 1;
  const leaveK = has(p, "leave") ? m.lerp([le, le + 70], [0, 1]) : 0;
  const joinK = has(p, "join") ? ease(m.lerp([jo, jo + 40], [0, 1])) : has(p, "part") ? 1 : 0;
  const partK = has(p, "part") ? ease(m.lerp([pt, pt + 40], [0, 1])) : 0;
  const signText = P.fig?.sign ?? "";
  const last = parties.length - 1;
  return (
    <Stage p={p} bg="#e8dcc4">
      <View zoom={1.0 + 0.2 * push + m.wave(140, 0.005)} cx={960 + m.wave(120, 6)} cy={600 + 40 * push}>
        {/* the hall: panelled walls, tall windows with light falling in, a chandelier swaying */}
        <rect x={-600} y={-400} width={3200} height={FLOOR + 400} fill="#efe2c6" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-600 + i * 280} y={FLOOR - 260} width={250} height={240} fill="#d9c3a0" stroke={INK} strokeWidth={3} />)}
        {[200, 1500].map((wx) => (
          <g key={wx}>
            <rect x={wx} y={60} width={220} height={420} rx={100} fill="#bfe3f4" stroke={INK} strokeWidth={6} />
            <line x1={wx + 110} y1={60} x2={wx + 110} y2={480} stroke={INK} strokeWidth={4} />
            <path d={`M ${wx} 480 L ${wx + 220} 480 L ${wx + 320} ${FLOOR} L ${wx - 100} ${FLOOR} Z`} fill="#fff6d0" opacity={0.25 + 0.05 * Math.sin(m.t / 20)} />
          </g>
        ))}
        <g transform={`rotate(${Math.sin(m.t / 30) * 2} 960 -60)`}>
          <line x1={960} y1={-60} x2={960} y2={70} stroke={INK} strokeWidth={4} />
          <path d="M 890 70 L 1030 70 L 1000 110 L 920 110 Z" fill="#f2c230" stroke={INK} strokeWidth={4} />
        </g>
        {/* the wall chart: the pieces of the map as coloured shapes that slide together, or one that slides away */}
        <g transform="translate(700 150)">
          <rect x={0} y={0} width={520} height={300} rx={12} fill="#fbf3dc" stroke={INK} strokeWidth={6} />
          <rect x={10} y={10} width={500} height={280} fill="#9fd0e0" />
          {PIECE.slice(0, Math.max(2, parties.length)).map((c, i) => {
            const home = [[60, 120], [150, 210], [340, 70], [280, 130]][i]!;
            const apart = [[30, 140], [120, 250], [420, 40], [330, 160]][i]!;
            const away = i === last && partK > 0 ? [-40 * partK, 60 * partK] : [0, 0];
            const x = apart[0]! + (home[0]! - apart[0]!) * joinK + away[0]!, y = apart[1]! + (home[1]! - apart[1]!) * joinK + away[1]!;
            return <rect key={i} x={x} y={y} width={i === 1 ? 46 : 120} height={i === 1 ? 34 : 70} rx={14} fill={c} stroke={INK} strokeWidth={4} />;
          })}
        </g>
        {/* the door on the right, opening as a delegate leaves, and the pole beside it */}
        <rect x={1700} y={FLOOR - 380} width={200} height={380} fill="#5b3a1e" stroke={INK} strokeWidth={6} />
        <rect x={1700} y={FLOOR - 380} width={200 * (1 - 0.8 * clamp01(leaveK * 2) * (1 - clamp01((leaveK - 0.85) * 6)))} height={380} fill="#8a5a32" stroke={INK} strokeWidth={5} />
        {P.newflag ? <Pole x={1980} y={FLOOR} h={520} name={P.newflag} up={has(p, "newflag") ? m.lerp([nf, nf + 50], [0, 1]) : 0} w={170} /> : null}
        {/* the delegates, walking to their seats, then sitting behind the table */}
        {parties.map((d, i) => {
          const sx = SEATS[i]!;
          const from = i % 2 ? 2300 : -400;
          const kk = ease(clamp01(walkK * 1.4 - i * 0.12));
          let x = from + (sx - from) * kk;
          let face: "happy" | "neutral" | "worried" | "grin" = has(p, "sign") && m.t > si ? "happy" : "neutral";
          if (i === last && leaveK > 0) { x = sx + (1800 - sx) * ease(leaveK); face = "worried"; }
          const shaking = has(p, "shake") && (i === 0 || i === 1) && m.t > sk;
          const writing = has(p, "sign") && m.t > si && m.t < si + 60 && !(i === last && leaveK > 0);
          const armR: [number, number] = shaking ? [i === 0 ? 80 : 20, 40 + Math.sin(m.t / 2) * 12] : writing ? [120 + Math.sin(m.t / 1.5) * 10, 60] : [14, 8];
          return (
            <g key={i}>
              <Char x={x} y={FLOOR - 40} s={110} face={face} outfit="suit" top={d.top ?? PIECE[i]} armR={armR} look={[0.3, 0]} />
              <g transform={`translate(${sx} ${FLOOR - 150})`} opacity={kk >= 1 ? 1 : 0}>
                <rect x={-120} y={-30} width={240} height={60} rx={10} fill="#ffffff" stroke={INK} strokeWidth={4} />
                <text x={0} y={2} fontFamily="Poppins" fontWeight={800} fontSize={34} textAnchor="middle" dominantBaseline="central" fill={INK}>{d.title}</text>
              </g>
            </g>
          );
        })}
        {/* the long table, the papers sliding along it, signatures running across them, the table flags */}
        <Block x={300} y={FLOOR - 120} w={1340} h={40} fill="#7a4a26" />
        <rect x={330} y={FLOOR - 80} width={24} height={80} fill="#5b3a1e" /><rect x={1586} y={FLOOR - 80} width={24} height={80} fill="#5b3a1e" />
        {parties.map((_, i) => {
          const sx = SEATS[i]!;
          const k = has(p, "papers") ? ease(m.lerp([pa + i * 5, pa + i * 5 + 24], [0, 1])) : 1;
          const s = has(p, "sign") ? m.lerp([si + i * 8, si + i * 8 + 30], [0, 1]) : 0;
          return (
            <g key={i} transform={`translate(${960 + (sx - 960) * k - 50} ${FLOOR - 116})`} opacity={clamp01(k * 3)}>
              <rect x={0} y={0} width={100} height={30} fill="#fbf3dc" stroke={INK} strokeWidth={3} transform="skewX(-30)" />
              {s > 0 ? <path d={`M 10 18 q 10 -14 20 0 t 20 0 t 20 0`} stroke="#1d2a6b" strokeWidth={4} fill="none" pathLength={1} strokeDasharray={`${s} 1`} transform="skewX(-30)" /> : null}
            </g>
          );
        })}
        {flags.map((f, i) => {
          const k = has(p, "flags") ? m.pop(fl + i * 5) : 1;
          return hasFlag(f) && k > 0 ? (
            <g key={f} transform={`translate(${SEATS[i] ?? 960} ${FLOOR - 120}) scale(${k})`}>
              <line x1={0} y1={0} x2={0} y2={-120} stroke={INK} strokeWidth={4} />
              <FlagArt name={f} x={2} y={-120} w={84} h={42} wave />
            </g>
          ) : null;
        })}
        {signText ? <Sign x={1250} y={340} text={signText} w={Math.max(280, signText.length * 44 + 80)} size={76} pole={0} k={m.pop(sg < 100000 ? sg : 0)} hit={sg < 100000 ? sg : undefined} seed="tsign" /> : null}
      </View>
      {P.banner ? (
        <Alive x={640} y={110} k={m.pop(bn)} hit={bn} seed="banner" idle={0.3}>
          <rect x={150} y={66} width={980} height={92} rx={18} fill={INK} opacity={0.3} transform="translate(6 6)" />
          <rect x={150} y={66} width={980} height={92} rx={18} fill="#fff6e2" stroke={INK} strokeWidth={6} />
          <text x={640} y={114} fontFamily="Poppins" fontWeight={900} fontSize={46} textAnchor="middle" dominantBaseline="central" fill={INK}>{P.banner}</text>
        </Alive>
      ) : null}
      <SourceLine p={p} />
    </Stage>
  );
};
export default Table;
