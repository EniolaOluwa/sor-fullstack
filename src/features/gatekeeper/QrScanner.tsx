"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import jsQR from "jsqr";
import {
  BadgeCheck,
  CalendarCheck,
  LoaderCircle,
  ScanLine,
  ShieldX,
  TriangleAlert,
  Upload,
  Users,
} from "lucide-react";
import { formatDateOnly } from "@/lib/gatekeeper/dates";
import {
  validateGatekeeperScanAction,
  type GatekeeperScanResult,
} from "./actions/scan";
import GatekeeperButton from "./GatekeeperButton";
import styles from "./QrScanner.module.css";

type Phase = "idle" | "starting" | "scanning" | "validating" | "result" | "error";

const SCAN_INTERVAL_MS = 180;
const MAX_CAMERA_FRAME_SIDE = 720;
const MAX_IMAGE_SIDE = 1200;

export default function QrScanner() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<GatekeeperScanResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scanLockRef = useRef(false);
  const lastScanRef = useRef(0);
  const mountedRef = useRef(true);

  const stopCamera = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }

    const stream = streamRef.current;
    streamRef.current = null;
    stream?.getTracks().forEach((track) => track.stop());

    const video = videoRef.current;
    if (video) {
      video.pause();
      video.srcObject = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopCamera();
    };
  }, [stopCamera]);

  const runValidation = useCallback(async (rawValue: string) => {
    try {
      const validation = await validateGatekeeperScanAction(rawValue);
      if (!mountedRef.current) return;
      setResult(validation);
    } catch {
      if (!mountedRef.current) return;
      setResult({
        status: "error",
        message:
          "Could not validate this QR code. Check your connection and try again.",
      });
    }
    if (mountedRef.current) setPhase("result");
  }, []);

  const handleDetected = useCallback(
    (rawValue: string) => {
      if (scanLockRef.current) return;
      scanLockRef.current = true;
      stopCamera();
      setPhase("validating");
      void runValidation(rawValue);
    },
    [runValidation, stopCamera],
  );

  const scanFrame = useCallback(
    function tick(time: number) {
      if (scanLockRef.current || !streamRef.current) return;

      frameRef.current = requestAnimationFrame(tick);
      if (time - lastScanRef.current < SCAN_INTERVAL_MS) return;
      lastScanRef.current = time;

      const video = videoRef.current;
      if (!video || video.readyState < 2 || video.videoWidth === 0) return;

      const canvas =
        canvasRef.current ?? (canvasRef.current = document.createElement("canvas"));
      const scale = Math.min(
        1,
        MAX_CAMERA_FRAME_SIDE / Math.max(video.videoWidth, video.videoHeight),
      );
      const width = Math.max(1, Math.round(video.videoWidth * scale));
      const height = Math.max(1, Math.round(video.videoHeight * scale));

      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;

      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) return;

      context.drawImage(video, 0, 0, width, height);
      const imageData = context.getImageData(0, 0, width, height);
      const code = jsQR(imageData.data, width, height, {
        inversionAttempts: "dontInvert",
      });

      if (code?.data) handleDetected(code.data);
    },
    [handleDetected],
  );

  const startCamera = useCallback(async () => {
    setErrorMessage(null);
    setResult(null);
    scanLockRef.current = false;
    lastScanRef.current = 0;
    setPhase("starting");

    // Let React mount the video element before requesting the stream.
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
    if (!mountedRef.current) return;

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMessage(
        "Camera access is not available in this browser. Use the photo option instead.",
      );
      setPhase("error");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });

      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      const video = videoRef.current;
      if (!video) {
        stream.getTracks().forEach((track) => track.stop());
        setErrorMessage(
          "The camera preview could not start. Try the photo option instead.",
        );
        setPhase("error");
        return;
      }

      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();

      if (!mountedRef.current) {
        stopCamera();
        return;
      }

      setPhase("scanning");
      frameRef.current = requestAnimationFrame(scanFrame);
    } catch (error) {
      stopCamera();
      if (!mountedRef.current) return;

      const name = error instanceof DOMException ? error.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") {
        setErrorMessage(
          "Camera permission was denied. Allow camera access in your browser settings, or use the photo option below.",
        );
      } else if (name === "NotFoundError" || name === "OverconstrainedError") {
        setErrorMessage(
          "No camera was found on this device. Use the photo option instead.",
        );
      } else {
        setErrorMessage(
          "The camera could not be started. Use the photo option instead.",
        );
      }
      setPhase("error");
    }
  }, [scanFrame, stopCamera]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setErrorMessage(null);
    setResult(null);
    stopCamera();
    scanLockRef.current = true;
    setPhase("validating");

    const imageUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(imageUrl);
      if (!mountedRef.current) return;

      try {
        const canvas =
          canvasRef.current ??
          (canvasRef.current = document.createElement("canvas"));
        const scale = Math.min(
          1,
          MAX_IMAGE_SIDE / Math.max(image.naturalWidth, image.naturalHeight),
        );
        const width = Math.max(1, Math.round(image.naturalWidth * scale));
        const height = Math.max(1, Math.round(image.naturalHeight * scale));
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) throw new Error("Canvas unavailable");

        context.drawImage(image, 0, 0, width, height);
        const imageData = context.getImageData(0, 0, width, height);
        const code = jsQR(imageData.data, width, height, {
          inversionAttempts: "attemptBoth",
        });

        if (!code?.data) {
          setResult({ status: "invalid", reason: "unreadable" });
          setPhase("result");
          return;
        }

        void runValidation(code.data);
      } catch {
        if (!mountedRef.current) return;
        setResult({
          status: "error",
          message: "Could not read that image. Try a clearer QR photo.",
        });
        setPhase("result");
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      if (!mountedRef.current) return;
      setResult({
        status: "error",
        message: "Could not read that image. Try a clearer QR photo.",
      });
      setPhase("result");
    };

    image.src = imageUrl;
  };

  const stopAndReset = () => {
    stopCamera();
    scanLockRef.current = false;
    setResult(null);
    setErrorMessage(null);
    setPhase("idle");
  };

  const cameraVisible =
    phase === "starting" || phase === "scanning" || phase === "validating";

  return (
    <div className={styles.scanner}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className={styles.fileInput}
        onChange={handleFileChange}
        tabIndex={-1}
        aria-hidden="true"
      />

      {cameraVisible ? (
        <section className={styles.cameraCard} aria-label="QR code scanner">
          <div className={styles.viewfinder}>
            <video
              ref={videoRef}
              className={styles.video}
              playsInline
              muted
              aria-label="Camera viewfinder for scanning a Gatekeeper QR code"
            />
            <span className={styles.scanFrame} aria-hidden="true" />

            {phase === "starting" ? (
              <div className={styles.overlay} role="status">
                <LoaderCircle
                  size={26}
                  className={styles.spinner}
                  aria-hidden="true"
                />
                <span>Starting camera…</span>
              </div>
            ) : null}

            {phase === "validating" ? (
              <div className={styles.overlay} role="status">
                <LoaderCircle
                  size={26}
                  className={styles.spinner}
                  aria-hidden="true"
                />
                <span>Checking registration…</span>
              </div>
            ) : null}
          </div>

          <div className={styles.cameraActions}>
            <GatekeeperButton
              variant="secondary"
              className={styles.cameraButton}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={16} strokeWidth={2.1} aria-hidden="true" />
              Use a photo
            </GatekeeperButton>
            <GatekeeperButton
              variant="ghost"
              className={styles.cameraButton}
              onClick={stopAndReset}
            >
              Stop camera
            </GatekeeperButton>
          </div>
        </section>
      ) : null}

      {!cameraVisible && phase !== "result" ? (
        <section className={styles.readyCard}>
          <span className={styles.iconChip} aria-hidden="true">
            <ScanLine size={30} strokeWidth={2.1} />
          </span>
          <p className={styles.kicker}>Mobile validation</p>
          <h2 className={styles.title}>Scan participant ID</h2>
          <p className={styles.text}>
            Point your camera at the QR code on a participant&apos;s Gatekeeper
            ID card. The QR is decoded on this device and checked against the
            registration database.
          </p>

          {errorMessage ? (
            <p className={styles.error} role="alert">
              {errorMessage}
            </p>
          ) : null}

          <div className={styles.readyActions}>
            <GatekeeperButton
              size="lg"
              className={styles.fullButton}
              onClick={() => void startCamera()}
              withArrow
            >
              Start camera
            </GatekeeperButton>
            <GatekeeperButton
              variant="secondary"
              size="lg"
              className={styles.fullButton}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={17} strokeWidth={2.1} aria-hidden="true" />
              Upload QR photo
            </GatekeeperButton>
          </div>
        </section>
      ) : null}

      {phase === "result" && result ? (
        <ScanResult
          result={result}
          onScanAgain={() => void startCamera()}
          onUsePhoto={() => fileInputRef.current?.click()}
        />
      ) : null}

      <p className={styles.privacyNote}>
        No photo or video is uploaded or saved. Camera frames and selected
        images are decoded inside your browser; only the QR token is sent for
        validation against registered IDs.
      </p>
    </div>
  );
}

function ScanResult({
  result,
  onScanAgain,
  onUsePhoto,
}: {
  result: GatekeeperScanResult;
  onScanAgain: () => void;
  onUsePhoto: () => void;
}) {
  if (result.status === "valid") {
    const { registration } = result;
    return (
      <section
        className={`${styles.resultCard} ${styles.resultValid}`}
        aria-live="polite"
      >
        <span className={styles.validIcon} aria-hidden="true">
          <BadgeCheck size={36} strokeWidth={2.1} />
        </span>
        <p className={styles.resultKicker}>Valid Gatekeeper ID</p>
        <h2 className={styles.resultName}>{registration.fullName}</h2>
        <p className={styles.resultNumber}>{registration.registrationNumber}</p>

        <dl className={styles.details}>
          <div className={styles.detail}>
            <dt>
              <Users size={15} strokeWidth={2.1} aria-hidden="true" />
              Group
            </dt>
            <dd>{registration.groupLabel}</dd>
          </div>
          {registration.bibleStudyGroupLabel ? (
            <div className={styles.detail}>
              <dt>
                <Users size={15} strokeWidth={2.1} aria-hidden="true" />
                Bible study
              </dt>
              <dd>{registration.bibleStudyGroupLabel}</dd>
            </div>
          ) : null}
          <div className={styles.detail}>
            <dt>
              <CalendarCheck size={15} strokeWidth={2.1} aria-hidden="true" />
              Arrival
            </dt>
            <dd>
              {formatDateOnly(registration.arrivalDate, {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </dd>
          </div>
        </dl>

        <div className={styles.resultActions}>
          <Link
            href={`/gatekeeper/registrations/${registration.id}`}
            className={styles.viewLink}
          >
            View registration
          </Link>
          <GatekeeperButton
            variant="secondary"
            className={styles.fullButton}
            onClick={onScanAgain}
          >
            Scan another
          </GatekeeperButton>
        </div>
      </section>
    );
  }

  const invalidCopy =
    result.status === "invalid"
      ? result.reason === "not_found"
        ? {
            kicker: "Not recognised",
            title: "ID card not recognised",
            text: "This QR code does not match an active Gatekeeper registration. The card may have been removed or may not be genuine.",
          }
        : result.reason === "unreadable"
          ? {
              kicker: "No QR found",
              title: "Could not read that image",
              text: "We couldn’t find a readable QR code in that photo. Try a clearer, closer picture of the card.",
            }
          : {
              kicker: "Unrecognised QR",
              title: "Not a Gatekeeper QR code",
              text: "This QR code does not point to a Gatekeeper ID verification link.",
            }
      : {
          kicker: "Validation failed",
          title: "Could not validate",
          text: result.message,
        };

  return (
    <section
      className={`${styles.resultCard} ${styles.resultInvalid}`}
      role="alert"
    >
      <span className={styles.invalidIcon} aria-hidden="true">
        {result.status === "error" ? (
          <TriangleAlert size={34} strokeWidth={2.1} />
        ) : (
          <ShieldX size={34} strokeWidth={2.1} />
        )}
      </span>
      <p className={styles.resultKickerInvalid}>{invalidCopy.kicker}</p>
      <h2 className={styles.resultName}>{invalidCopy.title}</h2>
      <p className={styles.resultText}>{invalidCopy.text}</p>

      <div className={styles.resultActions}>
        <GatekeeperButton
          className={styles.fullButton}
          onClick={onScanAgain}
          withArrow
        >
          Scan again
        </GatekeeperButton>
        <GatekeeperButton
          variant="secondary"
          className={styles.fullButton}
          onClick={onUsePhoto}
        >
          <Upload size={16} strokeWidth={2.1} aria-hidden="true" />
          Use a photo
        </GatekeeperButton>
      </div>
    </section>
  );
}
