import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SOCIAL_LINKS,
} from "./site";

/**
 * Single source of truth for the DLCF Lugbe Region homepage.
 *
 * Facts the church still needs to confirm are wrapped in square brackets
 * (`[Add ...]`). Replace them here before setting `contentReady` to true.
 * While `contentReady` is false the homepage emits `noindex` and its
 * structured data omits unverified contact details.
 */

export type SiteLink = {
  label: string;
  href: string;
};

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

export type SiteImage = {
  src: string;
  alt: string;
};

export const churchSite = {
  contentReady: false,

  brand: {
    name: SITE_NAME,
    shortName: "DLCF Lugbe",
    wordmarkLead: "DLCF",
    wordmarkTail: "Lugbe",
    eyebrow: "Deeper Life Bible Church · Lugbe Region",
    description: SITE_DESCRIPTION,
    logo: "/dlcflogo.jpeg",
  },

  contact: {
    serviceTimesLabel: "Sundays",
    serviceTimes: ["[Add first service time]", "[Add second service time]"],
    addressLabel: "Location",
    addressLines: ["[Add street address]", "Lugbe, Abuja, FCT, Nigeria"],
    maps: {
      google:
        "https://www.google.com/maps/search/?api=1&query=Baze+University+Abuja",
      apple: "https://maps.apple.com/?q=Baze+University+Abuja",
    },
    phone: {
      label: "[Add phone number]",
      href: null as string | null,
    },
    email: {
      label: "[Add email address]",
      href: null as string | null,
    },
  },

  nav: [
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
    { kind: "link", label: "Giving", href: "/giving" },
  ] satisfies NavItem[],

  headerCta: {
    label: "Plan a Visit",
    href: "/plan-a-visit",
  } satisfies SiteLink,

  hero: {
    eyebrow: "Deeper Life Bible Church · Lugbe Region",
    headingLead: "A campus church",
    headingTail: "for Abuja & for",
    headingEmphasis: "you",
    subline:
      "Join us this Sunday at DLCF Lugbe Region — home of Prayer Rain & Push Sunday.",
    primaryCta: {
      label: "Plan Your Visit",
      href: "/plan-a-visit",
    } satisfies SiteLink,
    image: {
      src: "/site/hero.jpg",
      alt: "A church choir singing and dancing joyfully during a Lagos service",
    } satisfies SiteImage,
    scrollLabel: "Scroll to explore",
  },

  ticker: {
    phrase: "Come on in!",
  },

  visit: {
    eyebrow: "You're welcome here",
    title: "We're excited to meet you this Sunday",
    highlight: "this Sunday",
    body: "Come as you are. Expect a warm welcome, heartfelt worship, and clear teaching from God's Word — plus people who will be glad you came.",
    detailsLabel: "Time & Location",
    gallery: [
      {
        src: "/site/visit-friends.jpg",
        alt: "Three smiling friends standing outside a church after service",
      },
      {
        src: "/site/visit-joy.jpg",
        alt: "A young woman laughing with friends at a gathering in Lagos, Nigeria",
      },
      {
        src: "/site/visit-study.jpg",
        alt: "Three women reading the Bible together on a sofa",
      },
    ] satisfies SiteImage[],
  },

  message: {
    eyebrow: "Messages",
    title: "Watch the latest message",
    body: "Take a moment to sit under God's Word. Our latest messages are here to strengthen your faith, steady your heart, and help you walk with God through the week.",
    cta: {
      label: "Watch more messages",
      href: "/messages",
    } satisfies SiteLink,
    video: {
      // TODO: paste a YouTube video id to turn the poster into an in-page player.
      youtubeId: null as string | null,
      eyebrow: "Latest message",
      title: "A word to strengthen your week",
      poster: "/site/message-poster.jpg",
      posterAlt: "A worship band leading a congregation under stage lights",
      watchUrl: "/messages",
    },
  },

  invitation: {
    eyebrow: "You are invited",
    title: "Come as you are.",
    titleTail: "There's a place for you here.",
    paragraphs: [
      "Whether you've walked with God for years or you're simply curious about faith, you'll find a warm welcome, honest teaching, and people who are glad you came.",
      "One of our greatest joys is meeting new faces on Sunday. We would love to see you at DLCF Lugbe Region.",
    ],
    signatureLead: "With love,",
    signatureName: "The DLCF Lugbe Region family",
    cta: {
      label: "Plan Your Visit",
      href: "/plan-a-visit",
    } satisfies SiteLink,
    badge: "Prayer Rain · Push Sunday",
    mainImage: {
      src: "/site/invite-main.jpg",
      alt: "A group of young people singing and praising together in a church",
    } satisfies SiteImage,
    communityImage: {
      src: "/site/invite-community.jpg",
      alt: "A group of Nigerian friends smiling and celebrating together",
    } satisfies SiteImage,
  },

  events: {
    eyebrow: "Upcoming Events",
    titleLead: "There's always a reason",
    titleTail: "to gather.",
    body: "From prayer and Sunday worship to special services and outreach, come grow with us and get to know your church family.",
    cta: {
      label: "See upcoming events",
      href: "/events",
    } satisfies SiteLink,
    card: {
      eyebrow: "Gather with us",
      items: ["Prayer Rain", "Push Sunday", "Special services & outreach"],
      footnote: "Event details coming soon",
    },
  },

  ministries: {
    eyebrow: "Church for everyone",
    title: "Church for everyone.",
    body: "However you're wired, there's room for you at DLCF Lugbe. Pray with us, worship with us, and share what God is doing in your life.",
    cards: [
      {
        tag: "Prayer",
        title: "Prayer Rain",
        body: "Come and pray. A focused time to seek God's face together, trusting that He hears and answers.",
        cta: {
          label: "Discover Prayer Rain",
          href: "/ministries#prayer-rain",
        } satisfies SiteLink,
        image: {
          src: "/site/card-prayer.jpg",
          alt: "A man praying with his head bowed in a Nigerian church",
        } satisfies SiteImage,
      },
      {
        tag: "Sunday",
        title: "Push Sunday",
        body: "A weekly gathering for worship, the Word, and encouragement — a place to be refreshed and sent out.",
        cta: {
          label: "Discover Push Sunday",
          href: "/ministries#push-sunday",
        } satisfies SiteLink,
        image: {
          src: "/site/card-sunday.jpg",
          alt: "A Nigerian congregation worshipping together in church",
        } satisfies SiteImage,
      },
      {
        tag: "Stories of grace",
        title: "Testimony",
        body: "God is still writing stories of grace. Write or record what He has done — it takes less than two minutes.",
        cta: {
          label: "Share your testimony",
          href: "/testimony",
        } satisfies SiteLink,
        image: {
          src: "/site/card-testimony.jpg",
          alt: "A smiling woman in Ijebu Ode, Nigeria",
        } satisfies SiteImage,
      },
    ],
  },

  newsletter: {
    eyebrow: "Newsletter",
    title: "Stay in the loop.",
    body: "Be the first to hear about special services, events, and new ways to stay connected in the life of our church.",
    fieldLabel: "Email address",
    placeholder: "you@example.com",
    submitLabel: "Subscribe",
    sendingLabel: "Subscribing…",
    privacy: "Just the occasional update. Unsubscribe at any time.",
    successMessage: "You're on the list — thank you for staying connected!",
    duplicateMessage:
      "You're already subscribed — thank you for staying connected!",
  },

  footer: {
    blurb:
      "A campus church in Abuja and home of Prayer Rain & Push Sunday — a family growing in God's Word together.",
    visitHeading: "Visit",
    exploreHeading: "Explore",
    connectHeading: "Connect",
    explore: [
      { label: "Plan a Visit", href: "/plan-a-visit" },
      { label: "About Us", href: "/about" },
      { label: "Ministries", href: "/ministries" },
      { label: "Messages", href: "/messages" },
      { label: "Events", href: "/events" },
      { label: "Giving", href: "/giving" },
      { label: "Testimony", href: "/testimony" },
    ] satisfies SiteLink[],
    mapLabel: "Find us on Google Maps",
    findLabel: "Find Us",
    review: {
      label: "Share your story",
      href: "/testimony",
    } satisfies SiteLink,
    socialsLabel: "Follow DLCF Lugbe Region",
    socials: SOCIAL_LINKS,
    copyrightYear: "2026",
    legal: "DLCF Lugbe Region · Deeper Life Bible Church",
    backToTop: "Back to top",
  },
};

export function isPlaceholder(value: string | null | undefined): boolean {
  return typeof value === "string" && value.trim().startsWith("[");
}
