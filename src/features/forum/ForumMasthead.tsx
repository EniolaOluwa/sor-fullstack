import styles from "./Forum.module.css";

type ForumMastheadProps = {
  eyebrow: string;
  title: string;
  body: string;
};

export default function ForumMasthead({
  eyebrow,
  title,
  body,
}: ForumMastheadProps) {
  return (
    <section className={styles.masthead} aria-labelledby="forum-page-title">
      <div className={styles.mastheadInner}>
        <p className={styles.mastheadEyebrow}>{eyebrow}</p>
        <h1 id="forum-page-title" className={styles.mastheadTitle}>
          {title}
        </h1>
        <p className={styles.mastheadBody}>{body}</p>
      </div>
    </section>
  );
}
