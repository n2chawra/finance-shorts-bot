// OD: "{fact5} में उड़ीसा बना ओडिशा।" The camera swings south-east to the coast and the year board drops on "में", the old name
// pops on "उड़ीसा", is struck on "बना", and Odisha paints in with its new name on "ओडिशा।".
import { FRAMES, renameBeat } from "./props";
export default renameBeat("od", FRAMES.uk, ["up", "tn", "ka", "uk"], "udisa", "od");
