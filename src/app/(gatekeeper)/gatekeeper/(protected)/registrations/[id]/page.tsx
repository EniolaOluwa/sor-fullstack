import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, ExternalLink } from "lucide-react";
import ConfirmForm from "@/components/ui/ConfirmForm";
import CopyLinkButton from "@/features/gatekeeper/CopyLinkButton";
import GatekeeperBadge from "@/features/gatekeeper/GatekeeperBadge";
import GatekeeperButton from "@/features/gatekeeper/GatekeeperButton";
import EditRegistrationForm from "@/features/gatekeeper/EditRegistrationForm";
import IdCard from "@/features/gatekeeper/IdCard";
import ResendEmailForm from "@/features/gatekeeper/ResendEmailForm";
import ResendSmsForm from "@/features/gatekeeper/ResendSmsForm";
import {
  gatekeeperBibleStudyGroupLabel,
  gatekeeperEmailStatusLabels,
  gatekeeperGroupLabels,
  gatekeeperSmsStatusLabels,
  GATEKEEPER_REGISTRATIONS_PATH,
  type GatekeeperEmailStatus,
  type GatekeeperSmsStatus,
} from "@/lib/gatekeeper/constants";
import { formatDateTime } from "@/lib/gatekeeper/dates";
import { formatGatekeeperPhone } from "@/lib/gatekeeper/phone";
import { gatekeeperVerifyUrl } from "@/lib/gatekeeper/urls";
import { deleteGatekeeperRegistrationAction } from "@/features/gatekeeper/actions/registrations";
import { buildGatekeeperCardData } from "@/server/gatekeeper/card";
import {
  actorCanDeleteOrExport,
  requireGatekeeperActor,
} from "@/server/gatekeeper/guards";
import { getGatekeeperRegistrationById } from "@/server/services/gatekeeper";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Registration",
};

export const instant = false;

function smsTone(
  status: GatekeeperSmsStatus | GatekeeperEmailStatus | null,
): "success" | "blue" | "danger" | "neutral" {
  switch (status) {
    case "accepted":
      return "success";
    case "pending":
    case "sending":
      return "blue";
    case "failed":
      return "danger";
    default:
      return "neutral";
  }
}

export default async function GatekeeperRegistrationPage({
  params,
}: PageProps<"/gatekeeper/registrations/[id]">) {
  await connection();

  const actor = await requireGatekeeperActor();
  const { id } = await params;
  const registration = await getGatekeeperRegistrationById(id);
  if (!registration) notFound();

  const card = await buildGatekeeperCardData(registration);
  const verifyUrl = gatekeeperVerifyUrl(registration.verifyToken);
  const canPrivileged = actorCanDeleteOrExport(actor);

  return (
    <div className={styles.page}>
      <Link href={GATEKEEPER_REGISTRATIONS_PATH} className={styles.backLink}>
        <ArrowLeft size={15} strokeWidth={2.2} aria-hidden="true" />
        Back to registrations
      </Link>

      <header className={styles.header}>
        <div className={styles.headerText}>
          <p className={styles.eyebrow}>{registration.registrationNumber}</p>
          <h1 className={styles.title}>{registration.fullName}</h1>
          <div className={styles.headerBadges}>
            <GatekeeperBadge tone="neutral">
              {gatekeeperGroupLabels[registration.group]}
            </GatekeeperBadge>
            {registration.bibleStudyGroup !== null ? (
              <GatekeeperBadge tone="blue">
                {gatekeeperBibleStudyGroupLabel(registration.bibleStudyGroup)}
              </GatekeeperBadge>
            ) : null}
            <GatekeeperBadge tone={smsTone(registration.groupSmsStatus)}>
              SMS:{" "}
              {registration.groupSmsStatus
                ? gatekeeperSmsStatusLabels[registration.groupSmsStatus]
                : "Not sent"}
            </GatekeeperBadge>
            <GatekeeperBadge tone={smsTone(registration.emailStatus)}>
              Email:{" "}
              {registration.emailStatus
                ? gatekeeperEmailStatusLabels[registration.emailStatus]
                : "Not sent"}
            </GatekeeperBadge>
          </div>
        </div>

        <div className={styles.headerActions}>
          <CopyLinkButton url={card.cardUrl} />
          <a
            href={card.cardUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.openLink}
          >
            Open card
            <ExternalLink size={15} strokeWidth={2.1} aria-hidden="true" />
          </a>
        </div>
      </header>

      <div className={styles.grid}>
        <div className={styles.mainCol}>
          <section className={styles.card} aria-labelledby="details-heading">
            <div>
              <h2 id="details-heading" className={styles.cardTitle}>
                Registration details
              </h2>
              <p className={styles.cardHint}>
                Correct participant details here. Changes update the public card
                and QR verification immediately.
              </p>
            </div>
            <EditRegistrationForm
              registration={{
                id: registration.id,
                fullName: registration.fullName,
                sex: registration.sex,
                group: registration.group,
                campus: registration.campus,
                phone: registration.phone,
                email: registration.email,
                arrivalDate: registration.arrivalDate,
              }}
            />
          </section>

          <section className={styles.card} aria-labelledby="sms-heading">
            <div className={styles.cardHeadRow}>
              <div>
                <h2 id="sms-heading" className={styles.cardTitle}>
                  Assignment SMS
                </h2>
                <p className={styles.cardHint}>
                  Bible study group and programme link, sent through KudiSMS.
                </p>
              </div>
              <GatekeeperBadge tone={smsTone(registration.groupSmsStatus)}>
                {registration.groupSmsStatus
                  ? gatekeeperSmsStatusLabels[registration.groupSmsStatus]
                  : "Not sent"}
              </GatekeeperBadge>
            </div>

            <dl className={styles.metaGrid}>
              <div className={styles.metaItem}>
                <dt>Phone</dt>
                <dd>{formatGatekeeperPhone(registration.phone)}</dd>
              </div>
              <div className={styles.metaItem}>
                <dt>Attempts</dt>
                <dd>{registration.groupSmsAttempts}</dd>
              </div>
              <div className={styles.metaItem}>
                <dt>Last accepted</dt>
                <dd>
                  {registration.groupSmsSentAt
                    ? formatDateTime(registration.groupSmsSentAt)
                    : "—"}
                </dd>
              </div>
              <div className={styles.metaItem}>
                <dt>KudiSMS reference</dt>
                <dd className={styles.mono}>
                  {registration.groupSmsMessageId ?? "—"}
                </dd>
              </div>
              <div className={styles.metaItem}>
                <dt>Registered</dt>
                <dd>{formatDateTime(registration.createdAt)}</dd>
              </div>
              <div className={styles.metaItem}>
                <dt>Last updated</dt>
                <dd>{formatDateTime(registration.updatedAt)}</dd>
              </div>
            </dl>

            {registration.groupSmsError ? (
              <p className={styles.smsError} role="status">
                <strong>Last provider error:</strong>{" "}
                {registration.groupSmsError}
              </p>
            ) : null}

            <div className={styles.smsAction}>
              <ResendSmsForm id={registration.id} />
              <p className={styles.smallNote}>
                Resending includes their Bible study group, the programme link
                and their ID card link again. A short cooldown prevents
                accidental repeat messages.
              </p>
            </div>
          </section>

          <section className={styles.card} aria-labelledby="email-heading">
            <div className={styles.cardHeadRow}>
              <div>
                <h2 id="email-heading" className={styles.cardTitle}>
                  Assignment email
                </h2>
                <p className={styles.cardHint}>
                  Bible study group, programme link and ID card, sent through
                  Resend with the MJML template.
                </p>
              </div>
              <GatekeeperBadge tone={smsTone(registration.emailStatus)}>
                {registration.emailStatus
                  ? gatekeeperEmailStatusLabels[registration.emailStatus]
                  : "Not sent"}
              </GatekeeperBadge>
            </div>

            <dl className={styles.metaGrid}>
              <div className={styles.metaItem}>
                <dt>Email</dt>
                <dd>{registration.email}</dd>
              </div>
              <div className={styles.metaItem}>
                <dt>Attempts</dt>
                <dd>{registration.emailAttempts}</dd>
              </div>
              <div className={styles.metaItem}>
                <dt>Last accepted</dt>
                <dd>
                  {registration.emailSentAt
                    ? formatDateTime(registration.emailSentAt)
                    : "—"}
                </dd>
              </div>
              <div className={styles.metaItem}>
                <dt>Resend ID</dt>
                <dd className={styles.mono}>
                  {registration.emailMessageId ?? "—"}
                </dd>
              </div>
            </dl>

            {registration.emailError ? (
              <p className={styles.smsError} role="status">
                <strong>Last provider error:</strong> {registration.emailError}
              </p>
            ) : null}

            <div className={styles.smsAction}>
              <ResendEmailForm id={registration.id} />
              <p className={styles.smallNote}>
                Resending includes their Bible study group, the programme link
                and their ID card link again. A short cooldown prevents
                accidental repeat messages.
              </p>
            </div>
          </section>

          {canPrivileged ? (
            <section
              className={`${styles.card} ${styles.dangerZone}`}
              aria-labelledby="danger-heading"
            >
              <h2 id="danger-heading" className={styles.dangerTitle}>
                Delete registration
              </h2>
              <p className={styles.dangerText}>
                This permanently removes the participant&apos;s details and
                immediately invalidates their ID card link and QR code. This
                cannot be undone.
              </p>
              <ConfirmForm
                action={deleteGatekeeperRegistrationAction}
                message={`Delete ${registration.fullName}'s registration? Their ID card link and QR code will stop working immediately.`}
              >
                <input type="hidden" name="id" value={registration.id} />
                <GatekeeperButton variant="danger" size="sm" type="submit">
                  Delete registration
                </GatekeeperButton>
              </ConfirmForm>
            </section>
          ) : null}
        </div>

        <aside className={styles.sideCol}>
          <section className={styles.card} aria-labelledby="card-heading">
            <div>
              <h2 id="card-heading" className={styles.cardTitle}>
                ID card
              </h2>
              <p className={styles.cardHint}>
                The participant can download a PNG of this card. Scanning the
                QR opens the verification page.
              </p>
            </div>
            <IdCard card={card} />
          </section>

          <section className={styles.card} aria-labelledby="link-heading">
            <div>
              <h2 id="link-heading" className={styles.cardTitle}>
                Card link
              </h2>
              <p className={styles.cardHint}>
                Share this link if the participant loses their card. Anyone with
                the link can view and download the card.
              </p>
            </div>
            <code className={styles.linkBox}>{card.cardUrl}</code>
            <div className={styles.linkActions}>
              <CopyLinkButton url={card.cardUrl} />
              <a
                href={verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.verifyLink}
              >
                Test QR verification
                <ExternalLink size={14} strokeWidth={2.1} aria-hidden="true" />
              </a>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
