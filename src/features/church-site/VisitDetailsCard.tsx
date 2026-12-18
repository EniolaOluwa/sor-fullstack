import { Clock, MapPin } from "lucide-react";
import { churchSite, isPlaceholder } from "@/lib/church-site";
import styles from "./VisitDetailsCard.module.css";

const { contact, visit } = churchSite;

const MAP_LINKS = [
  { label: "Google Maps", href: contact.maps.google },
  { label: "Apple Maps", href: contact.maps.apple },
];

/** Shared service-time and location card for the homepage and Plan a Visit. */
export default function VisitDetailsCard() {
  return (
    <div className={styles.card}>
      <p className={styles.label}>{visit.detailsLabel}</p>

      <div className={styles.grid}>
        <div className={styles.detail}>
          <span className={styles.icon} aria-hidden="true">
            <Clock size={20} strokeWidth={2} />
          </span>
          <div className={styles.text}>
            <p className={styles.detailLabel}>{contact.serviceTimesLabel}</p>
            {contact.serviceTimes.map((time) => (
              <p
                key={time}
                className={styles.detailValue}
                data-placeholder={isPlaceholder(time) ? "true" : undefined}
              >
                {time}
              </p>
            ))}
          </div>
        </div>

        <div className={styles.detail}>
          <span className={styles.icon} aria-hidden="true">
            <MapPin size={20} strokeWidth={2} />
          </span>
          <div className={styles.text}>
            <p className={styles.detailLabel}>{contact.addressLabel}</p>
            {contact.addressLines.map((line) => (
              <p
                key={line}
                className={styles.addressLine}
                data-placeholder={isPlaceholder(line) ? "true" : undefined}
              >
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.actions}>
        {MAP_LINKS.map((link) => (
          <a
            key={link.label}
            href={link.href}
            className={styles.mapLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MapPin size={16} strokeWidth={2} aria-hidden="true" />
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
}
