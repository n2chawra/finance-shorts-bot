// The word AMERICA spelled by seven real country cut-outs (Natural Earth outlines, only moved, turned and scaled), shared
// by every beat of v-20261211-11: where each letter stands, its gold letter outline behind it, its name tag, and the
// dim night world map the word floats over.
import React from "react";
import { Cutout } from "../../flat/shapes";
import { WorldMap } from "../../flat/map";
import { Alive } from "../../flat/life";
import { INK } from "../../flat/kit";

export type Letter = { ch: string; name: string; flag: string; rot: number; x: number; y: number; size: number; tag: string; tagUp: boolean; fill: string };

/** Two rows: A M E R over I C A, kept left of the right-hand buttons and above the captions. */
export const LETTERS: Letter[] = [
  { ch: "A", name: "Cameroon", flag: "Cameroon", rot: 0, x: 150, y: 650, size: 270, tag: "CAMEROON", tagUp: false, fill: "#007a5e" },
  { ch: "M", name: "Croatia", flag: "Croatia", rot: 45, x: 375, y: 650, size: 290, tag: "CROATIA", tagUp: true, fill: "#ff0000" },
  { ch: "E", name: "Greece", flag: "Greece", rot: -90, x: 600, y: 650, size: 290, tag: "GREECE", tagUp: false, fill: "#0d5eaf" },
  { ch: "R", name: "Jordan", flag: "Jordan", rot: 135, x: 825, y: 650, size: 260, tag: "JORDAN", tagUp: true, fill: "#007a3d" },
  { ch: "I", name: "Chile", flag: "Chile", rot: 0, x: 270, y: 1150, size: 400, tag: "CHILE", tagUp: false, fill: "#d52b1e" },
  { ch: "C", name: "Djibouti", flag: "Djibouti", rot: 0, x: 510, y: 1150, size: 270, tag: "DJIBOUTI", tagUp: true, fill: "#6ab2e7" },
  { ch: "A", name: "Bosnia and Herz.", flag: "Bosnia and Herz.", rot: 180, x: 760, y: 1150, size: 270, tag: "BOSNIA", tagUp: false, fill: "#002395" },
];

export const NIGHT = "#141a33";

/** The dim night world map behind the word. */
export const NightMap: React.FC<{ o?: number; children?: React.ReactNode }> = ({ o = 0.95, children }) => (
  <g opacity={o}>
    <WorldMap w={1080} h={1920} center={[15, 20]} scale={260} land="#3a4678" sea="#1c2550" border="#121836">{children}</WorldMap>
  </g>
);

/** The letter's outline drawn big behind the cut-out: faint, then lit gold (`lit` 0..1). */
export const Ghost: React.FC<{ l: Letter; k: number; lit?: number; q?: boolean }> = ({ l, k, lit = 0, q = false }) => {
  if (k <= 0) return null;
  const fs = l.ch === "I" ? 470 : 390;
  return (
    <g opacity={Math.min(1, k)} data-probe="skip">
      <text x={l.x} y={l.y + fs * 0.03} fontFamily="Poppins" fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central"
        fill={lit > 0 ? `rgba(255,216,74,${0.16 * lit})` : "none"} stroke={lit > 0 ? "#ffd84a" : "#8a93c9"} strokeWidth={6 + 4 * lit}
        strokeDasharray={lit > 0.5 ? undefined : "18 14"} opacity={0.55 + 0.45 * lit}>{l.ch}</text>
      {q ? <text x={l.x} y={l.y} fontFamily="Poppins" fontWeight={900} fontSize={160} textAnchor="middle" dominantBaseline="central" fill="#ffd84a">?</text> : null}
    </g>
  );
};

/** A name tag under (or over) the letter, popping on `k`, hopping on `hit`. */
export const Tag: React.FC<{ l: Letter; k: number; hit?: number; out?: number; text?: string }> = ({ l, k, hit, out, text }) => {
  if (k <= 0) return null;
  const tx = text ?? l.tag;
  const y = l.tagUp ? l.y - l.size * 0.62 - 40 : l.y + l.size * 0.62 + 40;
  const w = tx.length * 31 + 50;
  return (
    <Alive x={l.x} y={y} k={k} hit={hit} out={out} idle={0.4} seed={`tag${l.tag}`}>
      <rect x={l.x - w / 2 + 6} y={y - 36} width={w} height={76} rx={16} fill={INK} opacity={0.35} />
      <rect x={l.x - w / 2} y={y - 42} width={w} height={76} rx={16} fill="#fff6e0" stroke={INK} strokeWidth={5} />
      <text x={l.x} y={y - 3} fontFamily="Poppins" fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central" fill={INK}>{tx}</text>
    </Alive>
  );
};

/** One letter's cut-out in place (or turning: `rot` overrides), filled with its flag at `flagK`. */
export const Piece: React.FC<{ l: Letter; k?: number; rot?: number; flagK?: number; hit?: number; glow?: number; out?: number; from?: [number, number]; x?: number; y?: number }> = ({
  l, k = 1, rot, flagK = 1, hit, glow = 0, out, from, x, y,
}) => (
  <Cutout name={l.name} x={x ?? l.x} y={y ?? l.y} size={l.size} rot={rot ?? l.rot} k={k} fill={l.fill} flag={l.flag} flagK={flagK} hit={hit} glow={glow} out={out} from={from} />
);

const props = { LETTERS, NIGHT, NightMap, Ghost, Tag, Piece };
export default props;
