-- Facebook tab (owner, 2026-12-14): each Reel's numbers over time and each Page's followers
CREATE TABLE "FacebookStat" (
    "id" TEXT NOT NULL,
    "videoId" TEXT NOT NULL,
    "channelId" TEXT NOT NULL,
    "reelId" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "plays" INTEGER,
    "reach" INTEGER,
    "avgWatchMs" INTEGER,
    "totalWatchMs" DOUBLE PRECISION,
    "likes" INTEGER,
    "comments" INTEGER,
    "shares" INTEGER,
    "followers" INTEGER,
    CONSTRAINT "FacebookStat_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "FacebookStat_videoId_at_idx" ON "FacebookStat"("videoId", "at");
CREATE INDEX "FacebookStat_channelId_at_idx" ON "FacebookStat"("channelId", "at");
ALTER TABLE "FacebookStat" ADD CONSTRAINT "FacebookStat_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Video"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "FacebookPageStat" (
    "id" TEXT NOT NULL,
    "channelId" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "link" TEXT,
    "times" TEXT[],
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "followers" INTEGER,
    "fans" INTEGER,
    CONSTRAINT "FacebookPageStat_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "FacebookPageStat_channelId_at_idx" ON "FacebookPageStat"("channelId", "at");
