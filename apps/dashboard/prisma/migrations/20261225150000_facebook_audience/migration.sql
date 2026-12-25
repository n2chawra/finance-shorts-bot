-- Facebook analytics (owner, 2026-12-25): each Page's daily numbers, where its followers live, and views by followers per Reel
CREATE TABLE "FacebookPageDay" (
    "channelId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "views" INTEGER,
    "followerViews" INTEGER,
    "reach" INTEGER,
    "watchMin" DOUBLE PRECISION,
    "views30s" INTEGER,
    "reactions" INTEGER,
    "follows" INTEGER,
    "unfollows" INTEGER,
    "visits" INTEGER,
    CONSTRAINT "FacebookPageDay_pkey" PRIMARY KEY ("channelId", "day")
);
CREATE TABLE "FacebookAudience" (
    "channelId" TEXT NOT NULL,
    "countries" JSONB NOT NULL,
    "cities" JSONB NOT NULL,
    "days" INTEGER NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FacebookAudience_pkey" PRIMARY KEY ("channelId")
);
ALTER TABLE "FacebookStat" ADD COLUMN "followerViews" INTEGER, ADD COLUMN "otherViews" INTEGER;
