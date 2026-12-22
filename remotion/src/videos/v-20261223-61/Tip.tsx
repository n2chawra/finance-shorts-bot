// "कन्याकुमारी रुकेगा आज के मुंबई से बस थोड़ा नीचे, यानी लगभग पूरा भारत, मुंबई के ऊपर!" The answer. "कन्याकुमारी": the "?" flips
// away and the moved tip shows, its tag on it; "रुकेगा": it settles with a bump and a gold ring snaps round it. "मुंबई": home Mumbai's pin drops on the Konkan coast and its white latitude
// line draws across. "नीचे,": a small bracket opens between Mumbai's line and the tip just under it. "पूरा": the camera
// pulls back, the whole moved India lights gold-edged above Mumbai's line; "मुंबई" (2nd): the line turns gold; "ऊपर!": an
// up arrow pulses over the moved India.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { CityPin, F, GOLD, KANYA, LatLine, Map, Moved, MUMBAI, OnMap, Tag, TipQ, VArrow, lerpFrame, moved, smooth } from "./props";

const Tip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ka = m.at("kanya", 2), rk = m.at("ruk", 22), mu = m.at("mumbai", 26), ne = m.at("neeche", 50), po = m.at("poora", 76), m2 = m.at("mumbai2", 96), up = m.at("upar", 110);
  const frame = lerpFrame(lerpFrame(F.tip, F.tipMid, m.lerp([mu - 4, mu + 14], [0, 1], smooth)), F.southWide, m.lerp([po - 4, po + 18], [0, 1], smooth));
  const tip = moved(KANYA, 1);
  const gold = m.lerp([m2, m2 + 8], [0, 1]);
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.02 * m.pulse(ka + 2, 10) + 0.012 * m.pulse(rk + 2, 10)}>
        <Map frame={frame} home={1}>
          <LatLine lat={MUMBAI[1]} k={m.lerp([mu, mu + 16], [0, 1])} color={gold > 0.5 ? GOLD : "#ffffff"} width={9 + 5 * gold} dash={false} />
          <Moved k={1} ghost={0.9} edge={0.25 + 0.7 * m.lerp([po, po + 10], [0, 1]) + 0.4 * m.pulse(up + 2, 14)} o={0.92} />
          <TipQ k={1 - m.lerp([ka, ka + 8], [0, 1])} t={m.t} r={86} />
          <OnMap at={tip}>{(x, y) => <Ring x={x} y={y - 20} r={70} k={m.lerp([rk, rk + 10], [0, 1])} hit={ne} color={GOLD} width={10} />}</OnMap>
          <OnMap at={tip}>{(x, y) => <Alive x={x - 230} y={y + 150} k={m.pop(ka + 4, 9)} hit={ne} idle={0.6}><Tag x={x - 230} y={y + 150} k={1} text="कन्याकुमारी" size={58} /></Alive>}</OnMap>
          <CityPin at={MUMBAI} k={m.pop(mu, 9)} text="आज का मुंबई" dx={-30} dy={-100} size={52} />
          <OnMap at={[tip[0] + 1.2, MUMBAI[1]]}>{(x, y) => (
            <OnMap at={[tip[0] + 1.2, tip[1]]}>{(_x2, y2) => {
              const q = m.lerp([ne, ne + 10], [0, 1]);
              if (q <= 0) return null;
              const yb = y + (y2 - y) * q;
              return (
                <g>
                  <path d={`M ${x - 30} ${y} H ${x + 30} M ${x} ${y} V ${yb} M ${x - 30} ${yb} H ${x + 30}`} stroke={INK} strokeWidth={16} strokeLinecap="round" opacity={0.5} fill="none" />
                  <path d={`M ${x - 30} ${y} H ${x + 30} M ${x} ${y} V ${yb} M ${x - 30} ${yb} H ${x + 30}`} stroke={GOLD} strokeWidth={9} strokeLinecap="round" fill="none" />
                </g>
              );
            }}</OnMap>
          )}</OnMap>
          <OnMap at={[84, 24]}>{(x, y) => <VArrow width={22} x={x} y0={y + 220} y1={y - 300} k={m.lerp([up, up + 12], [0, 1], (q) => 1 - (1 - q) ** 3)} t={m.t} />}</OnMap>
        </Map>
      </View>
    </Stage>
  );
};

export default Tip;
