/**
 * Data access for route handlers. With DATABASE_URL set it reads and writes Postgres
 * (store.db.ts); without it, generated sample data held in memory (store.sample.ts), so the
 * dashboard can be run and reviewed with no database at all.
 */
import type { Analytics, Feedback, FeedbackCreate, ManualUpload, Overview, Run, Settings, Template, Video, VideoAction, VideoDetail, VideoEdit } from "./schemas";
import type { HandUpload } from "./hand-uploads";
import * as autoDb from "./autopilot.db";
import * as autoSample from "./autopilot.sample";
import type { Growth } from "./growth";
import type { Agents, Notification, Notifications } from "./schemas";
import * as db from "./store.db";
import * as sample from "./store.sample";
import * as studioDb from "./studio.db";
import * as studioSample from "./studio.sample";
import * as longDb from "./long.db";
import * as longSample from "./long.sample";
import type { Long, LongRange } from "./long-schema";
import * as impactDb from "./impact.db";
import * as impactSample from "./impact.sample";
import type { Impact } from "./impact";
import type { Fmt, Range, Studio, VideoStudio } from "./studio-schema";
import type { Study, StudyCreate } from "./study";
import * as studyDb from "./study.db";
import * as scoreDb from "./scorecard.db";
import * as scoreSample from "./scorecard.sample";
import type { Scorecard } from "./scorecard";
import * as categoriesDb from "./categories.db";
import * as categoriesSample from "./categories.sample";
import type { Categories } from "./categories";
import * as facebookDb from "./facebook.db";
import * as facebookSample from "./facebook.sample";
import type { Facebook, FacebookAll } from "./facebook";
import * as studySample from "./study.sample";
import type { Channel, ChannelCreate, ChannelPatch } from "./channels";
import * as channelsDb from "./channels.db";
import * as channelsSample from "./channels.sample";

const useDb = Boolean(process.env.DATABASE_URL);

export const getSettings = async (): Promise<Settings> => (useDb ? db.getSettings() : sample.getSettings());
export const patchSettings = async (patch: Partial<Settings>): Promise<Settings> => (useDb ? db.patchSettings(patch) : sample.patchSettings(patch));
export const listVideos = async (f: { status?: string; template?: string; category?: string; q?: string }): Promise<Video[]> => (useDb ? db.listVideos(f) : sample.listVideos(f));
export const getVideo = async (id: string): Promise<VideoDetail | null> => (useDb ? db.getVideo(id) : sample.getVideo(id));
export const listQueue = async (): Promise<Video[]> => (useDb ? db.listQueue() : sample.listQueue());
export const getOverview = async (): Promise<Overview> => (useDb ? db.getOverview() : sample.getOverview());
export const listTemplates = async (): Promise<Template[]> => (useDb ? db.listTemplates() : sample.listTemplates());
export const patchTemplate = async (id: string, patch: { enabled?: boolean; weight?: number }): Promise<Template | null> => (useDb ? db.patchTemplate(id, patch) : sample.patchTemplate(id, patch));
export const listRuns = async (): Promise<Run[]> => (useDb ? db.listRuns() : sample.listRuns());
export const getAnalytics = async (): Promise<Analytics> => (useDb ? db.getAnalytics() : sample.getAnalytics());
export const getLong = async (range: LongRange): Promise<Long> => (useDb ? longDb.getLong(range) : longSample.getLong(range));
export const getStudio = async (range: Range, format: Fmt): Promise<Studio> => (useDb ? studioDb.getStudio(range, format) : studioSample.getStudio(range, format));
export const getVideoStudio = async (id: string): Promise<VideoStudio | null> => (useDb ? studioDb.getVideoStudio(id) : studioSample.getVideoStudio(id));
export const reorderQueue = async (ids: string[]): Promise<Video[] | null> => (useDb ? db.reorderQueue(ids) : sample.reorderQueue(ids));
export const markUploaded = async (id: string, m: ManualUpload): Promise<{ ok: true } | { ok: false; error: string }> => (useDb ? db.markUploaded(id, m) : sample.markUploaded(id, m));
export const listHandUploads = async (): Promise<HandUpload[]> => (useDb ? db.listHandUploads() : sample.listHandUploads());
export const updateVideo = async (id: string, e: VideoEdit): Promise<{ ok: true } | { ok: false; error: string }> => (useDb ? db.updateVideo(id, e) : sample.updateVideo(id, e));
export const setThumbWinner = async (id: string, winner: string | null): Promise<{ ok: true } | { ok: false; error: string }> => (useDb ? db.setThumbWinner(id, winner) : sample.setThumbWinner(id, winner));
export const videoAction = async (id: string, action: VideoAction, reason?: string): Promise<{ ok: true } | { ok: false; error: string }> => (useDb ? db.videoAction(id, action, reason) : sample.videoAction(id, action, reason));
export const applyEditorOrder = async (): Promise<Video[]> => (useDb ? db.applyEditorOrder() : sample.applyEditorOrder());
export const listFeedback = async (videoId?: string): Promise<Feedback[]> => (useDb ? db.listFeedback(videoId) : sample.listFeedback(videoId));
export const addFeedback = async (f: FeedbackCreate): Promise<Feedback | null> => (useDb ? db.addFeedback(f) : sample.addFeedback(f));
export const setFeedbackStatus = async (id: string, status: "open" | "addressed"): Promise<Feedback | null> => (useDb ? db.setFeedbackStatus(id, status) : sample.setFeedbackStatus(id, status));
export const openFeedbackCount = async (): Promise<number> => (useDb ? db.openFeedbackCount() : sample.openFeedbackCount());

// ---------------- autopilot ----------------

export const listNotifications = async (): Promise<Notifications> => (useDb ? autoDb.listNotifications() : autoSample.listNotifications());
export const notificationAction = async (ids: string[], action: "seen" | "resolve" | "reopen"): Promise<void> => (useDb ? autoDb.notificationAction(ids, action) : autoSample.notificationAction(ids, action));
export const getNotification = async (id: string): Promise<Notification | null> => (useDb ? autoDb.getNotification(id) : autoSample.getNotification(id));
export const decideNotification = async (id: string, decision: "approved" | "declined"): Promise<void> => (useDb ? autoDb.decideNotification(id, decision) : autoSample.decideNotification(id, decision));
export const getAgents = async (): Promise<Agents> => (useDb ? autoDb.getAgents() : autoSample.getAgents());
export const getGrowth = async (): Promise<Growth> => (useDb ? autoDb.getGrowth() : autoSample.getGrowth());
export const getImpact = async (): Promise<Impact> => (useDb ? impactDb.getImpact() : impactSample.getImpact());
export const getCategories = async (): Promise<Categories> => (useDb ? categoriesDb.getCategories() : categoriesSample.getCategories());
export const getScorecard = async (): Promise<Scorecard> => (useDb ? scoreDb.getScorecard() : scoreSample.getScorecard());

// the Study page (owner, 2026-11-13): YouTube videos the owner links, watched by Gemini and compared with ours
export const listStudies = async (): Promise<Study[]> => (useDb ? studyDb.listStudies() : studySample.listStudies());
export const addStudy = async (s: StudyCreate): Promise<Study | { error: string }> => (useDb ? studyDb.addStudy(s) : studySample.addStudy(s));
export const retryStudy = async (id: string): Promise<Study | { error: string }> => (useDb ? studyDb.retryStudy(id) : studySample.retryStudy(id));

// ---------------- channels (docs/plans/multi-channel.md) ----------------

export const listChannels = async (): Promise<Channel[]> => (useDb ? channelsDb.listChannels() : channelsSample.listChannels());
export const patchChannel = async (id: string, p: ChannelPatch): Promise<Channel | { error: string }> => (useDb ? channelsDb.patchChannel(id, p) : channelsSample.patchChannel(id, p));
export const addChannel = async (c: ChannelCreate): Promise<Channel | { error: string }> => (useDb ? channelsDb.addChannel(c) : channelsSample.addChannel(c));
export const removeChannel = async (id: string): Promise<{ ok: true } | { error: string }> => (useDb ? channelsDb.removeChannel(id) : channelsSample.removeChannel(id));
export const connectChannel = async (id: string, youtubeChannelId: string, sealed: string): Promise<{ ok: true } | { error: string }> =>
  (useDb ? channelsDb.connectChannel(id, youtubeChannelId, sealed) : channelsSample.connectChannel());
export const decideChannel = async (id: string, choice: "continue" | "stop", note?: string): Promise<Channel | { error: string }> =>
  (useDb ? channelsDb.decideChannel(id, choice, note) : channelsSample.decideChannel(id, choice, note));
export const channelSamples = async (id: string) => (useDb ? channelsDb.channelSamples(id) : channelsSample.channelSamples(id));
export const reviewChannel = async (id: string, a: import("./channels").ReviewAction): Promise<Channel | { error: string }> =>
  (useDb ? channelsDb.reviewChannel(id, a) : channelsSample.reviewChannel(id, a));
export const launchChannel = async (id: string): Promise<Channel | { error: string }> => (useDb ? channelsDb.launchChannel(id) : channelsSample.launchChannel(id));
export const channelFit = async (id: string) => (useDb ? channelsDb.channelFit(id) : channelsSample.channelFit(id));
export const getFacebook = async (): Promise<Facebook> => (useDb ? facebookDb.getFacebook() : facebookSample.getFacebook());
export const getFacebookAll = async (): Promise<FacebookAll> => (useDb ? facebookDb.getFacebookAll() : facebookSample.getFacebookAll());
