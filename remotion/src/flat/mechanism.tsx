// A study-rule piece for the flat kit (owner-approved build, 2026-12-08): Geography's study of "How Two
// Switches Control One Light" (rule mechanical-cutaway-explain). Pure function of the values it is given
// (`click` from the beat's motion, on its spoken word); draws no figures.
import React, { useId } from "react";
import { Ball, Block, Glow, INK, Limb, STROKE, shade } from "./kit";
import { mechanismPose } from "./mechanismGeo";

export { mechanismPose };

// a coil spring from a to b as a zigzag (n coils, w wide)
function springPath(a: [number, number], b: [number, number], n: number, w: number): string {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const pts: string[] = [`M ${a[0]} ${a[1]}`];
  for (let i = 1; i < n * 2; i++) {
    const t = i / (n * 2), s = i % 2 ? 1 : -1;
    pts.push(`L ${a[0] + dx * t + nx * w * s} ${a[1] + dy * t + ny * w * s}`);
  }
  pts.push(`L ${b[0]} ${b[1]}`);
  return pts.join(" ");
}

/** Extreme close-up mechanism preview: a macro shot of a switch's insides with a shallow depth of field. The
 * metal contacts are pin-sharp in the middle while the housing edge in front and the parts behind melt into
 * soft blur and bokeh; on the click word the metal rocker arm rotates on its pivot, the coil spring under it
 * compresses, and the arm's contact snaps onto the fixed contact with a spark. Use when explaining how the
 * internal components of a switch, lock, relay or button work (`click` = 0..1 on the spoken word). */
export const MechanismMacro: React.FC<{
  x: number;
  y: number;
  /** scale: 1 ≈ 900 px wide */
  s?: number;
  click: number;
  /** depth of field: 0 = all sharp, 1 = the macro look (front and back blurred) */
  dof?: number;
  metal?: string;
  copper?: string;
  housing?: string;
}> = ({ x, y, s = 1, click, dof = 1, metal = "#c9ced6", copper = "#d9894a", housing = "#2e3340" }) => {
  const id = useId().replace(/:/g, "");
  const pose = mechanismPose(click);
  const blur = 14 * dof;
  // the pivot and arm in local units (the piece is drawn round 0,0)
  const pivot: [number, number] = [-260, 40];
  const armLen = 520;
  const rad = (pose.angle * Math.PI) / 180;
  const tip: [number, number] = [pivot[0] + armLen * Math.cos(rad), pivot[1] + armLen * Math.sin(rad)];
  const springTop: [number, number] = [pivot[0] + 260 * Math.cos(rad), pivot[1] + 260 * Math.sin(rad) + 22];
  const springBase: [number, number] = [springTop[0], 260];   // fixed on the base: the arm coming down compresses it
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <filter id={`back-${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={blur} /></filter>
        <filter id={`front-${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={blur * 1.6} /></filter>
      </defs>
      {/* behind the focus plane: the housing floor and bokeh, out of focus */}
      <g filter={blur > 0 ? `url(#back-${id})` : undefined} opacity={0.9}>
        <Block x={-560} y={-260} w={1120} h={520} fill={housing} r={40} shadow={false} />
        {[[-400, -170, 46], [330, -190, 34], [420, 150, 52], [-470, 170, 30], [120, -220, 26]].map(([bx, by, br], i) => (
          <circle key={i} cx={bx} cy={by} r={br} fill={shade(metal, 0.3)} opacity={0.35} />
        ))}
      </g>
      {/* in focus: the base, the fixed contact, the spring, the arm and its contact */}
      <Block x={-380} y={260} w={760} h={60} fill={shade(housing, 0.25)} r={10} />
      <Block x={180} y={210} w={130} h={50} fill={copper} r={8} />
      <path d={springPath(springBase, springTop, 6, 30)} fill="none" stroke={INK} strokeWidth={STROKE * 2 + 8} strokeLinejoin="round" />
      <path d={springPath(springBase, springTop, 6, 30)} fill="none" stroke={metal} strokeWidth={8} strokeLinejoin="round" />
      <Limb a={pivot} b={tip} w={34} color={metal} />
      <Ball x={tip[0]} y={tip[1] + 18} r={26} fill={copper} />
      <Ball x={pivot[0]} y={pivot[1]} r={30} fill={shade(metal, -0.25)} />
      {pose.contact > 0 && <Glow x={244} y={210} r={110} color="#ffd36b" o={0.85} />}
      {/* in front of the focus plane: the housing's near edge, very soft */}
      <g filter={blur > 0 ? `url(#front-${id})` : undefined} opacity={0.75}>
        <Block x={-600} y={330} w={1200} h={120} fill={shade(housing, -0.3)} r={30} shadow={false} />
      </g>
    </g>
  );
};
