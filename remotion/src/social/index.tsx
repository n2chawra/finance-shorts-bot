/** Every social item as a still (Remotion Studio: `npx remotion studio src/social/index.tsx`). scripts/social.ts builds
 * only the items it was asked for, through ./root, which calls registerRoot. */
import { register } from "./root";
import type { SocialItem } from "./kit";

type Ctx = { keys(): string[]; (key: string): { default?: SocialItem } };
// must stay a literal require.context call: webpack resolves it at build time
const ctx = (require as unknown as { context: (d: string, deep: boolean, re: RegExp) => Ctx }).context("./items", false, /^\.\/S-[\w-]+\.tsx$/);

register(ctx.keys().map((key) => [key.slice(2, -4), ctx(key)]));
