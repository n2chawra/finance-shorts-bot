// Independence day on a big town field at street height (the Federation of Malaya, August 1957): a grandstand under
// bunting, two flagpoles, a clock tower behind. On the beat's words (`params.acts`): the crowd streams onto the field
// ("crowd"), the British flag runs down its pole ("lower"), the Federation of Malaya's flag runs up the other
// ("raise"), everyone cheers and throws hats ("cheer"), birds lift off the roof ("birds"), a hanging board drops in
// with the year (`params.fig.sign`, "sign"), fireworks burst over the stand ("fireworks"), and the camera pushes in to
// the poles ("push"). An "A x B" banner (`params.banner`) names the two sides.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive, Sign } from "../../flat/life";
import { Flock } from "../../flat/nature";
import { Cloud, Crowd, Palm, Pole, Sky, acts, clamp01, ease, has, type Any } from "./pieces";

const GROUND = 780;

const Burst: React.FC<{ x: number; y: number; k: number; color: string }> = ({ x, y, k, color }) => {
  if (k <= 0 || k >= 1) return null;
  return (
    <g opacity={1 - k}>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2, r = 40 + 130 * ease(k);
        return <line key={i} x1={x + Math.cos(a) * r * 0.5} y1={y + Math.sin(a) * r * 0.5} x2={x + Math.cos(a) * r} y2={y + Math.sin(a) * r + 30 * k * k} stroke={color} strokeWidth={8} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Field: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const when = acts(p, m.at);
  const cr = when("crowd"), lo = when("lower"), ra = when("raise"), ch = when("cheer"), bi = when("birds"), sg = when("sign"), fw = when("fireworks"), pu = when("push"), bn = when("banner", 0);
  const push = has(p, "push") ? ease(m.lerp([pu, pu + 30], [0, 1])) : 0;
  const cheer = has(p, "cheer") ? m.lerp([ch, ch + 12], [0, 1]) : 0;
  const signText = P.fig?.sign ?? P.sign ?? "";
  return (
    <Stage p={p} bg="#8fd0ee">
      <View zoom={1.0 + 0.22 * push + m.wave(140, 0.006)} cx={960 + 140 * push + m.wave(110, 6)} cy={560 - 40 * push}>
        <Sky kind={P.sky ?? "day"} />
        {[0, 1, 2].map((i) => <Cloud key={i} x={-100 + i * 800} y={140 + (i % 2) * 60} s={1.0} t={m.t} speed={0.3} />)}
        {/* the town behind: a clock tower and the long grandstand with its bunting */}
        <Block x={180} y={300} w={120} h={480} fill="#e8d8b8" />
        <path d="M 170 300 L 240 210 L 310 300 Z" fill="#b5452e" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={240} cy={360} r={40} fill="#fbf3dc" stroke={INK} strokeWidth={5} />
        <line x1={240} y1={360} x2={240} y2={332} stroke={INK} strokeWidth={5} transform={`rotate(${m.t * 0.5} 240 360)`} />
        <Block x={420} y={520} w={1180} h={260} fill="#f4ecd8" />
        <path d="M 400 520 L 1620 520 L 1580 470 L 440 470 Z" fill="#2e6e9e" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {Array.from({ length: 24 }, (_, i) => (
          <path key={i} d={`M ${440 + i * 48} 470 l 24 ${26 + Math.sin(m.t / 10 + i) * 3} l 24 ${-26 - Math.sin(m.t / 10 + i) * 3}`} fill={["#e0352b", "#f2c230", "#2f7fc4", "#ffffff"][i % 4]} stroke={INK} strokeWidth={2} />
        ))}
        {Array.from({ length: 4 }, (_, r) => <rect key={r} x={440} y={560 + r * 50} width={1140} height={10} fill="#c9b48a" />)}
        <Palm x={1760} y={GROUND} h={300} t={m.t} seed={2} />
        <Palm x={60} y={GROUND} h={260} t={m.t} seed={5} />
        {/* the field */}
        <rect x={-1000} y={GROUND} width={4000} height={500} fill="#5fae5a" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-600 + i * 260} y={GROUND} width={130} height={500} fill="#6ab863" />)}
        {/* the two flagpoles in front of the stand */}
        <Pole x={860} y={GROUND} h={560} name={P.old ?? "United Kingdom"} up={1} down={has(p, "lower") ? m.lerp([lo, lo + 50], [0, 1]) : 0} />
        <Pole x={1100} y={GROUND} h={560} name={P.new ?? "Federation of Malaya"} up={has(p, "raise") ? m.lerp([ra, ra + 60], [0, 1]) : 0} />
        {/* the crowd on the field, cheering on the word */}
        <Crowd x={180} y={GROUND + 120} w={1560} n={22} k={has(p, "crowd") ? m.lerp([cr, cr + 60], [0, 1]) : 1} t={m.t} cheer={cheer} s={64} seed={1} />
        {/* hats thrown up on the cheer */}
        {cheer > 0 ? Array.from({ length: 8 }, (_, i) => {
          const u = clamp01((m.t - ch - i * 3) / 40);
          if (u <= 0 || u >= 1) return null;
          return <ellipse key={i} cx={300 + i * 180} cy={GROUND + 20 - Math.sin(Math.PI * u) * 260} rx={26} ry={10} fill={["#f2c230", "#ffffff", "#e0352b"][i % 3]} stroke={INK} strokeWidth={3} transform={`rotate(${u * 540} ${300 + i * 180} ${GROUND + 20 - Math.sin(Math.PI * u) * 260})`} />;
        }) : null}
        {has(p, "birds") ? <Flock x0={500} y0={480} x1={1600} y1={120} k={m.lerp([bi, bi + 70], [0, 1])} t={m.t} n={9} s={44} /> : null}
        {has(p, "fireworks") ? [0, 1, 2, 3, 4].map((i) => (
          <Burst key={i} x={500 + i * 230} y={200 + (i % 2) * 80} k={m.lerp([fw + i * 9, fw + i * 9 + 36], [0, 1])} color={["#f2c230", "#e0352b", "#ffffff", "#2f7fc4", "#f2c230"][i]!} />
        )) : null}
        {signText ? (
          <Sign x={1420} y={300} text={signText} w={Math.max(280, signText.length * 44 + 80)} size={76} pole={0} k={m.pop(sg < 100000 ? sg : 0)} hit={sg < 100000 ? sg : undefined} seed="fsign" />
        ) : null}
      </View>
      {P.banner ? (
        <Alive x={640} y={110} k={m.pop(bn)} hit={bn} seed="banner" idle={0.3}>
          <rect x={250} y={66} width={780} height={92} rx={18} fill={INK} opacity={0.3} transform="translate(6 6)" />
          <rect x={250} y={66} width={780} height={92} rx={18} fill="#fff6e2" stroke={INK} strokeWidth={6} />
          <text x={640} y={114} fontFamily="Poppins" fontWeight={900} fontSize={50} textAnchor="middle" dominantBaseline="central" fill={INK}>{P.banner}</text>
        </Alive>
      ) : null}
      <SourceLine p={p} />
    </Stage>
  );
};
export default Field;
