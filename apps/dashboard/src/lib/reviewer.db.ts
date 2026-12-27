import { currentChannel } from "./channel-scope";
import { docKey } from "./channel-scopes";
import { prisma } from "./prisma";
import { reviewerOf, type Reviewer } from "./reviewer";

/** The current channel's report; only the keys this page shows leave the database (egress). */
export async function getReviewer(): Promise<Reviewer | null> {
  const channel = await currentChannel();
  const [row] = await prisma.$queryRaw<{ value: unknown }[]>`
    SELECT jsonb_build_object('writtenAt', value->'writtenAt', 'phase', value->'phase', 'judged', value->'judged', 'passed', value->'passed',
      'reviewer', value->'reviewer') AS value
    FROM "RepoDoc" WHERE key = ${docKey("reelJudge", channel)} AND jsonb_typeof(value) = 'object'`;
  return reviewerOf(row?.value);
}
