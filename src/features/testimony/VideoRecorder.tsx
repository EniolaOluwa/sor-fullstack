"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  LoaderCircle,
  Pause,
  Play,
  RotateCcw,
  Upload,
  Video,
  X,
} from "lucide-react";
import {
  MAX_VIDEO_BYTES,
  MAX_VIDEO_SECONDS,
  MAX_VIDEO_SECONDS_TOLERANCE,
  RECORDER_AUDIO_BPS,
  RECORDER_VIDEO_BPS,
} from "@/lib/testimony";
import AuthorFields, { type ProgramOption } from "./AuthorFields";
import SuccessState from "./SuccessState";
import {
  finalizeVideoTestimony,
  requestVideoUploadSignature,
} from "./actions";
import styles from "./testimony.module.css";

type Stage = "idle" | "preparing" | "recording" | "review" | "uploading" | "done";

type UploadSignature = Extract<
  Awaited<ReturnType<typeof requestVideoUploadSignature>>,
  { ok: true }
>["signature"];

function formatClock(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const rest = String(total % 60).padStart(2, "0");
  return `${minutes}:${rest}`;
}

function formatBytes(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;

  return ["video/mp4", "video/webm;codecs=vp8,opus", "video/webm"].find(
    (type) => MediaRecorder.isTypeSupported(type),
  );
}

function uploadToCloudinary(
  blob: Blob,
  signature: UploadSignature,
  onProgress: (fraction: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    const extension = blob.type.includes("mp4") ? "mp4" : "webm";
    form.append("file", blob, `testimony-${Date.now()}.${extension}`);
    form.append("api_key", signature.apiKey);
    form.append("timestamp", String(signature.timestamp));
    form.append("folder", signature.folder);
    form.append("signature", signature.signature);

    const request = new XMLHttpRequest();
    request.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${signature.cloudName}/video/upload`,
    );

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };

    request.onload = () => {
      try {
        const data = JSON.parse(request.responseText) as {
          public_id?: string;
        };
        if (request.status >= 200 && request.status < 300 && data.public_id) {
          resolve(data.public_id);
        } else {
          reject(new Error("Upload failed — please try again."));
        }
      } catch {
        reject(new Error("Upload failed — please try again."));
      }
    };

    request.onerror = () =>
      reject(new Error("Upload failed — check your connection and try again."));

    request.send(form);
  });
}

export default function VideoRecorder({
  onBack,
  programs,
}: {
  onBack: () => void;
  programs: ProgramOption[];
}) {
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [canPause, setCanPause] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [name, setName] = useState("");
  const [programId, setProgramId] = useState("");
  const [website, setWebsite] = useState("");

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const pausedAccumMsRef = useRef(0);
  const pauseStartedAtRef = useRef<number | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const previewRef = useRef<HTMLVideoElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadedRef = useRef<{ blob: Blob; publicId: string } | null>(null);
  const mountedRef = useRef(true);
  const cancelledRef = useRef(false);
  const nativeFullscreenRef = useRef(false);

  const capturing = stage !== "idle" && stage !== "done";
  const isLive = stage === "recording" || stage === "preparing";
  const isReview = stage === "review" || stage === "uploading";
  const uploading = stage === "uploading";

  function clearTick() {
    if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
  }

  function stopTracks() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  /** Seconds recorded so far, excluding any paused spans. */
  function activeElapsedSeconds(now = Date.now()): number {
    const pausedNow =
      pauseStartedAtRef.current === null ? 0 : now - pauseStartedAtRef.current;
    return Math.max(
      0,
      (now - startedAtRef.current - pausedAccumMsRef.current - pausedNow) /
        1000,
    );
  }

  /** Resume (if paused) then stop, so browsers flush the final chunks. */
  function haltRecorder() {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") return;
    if (recorder.state === "paused") recorder.resume();
    recorder.stop();
  }

  /** Best-effort browser fullscreen — iOS has no element-fullscreen API. */
  function enterNativeFullscreen() {
    if (typeof document === "undefined") return;
    if (
      document.fullscreenElement ||
      !document.documentElement.requestFullscreen
    ) {
      return;
    }

    try {
      document.documentElement
        .requestFullscreen()
        .then(() => {
          nativeFullscreenRef.current = true;
        })
        .catch(() => {
          // The CSS overlay still fills the viewport.
        });
    } catch {
      // Ignore — the CSS overlay still fills the viewport.
    }
  }

  function exitNativeFullscreen() {
    if (typeof document === "undefined") return;
    if (!nativeFullscreenRef.current) return;
    nativeFullscreenRef.current = false;

    if (document.fullscreenElement && document.exitFullscreen) {
      try {
        void document.exitFullscreen().catch(() => {});
      } catch {
        // Ignore.
      }
    }
  }

  useEffect(() => {
    const video = previewRef.current;
    if (video && streamRef.current && stage === "recording") {
      video.srcObject = streamRef.current;
      void video.play().catch(() => {});
    }
  }, [stage]);

  useEffect(() => {
    if (!capturing) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [capturing]);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      clearTick();
      haltRecorder();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
      if (nativeFullscreenRef.current && document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  function stopRecording() {
    clearTick();
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") return;

    // Bank the paused span so the final duration excludes it.
    if (pauseStartedAtRef.current !== null) {
      pausedAccumMsRef.current += Date.now() - pauseStartedAtRef.current;
      pauseStartedAtRef.current = null;
    }

    haltRecorder();
  }

  function togglePause() {
    const recorder = recorderRef.current;
    if (!recorder) return;

    if (recorder.state === "paused") {
      recorder.resume();
      if (pauseStartedAtRef.current !== null) {
        pausedAccumMsRef.current += Date.now() - pauseStartedAtRef.current;
        pauseStartedAtRef.current = null;
      }
      setPaused(false);
    } else if (recorder.state === "recording") {
      recorder.pause();
      pauseStartedAtRef.current = Date.now();
      setPaused(true);
    } else {
      return;
    }

    navigator.vibrate?.(30);
  }

  function cancelLive() {
    cancelledRef.current = true;
    clearTick();
    haltRecorder();
    stopTracks();
    exitNativeFullscreen();
    setStage("idle");
    setElapsed(0);
    setPaused(false);
    setError(null);
  }

  async function startRecording() {
    if (stage === "preparing" || stage === "recording") return;

    setError(null);
    cancelledRef.current = false;
    pausedAccumMsRef.current = 0;
    pauseStartedAtRef.current = null;
    setPaused(false);

    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError(
        "Recording isn't supported in this browser. Use the camera app option below instead.",
      );
      return;
    }

    // Must run inside the click gesture, before any await.
    enterNativeFullscreen();
    setStage("preparing");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30, max: 30 },
        },
        audio: true,
      });

      if (cancelledRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;

      const mimeType = pickMimeType();
      const recorderOptions: MediaRecorderOptions = {
        videoBitsPerSecond: RECORDER_VIDEO_BPS,
        audioBitsPerSecond: RECORDER_AUDIO_BPS,
      };
      if (mimeType) recorderOptions.mimeType = mimeType;
      const recorder = new MediaRecorder(stream, recorderOptions);
      recorderRef.current = recorder;
      chunksRef.current = [];
      setCanPause(typeof recorder.pause === "function");

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        clearTick();
        stopTracks();

        if (!mountedRef.current || cancelledRef.current) {
          chunksRef.current = [];
          return;
        }

        const recorded = new Blob(chunksRef.current, {
          type: recorder.mimeType || "video/webm",
        });
        chunksRef.current = [];
        const seconds = activeElapsedSeconds();

        if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
        const url = URL.createObjectURL(recorded);
        blobUrlRef.current = url;

        pausedAccumMsRef.current = 0;
        pauseStartedAtRef.current = null;
        setPaused(false);
        setBlob(recorded);
        setBlobUrl(url);
        setDuration(Math.min(MAX_VIDEO_SECONDS, seconds));
        setStage("review");
      };

      recorder.start(1000);
      startedAtRef.current = Date.now();
      setElapsed(0);
      setStage("recording");

      tickRef.current = setInterval(() => {
        const seconds = activeElapsedSeconds();
        setElapsed(seconds);

        if (seconds >= MAX_VIDEO_SECONDS) {
          stopRecording();
        }
      }, 200);

      navigator.vibrate?.(60);
    } catch (caught) {
      stopTracks();
      exitNativeFullscreen();
      setStage("idle");

      setError(
        caught instanceof DOMException &&
          (caught.name === "NotAllowedError" ||
            caught.name === "SecurityError")
          ? "Camera access was blocked. Allow it in your browser settings, or use the camera app option below."
          : "We couldn't start the camera. Try the camera app option below.",
      );
    }
  }

  function resetRecording() {
    exitNativeFullscreen();
    cancelledRef.current = false;
    uploadedRef.current = null;

    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }

    pausedAccumMsRef.current = 0;
    pauseStartedAtRef.current = null;
    setPaused(false);
    setBlob(null);
    setBlobUrl(null);
    setDuration(null);
    setElapsed(0);
    setProgress(0);
    setError(null);
    setStage("idle");

    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function recordAgain() {
    uploadedRef.current = null;

    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }

    pausedAccumMsRef.current = 0;
    pauseStartedAtRef.current = null;
    setPaused(false);
    setBlob(null);
    setBlobUrl(null);
    setDuration(null);
    setElapsed(0);
    setProgress(0);
    setError(null);

    void startRecording();
  }

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);

    if (!file.type.startsWith("video/")) {
      setError("That file doesn't look like a video — try again.");
      return;
    }

    if (file.size > MAX_VIDEO_BYTES) {
      setError("That video is larger than 100 MB — record a shorter clip.");
      return;
    }

    const url = URL.createObjectURL(file);
    const probe = document.createElement("video");
    probe.preload = "metadata";

    probe.onloadedmetadata = () => {
      const seconds = probe.duration;

      if (!Number.isFinite(seconds)) {
        URL.revokeObjectURL(url);
        setError("We couldn't read that video — try a different file.");
        return;
      }

      if (seconds > MAX_VIDEO_SECONDS_TOLERANCE) {
        URL.revokeObjectURL(url);
        setError("Videos must be 2 minutes or shorter — trim it and try again.");
        return;
      }

      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = url;

      setBlob(file);
      setBlobUrl(url);
      setDuration(seconds);
      setStage("review");
    };

    probe.onerror = () => {
      URL.revokeObjectURL(url);
      setError("We couldn't read that video — try a different file.");
    };

    probe.src = url;
  }

  async function save() {
    if (!blob || stage === "uploading") return;

    if (name.trim().length < 2) {
      setError("Please add your name.");
      return;
    }

    if (!programId) {
      setError("Please choose the program where this happened.");
      return;
    }

    setError(null);
    setProgress(0);
    setStage("uploading");

    try {
      let publicId: string;
      const cachedUpload = uploadedRef.current;

      if (cachedUpload && cachedUpload.blob === blob) {
        // Retry after a transient verification failure — reuse the upload.
        publicId = cachedUpload.publicId;
      } else {
        const signatureResult = await requestVideoUploadSignature();
        if (!signatureResult.ok) {
          setError(signatureResult.error);
          setStage("review");
          return;
        }

        publicId = await uploadToCloudinary(
          blob,
          signatureResult.signature,
          setProgress,
        );
        uploadedRef.current = { blob, publicId };
      }

      const result = await finalizeVideoTestimony({
        authorName: name,
        publicId,
        programId,
        website,
      });

      if (!result.ok) {
        if (!result.retryable) uploadedRef.current = null;
        setError(result.error);
        setStage("review");
        return;
      }

      uploadedRef.current = null;

      // Submitted — leave the immersive view and return to the page.
      exitNativeFullscreen();
      setStage("done");
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Upload failed — please try again.",
      );
      setStage("review");
    }
  }

  if (stage === "done") {
    return (
      <SuccessState
        title="Amen."
        body="Your video testimony has been received. Thank you for sharing what God has done."
        onReset={resetRecording}
      />
    );
  }

  if (capturing) {
    return (
      <div
        className={styles.captureOverlay}
        data-surface="testimony-capture"
        role="dialog"
        aria-modal="true"
        aria-label="Record your testimony"
      >
        {isLive && (
          <div className={styles.captureStage}>
            <video
              ref={previewRef}
              className={styles.captureVideo}
              muted
              playsInline
              autoPlay
            />

            <div className={styles.captureTop}>
              <div className={styles.captureTopRow}>
                <button
                  type="button"
                  className={styles.captureCancel}
                  onClick={cancelLive}
                  aria-label="Cancel recording"
                >
                  <X size={22} aria-hidden="true" />
                </button>

                {stage === "recording" && (
                  <span className={styles.recBadge}>
                    <span
                      className={paused ? styles.pausedDot : styles.recDot}
                      aria-hidden="true"
                    />
                    {paused ? "PAUSED" : `REC ${formatClock(elapsed)}`}
                  </span>
                )}
              </div>

              <div className={styles.captureProgress}>
                <div
                  className={styles.captureProgressFill}
                  style={{
                    width: `${Math.min(100, (elapsed / MAX_VIDEO_SECONDS) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <div className={styles.captureBottom}>
              {stage === "recording" ? (
                <div className={styles.captureControls}>
                  {canPause && (
                    <button
                      type="button"
                      className={styles.pauseButton}
                      onClick={togglePause}
                      aria-label={
                        paused ? "Resume recording" : "Pause recording"
                      }
                    >
                      {paused ? (
                        <Play size={28} aria-hidden="true" />
                      ) : (
                        <Pause size={28} aria-hidden="true" />
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    className={styles.stopButton}
                    onClick={stopRecording}
                    aria-label="Stop recording"
                  >
                    <span className={styles.stopSquare} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <LoaderCircle
                  size={30}
                  className={styles.spin}
                  aria-label="Starting the camera"
                />
              )}
              <p className={styles.captureHint}>
                {stage === "recording"
                  ? paused
                    ? "Paused — tap play to resume"
                    : `${formatClock(MAX_VIDEO_SECONDS - elapsed)} left — tap to stop`
                  : "Starting the camera…"}
              </p>
            </div>
          </div>
        )}

        {isReview && blobUrl && (
          <div className={styles.reviewLayout}>
            <div className={styles.reviewVideoWrap}>
              <video
                className={styles.captureReviewVideo}
                src={blobUrl}
                controls
                playsInline
              />

              <div className={styles.captureTop}>
                <div className={styles.captureTopRow}>
                  <button
                    type="button"
                    className={styles.captureCancel}
                    onClick={resetRecording}
                    disabled={uploading}
                    aria-label="Discard video"
                  >
                    <X size={22} aria-hidden="true" />
                  </button>

                  {duration !== null && (
                    <span className={styles.captureDuration}>
                      {formatClock(duration)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className={styles.reviewSheet} data-surface="testimony">
              <AuthorFields
                name={name}
                onNameChange={setName}
                programs={programs}
                programId={programId}
                onProgramChange={setProgramId}
                disabled={uploading}
              />

              <div className={styles.honeypot} aria-hidden="true">
                <label>
                  Website
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(event) => setWebsite(event.target.value)}
                  />
                </label>
              </div>

              {uploading ? (
                <div className={styles.uploadBlock}>
                  <div className={styles.uploadTrack}>
                    <div
                      className={styles.uploadFill}
                      style={{ width: `${Math.round(progress * 100)}%` }}
                    />
                  </div>
                  <div className={styles.uploadLabel}>
                    <span>Saving your testimony…</span>
                    <span>{Math.round(progress * 100)}%</span>
                  </div>
                </div>
              ) : (
                <div className={styles.buttonRow}>
                  <button
                    type="button"
                    className={styles.primaryButton}
                    onClick={save}
                    disabled={!programId || name.trim().length < 2}
                  >
                    <Upload size={18} aria-hidden="true" />
                    Save testimony
                  </button>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={recordAgain}
                  >
                    <RotateCcw size={16} aria-hidden="true" />
                    Record again
                  </button>
                </div>
              )}

              {error && (
                <p className={styles.error} role="alert">
                  {error}
                </p>
              )}

              <p className={styles.fileNote}>
                {blob ? `${formatBytes(blob.size)} · ` : ""}uploaded securely to
                Cloudinary.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      <header className={styles.panelHeader}>
        <button type="button" className={styles.backButton} onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Back
        </button>
        <span className={styles.panelTitle}>Record it</span>
      </header>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.recordButton}
          onClick={startRecording}
          aria-label="Start recording"
        >
          <span className={styles.recordDot} aria-hidden="true" />
        </button>
        <p className={styles.recordHint}>Up to 2:00 · review it before saving</p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        capture="user"
        onChange={handleFile}
        className={styles.hiddenInput}
      />
      <button
        type="button"
        className={styles.secondaryButton}
        onClick={() => fileInputRef.current?.click()}
      >
        <Video size={18} aria-hidden="true" />
        Use the camera app instead
      </button>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}