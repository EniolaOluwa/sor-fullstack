import { UserRound } from "lucide-react";
import styles from "./Forum.module.css";

type AvatarSize = "sm" | "md" | "lg";

function toneFor(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash % 5;
}

function sizeClass(size: AvatarSize): string {
  if (size === "lg") return styles.avatarLg;
  if (size === "md") return styles.avatarMd;
  return styles.avatarSm;
}

function toneClass(value: string): string {
  const tone = toneFor(value);
  if (tone === 1) return styles.tone1;
  if (tone === 2) return styles.tone2;
  if (tone === 3) return styles.tone3;
  if (tone === 4) return styles.tone4;
  return styles.tone0;
}

export function TopicAvatar({
  name,
  size = "sm",
}: {
  name: string;
  size?: AvatarSize;
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "F";

  return (
    <span
      className={`${styles.avatar} ${sizeClass(size)} ${toneClass(name)}`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function AuthorAvatar({
  label,
  size = "sm",
}: {
  label: string;
  size?: AvatarSize;
}) {
  const iconSize = size === "lg" ? 24 : size === "md" ? 18 : 14;
  return (
    <span
      className={`${styles.avatar} ${styles.authorAvatar} ${sizeClass(size)} ${toneClass(label)}`}
      aria-hidden="true"
    >
      <UserRound size={iconSize} strokeWidth={2} />
    </span>
  );
}
