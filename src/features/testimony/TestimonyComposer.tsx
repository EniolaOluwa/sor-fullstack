"use client";

import { useState } from "react";
import { ArrowRight, PenLine, Video } from "lucide-react";
import type { ProgramOption } from "./AuthorFields";
import TextTestimonyForm from "./TextTestimonyForm";
import VideoRecorder from "./VideoRecorder";
import styles from "./testimony.module.css";

type Mode = "choose" | "write" | "record";

export default function TestimonyComposer({
  videoEnabled,
  programs,
}: {
  videoEnabled: boolean;
  programs: ProgramOption[];
}) {
  const [mode, setMode] = useState<Mode>("choose");

  if (mode === "write") {
    return <TextTestimonyForm onBack={() => setMode("choose")} programs={programs} />;
  }

  if (mode === "record") {
    return <VideoRecorder onBack={() => setMode("choose")} programs={programs} />;
  }

  return (
    <div className={styles.composer}>
      <div className={styles.choices}>
        <button
          type="button"
          className={styles.choice}
          onClick={() => setMode("write")}
        >
          <span className={styles.choiceIcon}>
            <PenLine size={20} aria-hidden="true" />
          </span>
          <span className={styles.choiceTitle}>Write it</span>
          <span className={styles.choiceBody}>
            Put it in words — a few sentences is enough.
          </span>
          <ArrowRight
            size={18}
            className={styles.choiceArrow}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          className={styles.choice}
          onClick={() => setMode("record")}
          disabled={!videoEnabled}
        >
          <span className={styles.choiceIcon}>
            <Video size={20} aria-hidden="true" />
          </span>
          <span className={styles.choiceTitle}>Record it</span>
          <span className={styles.choiceBody}>
            Say it on camera — up to four minutes.
          </span>
          <ArrowRight
            size={18}
            className={styles.choiceArrow}
            aria-hidden="true"
          />
        </button>
      </div>

      {!videoEnabled && (
        <p className={styles.hint}>
          Video submissions are temporarily unavailable — you can still write
          yours.
        </p>
      )}

      <p className={styles.hint}>
        Submissions are private — only the church team sees them.
      </p>
    </div>
  );
}