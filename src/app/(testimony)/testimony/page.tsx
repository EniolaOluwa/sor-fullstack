import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import PageCta from "@/features/church-site/PageCta";
import PageHero from "@/features/church-site/PageHero";
import Reveal from "@/features/church-site/Reveal";
import common from "@/features/church-site/pages/subpage.module.css";
import TestimonyComposer from "@/features/testimony/TestimonyComposer";
import logo from "@/features/testimony/assets/dlcflogo.jpeg";
import type {
  PageCtaContent,
  PageHeroContent,
} from "@/lib/website/schema";
import { publicAppUrl, testimonyUrl } from "@/lib/urls";
import { isCloudinaryConfigured } from "@/server/cloudinary";
import { listActiveTestimonyPrograms } from "@/server/services/testimony-programs";
import styles from "./page.module.css";

const pageTitle = "Testimony — DLCF Lugbe Region";
const pageDescription =
  "Write it or record it — share what God has done for you. A DLCF Lugbe testimony, in under two minutes.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: "/testimony" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "/testimony",
    siteName: "DLCF Lugbe Region",
    title: pageTitle,
    description: pageDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
  },
};

const HERO: PageHeroContent = {
  eyebrow: "Testimony · DLCF Lugbe",
  titleLead: "What has God",
  titleTail: "done for you?",
  body: "Write it in a few words, or record it in under two minutes. Your story could strengthen someone else's faith.",
  image: {
    src: "/site/card-testimony.jpg",
    alt: "A smiling woman sharing what God has done",
  },
  imagePosition: "50% 24%",
};

const CLOSING_CTA: PageCtaContent = {
  eyebrow: "Come and see",
  titleLead: "Your story is",
  titleTail: "part of ours.",
  body: "DLCF Lugbe Region is a family learning to follow Jesus together. Join us this Sunday or explore what a first visit looks like.",
  primary: { label: "Plan Your Visit", href: "/plan-a-visit" },
  secondary: { label: "Explore ministries", href: "/ministries" },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "DLCF Lugbe Region",
      url: publicAppUrl(),
      logo: new URL(logo.src, publicAppUrl()).toString(),
    },
    {
      "@type": "WebSite",
      name: "DLCF Lugbe Testimony",
      url: testimonyUrl(),
      description: pageDescription,
    },
  ],
};

export default function TestimonyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <main id="main-content">
        <PageHero content={HERO} />

        <section
          className={`${common.section} ${common.sectionMist}`}
          aria-labelledby="testimony-share-title"
        >
          <div className={common.container}>
            <Reveal>
              <div className={styles.shareHead}>
                <div className={styles.headingColumn}>
                  <p className={common.eyebrow}>Share your story</p>
                  <h2
                    id="testimony-share-title"
                    className={`${common.title} ${styles.shareTitle}`}
                  >
                    <span className={styles.titleLine}>A few words.</span>
                    <span className={`${styles.titleLine} ${common.titleTail}`}>
                      A lasting encouragement.
                    </span>
                  </h2>
                </div>
                <p className={`${common.body} ${styles.shareBody}`}>
                  Pick the way that feels most natural. However you share, your
                  story could be the encouragement someone else needs to keep
                  trusting God.
                </p>
              </div>
            </Reveal>

            <div className={styles.composerCard}>
              <Suspense fallback={<ComposerSkeleton />}>
                <ComposerGate />
              </Suspense>
            </div>
          </div>
        </section>

        <PageCta content={CLOSING_CTA} />
      </main>
    </>
  );
}

/**
 * Reads server env at request time (behind Suspense) so a runtime-configured
 * Cloudinary is reflected without baking values into the static shell.
 */
async function ComposerGate() {
  await connection();

  const programs = await listActiveTestimonyPrograms();

  if (programs.length === 0) {
    return (
      <p className={styles.closed}>
        Testimony submissions aren&apos;t open yet — check back soon.
      </p>
    );
  }

  return (
    <TestimonyComposer
      videoEnabled={isCloudinaryConfigured()}
      programs={programs.map(({ id, name }) => ({ id, name }))}
    />
  );
}

function ComposerSkeleton() {
  return (
    <div className={styles.composerSkeleton} aria-hidden="true">
      <div className={styles.skeletonCard} />
      <div className={styles.skeletonCard} />
    </div>
  );
}
