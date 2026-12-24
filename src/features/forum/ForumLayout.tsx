import Link from "next/link";
import type { ReactNode } from "react";
import { House, PenLine } from "lucide-react";
import { forumPath, forumTopicPath } from "@/lib/forum/urls";
import type { ForumViewer } from "@/server/forum/viewer";
import { signOutForumAction } from "./actions";
import ForumMasthead from "./ForumMasthead";
import { TopicAvatar } from "./ForumAvatar";
import styles from "./Forum.module.css";

export type ForumNavTopic = {
  id: string;
  name: string;
  slug: string;
};

type ForumLayoutProps = {
  viewer: ForumViewer | null;
  topics: ForumNavTopic[];
  activeTopicSlug?: string;
  homeActive?: boolean;
  masthead: {
    eyebrow: string;
    title: string;
    body: string;
  };
  children: ReactNode;
};

export default function ForumLayout({
  viewer,
  topics,
  activeTopicSlug,
  homeActive = false,
  masthead,
  children,
}: ForumLayoutProps) {
  const createHref = forumPath(viewer ? "new" : "join");

  return (
    <main id="main-content">
      <ForumMasthead {...masthead} />

      <div className={styles.forumShell}>
        <div className={styles.forumGrid}>
          <aside className={styles.leftRail} aria-label="Forum navigation">
            <nav className={styles.railNav}>
              <Link
                href={forumPath()}
                className={`${styles.railLink} ${
                  homeActive ? styles.railLinkActive : ""
                }`}
                aria-current={homeActive ? "page" : undefined}
              >
                <span className={styles.railIcon} aria-hidden="true">
                  <House size={16} strokeWidth={2.2} />
                </span>
                Home
              </Link>
            </nav>

            <p className={styles.railLabel}>Topics</p>
            <nav className={styles.railTopics} aria-label="Forum topics">
              {topics.map((topic) => {
                const active = topic.slug === activeTopicSlug;
                return (
                  <Link
                    key={topic.id}
                    href={forumTopicPath(topic.slug)}
                    className={`${styles.railTopicLink} ${
                      active ? styles.railTopicLinkActive : ""
                    }`}
                    aria-current={active ? "page" : undefined}
                  >
                    <TopicAvatar name={topic.name} />
                    <span>{topic.name}</span>
                  </Link>
                );
              })}
            </nav>

            <Link href={createHref} className={styles.railCreate}>
              <PenLine size={16} strokeWidth={2.2} aria-hidden="true" />
              {viewer ? "Start a thread" : "Sign in to post"}
            </Link>
          </aside>

          <div className={styles.centerColumn}>
            <nav className={styles.mobileTopics} aria-label="Forum topics">
              <Link
                href={forumPath()}
                className={`${styles.mobileTopic} ${
                  homeActive ? styles.mobileTopicActive : ""
                }`}
              >
                Home
              </Link>
              {topics.map((topic) => (
                <Link
                  key={topic.id}
                  href={forumTopicPath(topic.slug)}
                  className={`${styles.mobileTopic} ${
                    topic.slug === activeTopicSlug
                      ? styles.mobileTopicActive
                      : ""
                  }`}
                >
                  {topic.name}
                </Link>
              ))}
            </nav>

            {children}
          </div>

          <aside className={styles.rightRail} aria-label="Forum information">
            <section className={`${styles.sideCard} ${styles.accountCard}`}>
              {viewer ? (
                <>
                  <p className={styles.sideKicker}>Your account</p>
                  <h2 className={styles.sideTitle}>You are signed in</h2>
                  <p className={styles.sideBody}>
                    Choose first name, last name or registration number on
                    every post you write.
                  </p>
                  <Link href={forumPath("new")} className={styles.sidePrimary}>
                    <PenLine size={15} strokeWidth={2.2} aria-hidden="true" />
                    Start a thread
                  </Link>
                  <form action={signOutForumAction}>
                    <button type="submit" className={styles.sideSecondary}>
                      Sign out
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <p className={styles.sideKicker}>Join in</p>
                  <h2 className={styles.sideTitle}>Registered guest?</h2>
                  <p className={styles.sideBody}>
                    Sign in with the email from your retreat registration to
                    start threads and reply. Everyone can read.
                  </p>
                  <Link href={forumPath("join")} className={styles.sidePrimary}>
                    Sign in by email
                  </Link>
                </>
              )}
            </section>

            <section className={styles.sideCard}>
              <h2 className={styles.sideTitle}>About this forum</h2>
              <p className={styles.sideBody}>
                A place for retreat guests to share plans, ask questions and
                encourage one another before and during the retreat.
              </p>
              <ul className={styles.sideList}>
                <li>Anyone can read every conversation.</li>
                <li>Only registered guests can post and edit.</li>
                <li>No email or phone number is ever shown publicly.</li>
              </ul>
            </section>

            <section className={styles.sideCard}>
              <h2 className={styles.sideTitle}>Posting with care</h2>
              <ul className={styles.sideList}>
                <li>Be kind and assume good intent.</li>
                <li>
                  Pick the label you are comfortable with on each post. Changing
                  it later does not relabel old posts.
                </li>
                <li>Use Report if something needs a moderator.</li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
