import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./CtaLink.module.css";

type CtaTone = "solid" | "light" | "outline" | "inline" | "inlineLight";

type CtaLinkProps = {
  href: string;
  children: ReactNode;
  tone?: CtaTone;
  className?: string;
  ariaLabel?: string;
};

function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

/**
 * Shared pill CTA: a label pill paired with a circular arrow. Renders a Next
 * Link for app routes, a plain anchor for hashes/mailto/tel, and opens
 * external links in a new tab.
 */
export default function CtaLink({
  href,
  children,
  tone = "solid",
  className,
  ariaLabel,
}: CtaLinkProps) {
  const classes = [styles.cta, styles[tone], className].filter(Boolean).join(" ");

  const content = (
    <>
      <span className={styles.label}>{children}</span>
      <span className={styles.arrow} aria-hidden="true">
        <ArrowRight size={18} strokeWidth={2.25} />
      </span>
    </>
  );

  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes} aria-label={ariaLabel}>
        {content}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={classes}
      aria-label={ariaLabel}
      {...(isExternal(href)
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
    >
      {content}
    </a>
  );
}
