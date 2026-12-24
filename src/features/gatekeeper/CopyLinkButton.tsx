"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import styles from "./CopyLinkButton.module.css";

type CopyLinkButtonProps = {
  url: string;
  label?: string;
  compact?: boolean;
};

export default function CopyLinkButton({
  url,
  label = "Copy card link",
  compact = false,
}: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      const area = document.createElement("textarea");
      area.value = url;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      area.remove();
    }

    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      type="button"
      className={`${styles.button} ${compact ? styles.compact : ""}`}
      onClick={handleCopy}
      aria-live="polite"
    >
      {copied ? (
        <Check size={15} strokeWidth={2.4} aria-hidden="true" />
      ) : (
        <Copy size={15} strokeWidth={2.1} aria-hidden="true" />
      )}
      <span>{copied ? "Link copied" : label}</span>
    </button>
  );
}
