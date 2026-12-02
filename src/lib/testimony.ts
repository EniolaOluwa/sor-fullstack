/**
 * Testimony constants shared by the client recorder and the server actions.
 * Pure values only — safe to import from both environments.
 */

export const TESTIMONY_VIDEO_FOLDER = "testimonies";

/** Hard product limit: four minutes. */
export const MAX_VIDEO_SECONDS = 4 * 60;

/**
 * Server-side tolerance for container duration rounding (we stop recording a
 * second early, but MP4/WebM metadata can disagree by a fraction of a second).
 */
export const MAX_VIDEO_SECONDS_TOLERANCE = MAX_VIDEO_SECONDS + 1;

export const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB

/**
 * Recorder compression targets. 720p talking-head footage looks good at
 * ~1.5 Mbps; this keeps a full 4-minute clip around 45–50 MB instead of
 * 100 MB+, without any client-side transcoding.
 */
export const RECORDER_VIDEO_BPS = 1_500_000;
export const RECORDER_AUDIO_BPS = 96_000;