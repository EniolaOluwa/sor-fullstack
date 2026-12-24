import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import {
  ForumJoinConfirm,
  ForumJoinForm,
} from "@/features/forum/ForumJoinForm";
import ForumLayout from "@/features/forum/ForumLayout";
import styles from "@/features/forum/Forum.module.css";
import { FORUM_MASTHEAD } from "@/lib/forum/constants";
import { forumPath } from "@/lib/forum/urls";
import { getForumViewer } from "@/server/forum/viewer";
import { isForumLoginTokenValid } from "@/server/services/forum-auth";
import { listActiveForumTopics } from "@/server/services/forum";

export const metadata: Metadata = {
  title: "Join the community forum",
  description:
    "Sign in with the email you used to register for the retreat and join the conversation.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export const instant = false;

type JoinPageProps = {
  searchParams: Promise<{ token?: string | string[] }>;
};

export default async function ForumJoinPage({ searchParams }: JoinPageProps) {
  await connection();

  const [viewer, query, navTopics] = await Promise.all([
    getForumViewer(),
    searchParams,
    listActiveForumTopics(),
  ]);
  const rawToken = Array.isArray(query.token) ? query.token[0] : query.token;
  const token = rawToken?.trim() ?? "";
  const tokenIsValid = token ? await isForumLoginTokenValid(token) : false;

  return (
    <ForumLayout
      viewer={viewer}
      topics={navTopics}
      masthead={FORUM_MASTHEAD}
    >
      <div className={styles.joinStack}>
        <section className={styles.pageCard} aria-labelledby="forum-join-title">
          <div>
            <p className={styles.sideKicker}>Registered guests</p>
            <h2 id="forum-join-title" className={styles.pageTitle}>
              {viewer ? "You are already signed in" : "Sign in by email"}
            </h2>
          </div>

          {viewer ? (
            <>
              <p className={styles.pageLead}>
                You can start a thread, reply and edit your own posts. Your
                chosen label appears on each post you write.
              </p>
              <div className={styles.postActions}>
                <Link href={forumPath()} className={styles.primaryButton}>
                  Go to the forum
                </Link>
                <Link
                  href={forumPath("new")}
                  className={styles.secondaryButton}
                >
                  Start a thread
                </Link>
              </div>
            </>
          ) : token && tokenIsValid ? (
            <>
              <p className={styles.pageLead}>
                Your sign-in link is ready. Continue to join the forum as a
                registered guest.
              </p>
              <ForumJoinConfirm token={token} />
            </>
          ) : (
            <>
              <p className={styles.pageLead}>
                Enter the email address you used for your retreat registration.
                If it matches a registration, we will send a single-use sign-in
                link.
              </p>
              {token ? (
                <p className={styles.inlineError} role="alert">
                  That sign-in link has expired or was already used. Request a
                  fresh one below.
                </p>
              ) : null}
              <ForumJoinForm />
            </>
          )}

          <div className={styles.joinNotes}>
            <p className={styles.joinNote}>
              <strong>No account needed.</strong> Your registration is your
              membership. There is no forum password.
            </p>
            <p className={styles.joinNote}>
              <strong>Privacy choice.</strong> Each post can show your first
              name, last name or registration number. Your email and phone
              number are never shown.
            </p>
            <p className={styles.joinNote}>
              <strong>Open to read.</strong> Anyone can browse the forum. Only
              registered guests can post.
            </p>
          </div>
        </section>

        <section className={styles.pageCard} aria-labelledby="forum-join-help-title">
          <div>
            <p className={styles.sideKicker}>How it works</p>
            <h2 id="forum-join-help-title" className={styles.sideTitle}>
              Three simple steps
            </h2>
          </div>
          <ol className={styles.helpList}>
            <li className={styles.helpItem}>
              <span className={styles.helpNumber} aria-hidden="true">
                1
              </span>
              <div>
                <h3 className={styles.helpTitle}>Use your registration email</h3>
                <p className={styles.helpBody}>
                  Enter the email address from your retreat registration. The
                  newest registration for that email is used.
                </p>
              </div>
            </li>
            <li className={styles.helpItem}>
              <span className={styles.helpNumber} aria-hidden="true">
                2
              </span>
              <div>
                <h3 className={styles.helpTitle}>Open the link we email you</h3>
                <p className={styles.helpBody}>
                  Each link works once and expires shortly. A new request
                  replaces any older unused link.
                </p>
              </div>
            </li>
            <li className={styles.helpItem}>
              <span className={styles.helpNumber} aria-hidden="true">
                3
              </span>
              <div>
                <h3 className={styles.helpTitle}>Read, post and choose a label</h3>
                <p className={styles.helpBody}>
                  Pick first name, last name or registration number for every
                  thread and reply. You can change it whenever you edit.
                </p>
              </div>
            </li>
          </ol>
        </section>
      </div>
    </ForumLayout>
  );
}
