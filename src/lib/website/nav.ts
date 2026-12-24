import type { SiteLink } from "./schema";

/**
 * Fixed public navigation structure. The CMS edits page content, not the
 * navigation tree or route layout.
 */

export const SITE_LOGO_PATH = "/dlcflogo.jpeg";

export type NavLinkItem = SiteLink & {
  description?: string;
};

export type NavItem =
  | {
      kind: "link";
      label: string;
      href: string;
    }
  | {
      kind: "group";
      label: string;
      links: NavLinkItem[];
    };

export const SITE_NAV: NavItem[] = [
  {
    kind: "group",
    label: "New Here?",
    links: [
      {
        label: "Plan a Visit",
        href: "/plan-a-visit",
        description: "What to expect on your first Sunday",
      },
      {
        label: "About Us",
        href: "/about",
        description: "Meet the DLCF Lugbe Region family",
      },
    ],
  },
  {
    kind: "group",
    label: "Ministries",
    links: [
      {
        label: "Prayer Rain",
        href: "/ministries#prayer-rain",
        description: "A focused time to seek God together",
      },
      {
        label: "Push Sunday",
        href: "/ministries#push-sunday",
        description: "Worship, the Word, and encouragement",
      },
      {
        label: "Testimony",
        href: "/testimony",
        description: "Share what God has done in under two minutes",
      },
    ],
  },
  { kind: "link", label: "Messages", href: "/messages" },
  { kind: "link", label: "Events", href: "/events" },
  { kind: "link", label: "Forum", href: "/forum" },
  { kind: "link", label: "Giving", href: "/giving" },
];

export const SITE_HEADER_CTA: SiteLink = {
  label: "Plan a Visit",
  href: "/plan-a-visit",
};
