-- Facebook image posts and Stories (owner, 2026-12-18): what went out on each Page and its numbers over time
CREATE TABLE "SocialPost" (
    "id" TEXT NOT NULL,
    "channelId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "format" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "caption" TEXT NOT NULL DEFAULT '',
    "slot" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'posting',
    "claimedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "photoIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "fbId" TEXT,
    "permalink" TEXT,
    "postedAt" TIMESTAMP(3),
    "tries" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT,
    CONSTRAINT "SocialPost_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "SocialPost_channelId_slot_idx" ON "SocialPost"("channelId", "slot");

CREATE TABLE "SocialStat" (
    "id" TEXT NOT NULL,
    "postId" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reach" INTEGER,
    "views" INTEGER,
    "reactions" INTEGER,
    "comments" INTEGER,
    "shares" INTEGER,
    "clicks" INTEGER,
    CONSTRAINT "SocialStat_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "SocialStat_postId_at_idx" ON "SocialStat"("postId", "at");
ALTER TABLE "SocialStat" ADD CONSTRAINT "SocialStat_postId_fkey" FOREIGN KEY ("postId") REFERENCES "SocialPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- each Page's image post and Story slots, for the dashboard
ALTER TABLE "FacebookPageStat" ADD COLUMN "social" JSONB;
