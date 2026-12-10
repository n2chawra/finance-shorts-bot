// Section (flat, cross-section sheet): the ground under Lake Peigneur cut open: the shallow lake on top with the rig,
// mud and clay, and a tall column of salt with the mine's rooms and pillars carved into it. Modes (params.mode):
//   under     the ground draws on under the water; the salt column rises; the rooms light; the lift shaft draws down
//             from the shore; SALT and MINE type on;
//   drill     closer: the drill string draws down from the rig; the bit glows amber at the salt; it breaks through the
//             room's ceiling (red, chips falling); a jet of water spurts into the room;
//   dissolve  close on the hole: water pours down it, the salt walls melt back, the hole widens (a width bar grows),
//             the lake above sinks into a funnel as the camera pulls back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { AMBER, Chip, Grid, ICE, moments, ramp, RED, TypeText, W } from "./ui";

type Params = { mode?: string };
const WATER_TOP = 470, MUD_TOP = 560, SALT_TOP = 720, ROOF = 930, ROOM_H = 120, ROOM2 = 1110;
const HOLE_X = 600;
const LAKE_C = "#8a7f55", MUD = "#8b6b47", CLAY = "#a5835a", SALT = "#f4f1ea", SALT_EDGE = "#c7c2b5", ROOM = "#3b3e44";

/** The rig in silhouette on the water: barge, derrick, drill string top. */
const Rig: React.FC<{ x: number; y: number; t: number; tilt?: number }> = ({ x, y, t, tilt = 0 }) => (
  <g transform={`rotate(${tilt} ${x} ${y})`}>
    <rect x={x - 110} y={y - 30} width={220} height={34} fill="#7c3f26" stroke="#111" strokeWidth={3} />
    <path d={`M ${x - 45} ${y - 30} L ${x - 12} ${y - 260} L ${x + 12} ${y - 260} L ${x + 45} ${y - 30}`} fill="none" stroke="#b3352b" strokeWidth={6} />
    {Array.from({ length: 6 }, (_, i) => { const yy = y - 30 - i * 38, w = 45 - i * 5.5; return <line key={i} x1={x - w} y1={yy} x2={x + w - 5} y2={yy - 38} stroke="#b3352b" strokeWidth={3} />; })}
    <rect x={x - 90} y={y - 70} width={50} height={40} fill="#e6e4dd" stroke="#111" strokeWidth={3} />
    <rect x={x - 3} y={y - 250} width={6} height={230} fill="#9aa0a6" />
    <circle cx={x} cy={y - 262} r={8 + Math.sin(t / 6)} fill="#ffd27a" />
  </g>
);

/** Rooms and pillars of the mine in the salt: room bands with pillars standing in them. */
const Rooms: React.FC<{ k: number; flood?: number }> = ({ k, flood = 0 }) => (
  <g opacity={k}>
    {[ROOF, ROOM2].map((y, li) => (
      <g key={li}>
        <rect x={250} y={y} width={600} height={ROOM_H} fill={ROOM} />
        {flood > 0 && li === 0 ? <rect x={250} y={y + ROOM_H * (1 - flood)} width={600} height={ROOM_H * flood} fill="#5f86a8" opacity={0.9} /> : null}
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={270 + i * 105} y={y} width={52} height={ROOM_H} fill={SALT} stroke={SALT_EDGE} strokeWidth={2} />)}
        {Array.from({ length: 5 }, (_, i) => <circle key={`l${i}`} cx={348 + i * 105} cy={y + 18} r={6} fill="#ffe08a" />)}
      </g>
    ))}
  </g>
);

const Section: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "under";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const pre = mode !== "under";

  // shared state per mode
  const ground = pre ? 1 : ramp(t, e("under") - 4, 14);
  const salt = pre ? 1 : ramp(t, e("salt") - 2, 16);
  const rooms = pre ? 1 : ramp(t, e("mine"), 12);
  const shaft = pre ? 1 : ramp(t, e("deep"), 16);
  const drill = mode === "under" ? 0 : mode === "drill" ? ramp(t, e("drill") - 2, Math.max(10, e("bit") - e("drill") + 6)) : 1;
  const broke = mode === "dissolve" ? 1 : mode === "drill" ? ramp(t, e("punched"), 6) : 0;
  const jet = mode === "dissolve" ? 1 : mode === "drill" ? ramp(t, e("roof"), 10) : 0;
  const widen = mode === "dissolve" ? ramp(t, e("hole"), Math.max(14, e("wider") - e("hole") + 10)) : 0;
  const torrent = mode === "dissolve" ? ramp(t, e("growing"), 12) : 0;
  const sinkLake = mode === "dissolve" ? ramp(t, e("wider"), 18) : 0;
  const holeW = 26 + 220 * widen;
  const bitY = MUD_TOP + (ROOF - MUD_TOP) * drill;
  const flood = mode === "dissolve" ? 0.2 + 0.6 * widen : jet * 0.15;

  let zoom = 1, cy = 900;
  if (mode === "under") { const zin = ramp(t, e("mine"), 12) - ramp(t, e("plug"), 12); zoom = 1 + 0.22 * zin; cy = 900 + 120 * zin; }
  if (mode === "drill") { const zin = ramp(t, e("punched") - 3, 10) - ramp(t, e("roof") + 4, 12); zoom = 1.1 + 0.18 * zin; cy = 860 + 60 * zin; }
  if (mode === "dissolve") { const zout = ramp(t, e("hole"), 12) * 0.5 + ramp(t, e("wider"), 14) * 0.5; zoom = 1.3 - 0.3 * zout; cy = 900 - 80 * zout; }

  // the funnel in the lake surface over the hole
  const dip = 120 * sinkLake;
  const lakePath = `M -200 ${WATER_TOP} L ${HOLE_X - 260} ${WATER_TOP} C ${HOLE_X - 120} ${WATER_TOP} ${HOLE_X - 60} ${WATER_TOP + dip} ${HOLE_X} ${WATER_TOP + dip} C ${HOLE_X + 60} ${WATER_TOP + dip} ${HOLE_X + 120} ${WATER_TOP} ${HOLE_X + 260} ${WATER_TOP} L ${W + 200} ${WATER_TOP} L ${W + 200} ${MUD_TOP} L -200 ${MUD_TOP} Z`;
  // the hole through mud and salt, widening into a cone as the salt dissolves
  const hw = holeW / 2;
  const holePath = `M ${HOLE_X - 13} ${MUD_TOP} L ${HOLE_X + 13} ${MUD_TOP} L ${HOLE_X + 13 + hw * 0.4} ${SALT_TOP} L ${HOLE_X + hw} ${ROOF} L ${HOLE_X - hw} ${ROOF} L ${HOLE_X - 13 - hw * 0.4} ${SALT_TOP} Z`;
  const grains = Array.from({ length: 22 }, (_, i) => {
    const life = ((t * 1.4 + i * 13) % 40) / 40;
    const side = i % 2 ? 1 : -1;
    const yy = SALT_TOP + 20 + ((i * 47) % (ROOF - SALT_TOP - 40));
    return { x: HOLE_X + side * (hw * (0.5 + 0.5 * (yy - SALT_TOP) / (ROOF - SALT_TOP)) - life * 30), y: yy + life * 40, o: (1 - life) * (mode === "dissolve" ? ramp(t, e("dissolves"), 8) : 0) };
  });
  return (
    <Grid t={t} zoom={zoom} cx={W / 2} cy={cy} tag="principle"
      html={
        <>
          {mode === "under" && <Chip t={t} at={e("lake") - 2} text="UNDER THE LAKE" top={300} size={50} color="#f2f4f5" border={ICE} />}
          {mode === "drill" && <Chip t={t} at={e("drill")} text="DRILL STRING" top={300} size={50} color={AMBER} border={AMBER} />}
          {mode === "drill" && <Chip t={t} at={e("punched")} text="THROUGH THE MINE ROOF" top={395} size={46} color={RED} border={RED} />}
          {mode === "dissolve" && <Chip t={t} at={e("fresh")} text="FRESH WATER" top={300} size={52} color={ICE} border={ICE} />}
          {mode === "dissolve" && <Chip t={t} at={e("salt")} text="+ SALT = SALT DISSOLVES" top={395} size={44} color={AMBER} border={AMBER} />}
        </>
      }>
      {/* sky and the far shore */}
      <rect x={-200} y={200} width={W + 400} height={WATER_TOP - 200} fill="#d9e6ef" />
      <rect x={-200} y={WATER_TOP - 24} width={170} height={24} fill="#6f7f4a" />
      {/* the ground: mud and clay bands, the salt column */}
      <g opacity={ground}>
        <rect x={-200} y={MUD_TOP} width={W + 400} height={SALT_TOP - MUD_TOP + 40} fill={MUD} />
        <rect x={-200} y={MUD_TOP + 70} width={W + 400} height={50} fill={CLAY} opacity={0.7} />
        <rect x={-200} y={SALT_TOP + 40} width={W + 400} height={1400} fill="#7a5c3c" />
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={((i * 173) % 1300) - 100} cy={MUD_TOP + 30 + ((i * 61) % 150)} r={5} fill="#5e4630" />)}
      </g>
      <g transform={`translate(0 ${(1 - salt) * 900})`} opacity={salt > 0 ? 1 : 0}>
        <path d={`M 200 1900 L 200 ${SALT_TOP + 60} Q 200 ${SALT_TOP} 300 ${SALT_TOP} L 800 ${SALT_TOP} Q 900 ${SALT_TOP} 900 ${SALT_TOP + 60} L 900 1900 Z`} fill={SALT} stroke={SALT_EDGE} strokeWidth={4} />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1={220} y1={SALT_TOP + 90 + i * 140} x2={880} y2={SALT_TOP + 70 + i * 140} stroke={SALT_EDGE} strokeWidth={2} opacity={0.6} />)}
      </g>
      <Rooms k={rooms} flood={flood} />
      {/* the lift shaft from the shore down to the rooms */}
      <rect x={90} y={WATER_TOP - 30} width={34} height={(ROOM2 + ROOM_H - WATER_TOP + 30) * shaft} fill="#2a2c30" />
      <rect x={124} y={ROOF + ROOM_H / 2 - 10} width={126 * shaft} height={20} fill="#2a2c30" />
      <rect x={124} y={ROOM2 + ROOM_H / 2 - 10} width={126 * shaft} height={20} fill="#2a2c30" />
      {/* the hole, then the lake over it */}
      {mode !== "under" && drill > 0 ? (
        <g>
          {broke > 0 ? <path d={holePath} fill="#6f8fb0" opacity={0.9} /> : null}
          <rect x={HOLE_X - 4} y={WATER_TOP} width={8} height={bitY - WATER_TOP} fill="#9aa0a6" opacity={mode === "dissolve" ? 1 - widen : 1} />
          <Alive x={HOLE_X} y={bitY} hit={e("punched")} idle={0}>
            <path d={`M ${HOLE_X - 16} ${bitY - 12} L ${HOLE_X + 16} ${bitY - 12} L ${HOLE_X} ${bitY + 18} Z`} fill={t >= e("bit") ? AMBER : "#6d6f72"} stroke="#111" strokeWidth={3} opacity={mode === "dissolve" ? 1 - widen : 1} />
          </Alive>
          {broke > 0 ? <rect x={HOLE_X - 70} y={ROOF - 6} width={140} height={12} fill={RED} /> : null}
          {mode === "drill" && broke > 0 ? Array.from({ length: 8 }, (_, i) => {
            const u = Math.min(1, (t - e("punched")) / 24);
            return <rect key={i} x={HOLE_X - 40 + i * 11} y={ROOF + u * (40 + i * 9)} width={9} height={9} fill={SALT} stroke={SALT_EDGE} opacity={1 - u * 0.6} />;
          }) : null}
          {jet > 0 ? <path d={`M ${HOLE_X} ${ROOF} Q ${HOLE_X + 10} ${ROOF + 60} ${HOLE_X - 30 * jet} ${ROOF + ROOM_H * jet}`} stroke="#5f86a8" strokeWidth={16 + 50 * torrent + 40 * widen} fill="none" strokeLinecap="round" /> : null}
          {mode === "dissolve" ? <path d={`M ${HOLE_X} ${WATER_TOP + dip} L ${HOLE_X} ${ROOF}`} stroke="#6f8fb0" strokeWidth={14 + 70 * torrent + 120 * widen} strokeDasharray="30 18" strokeDashoffset={-t * 6} opacity={0.85} /> : null}
          {grains.map((g, i) => <rect key={i} x={g.x} y={g.y} width={8} height={8} fill={SALT} stroke={SALT_EDGE} opacity={g.o} />)}
        </g>
      ) : null}
      <path d={lakePath} fill={LAKE_C} opacity={0.95} />
      <line x1={-200} y1={WATER_TOP} x2={HOLE_X - 260} y2={WATER_TOP} stroke="#e9e1c4" strokeWidth={4} strokeDasharray="24 14" strokeDashoffset={-t} />
      <Rig x={HOLE_X} y={WATER_TOP + 8 + dip * 0.8} t={t} tilt={mode === "dissolve" ? 8 * sinkLake : 0} />
      {/* labels */}
      {mode === "under" && <TypeText x={560} y={SALT_TOP + 95} t={t} at={e("plug")} text="SALT" size={64} color="#111" anchor="middle" />}
      {mode === "under" && <TypeText x={560} y={ROOF - 16} t={t} at={e("plug") + 8} text="MINE" size={56} color="#111" anchor="middle" />}
      {mode === "dissolve" && widen > 0 ? (
        <g>
          <line x1={HOLE_X - hw} y1={ROOF + 160} x2={HOLE_X + hw} y2={ROOF + 160} stroke={RED} strokeWidth={8} />
          <line x1={HOLE_X - hw} y1={ROOF + 135} x2={HOLE_X - hw} y2={ROOF + 185} stroke={RED} strokeWidth={8} />
          <line x1={HOLE_X + hw} y1={ROOF + 135} x2={HOLE_X + hw} y2={ROOF + 185} stroke={RED} strokeWidth={8} />
          <TypeText x={HOLE_X} y={ROOF + 245} t={t} at={e("hole")} text="HOLE" size={56} color={RED} anchor="middle" />
        </g>
      ) : null}
    </Grid>
  );
};
export default Section;
