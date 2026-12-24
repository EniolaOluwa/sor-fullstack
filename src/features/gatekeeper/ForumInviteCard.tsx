import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { FORUM_BASE_PATH } from "@/lib/forum/constants";
import styles from "./ForumInviteCard.module.css";

/**
 * Forum invitation shown after registration and on the participant card page.
 * Server-compatible so both the client success state and SSR card page reuse
 * the same wording and destinations.
 */
export default function ForumInviteCard() {
  return (
    <aside
      className={styles.forumCard}
      aria-labelledby="forum-invite-heading"
    >
      <div className={styles.forumHead}>
        <span className={styles.forumIcon} aria-hidden="true">
          <MessageCircle size={20} strokeWidth={2.1} />
        </span>
        <div>
          <p className={styles.forumEyebrow}>Retreat community</p>
          <h3 id="forum-invite-heading" className={styles.forumTitle}>
            Your retreat forum is open
          </h3>
        </div>
      </div>
      <p className={styles.forumText}>
        You can now use the email you registered with to access the retreat
        forum. Read updates, ask questions and encourage one another, then sign
        in by email to post.
      </p>
      <div className={styles.forumActions}>
        <Link href={FORUM_BASE_PATH} className={styles.forumPrimary}>
          Open the forum
          <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
        </Link>
        <Link href={`${FORUM_BASE_PATH}/join`} className={styles.forumLink}>
          Sign in with your email
        </Link>
      </div>
    </aside>
  );
}
