"use client";

import { useRef, useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import type { GatekeeperCardData } from "@/lib/gatekeeper/card";
import { gatekeeperBibleStudyGroupLabel } from "@/lib/gatekeeper/constants";
import GatekeeperButton from "./GatekeeperButton";
import styles from "./IdCard.module.css";

type IdCardProps = {
  card: GatekeeperCardData;
};

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 756;

function token(style: CSSStyleDeclaration, name: string): string {
  return style.getPropertyValue(name).trim();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load the QR image."));
    image.src = src;
  });
}

function wrapCanvasText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (context.measureText(next).width <= maxWidth || !current) {
      current = next;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

async function renderCardPng(
  card: GatekeeperCardData,
  element: HTMLElement,
): Promise<Blob> {
  const style = getComputedStyle(element);
  const sans = style.fontFamily || "sans-serif";
  const displayEl = element.querySelector<HTMLElement>("[data-card-display]");
  const display = displayEl ? getComputedStyle(displayEl).fontFamily : sans;
  const numberEl = element.querySelector<HTMLElement>("[data-card-number]");
  const mono = numberEl ? getComputedStyle(numberEl).fontFamily : sans;

  const base = token(style, "--color-dclm-950");
  const ink = token(style, "--site-on-dark");
  const accentSoft = token(style, "--color-dclm-300");
  const accent = token(style, "--color-dclm-500");
  const accentDeep = token(style, "--color-dclm-600");

  const [qrImage] = await Promise.all([
    loadImage(card.qrDataUrl),
    document.fonts.ready,
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available.");

  const pad = 68;
  const qrBox = 286;
  const qrSize = 250;
  const qrX = CARD_WIDTH - pad - qrBox;
  const qrY = 162;
  const textWidth = qrX - pad - 36;

  // Base + frame.
  context.fillStyle = base;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  context.globalAlpha = 0.5;
  context.strokeStyle = accentDeep;
  context.lineWidth = 2;
  roundedRect(context, 26, 30, CARD_WIDTH - 52, CARD_HEIGHT - 60, 22);
  context.stroke();
  context.globalAlpha = 1;

  context.fillStyle = accent;
  context.fillRect(0, 0, CARD_WIDTH, 14);

  // Header.
  context.textBaseline = "alphabetic";
  context.fillStyle = accentSoft;
  context.font = `700 20px ${display}`;
  context.fillText("DLCF LUGBE", pad, 86);

  context.textAlign = "right";
  context.fillStyle = ink;
  context.globalAlpha = 0.72;
  context.font = `600 18px ${display}`;
  context.fillText("PARTICIPANT ID", CARD_WIDTH - pad, 86);
  context.globalAlpha = 1;
  context.textAlign = "left";

  // Retreat theme.
  context.fillStyle = ink;
  context.font = `600 33px ${display}`;
  const themeLines = wrapCanvasText(context, card.theme, textWidth).slice(0, 2);
  themeLines.forEach((line, index) => {
    context.fillText(line, pad, 160 + index * 42);
  });

  // Divider.
  context.globalAlpha = 0.4;
  context.fillStyle = accentDeep;
  context.fillRect(pad, 236, CARD_WIDTH - pad * 2, 2);
  context.globalAlpha = 1;

  // Participant label + auto-fitted name.
  context.fillStyle = accentSoft;
  context.font = `700 18px ${display}`;
  context.fillText("PARTICIPANT", pad, 276);

  context.fillStyle = ink;
  let nameSize = 72;
  let nameLines: string[] = [];
  let nameLineHeight = Math.round(nameSize * 1.08);
  while (nameSize >= 24) {
    context.font = `800 ${nameSize}px ${display}`;
    nameLineHeight = Math.round(nameSize * 1.08);
    nameLines = wrapCanvasText(context, card.fullName, textWidth);
    const fitsWidth = nameLines.every(
      (line) => context.measureText(line).width <= textWidth,
    );
    if (fitsWidth && nameLines.length * nameLineHeight <= 140) break;
    nameSize -= 2;
  }
  const blockHeight = (nameLines.length - 1) * nameLineHeight + nameSize;
  const nameStartY = 384 - blockHeight / 2 + nameSize * 0.8;
  nameLines.forEach((line, index) => {
    context.fillText(
      line,
      pad,
      nameStartY + index * nameLineHeight,
      textWidth,
    );
  });

  const hasBibleStudyGroup = card.bibleStudyGroup !== null;

  // Bible study group (invitees do not have one).
  if (card.bibleStudyGroup !== null) {
    context.fillStyle = accentSoft;
    context.font = `700 17px ${display}`;
    context.fillText("BIBLE STUDY GROUP", pad, 506);
    context.fillStyle = ink;
    context.font = `800 40px ${display}`;
    context.fillText(
      gatekeeperBibleStudyGroupLabel(card.bibleStudyGroup),
      pad,
      552,
      textWidth,
    );
  }

  // Registration number.
  const registrationLabelY = hasBibleStudyGroup ? 608 : 594;
  const registrationNumberY = hasBibleStudyGroup ? 654 : 650;
  context.fillStyle = accentSoft;
  context.font = `700 17px ${display}`;
  context.fillText("REGISTRATION NUMBER", pad, registrationLabelY);
  context.fillStyle = ink;
  context.font = `600 42px ${mono}`;
  context.fillText(
    card.registrationNumber,
    pad,
    registrationNumberY,
    textWidth,
  );

  // QR panel.
  context.fillStyle = ink;
  roundedRect(context, qrX, qrY, qrBox, qrBox, 24);
  context.fill();
  context.drawImage(
    qrImage,
    qrX + (qrBox - qrSize) / 2,
    qrY + (qrBox - qrSize) / 2,
    qrSize,
    qrSize,
  );

  context.textAlign = "center";
  context.fillStyle = accentSoft;
  context.font = `700 16px ${display}`;
  context.fillText("SCAN TO VERIFY", qrX + qrBox / 2, qrY + qrBox + 36);

  context.textAlign = "left";
  context.fillStyle = ink;
  context.globalAlpha = 0.62;
  context.font = `500 16px ${sans}`;
  context.fillText("Keep this card for retreat entry", pad, 706);
  context.globalAlpha = 1;

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not create the PNG."));
    }, "image/png");
  });
}

export default function IdCard({ card }: IdCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async () => {
    if (!cardRef.current || busy) return;
    setBusy(true);
    setError(null);
    try {
      const blob = await renderCardPng(card, cardRef.current);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${card.registrationNumber}-participant-id.png`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("The card could not be downloaded. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <article
        ref={cardRef}
        className={styles.card}
        aria-label={`Participant ID card for ${card.fullName}`}
      >
        <span className={styles.topBar} aria-hidden="true" />

        <header className={styles.header}>
          <span className={styles.brand}>DLCF Lugbe</span>
          <span className={styles.kind}>Participant ID</span>
        </header>

        <div className={styles.body}>
          <div className={styles.info}>
            <p className={styles.theme} data-card-display>
              {card.theme}
            </p>
            <div className={styles.identity}>
              <span className={styles.label}>Participant</span>
              <p className={styles.name}>{card.fullName}</p>
            </div>
            {card.bibleStudyGroup !== null ? (
              <div className={styles.identity}>
                <span className={styles.label}>Bible study group</span>
                <p className={styles.group}>
                  {gatekeeperBibleStudyGroupLabel(card.bibleStudyGroup)}
                </p>
              </div>
            ) : null}
            <div className={styles.identity}>
              <span className={styles.label}>Registration number</span>
              <p className={styles.number} data-card-number>
                {card.registrationNumber}
              </p>
            </div>
          </div>

          <div className={styles.qr}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={card.qrDataUrl}
              alt={`QR code to verify ${card.fullName}'s participant ID card`}
              className={styles.qrImage}
            />
            <span className={styles.qrCaption}>Scan to verify</span>
          </div>
        </div>

        <p className={styles.footerNote}>Keep this card for retreat entry</p>
      </article>

      <div className={styles.actions}>
        <GatekeeperButton
          type="button"
          onClick={handleDownload}
          disabled={busy}
        >
          {busy ? (
            <LoaderCircle size={18} className={styles.spinner} aria-hidden="true" />
          ) : (
            <Download size={18} strokeWidth={2.25} aria-hidden="true" />
          )}
          {busy ? "Preparing PNG…" : "Download ID card"}
        </GatekeeperButton>
        <p className={styles.actionsHint}>
          Saves a high-resolution PNG of this card to your device.
        </p>
      </div>

      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
