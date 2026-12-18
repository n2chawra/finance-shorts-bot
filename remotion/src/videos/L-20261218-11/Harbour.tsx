// A harbour on the Strait of Malacca at street height (Malacca's trading port, the British colony at Singapore): a quay
// with shophouses and godowns, the sea beyond. On the beat's words (`params.acts`): trading ships sail in and drop sail
// ("ship", "shipb"), a steamer chugs in ("steamer"), porters carry crates ashore ("unload"), two merchants trade coins
// for cloth ("trade"), godowns and shophouses go up along the quay ("build"), people stream onto the quay ("crowd"), a
// flag runs up the harbour pole (`params.flag`, "flag"), a hanging sign drops in with the beat's year or name
// (`params.sign` / `params.fig.sign`, "sign"), and the camera slides along the quay ("pan") and pushes in ("push").
// An "A x B" banner (`params.banner`) names the two sides when the beat is an event.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Coin, INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive, Sign } from "../../flat/life";
import { Char } from "../../flat/cast";
import { Cloud, Crowd, Godown, Junk, Palm, Pole, Porter, Shophouses, Sky, Steamer, Water, acts, clamp01, ease, has, type Any } from "./pieces";

const QUAY = 760;

const Harbour: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const when = acts(p, m.at);
  const sh = when("ship"), sh2 = when("shipb"), st = when("steamer"), un = when("unload"), tr = when("trade");
  const bu = when("build"), cr = when("crowd"), fl = when("flag"), sg = when("sign"), pn = when("pan"), pu = when("push"), bn = when("banner", 0);
  const built = has(p, "build") ? m.lerp([bu, bu + 40], [0, 1]) : 1;
  const pan = has(p, "pan") ? ease(m.lerp([pn, pn + 40], [0, 1])) : 0;
  const push = has(p, "push") ? ease(m.lerp([pu, pu + 30], [0, 1])) : 0;
  const k1 = has(p, "ship") ? ease(m.lerp([sh, sh + 70], [0, 1])) : 1;
  const k2 = has(p, "shipb") ? ease(m.lerp([sh2, sh2 + 70], [0, 1])) : 0;
  const ks = has(p, "steamer") ? ease(m.lerp([st, st + 80], [0, 1])) : 0;
  const signText = P.fig?.sign ?? P.sign ?? "";
  const tradeK = has(p, "trade") ? m.lerp([tr, tr + 30], [0, 1]) : 0;
  return (
    <Stage p={p} bg="#8fd0ee">
      <View zoom={1.0 + 0.18 * push + m.wave(130, 0.006)} cx={960 + 520 * pan + m.wave(100, 8)} cy={560 + 60 * push}>
        <Sky kind={P.sky ?? "day"} />
        {[0, 1, 2, 3].map((i) => <Cloud key={i} x={-200 + i * 760} y={150 + (i % 2) * 70} s={1.1} t={m.t} speed={0.35} />)}
        {/* the far shore across the strait */}
        <path d="M -600 560 Q 200 500 900 548 T 2600 540 T 3400 556 L 3400 600 L -600 600 Z" fill="#6f9a6a" stroke={INK} strokeWidth={4} />
        <Water y={580} t={m.t} />
        {/* the ships on the water, coming in to the quay */}
        <Junk x={2300 - 1250 * k1} y={650} s={0.9} t={m.t} furl={clamp01((m.t - sh - 70) / 20)} />
        {k2 > 0 ? <Junk x={-500 + 1100 * k2} y={690} s={0.75} t={m.t + 30} sail="#e8c27a" flip /> : null}
        {ks > 0 ? <Steamer x={2600 - 1000 * ks} y={630} s={0.8} t={m.t} /> : null}
        {/* the quay and the town on it */}
        <rect x={-1000} y={QUAY} width={5000} height={400} fill="#c9a77a" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-1000 + i * 170} y1={QUAY} x2={-1000 + i * 170} y2={QUAY + 400} stroke="#a8875a" strokeWidth={4} />)}
        <Shophouses x={-150} y={QUAY} n={6} k={built} seed={P.seed ?? 0} s={0.9} />
        <Godown x={1500} y={QUAY} k={built} s={0.9} />
        <Godown x={1900} y={QUAY} k={clamp01(built * 1.2 - 0.2)} s={0.8} />
        <Palm x={1180} y={QUAY} h={260} t={m.t} seed={1} />
        <Palm x={2250} y={QUAY} h={230} t={m.t} seed={2} />
        <Pole x={1320} y={QUAY} name={P.flag ?? ""} up={has(p, "flag") ? m.lerp([fl, fl + 40], [0, 1]) : 0} />
        {/* porters carrying crates off the ship */}
        {has(p, "unload") ? [0, 1, 2].map((i) => (
          <Porter key={i} x0={1080} x1={1560} y={QUAY + 120} k={m.lerp([un + i * 14, un + i * 14 + 70], [0, 1])} t={m.t} seed={i} top={["#e0a030", "#2f7fc4", "#e0352b"][i]} />
        )) : null}
        {/* two merchants trading: coins arc one way, a bolt of cloth the other */}
        {has(p, "trade") ? (
          <g>
            <Alive x={720} y={QUAY + 150} k={m.pop(tr)} hit={tr} seed="m1"><Char x={720} y={QUAY + 150} s={90} face="happy" outfit="shirt" top="#2e9e5b" armR={[70 + 20 * tradeK, 30]} /></Alive>
            <Alive x={920} y={QUAY + 150} k={m.pop(tr)} hit={tr} seed="m2"><Char x={920} y={QUAY + 150} s={90} face="grin" outfit="shirt" top="#8a4fc8" armL={[70 + 20 * tradeK, 30]} /></Alive>
            {tradeK > 0 && tradeK < 1 ? <Coin x={760 + 120 * tradeK} y={QUAY - 40 - Math.sin(Math.PI * tradeK) * 120} r={26} /> : null}
            {tradeK > 0 ? <rect x={880 - 120 * tradeK} y={QUAY - 30 - Math.sin(Math.PI * clamp01(tradeK)) * 90} width={60} height={30} rx={8} fill="#e8456a" stroke={INK} strokeWidth={4} /> : null}
          </g>
        ) : null}
        <Crowd x={200} y={QUAY + 230} w={1300} n={has(p, "crowd") ? 16 : 6} k={has(p, "crowd") ? m.lerp([cr, cr + 50], [0, 1]) : 1} t={m.t} seed={3} s={50} />
      </View>
      {signText ? (
        <Sign x={820} y={250} text={signText} w={Math.max(260, signText.length * 40 + 80)} size={P.fig?.sign ? 72 : 50} pole={0}
          k={m.pop(sg < 100000 ? sg : 0)} hit={sg < 100000 ? sg : undefined} seed="hsign" />
      ) : null}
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
export default Harbour;
