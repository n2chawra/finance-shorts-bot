// Pool: "सेंटर अपने टैक्स का {fact1} स्टेट्स में बाँटता है। पर किसे कितना, ये तय करता है फाइनेंस कमीशन।" A treasury chest
// drops onto Delhi, its lid opens with the pool share, coins arc to UP, Bihar, Karnataka and Kerala, and the Finance
// Commission sign drops beside the chest.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive, Sign } from "../../flat/life";
import { useAt } from "../../flat/map";
import { BG, F, FlyCoin, LL_, MapView, NORTH_C, SOUTH_C, camera, lit, nudge, type LL } from "./props";

type Params = { fig?: { pool?: string } };

const Chest: React.FC<{ x: number; y: number; k: number; open: number; text: string; hit?: number }> = ({ x, y, k, open, text, hit }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -400;
  return (
    <Alive x={x} y={y} k={k} hit={hit} idle={0.3} shadow={260}>
      <g transform={`translate(0 ${drop})`}>
        <Block x={x - 130} y={y - 150} w={260} h={150} fill="#8a5a32" />
        <rect x={x - 130} y={y - 90} width={260} height={18} fill="#c99a3a" stroke={INK} strokeWidth={4} />
        <g transform={`rotate(${-70 * open} ${x - 130} ${y - 150})`}>
          <Block x={x - 130} y={y - 210} w={260} h={60} fill="#a06a3a" />
        </g>
        {open > 0.3 ? <ellipse cx={x} cy={y - 150} rx={110} ry={26} fill="#f5c542" stroke={INK} strokeWidth={4} /> : null}
        <g opacity={Math.min(1, open * 2)}>
          <rect x={x - 130} y={y - 350} width={260} height={130} rx={16} fill="#fff6e0" stroke={INK} strokeWidth={5} />
          <Txt x={x} y={y - 306} size={44} fill={INK} weight={700}>टैक्स पूल</Txt>
          <Txt x={x} y={y - 256} size={60} fill={INK} weight={800}>{text}</Txt>
        </g>
      </g>
    </Alive>
  );
};

const Pool: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pool = (p.beat.params as Params).fig?.pool ?? "";
  const c = m.at("center", 2), ap = m.at("apne", 12), st = m.at("states", 30), bt = m.at("bant", 42), ty = m.at("tay", 70), fn = m.at("finance", 85);
  const frame = nudge(camera(m, [[0, F.delhi], [bt, F.india], [fn, F.north]]), m, [3.5, 5.2, 6.1], p.fps);
  const targets: LL[] = [LL_.up, LL_.bihar, LL_.ka, LL_.kl];
  return (
    <Stage p={p} bg={BG} vignette={0.35}>
      <View zoom={1.02 + m.wave(70, 0.01)}>
        <MapView t={m.t} frame={frame} states={{
          ...lit(["Uttar Pradesh", "Bihar"], NORTH_C, { lift: 0.1 + 0.4 * m.pulse(bt + 6, 12) }),
          ...lit(["Karnataka", "Kerala"], SOUTH_C, { lift: 0.1 + 0.4 * m.pulse(bt + 10, 12) }),
          Delhi: { fill: "#f4e9cf", trace: m.lerp([c, c + 18], [0, 1]) },
        }}>
          <ChestOnMap pool={pool} m={m} c={c} ap={ap} st={st} fn={fn} ty={ty} targets={targets} />
        </MapView>
      </View>
    </Stage>
  );
};

const ChestOnMap: React.FC<{ pool: string; m: ReturnType<typeof motion>; c: number; ap: number; st: number; fn: number; ty: number; targets: LL[] }> = ({ pool, m, c, ap, st, fn, ty, targets }) => {
  const at = useAt();
  const d = at(LL_.delhi);
  if (!d) return null;
  const ends = targets.map((t) => at(t)).filter((v): v is [number, number] => !!v);
  return (
    <g>
      {ends.flatMap((e, j) => Array.from({ length: 4 }, (_, i) => (
        <FlyCoin key={`${j}-${i}`} a={[d[0], d[1] - 160]} b={e} q={m.lerp([st + j * 4 + i * 5, st + j * 4 + i * 5 + 22], [0, 1])} arc={220} />
      )))}
      <Chest x={d[0]} y={d[1] + 20} k={m.pop(c - 4, 8)} open={m.lerp([ap, ap + 12], [0, 1])} text={pool} hit={ap + 10} />
      <Sign x={d[0] + 290} y={d[1] + 60} text="फाइनेंस कमीशन" h={110} size={50} pole={170} k={m.pop(fn - 4, 8)} hit={ty} />
    </g>
  );
};
export default Pool;
