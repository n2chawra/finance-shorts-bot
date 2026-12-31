// Share: "And your grandma, who loves the icicles at her window, is watching her heat drip off the roof."
// Grandma's sunny kitchen window, icicles hanging past the glass. "grandma" she tips the teapot and pours, steam
// rising off the cup; "loves" she looks up at the long icicles and smiles; "window" a drip runs down the outside of the
// glass; "watching" she sets the cup down on the sill as the sun sparkles through the icicles; "roof" close on the
// longest icicle's tip: a drop swells and falls.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Steam } from "../../flat/home/effects";
import { GrandmaWindow } from "../../flat/home/icedam";
import { Shot, cam } from "./props";

const TIP = { x: 700, y0: 450, y1: 790 };   // the longest icicle, past the glass

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gr = m.at("grandma", 12), lo = m.at("loves", 36), wi = m.at("window", 76), wa = m.at("watching", 99), ro = m.at("roof", 147), dr = m.at("drip", 130);
  const pour = m.lerp([gr - 4, gr + 14], [0, 1]) * m.lerp([lo + 6, lo + 20], [1, 0]);
  const cupDown = m.lerp([wa - 4, wa + 12], [0, 1]);
  const look = m.lerp([lo - 4, lo + 8], [0, 1]);
  // the cup: in her left hand by the pot, then set down on the sill under the window
  const cupX = 540 + 100 * cupDown, cupY = 1120 - 40 * Math.sin(Math.PI * cupDown);
  // the drop at the tip: swells from `roof`, falls once it is full
  const sw = m.lerp([Math.min(dr, ro - 14), ro + 4], [0, 1]), fall = f > ro + 4 ? (f - ro - 4) : 0;
  const glassDrip = f >= wi ? Math.min(1, (f - wi) / 40) : 0;
  const c = cam(m, [{ f: 0, z: 1.1, cx: 520, cy: 960 }, { f: wa - 6, z: 1.3, cx: 560, cy: 880 }, { f: ro - 18, z: 2.4, cx: TIP.x, cy: TIP.y1 - 20 }], 30);
  return (
    <Stage p={p} bg="#f1e6cf">
      <Shot c={c}>
        <GrandmaWindow t={f} sparkle={m.lerp([lo - 2, lo + 8], [0, 0.5]) + m.lerp([wa - 2, wa + 10], [0, 0.5])} drip={0.4}
          over={<g>
            <path d={`M${TIP.x - 26},${TIP.y0} Q${TIP.x - 10},${TIP.y0 + (TIP.y1 - TIP.y0) * 0.6} ${TIP.x},${TIP.y1} Q${TIP.x + 10},${TIP.y0 + (TIP.y1 - TIP.y0) * 0.6} ${TIP.x + 26},${TIP.y0} Z`} fill="#e3f3ff" stroke="#7fb6e0" strokeWidth={4} />
            <path d={`M${TIP.x - 10},${TIP.y0 + 10} L${TIP.x - 3},${TIP.y1 - 60}`} stroke="#ffffff" strokeWidth={4} opacity={0.8} />
            {/* the drop swelling at the tip and falling */}
            <ellipse cx={TIP.x} cy={TIP.y1 + 8 + 10 * sw + (fall * fall) * 0.9} rx={6 + 8 * sw} ry={8 + 12 * sw} fill="#3fa9f5" stroke={INK} strokeWidth={3} opacity={sw} />
            {/* a drip running down the outside of the glass */}
            {glassDrip > 0 ? <g>
              <path d={`M780,${560 + 380 * glassDrip} L${780 + 3 * Math.sin(f / 6)},${600 + 380 * glassDrip}`} stroke="#3fa9f5" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
              <ellipse cx={780} cy={600 + 380 * glassDrip} rx={9} ry={13} fill="#3fa9f5" stroke={INK} strokeWidth={3} />
            </g> : null}
            <Char x={300 + 6 * Math.sin(f / 18)} y={1500 - 6 * Math.abs(Math.sin(f / 22))} s={260} hair="bun" hairColor="#d9d9d9" outfit="dress" top="#b5527a" face="happy" glasses tilt={-6 * look} look={[0.5 + 0.2 * look, -0.3 - 0.6 * look]} armR={[60 + 50 * pour, 80 + 20 * pour]} armL={[20 + 40 * (1 - cupDown), 30 + 40 * (1 - cupDown)]} />
            <Alive x={440} y={1120} hit={gr} idle={0} punch={0.12}>
              <g transform={`translate(${440 + 30 * pour} ${1110 - 40 * pour}) rotate(${-70 * pour})`}>
                <ellipse cx={0} cy={0} rx={56} ry={46} fill="#e8eefc" stroke={INK} strokeWidth={5} />
                <path d="M48,-8 Q86,-28 92,-54" stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
                <path d="M-50,-10 Q-80,0 -52,24" stroke={INK} strokeWidth={9} fill="none" />
                <rect x={-20} y={-58} width={40} height={14} rx={6} fill="#c9d3e6" stroke={INK} strokeWidth={4} />
              </g>
            </Alive>
            {pour > 0.5 ? <path d={`M${528},${1020} Q${cupX + 30},${1010} ${cupX + 28},${cupY + 4}`} stroke="#a8652e" strokeWidth={12} fill="none" opacity={pour} strokeLinecap="round" /> : null}
            <Alive x={cupX + 28} y={cupY + 20} hit={wa} idle={0} punch={0.15}>
              <rect x={cupX} y={cupY} width={58} height={48} rx={8} fill="#ffffff" stroke={INK} strokeWidth={5} />
              <path d={`M${cupX + 58},${cupY + 12} q18,4 0,24`} stroke={INK} strokeWidth={5} fill="none" />
            </Alive>
            <Steam x={cupX + 29} y={cupY - 4} t={f} h={160} k={m.lerp([gr, gr + 20], [0, 0.9])} wind={10} s={0.8} />
          </g>} />
      </Shot>
    </Stage>
  );
};
export default Share;
