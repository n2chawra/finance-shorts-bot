// KA: "{fact4} में मैसूर स्टेट बना कर्नाटक।" The camera slides west to the Deccan and the year board drops on "में", the old
// name pops on "मैसूर", is struck on "बना", and Karnataka paints in with its new name on "कर्नाटक।".
import { FRAMES, renameBeat } from "./props";
export default renameBeat("ka", FRAMES.tn, ["up", "tn"], "mysore", "ka");
