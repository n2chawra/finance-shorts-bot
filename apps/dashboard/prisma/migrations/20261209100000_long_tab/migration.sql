-- Long videos tab (owner, 2026-12-09): chapter starts per video and the 72-hour launch curve per upload
ALTER TABLE "Video" ADD COLUMN "chapters" JSONB;
ALTER TABLE "Upload" ADD COLUMN "launch" JSONB;
