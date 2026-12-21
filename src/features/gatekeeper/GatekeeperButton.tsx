import type { ButtonHTMLAttributes } from "react";
import { ArrowRight } from "lucide-react";
import styles from "./GatekeeperButton.module.css";

type GatekeeperButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  withArrow?: boolean;
};

/**
 * Gatekeeper action button styled on the DLCF website pill CTA language.
 * Kept separate from the SOR `Button` primitive so admin surfaces can evolve
 * independently.
 */
export default function GatekeeperButton({
  variant = "primary",
  size = "md",
  withArrow = false,
  type = "button",
  className,
  children,
  ...props
}: GatekeeperButtonProps) {
  return (
    <button
      type={type}
      className={[
        styles.button,
        styles[variant],
        styles[size],
        withArrow ? styles.withArrow : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      <span className={styles.content}>{children}</span>
      {withArrow ? (
        <span className={styles.arrow} aria-hidden="true">
          <ArrowRight size={16} strokeWidth={2.25} />
        </span>
      ) : null}
    </button>
  );
}
