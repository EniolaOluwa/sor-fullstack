import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import TestimonyComposer from "@/features/testimony/TestimonyComposer";
import logo from "@/features/testimony/assets/dlcflogo.jpeg";
import { publicAppUrl, testimonyUrl } from "@/lib/urls";
import { isCloudinaryConfigured } from "@/server/cloudinary";
import { listActiveTestimonyPrograms } from "@/server/services/testimony-programs";
import styles from "./page.module.css";

const pageTitle = "Testimony — DLCF Lugbe";
const pageDescription =
  "Write it or record it — share what God has done for you. A DLCF Lugbe testimony, in under four minutes.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: "/testimony" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "/testimony",
    siteName: "DLCF Lugbe Testimony",
    title: pageTitle,
    description: pageDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "DLCF Lugbe",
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
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <section className={styles.hero}>
        <h1 className={styles.title}>
          What has God <em className={styles.titleEmphasis}>done</em> for
          you?
        </h1>
        <p className={styles.lead}>
          Write it in a few words, or record it in under four minutes. Your
          story could strengthen someone else&apos;s faith.
        </p>
      </section>

      <Suspense fallback={<ComposerSkeleton />}>
        <ComposerGate />
      </Suspense>
    </div>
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