// Shared pieces for "The British Empire was ruled from this tiny island" (device: lift and compare). The channel's
// vintage world map; the lands Britain held in 1922 drawn as one red `Union` over today's countries (the named ones
// lifted out of it into their own flags on their beats); today's United Kingdom in its Union Jack, lifted at true scale.
// The Israeli-Palestinian area is left out of the empire's fill (the channel never draws that conflict's map).
import React from "react";
import { useCurrentFrame } from "remotion";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { Union } from "../../flat/union";

export type LL = [number, number];
export type Cam = { center: LL; scale: number };

export const SEA = "#4f8fa6";
export const RED = "#c63b3b";
export const UK = "United Kingdom";

/** The empire at its 1922 peak on today's map, nearest Britain first (the order the red spreads). */
export const EMPIRE = [
  "United Kingdom", "Ireland", "Malta", "Cyprus", "N. Cyprus", "Canada", "Bahamas", "Jamaica", "Belize", "Trinidad and Tobago", "Guyana",
  "Gambia", "Sierra Leone", "Ghana", "Nigeria", "Sudan", "S. Sudan", "Iraq", "Jordan", "Kuwait", "Bahrain", "Qatar",
  "United Arab Emirates", "Somaliland", "Uganda", "Kenya", "Tanzania", "Zambia", "Malawi", "Zimbabwe", "Botswana", "Namibia",
  "South Africa", "Lesotho", "Pakistan", "India", "Bangladesh", "Myanmar", "Sri Lanka", "Malaysia", "Singapore", "Brunei",
  "Australia", "Papua New Guinea", "New Zealand", "Fiji", "Falkland Is.",
];

export const BRITAIN: Cam = { center: [-3, 54.5], scale: 2600 };
export const ATLANTIC: Cam = { center: [-30, 40], scale: 520 };
export const WORLD: Cam = { center: [40, 12], scale: 230 };
export const CANADA: Cam = { center: [-96, 58], scale: 700 };
export const SASIA: Cam = { center: [83, 23], scale: 1050 };
export const AFRICA: Cam = { center: [20, 0], scale: 470 };
export const OCEANIA: Cam = { center: [150, -30], scale: 520 };

const mix = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));
export const camMix = (a: Cam, b: Cam, k: number): Cam => {
  let dl = b.center[0] - a.center[0];
  if (dl > 180) dl -= 360;
  if (dl < -180) dl += 360;
  return { center: [a.center[0] + dl * Math.max(0, Math.min(1, k)), mix(a.center[1], b.center[1], k)], scale: Math.exp(mix(Math.log(a.scale), Math.log(b.scale), k)) };
};

/** Wave crests drifting on the sea. */
export const SeaMarks: React.FC<{ o?: number }> = ({ o = 0.4 }) => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 34; r++) for (let c = 0; c < 18; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 50, y = r * 62 - 40 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={6} strokeLinecap="round" opacity={o}>{marks}</g>;
};

/** The old world map, `cam` framing it. */
export const EMap: React.FC<{ cam: Cam; colors?: Record<string, Fill>; children?: React.ReactNode }> = ({ cam, colors = {}, children }) => (
  <WorldMap w={1080} h={1920} center={cam.center} scale={cam.scale} look="vintage" political={0.3} sea={SEA} hide={["Israel", "Palestine"]}
    detail={cam.scale > 1400 ? "50m" : "110m"} colors={colors}>
    <SeaMarks />
    {children}
  </WorldMap>
);

/** The empire in red, `k` how far it has spread (nearest Britain first), leaving out `except` (lit in their flags). */
export const Empire: React.FC<{ k?: number; except?: string[]; hit?: number; o?: number; trace?: number }> = ({ k = 1, except = [], hit, o = 1, trace = 0 }) => (
  <Union names={EMPIRE.filter((n) => !except.includes(n))} fill={RED} k={k} hit={hit} opacity={o} trace={trace} />
);

/** Draw something at a map point (inside the map). */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** A big question mark at (x, y), dropping in on `k` and wobbling. */
export const QMark: React.FC<{ x: number; y: number; k: number; size?: number }> = ({ x, y, k, size = 220 }) => {
  if (k <= 0) return null;
  const t = useCurrentFrame();
  const drop = (1 - Math.min(1, k)) * -200;
  return (
    <g transform={`translate(${x} ${y + drop}) rotate(${Math.sin(t / 6) * 8}) scale(${Math.min(1.1, k)})`}>
      <text x={6} y={10} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill="#1d1a2b" opacity={0.3}>?</text>
      <text x={0} y={0} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill="#ffd84a" stroke="#1d1a2b" strokeWidth={12} paintOrder="stroke">?</text>
    </g>
  );
};

export default EMap;

/** Where the hook's pull-back lands (the red beat starts from here, so the cut between them doesn't jump). */
export const HOOK_END: Cam = camMix(BRITAIN, ATLANTIC, 0.8);
/** How far the red has spread when the hook ends (the red beat carries on from it). */
export const HOOK_SPREAD = 0.3;

/** The sea lanes the red runs out along from Britain (west to Canada, the Caribbean, down to West Africa, the Med). */
export const LANES: LL[][] = [
  [[-5, 51], [-30, 50], [-58, 46]],
  [[-6, 50], [-35, 35], [-66, 22], [-76, 18.5]],
  [[-6, 49.5], [-15, 35], [-17, 20], [-13, 8.5]],
  [[-5, 49], [-10, 40], [-6, 36], [6, 37.5], [14.4, 35.9]],
];
