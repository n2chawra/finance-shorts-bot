-- Each Reel's newest retention curve, for the dashboard's Facebook page (owner, 2026-12-23)
CREATE TABLE "FacebookRetention" (
    "videoId" TEXT NOT NULL,
    "channelId" TEXT NOT NULL,
    "curve" DOUBLE PRECISION[] DEFAULT ARRAY[]::DOUBLE PRECISION[],
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FacebookRetention_pkey" PRIMARY KEY ("videoId")
);
CREATE INDEX "FacebookRetention_channelId_idx" ON "FacebookRetention"("channelId");
ALTER TABLE "FacebookRetention" ADD CONSTRAINT "FacebookRetention_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Video"("id") ON DELETE CASCADE ON UPDATE CASCADE;
