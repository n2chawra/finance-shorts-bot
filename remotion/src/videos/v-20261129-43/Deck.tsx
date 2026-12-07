// Deck: "Its car deck had no walls across it, so the water ran to one side."
// The ferry cut across (a flat section): the hull and the long open car deck draw on, NO WALLS ACROSS inside it
// ("walls"); a layer of water lies on the deck, slides to one side ("water"), and the hull leans after it while the
// list gauge's needle climbs ("ran", "side").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, View } from "../../flat/kit";
import { MonoLabel } from "../../disaster/index";
import { AMBER, BLUE, CREAM, Flat, RED } from "./World";

const Deck: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const walls = m.at("walls", 2), water = m.at("water", 25), ran = m.at("ran", 38), side = m.at("side", 52);
  const draw = m.lerp([walls - 4, walls + 14], [0, 1]);
  const wk = m.lerp([walls + 10, walls + 18], [0, 1]);
  const slide = m.lerp([water, ran + 10], [0, 1]);
  const list = 2 + 18 * m.lerp([water + 6, side + 12], [0, 1]);
  const cx = 540, cy = 860;
  const wl = 330, deckY = cy - 20, depthL = 34 * (1 - slide), depthR = 34 + 120 * slide;
  return (
    <Flat t={t} tag="as reported">
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <View zoom={1.04 + m.lerp([water, side], [0, 0.1])} cx={540} cy={880}>
          <MonoLabel t={t} at={-40} x={540} y={430} text="THE FERRY, CUT ACROSS" size={52} color={CREAM} anchor="middle" />
          <rect x={-200} y={cy + 140} width={1480} height={600} fill="#2c4a66" opacity={0.85} />
          <g transform={`rotate(${list} ${cx} ${cy + 140})`} opacity={draw}>
            <path d={`M ${cx - 380},${cy - 200} L ${cx + 380},${cy - 200} L ${cx + 360},${cy + 160} Q ${cx},${cy + 260} ${cx - 360},${cy + 160} Z`} fill="#c8431f" stroke="#1a140c" strokeWidth={6} />
            <rect x={cx - 300} y={cy - 360} width={600} height={160} fill="#f1ece2" stroke="#1a140c" strokeWidth={6} />
            {Array.from({ length: 8 }, (_, i) => <rect key={i} x={cx - 270 + i * 70} y={cy - 320} width={40} height={30} fill="#2b3a4a" />)}
            <rect x={cx - wl} y={deckY - 150} width={wl * 2} height={150} fill="#3a3f47" stroke={CREAM} strokeWidth={5} />
            {Array.from({ length: 4 }, (_, i) => (
              <g key={i} transform={`translate(${cx - 270 + i * 160} ${deckY - 56})`}>
                <rect x={-50} y={-22} width={100} height={36} rx={8} fill={["#2f5f9e", "#e0d6c2", "#3d6b4a", "#d9a441"][i]} />
                <rect x={-28} y={-44} width={56} height={24} rx={6} fill="#2b3a4a" />
              </g>
            ))}
            <MonoLabel t={t} at={walls + 6} x={cx} y={deckY - 116} text="NO WALLS ACROSS" size={44} color={CREAM} anchor="middle" box />
            {wk > 0 ? (
              <path d={`M ${cx - wl},${deckY - depthL * wk} L ${cx + wl},${deckY - depthR * wk} L ${cx + wl},${deckY} L ${cx - wl},${deckY} Z`} fill={BLUE} opacity={0.85} />
            ) : null}
          </g>
          <g transform="translate(540 1230)">
            <path d="M -200,0 A 200 200 0 0 1 200,0" fill="none" stroke={CREAM} strokeWidth={8} />
            <path d="M 100,-173 A 200 200 0 0 1 200,0" fill="none" stroke={RED} strokeWidth={14} />
            <line x1={0} y1={0} x2={200 * Math.sin((list * 3 * Math.PI) / 180)} y2={-200 * Math.cos((list * 3 * Math.PI) / 180)} stroke={AMBER} strokeWidth={10} strokeLinecap="round" />
            <circle r={16} fill={AMBER} />
          </g>
          <MonoLabel t={t} at={ran} x={540} y={1300} text="LIST" size={48} color={AMBER} anchor="middle" />
        </View>
      </svg>
    </Flat>
  );
};
export default Deck;
