-- The default channel moved from the geography channel (The Why Atlas, closed 2026-12-29) to How Tech Works
-- (config/channel-layout.json "default"): rows written without a channel take it. Existing rows keep their channel.
ALTER TABLE "Topic" ALTER COLUMN "channelId" SET DEFAULT 'how-tech-and-ai-actually-work-chips-ai-p';
ALTER TABLE "Video" ALTER COLUMN "channelId" SET DEFAULT 'how-tech-and-ai-actually-work-chips-ai-p';
ALTER TABLE "ChannelDay" ALTER COLUMN "channelId" SET DEFAULT 'how-tech-and-ai-actually-work-chips-ai-p';
ALTER TABLE "Breakdown" ALTER COLUMN "channelId" SET DEFAULT 'how-tech-and-ai-actually-work-chips-ai-p';
ALTER TABLE "Notification" ALTER COLUMN "channelId" SET DEFAULT 'how-tech-and-ai-actually-work-chips-ai-p';
ALTER TABLE "AgentActivity" ALTER COLUMN "channelId" SET DEFAULT 'how-tech-and-ai-actually-work-chips-ai-p';
ALTER TABLE "Feedback" ALTER COLUMN "channelId" SET DEFAULT 'how-tech-and-ai-actually-work-chips-ai-p';
ALTER TABLE "Study" ALTER COLUMN "channelId" SET DEFAULT 'how-tech-and-ai-actually-work-chips-ai-p';
