// A screen-pinned inset (top left, under the place badge): the blocked heart the tube is heading for, so the open
// question of the first seconds stays on screen while the camera is at the wrist. Drawn flat: the heart's outline with
// its aorta, the front artery, the yellow lump pinching it and the starved patch below it flickering dull blue.
import React from "react";

export const HeartInset: React.FC<{ f: number; o?: number }> = ({ f, o = 1 }) => {
  const beat = 1 + 0.035 * Math.max(0, Math.sin((f / 26) * Math.PI * 2)) ** 4;
  const dim = 0.55 + 0.35 * Math.max(0, Math.sin(f * 0.25));
  const glowK = 0.6 + 0.4 * Math.max(0, Math.sin(f * 0.18));
  return (
    <div style={{ position: "absolute", left: 60, top: 330, width: 330, height: 460, opacity: o, borderRadius: 26, background: "rgba(5,10,28,0.72)", border: "3px solid rgba(255,194,74,0.85)", boxShadow: "0 0 30px rgba(255,194,74,0.35)" }}>
      <svg viewBox="0 0 330 380" width={330} height={380} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={`translate(165 205) scale(${beat}) translate(-165 -205)`}>
          {/* aorta's arch and the trunk behind it */}
          <path d="M150 120 C150 60 215 50 228 95 L230 150" fill="none" stroke="#e0566a" strokeWidth={26} strokeLinecap="round" />
          <path d="M120 135 C112 95 135 80 150 92" fill="none" stroke="#8f5a9c" strokeWidth={20} strokeLinecap="round" />
          {/* the heart: a cone leaning to its left (our right), apex down */}
          <path d="M95 150 C70 160 62 215 95 262 C130 312 205 345 232 330 C258 312 262 240 240 190 C222 150 190 138 160 140 C130 142 112 143 95 150 Z" fill="#d94458" stroke="#ff8a96" strokeWidth={3} />
          <ellipse cx={100} cy={160} rx={38} ry={34} fill="#b5283c" />
          {/* the starved patch past the lump */}
          <ellipse cx={200} cy={270} rx={42} ry={34} fill="#4d5f8c" opacity={dim} />
          {/* the front artery, thinner past the lump */}
          <path d="M150 150 C160 185 168 205 175 222" fill="none" stroke="#ff3b4a" strokeWidth={9} strokeLinecap="round" />
          <path d="M175 222 C185 255 200 285 220 318" fill="none" stroke="#ff3b4a" strokeWidth={4} strokeLinecap="round" />
          {/* the fatty lump */}
          <ellipse cx={174} cy={214} rx={13} ry={20} transform="rotate(-20 174 214)" fill="#f2c94c" stroke="#ffe39a" strokeWidth={2} />
          <circle cx={174} cy={214} r={30} fill="none" stroke="#ffc24a" strokeWidth={4} opacity={glowK} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", fontFamily: "Poppins, sans-serif", fontSize: 50, fontWeight: 800, letterSpacing: 2, color: "#ffd866" }}>BLOCKED</div>
    </div>
  );
};
export default HeartInset;
