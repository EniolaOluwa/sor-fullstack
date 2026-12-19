import Image from "next/image";
import Link from "next/link";
import {
  ArrowUp,
  ArrowUpRight,
  Heart,
  Mail,
  Phone,
} from "lucide-react";
import { isPlaceholder } from "@/lib/website/placeholders";
import { SITE_LOGO_PATH } from "@/lib/website/nav";
import type { SiteSettings, SocialPlatform } from "@/lib/website/schema";
import styles from "./SiteFooter.module.css";

const SOCIAL_ICONS: Record<SocialPlatform, { viewBox: string; path: string }> = {
  facebook: {
    viewBox: "0 0 320 512",
    path: "M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z",
  },
  instagram: {
    viewBox: "0 0 24 24",
    path: "M12 0c-3.25 0-3.66.013-4.94.072-1.276.059-2.148.26-2.91.556-.788.306-1.456.715-2.122 1.381-.666.666-1.075 1.334-1.381 2.122-.296.762-.497 1.634-.556 2.91C.013 8.34 0 8.75 0 12s.013 3.66.072 4.94c.059 1.276.26 2.148.556 2.91.306.788.715 1.456 1.381 2.122.666.666 1.334 1.075 2.122 1.381.762.296 1.634.497 2.91.556 1.28.059 1.69.072 4.94.072s3.66-.013 4.94-.072c1.276-.059 2.148-.26 2.91-.556.788-.306 1.456-.715 2.122-1.381.666-.666 1.075-1.334 1.381-2.122.296-.762.497-1.634.556-2.91.059-1.28.072-1.69.072-4.94s-.013-3.66-.072-4.94c-.059-1.276-.26-2.148-.556-2.91-.306-.788-.715-1.456-1.381-2.122-.666-.666-1.334-1.075-2.122-1.381-.762-.296-1.634-.497-2.91-.556C15.66.013 15.25 0 12 0zm0 2.163c3.204 0 3.584.012 4.85.07 1.17.054 1.805.249 2.227.415.56.217.96.477 1.382.898.421.422.681.822.898 1.382.166.422.361 1.057.415 2.227.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.054 1.17-.249 1.805-.415 2.227-.217.56-.477.96-.898 1.382-.422.421-.822.681-1.382.898-.422.166-1.057.361-2.227.415-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.17-.054-1.805-.249-2.227-.415-.56-.217-.96-.477-1.382-.898-.421-.422-.681-.822-.898-1.382-.166-.422-.361-1.057-.415-2.227-.058-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.054-1.17.249-1.805.415-2.227.217-.56.477-.96.898-1.382.422-.421.822-.681 1.382-.898.422-.166 1.057-.361 2.227-.415 1.266-.058 1.646-.07 4.85-.07zm0 3.678a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm7.846-10.405a1.441 1.441 0 0 1-2.882 0 1.441 1.441 0 0 1 2.882 0z",
  },
  x: {
    viewBox: "0 0 24 24",
    path: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
  },
};

function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

type SiteFooterProps = {
  settings: SiteSettings;
};

export default function SiteFooter({ settings }: SiteFooterProps) {
  const { brand, contact, footer } = settings;

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.top}>
          <div className={styles.brandColumn}>
            <Link href="/" className={styles.brand}>
              <span className={styles.brandMark}>
                <Image
                  src={SITE_LOGO_PATH}
                  alt=""
                  width={48}
                  height={48}
                  className={styles.brandLogo}
                />
              </span>
              <span className={styles.brandWord}>
                <span className={styles.brandLead}>{brand.wordmarkLead}</span>
                <span className={styles.brandTail}>{brand.wordmarkTail}</span>
              </span>
            </Link>
            <p className={styles.blurb}>{footer.blurb}</p>
            <p className={styles.brandEyebrow}>{brand.eyebrow}</p>
          </div>

          <div className={styles.columns}>
            <div className={styles.column}>
              <h2 className={styles.columnTitle}>{footer.visitHeading}</h2>
              <div className={styles.infoGroup}>
                <p className={styles.infoLabel}>
                  {contact.serviceTimesLabel}
                </p>
                {contact.serviceTimes.map((time) => (
                  <p
                    key={time}
                    className={styles.infoValue}
                    data-placeholder={
                      isPlaceholder(time) ? "true" : undefined
                    }
                  >
                    {time}
                  </p>
                ))}
              </div>
              <div className={styles.infoGroup}>
                <p className={styles.infoLabel}>{contact.addressLabel}</p>
                {contact.addressLines.map((line) => (
                  <p
                    key={line}
                    className={styles.infoValue}
                    data-placeholder={
                      isPlaceholder(line) ? "true" : undefined
                    }
                  >
                    {line}
                  </p>
                ))}
              </div>
              <a
                href={contact.maps.google}
                className={styles.findLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={footer.mapLabel}
              >
                {footer.findLabel}
                <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
              </a>
            </div>

            <div className={styles.column}>
              <h2 className={styles.columnTitle}>{footer.exploreHeading}</h2>
              <ul className={styles.linkList}>
                {footer.explore.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith("/") ? (
                      <Link href={link.href} className={styles.footerLink}>
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className={styles.footerLink}
                        {...(isExternal(link.href)
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.column}>
              <h2 className={styles.columnTitle}>{footer.connectHeading}</h2>
              <ul className={styles.contactList}>
                <li className={styles.contactRow}>
                  <Mail size={17} strokeWidth={2} aria-hidden="true" />
                  {contact.email.href ? (
                    <a
                      href={contact.email.href}
                      className={styles.footerLink}
                    >
                      {contact.email.label}
                    </a>
                  ) : (
                    <span
                      className={styles.infoValue}
                      data-placeholder="true"
                    >
                      {contact.email.label}
                    </span>
                  )}
                </li>
                <li className={styles.contactRow}>
                  <Phone size={17} strokeWidth={2} aria-hidden="true" />
                  {contact.phone.href ? (
                    <a
                      href={contact.phone.href}
                      className={styles.footerLink}
                    >
                      {contact.phone.label}
                    </a>
                  ) : (
                    <span
                      className={styles.infoValue}
                      data-placeholder="true"
                    >
                      {contact.phone.label}
                    </span>
                  )}
                </li>
                <li className={styles.contactRow}>
                  <Heart size={17} strokeWidth={2} aria-hidden="true" />
                  {footer.review.href.startsWith("/") ? (
                    <Link href={footer.review.href} className={styles.footerLink}>
                      {footer.review.label}
                    </Link>
                  ) : (
                    <a
                      href={footer.review.href}
                      className={styles.footerLink}
                      {...(isExternal(footer.review.href)
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                    >
                      {footer.review.label}
                    </a>
                  )}
                </li>
              </ul>

              <div className={styles.socials}>
                <p className={styles.socialsLabel}>{footer.socialsLabel}</p>
                <ul className={styles.socialList}>
                  {footer.socials.map((social) => {
                    const icon = SOCIAL_ICONS[social.platform];
                    return (
                      <li key={social.platform}>
                        <a
                          href={social.href}
                          className={styles.socialLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${brand.name} on ${social.label}`}
                          title={social.label}
                        >
                          <svg
                            viewBox={icon.viewBox}
                            className={styles.socialIcon}
                            aria-hidden="true"
                            focusable="false"
                          >
                            <path d={icon.path} fill="currentColor" />
                          </svg>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <p className={styles.legal}>
            © {footer.copyrightYear} {footer.legal}
          </p>
          <a href="#top" className={styles.backTop}>
            {footer.backToTop}
            <ArrowUp size={15} strokeWidth={2.2} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
