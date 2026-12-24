"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./Reveal.module.css";

type RevealProps = {
  children: ReactNode;
  className?: string;
};

type RevealState = "idle" | "pending" | "shown";

/**
 * Progressive scroll reveal. Content renders visible by default (SSR, no-JS
 * and reduced-motion); only blocks that start below the fold are briefly
 * hidden after hydration and revealed by an IntersectionObserver.
 */
export default function Reveal({ children, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<RevealState>("idle");

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = element.getBoundingClientRect();
    const alreadyInView = rect.top <= window.innerHeight * 0.9 && rect.bottom >= 0;
    if (alreadyInView) return;

    setState("pending");

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState("shown");
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const classes = [
    styles.reveal,
    state === "pending" ? styles.pending : "",
    state === "shown" ? styles.shown : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={ref} className={classes}>
      {children}
    </div>
  );
}
