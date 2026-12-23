// Spin: "The blade still wants to turn. Its teeth are stuck in the block, so it rolls down it like a wheel, taking its
// axle along."
// The dark studio, the saw side-on, its cabinet seen through: the blade on its axle (the arbor), the axle on a swinging
// arm that pivots at the front, the brake cartridge behind the blade. "blade": the cabinet's side goes see-through.
// "turn": spin arrows keep running round the stopped blade. "teeth": the teeth buried in the block light amber.
// "stuck" (close on the brake): the block holds, sparks dying. "rolls" (medium on the brake): the blade rolls down the
// block's face and the arm starts to swing. "wheel": a ghost wheel beside it rolls down a ghost wall the same way.
// "axle" (medium on the arm): an arrow at the blade's centre drags it downward.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { bladeCentre, brakeContact, Camera3D, Focus, glow, Label3D, SAW, TableSaw, TECH } from "../../three/index";
import { Arrow, camKeys, IllTag, keys, k01, q, SIDE, SpinArrows, StudioStage } from "./props";

const ROLL = 0.22;

/** The comparison, as a small inset card (2D, over the stage): a wheel pressed against a wall rolls down it, turning the
 * same way the blade turns against the block. `k` brings the card in, `t` 0..1 rolls the wheel. */
const WheelInset: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  if (k <= 0.01) return null;
  const r = 70, y = 80 + 190 * t, turn = (190 * t) / r;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, opacity: k }}>
      <g transform={`translate(70, ${330 + 30 * (1 - k)})`}>
        <rect x={0} y={0} width={360} height={430} rx={28} fill="rgba(8,11,22,0.78)" stroke="rgba(191,232,255,0.55)" strokeWidth={4} />
        <rect x={60} y={30} width={26} height={330} rx={6} fill="#c9a36a" />
        <g transform={`translate(${86 + r}, ${y}) rotate(${(turn * 180) / Math.PI})`}>
          <circle r={r} fill="#2b3240" stroke="#bfe8ff" strokeWidth={8} />
          {[0, 60, 120].map((a) => <line key={a} x1={-r + 10} y1={0} x2={r - 10} y2={0} stroke="#bfe8ff" strokeWidth={6} transform={`rotate(${a})`} />)}
          <circle r={12} fill="#ffb347" />
        </g>
        <path d={`M ${86 + r + r + 22} ${y - 30} a 40 40 0 0 1 0 60`} fill="none" stroke={TECH.cyan} strokeWidth={6} />
        <line x1={300} y1={130} x2={300} y2={290} stroke={TECH.amber} strokeWidth={8} strokeLinecap="round" />
        <path d="M 284 270 L 300 300 L 316 270 Z" fill={TECH.amber} />
        <text x={180} y={405} textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight={700} fontSize={44} fill="#e8f4ff">like a wheel</text>
      </g>
    </svg>
  );
};

const Spin: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const blade = m.at("blade", 17);
  const turn = m.at("turn", 48);
  const teeth = m.at("teeth", 64);
  const stuck = m.at("stuck", 79);
  const rolls = m.at("rolls", 125);
  const wheel = m.at("wheel", 164);
  const axle = m.at("axle", 187);
  const drop = keys(f, [[rolls, 0], [p.beat.frames, ROLL]], (x) => x * x);
  const see = 0.35 + 0.65 * k01(f, blade, 12);
  const c = bladeCentre(drop);
  const hit = brakeContact(drop);
  return (
    <StudioStage f={f} motes={[0, 0.7, 0]} overlay={<><IllTag /><WheelInset k={k01(f, wheel, 10) * (1 - k01(f, axle + 10, 10))} t={k01(f, wheel + 4, 30)} /></>}>
      <Camera3D keys={camKeys(p, SIDE)} seed="v2322-spin" drift={0.003} />
      <Focus at={f < stuck ? SIDE.mech!.look : f < axle ? SIDE.brakeLow!.look : c} range={0.5} />
      <TableSaw see={see} fence={false} ext={false} drop={drop} blade={0.6 * drop} brake={1} marks={1} spark={0.6 * (1 - k01(f, stuck, 20))} f={f} hit={[stuck, rolls]} />
      <SpinArrows c={c} r={0.16} f={f} k={k01(f, turn, 10)} speed={0.06} side={1} />
      {/* the teeth buried in the block */}
      {f >= teeth && <mesh position={[hit[0], hit[1], 0.016]} material={glow(TECH.amber, q(0.4 + 0.5 * k01(f, teeth, 6)))} userData={{ noClip: true }}><sphereGeometry args={[0.012, 16, 10]} /></mesh>}
      <Arrow at={[c[0], c[1] - 0.01, 0.03]} dir={[0, -1]} len={0.11} k={k01(f, axle, 10)} color={TECH.amber} r={0.006} />
      <Label3D at={hit} offset={[-0.08, -0.1, 0.05]} text="TEETH STUCK IN THE BLOCK" start={stuck + 2} end={wheel} px={50} color={TECH.amber} />
      <Label3D at={[SAW.pivot[0], SAW.pivot[1], 0]} offset={[0.06, -0.1, 0.05]} text="PIVOT" start={blade + 10} end={stuck} px={52} color={TECH.cyan} />
      <Label3D at={c} offset={[0.1, -0.14, 0.05]} text="AXLE" start={axle + 2} px={56} color={TECH.amber} />
    </StudioStage>
  );
};
export default Spin;
