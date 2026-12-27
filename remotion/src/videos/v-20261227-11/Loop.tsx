// New Orleans would be French, and the loop: a French Quarter street at dusk, close on a trumpet player on an iron
// balcony. On "Anyone" he lifts his trumpet and notes float off; on "Orleans" a NEW ORLEANS street sign drops and
// swings; on "France" the camera eases out and French flags unfurl on every balcony while a neighbour waves; on
// "Alaska" a flash cuts back to the Bering Strait, where Alaska, lifted with its REFUND receipt, slides west again;
// on "Russia" it glides toward Russia and lands exactly on the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Flash, Glow, INK, Limb, Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { Char } from "../../flat/cast";
import { FlagArt } from "../../flat/flags";
import { MapLabel } from "../../flat/map";
import { MapStage, ease, geoOf } from "./Atlas";
import { AlaskaGo, AlaskaHole, POSE0, RU_LABEL, Tear } from "./Hook";
import { FLAGS, LOOKS } from "./props";

type M = ReturnType<typeof motion>;

/** A French Quarter house front: two floors, tall shuttered windows, an iron balcony with a flag bracket. */
const House: React.FC<{ x: number; w: number; color: string; m: M; flagAt: number; seed: number }> = ({ x, w, color, m, flagAt, seed }) => {
  const top = 380, floor = 1000, base = 1560;
  const win = (wx: number, wy: number, lit: boolean) => (
    <g key={`${wx}-${wy}`}>
      <rect x={wx - 46} y={wy} width={92} height={200} rx={8} fill={lit ? "#ffd77a" : "#3a3550"} stroke={INK} strokeWidth={5} />
      <rect x={wx - 82} y={wy} width={34} height={200} fill="#3f7a5a" stroke={INK} strokeWidth={4} />
      <rect x={wx + 48} y={wy} width={34} height={200} fill="#3f7a5a" stroke={INK} strokeWidth={4} />
    </g>
  );
  const flagK = m.lerp([flagAt, flagAt + 14], [0, 1]);
  return (
    <g>
      <Block x={x} y={top} w={w} h={base - top} fill={color} />
      <rect x={x - 10} y={top - 30} width={w + 20} height={40} fill="#e8dcc0" stroke={INK} strokeWidth={5} />
      {[0.28, 0.72].map((u) => win(x + w * u, 560, (seed + Math.round(u * 10)) % 2 === 0))}
      {[0.28, 0.72].map((u) => win(x + w * u, 1150, true))}
      <Glow x={x + w * 0.5} y={1250} r={240} color="#ffcf6a" o={0.35 + 0.05 * Math.sin(m.t / 5 + seed)} />
      {/* the iron balcony */}
      <rect x={x - 20} y={floor - 10} width={w + 40} height={20} fill="#2a2a32" stroke={INK} strokeWidth={4} />
      <Limb a={[x - 20, floor - 120]} b={[x + w + 20, floor - 120]} w={8} color="#2a2a32" />
      {Array.from({ length: Math.round(w / 34) }, (_, i) => <line key={i} x1={x - 10 + i * 34} y1={floor - 120} x2={x - 10 + i * 34} y2={floor - 10} stroke="#2a2a32" strokeWidth={6} />)}
      {/* the flag bracket and the flag, unfurling on its word */}
      <Limb a={[x + w * 0.5, floor - 120]} b={[x + w * 0.5 + 60, floor - 240]} w={6} color="#8a8f99" />
      {flagK > 0 ? <FlagArt name={FLAGS.france!.flag!} x={x + w * 0.5 + 56} y={floor - 256} w={170 * flagK} h={112} wave /> : null}
    </g>
  );
};

const Trumpet: React.FC<{ hand: [number, number]; up: number }> = ({ hand, up }) => (
  <g transform={`translate(${hand[0]} ${hand[1]}) rotate(${-20 - 30 * up})`}>
    <rect x={-10} y={-6} width={90} height={12} rx={6} fill="#e8b62c" stroke={INK} strokeWidth={4} />
    <path d="M80,-6 L120,-28 L120,28 L80,6 Z" fill="#f2c94c" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

const Street: React.FC<{ p: SceneProps; m: M }> = ({ p, m }) => {
  const an = m.at("anyone", 2), or = m.at("orleans", 20), fr = m.at("france", 48);
  const out = ease((m.t - fr) / 26);
  const up = m.lerp([an, an + 10], [0, 1]);
  return (
    <Stage p={p} bg="#2e3558" vignette={0.35}>
      <View zoom={1.22 - 0.22 * out + m.wave(120, 0.008)} cx={540} cy={820 + 140 * out}>
        <rect x={-300} y={-200} width={1700} height={900} fill="#c06a5a" opacity={0.5} />
        <Glow x={540} y={260} r={700} color="#ff9e6a" o={0.45} />
        <House x={-120} w={520} color="#e7a6a0" m={m} flagAt={fr + 6} seed={1} />
        <House x={440} w={560} color="#f0cf7a" m={m} flagAt={fr} seed={2} />
        <rect x={-300} y={1560} width={1700} height={500} fill="#5a5560" />
        <rect x={-300} y={1560} width={1700} height={24} fill="#8a8590" />
        {/* the trumpet player on the right balcony, and a neighbour on the left one */}
        <Char x={720} y={990 + m.wave(50, 3)} s={150} outfit="shirt" top="#f4ecd8" pants="#3a3550" hair="side" hairColor="#2a2228" face={m.t >= an ? "happy" : "neutral"} look={[-1, 0]}
          armR={[90 + 40 * up, 70]} armL={[70 + 30 * up, 90]} holdR={(h) => <Trumpet hand={h} up={up} />} />
        <Char x={170} y={990 + m.wave(56, 3, 1)} s={140} who="priya" face={m.t >= fr ? "grin" : "neutral"} look={[1, 0]} armR={[m.lerp([fr, fr + 10], [20, 160]), 140]} />
        {m.t >= an ? [0, 1, 2].map((i) => {
          const ph = ((m.t - an) / 36 + i / 3) % 1;
          return <text key={i} x={880 + ph * 120 + Math.sin(ph * 9) * 20} y={820 - ph * 300} fontFamily="Poppins" fontWeight={900} fontSize={70} fill="#ffe9a0" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={1 - ph} data-probe="skip">♪</text>;
        }) : null}
        <Sign x={330} y={1560} text="NEW ORLEANS" size={56} pole={330} color="#2f6b4a" fg="#ffffff" k={m.pop(or)} hit={fr} seed="nola" />
      </View>
    </Stage>
  );
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const al = m.at("alaska", 80), ru = m.at("russia", 110);
  if (m.t < al) return <Street p={p} m={m} />;
  // back on the hook's map: the slide picks up from home and ends on the hook's frame-0 pose (k = 0.3)
  const sl = al + 14;   // "sliding", half a second after "Alaska"
  // it sits home, then on "sliding" lifts off its spot (the tear glowing) and creeps west: the hook's frame-0 pose
  const lift = POSE0.lift * m.lerp([sl - 4, sl + 10], [0, 1]);
  const k = POSE0.k * m.lerp([sl, m.end], [0, 1], (x) => x);
  const rot = -3 * m.lerp([sl - 4, sl + 10], [0, 1]) + Math.sin(m.t / 20) * 1.2 * m.lerp([sl, m.end], [0, 1]);
  return (
    <MapStage p={p} look={LOOKS.north} screen={<Flash k={m.lerp([al, al + 8], [0.9, 0])} />}>
      <AlaskaHole k={m.lerp([al, al + 10], [0, 1])} t={m.t} />
      <MapLabel at={RU_LABEL} text="RUSSIA" size={64} k={m.pop(ru)} hit={ru} />
      <AlaskaGo m={m} k={k} rot={rot} flagK={0} receipt={1} stampAt={1e9} lift={lift} />
      <Tear line={geoOf(p).yukon ?? []} k={m.lerp([sl - 4, sl + 6], [0, 1])} t={m.t} />
    </MapStage>
  );
};
export default Loop;
