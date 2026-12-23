// Origin (beat 2, act): "भारतीय पासपोर्ट गिनिए, तो ये भीड़ घटकर बस {usa_kept_pct} रह जाती है।" The hook's own US crowd: every figure
// raises its passport on "पासपोर्ट"; on "गिनिए," most passports turn on their spines to the other (American) cover; on "भीड़" the
// few Indian-passport holders gather on the left and glow while the rest walk aside and fade back; on "बस" a signboard
// swings in over the small group and rolls up the kept share (params.fig).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, Board, CITY, Quest, PassCrowd, Passport, Pill, Strike, W, WorldBeat, noPans, paramsOf, pctOf } from "./props";

const Origin: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const pa = m.at("passport", 23), gi = m.at("ginie", 36), bh = m.at("bheed", 69), bs = m.at("bas", 98);
  const N = 14, kept = Math.max(1, Math.round(N * pctOf(fig.kept)));
  const sc = 1.5 + 0.5 * m.lerp([pa - 3, pa + 27], [0, 1], (u) => 0.5 - 0.5 * Math.cos(Math.PI * u));
  const split = m.lerp([bh - 8, bh + 26], [0, 1]);
  return (
    <WorldBeat p={noPans(p)} keys={[[0, W.usaWide], ["passport", W.usaNear, 30]]}
      colors={() => ({ "United States of America": { fill: "#3d8bd9", lift: 0.2 } })}>
      {() => (
        <At at={CITY.USA!}>{(x, y) => (
          <g>
            <Quest x={800} y={430} k={1} t={m.t} size={170} text={(p.beat.params as { labels?: Record<string, string> }).labels?.q ?? "?"} hit={m.at("ginie", 36)} />
            {m.t < 16 ? (
              <g opacity={1 - m.lerp([2, 14], [0, 1])} transform={`translate(${-120 * m.lerp([2, 14], [0, 1])} ${260 * m.lerp([2, 14], [0, 1])})`}>
                <Passport x={x + 190} y={y - 500} w={220 * (1 - 0.5 * m.lerp([2, 14], [0, 1]))} open={1} t={m.t} />
                <Strike x={x + 190} y={y - 500} r={115 * (1 - 0.5 * m.lerp([2, 14], [0, 1]))} k={1} t={m.t} />
              </g>
            ) : null}
            <PassCrowd x={x} y={y + 70} t={m.t} n={N} kept={kept} from={-200} s={sc} gap={54} raiseAt={pa - 4} flipAt={gi} split={split} dim={m.lerp([bh, bh + 30], [0, 1])} glowAt={bh + 6} leftX={-250} rightX={230} />
            <Board x={x - 250} y={y - 170} name={labels.kept ?? ""} fig={m.t >= bs ? fig.kept : undefined} k={m.pop(bs - 10, 9)} hit={bs + 22} dy={-330} size={58} rollAt={bs} rollDur={22} swingAt={bs - 10} t={m.t} />
            <Pill x={x + 240} y={y + 330} text={labels.usa ?? ""} k={m.pop(gi, 9)} size={52} />
          </g>
        )}</At>
      )}
    </WorldBeat>
  );
};
export default Origin;
