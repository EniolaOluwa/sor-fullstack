import type { SiteImage, SiteLink } from "./church-site";

/**
 * Content for the DLCF Lugbe subpages.
 *
 * The same placeholder policy as the homepage applies: facts the church still
 * needs to confirm are wrapped in square brackets (`[Add ...]`). Optional
 * archive/event arrays start empty and their sections appear once items are
 * added. Nothing here should invent sermons, events, leaders or bank details.
 */

export type PageMeta = {
  /** Full document title, e.g. "Plan a Visit — DLCF Lugbe Region". */
  title: string;
  description: string;
  /** Canonical path beginning with "/". */
  path: string;
  /** Short label used in breadcrumb structured data. */
  crumb: string;
};

export type PageHeroContent = {
  eyebrow: string;
  titleLead: string;
  titleTail: string;
  body: string;
  image?: SiteImage;
  imagePosition?: string;
};

export type PageCtaContent = {
  eyebrow: string;
  titleLead: string;
  titleTail: string;
  body: string;
  primary: SiteLink;
  secondary?: SiteLink;
};

export type ExpectStep = {
  icon: "welcome" | "worship" | "word";
  title: string;
  body: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type ValueItem = {
  icon: "word" | "prayer" | "worship" | "community";
  title: string;
  body: string;
};

export type ResourceLink = SiteLink & {
  description: string;
};

export type SpotlightDetailIcon = "clock" | "message";

export type MinistrySpotlight = {
  id: string;
  index: string;
  tag: string;
  title: string;
  lead: string;
  paragraphs: string[];
  detailIcon: SpotlightDetailIcon;
  detailLabel: string;
  detailValue: string;
  image: SiteImage;
  imagePosition?: string;
  cta: SiteLink;
};

export type MessageItem = {
  title: string;
  speaker: string;
  date: string;
  watchUrl: string;
  image: SiteImage;
};

export type RecurringGathering = {
  title: string;
  tag: string;
  body: string;
  when: string;
  cta: SiteLink;
  image: SiteImage;
};

export type EventItem = {
  title: string;
  date: string;
  time?: string;
  location: string;
  description: string;
  cta?: SiteLink;
};

export type GivingDetail = {
  label: string;
  value: string;
};

/* -------------------------------------------------------------------------- */
/* Plan a Visit                                                                */
/* -------------------------------------------------------------------------- */

export type PlanVisitPageContent = {
  meta: PageMeta;
  hero: PageHeroContent;
  expect: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    body: string;
    items: ExpectStep[];
  };
  details: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    body: string;
  };
  faq: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    body: string;
    contactPrompt: string;
    items: FaqItem[];
  };
  cta: PageCtaContent;
};

export const planVisitPage: PlanVisitPageContent = {
  meta: {
    title: "Plan a Visit — DLCF Lugbe Region",
    description:
      "What to expect on your first Sunday at DLCF Lugbe Region in Abuja — service times, location, answers to common questions, and a warm welcome.",
    path: "/plan-a-visit",
    crumb: "Plan a Visit",
  },
  hero: {
    eyebrow: "Plan a Visit",
    titleLead: "Come as you are.",
    titleTail: "There's a place for you.",
    body: "A first visit shouldn't feel like a test. Here's what to expect when you join us at DLCF Lugbe Region this Sunday.",
    image: {
      src: "/site/visit-friends.jpg",
      alt: "Three smiling friends standing outside a church after service",
    },
    imagePosition: "50% 42%",
  },
  expect: {
    eyebrow: "What to expect",
    titleLead: "A warm welcome,",
    titleTail: "a clear word.",
    body: "No pressure, no performance. Here's what a first Sunday at DLCF Lugbe Region looks like.",
    items: [
      {
        icon: "welcome",
        title: "A real welcome",
        body: "Come in, grab a seat, and let someone say hello. You won't have to sing, speak, or stand out — just be yourself.",
      },
      {
        icon: "worship",
        title: "Heartfelt worship",
        body: "We sing, pray, and worship together as one family. However you come through the door, there's room for you here.",
      },
      {
        icon: "word",
        title: "Teaching from the Word",
        body: "Expect clear, practical teaching from the Bible that helps you know God and walk with Him through the week.",
      },
    ],
  },
  details: {
    eyebrow: "Time & Location",
    titleLead: "Find us",
    titleTail: "this Sunday.",
    body: "We gather in Lugbe, Abuja. Use the map buttons for directions, or send us a message if you'd like help finding your way.",
  },
  faq: {
    eyebrow: "First Sunday",
    titleLead: "Questions?",
    titleTail: "Good.",
    body: "Visiting a new church can come with questions. Here are a few things people often ask — and if yours isn't here, we'd love to hear from you.",
    contactPrompt: "Still curious? Reach out before you come:",
    items: [
      {
        question: "What should I wear?",
        answer:
          "Come as you are. You'll see everything from traditional attire to smart casual and jeans — there's no dress code at DLCF Lugbe Region.",
      },
      {
        question: "What happens during a service?",
        answer:
          "Expect heartfelt worship, prayer, and clear teaching from the Bible. We also leave room to connect and catch up with one another.",
      },
      {
        question: "Will I be asked to give?",
        answer:
          "No. Giving is a personal act of worship, never an entrance fee or pressure. Please don't feel embarrassed — just come and be blessed.",
      },
      {
        question: "Do I need to register before coming?",
        answer:
          "Not at all. You can simply show up this Sunday — and if you'd like to say hello before you come, our contact details are on this page.",
      },
    ],
  },
  cta: {
    eyebrow: "Next step",
    titleLead: "Get to know",
    titleTail: "the family.",
    body: "Learn more about who we are, or take a first look at what we teach.",
    primary: { label: "About DLCF Lugbe", href: "/about" },
    secondary: { label: "Watch a message", href: "/messages" },
  },
};

/* -------------------------------------------------------------------------- */
/* About                                                                       */
/* -------------------------------------------------------------------------- */

export type AboutPageContent = {
  meta: PageMeta;
  hero: PageHeroContent;
  who: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    paragraphs: string[];
    image: SiteImage;
    badge: string;
  };
  values: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    items: ValueItem[];
  };
  dclm: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    paragraphs: string[];
    cta: SiteLink;
  };
  cta: PageCtaContent;
};

export const aboutPage: AboutPageContent = {
  meta: {
    title: "About Us — DLCF Lugbe Region",
    description:
      "Meet DLCF Lugbe Region — a campus church in Abuja and home of Prayer Rain & Push Sunday, part of Deeper Life Bible Church.",
    path: "/about",
    crumb: "About Us",
  },
  hero: {
    eyebrow: "About Us",
    titleLead: "A campus church for Abuja.",
    titleTail: "A family for you.",
    body: "We are the Lugbe Region of Deeper Life Bible Church — a community learning to love God, love people, and live out His Word.",
    image: {
      src: "/site/invite-main.jpg",
      alt: "A group of young people singing and praising together in a church",
    },
    imagePosition: "50% 24%",
  },
  who: {
    eyebrow: "Who we are",
    titleLead: "Rooted in the Word.",
    titleTail: "Alive in community.",
    paragraphs: [
      "DLCF Lugbe Region is a campus church in Abuja and home of Prayer Rain & Push Sunday. You'll find students, workers, families, and friends from across the city gathering to worship God and grow together.",
      "Whether you've walked with God for years or you're simply curious about faith, there's room for you here. We are part of Deeper Life Bible Church, and we would love to meet you this Sunday.",
    ],
    image: {
      src: "/site/visit-study.jpg",
      alt: "Three women reading the Bible together on a sofa",
    },
    badge: "DLCF Lugbe Region",
  },
  values: {
    eyebrow: "What anchors us",
    titleLead: "Four things",
    titleTail: "we keep coming back to.",
    items: [
      {
        icon: "word",
        title: "The Word",
        body: "Everything we do is anchored in Scripture. We want to know what God says and live it out with joy.",
      },
      {
        icon: "prayer",
        title: "Prayer",
        body: "We believe God hears and answers. Prayer isn't a formality for us — it's how we stay close to Him.",
      },
      {
        icon: "worship",
        title: "Worship",
        body: "We gather to honour God together, lifting our hearts and voices in praise.",
      },
      {
        icon: "community",
        title: "Community",
        body: "No one should walk alone. We want DLCF Lugbe Region to be a place where you are known, loved, and encouraged.",
      },
    ],
  },
  dclm: {
    eyebrow: "Part of something bigger",
    titleLead: "One family.",
    titleTail: "Many campuses and cities.",
    paragraphs: [
      "DLCF Lugbe Region is part of Deeper Life Bible Church, a global family of believers committed to sound biblical teaching, holy living, and sharing the gospel.",
      "Explore the wider ministry to learn more about what we believe and where we come from.",
    ],
    cta: { label: "About Deeper Life", href: "https://dclm.org/about/" },
  },
  cta: {
    eyebrow: "Come and see",
    titleLead: "We'd love to",
    titleTail: "meet you.",
    body: "Plan your first visit or explore the ministries where you can grow with us.",
    primary: { label: "Plan Your Visit", href: "/plan-a-visit" },
    secondary: { label: "Explore ministries", href: "/ministries" },
  },
};

/* -------------------------------------------------------------------------- */
/* Ministries                                                                  */
/* -------------------------------------------------------------------------- */

export type MinistriesPageContent = {
  meta: PageMeta;
  hero: PageHeroContent;
  intro: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    body: string;
  };
  spotlights: MinistrySpotlight[];
  beyond: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    body: string;
    links: ResourceLink[];
  };
  cta: PageCtaContent;
};

export const ministriesPage: MinistriesPageContent = {
  meta: {
    title: "Ministries — DLCF Lugbe Region",
    description:
      "Find your place at DLCF Lugbe Region. Explore Prayer Rain, Push Sunday, Testimony, and more ways to grow in God's Word.",
    path: "/ministries",
    crumb: "Ministries",
  },
  hero: {
    eyebrow: "Ministries",
    titleLead: "Find your place.",
    titleTail: "Grow with us.",
    body: "Ministry is simply people serving God together. At DLCF Lugbe Region, here are three places to start.",
    image: {
      src: "/site/hero.jpg",
      alt: "A church choir singing and dancing joyfully during a Lagos service",
    },
    imagePosition: "50% 30%",
  },
  intro: {
    eyebrow: "Church for everyone",
    titleLead: "Three ways",
    titleTail: "to start.",
    body: "However you're wired, there's room for you here. Pray with us, worship with us, and share what God is doing in your life.",
  },
  spotlights: [
    {
      id: "prayer-rain",
      index: "01",
      tag: "Prayer",
      title: "Prayer Rain",
      lead: "Come and pray. A focused time to seek God's face together, trusting that He hears and answers.",
      paragraphs: [
        "Prayer Rain is one of the gatherings that shapes our life together as a church family. Bring your burdens, your questions, and your gratitude — and pray with people who will stand with you.",
        "Whether you're used to praying out loud or prefer to listen and agree quietly, you're welcome.",
      ],
      detailIcon: "clock",
      detailLabel: "When we meet",
      detailValue: "[Add Prayer Rain day and time]",
      image: {
        src: "/site/card-prayer.jpg",
        alt: "A man praying with his head bowed in a Nigerian church",
      },
      imagePosition: "50% 46%",
      cta: { label: "Plan Your Visit", href: "/plan-a-visit" },
    },
    {
      id: "push-sunday",
      index: "02",
      tag: "Sunday",
      title: "Push Sunday",
      lead: "A weekly gathering for worship, the Word, and encouragement — a place to be refreshed and sent out.",
      paragraphs: [
        "Push Sunday brings us together to worship God, sit under the Word, and encourage one another for the week ahead.",
        "Come with an open heart. You'll find a warm welcome, honest teaching, and people glad you came.",
      ],
      detailIcon: "clock",
      detailLabel: "When we meet",
      detailValue: "[Add Push Sunday day and time]",
      image: {
        src: "/site/card-sunday.jpg",
        alt: "A Nigerian congregation worshipping together in church",
      },
      imagePosition: "50% 42%",
      cta: { label: "Plan Your Visit", href: "/plan-a-visit" },
    },
    {
      id: "testimony",
      index: "03",
      tag: "Stories of grace",
      title: "Testimony",
      lead: "God is still writing stories of grace. Write or record what He has done — it takes less than two minutes.",
      paragraphs: [
        "Testimony is our online space for sharing what God has done. Write it in a few words or record a short video — no production skills needed.",
        "Your story could be the encouragement someone else needs to keep trusting God.",
      ],
      detailIcon: "message",
      detailLabel: "Share online",
      detailValue: "It takes less than two minutes",
      image: {
        src: "/site/card-testimony.jpg",
        alt: "A smiling woman in Ijebu Ode, Nigeria",
      },
      imagePosition: "50% 24%",
      cta: { label: "Share your testimony", href: "/testimony" },
    },
  ],
  beyond: {
    eyebrow: "Keep growing",
    titleLead: "Beyond",
    titleTail: "Sunday.",
    body: "Looking for solid Bible teaching during the week? These Deeper Life resources are free to explore.",
    links: [
      {
        label: "Daily Manna",
        description: "Start each day with a short devotional from God's Word.",
        href: "https://dailymanna.dclm.org/",
      },
      {
        label: "Bible School",
        description: "Go deeper with structured study of the Scriptures.",
        href: "https://dclm.org/about/bible-school/",
      },
      {
        label: "All sermons",
        description: "Browse the wider Deeper Life sermon library.",
        href: "https://dclm.org/sermons/",
      },
    ],
  },
  cta: {
    eyebrow: "Your next step",
    titleLead: "There's a place",
    titleTail: "for you here.",
    body: "Come and see what God is doing at DLCF Lugbe Region — we'd love to meet you this Sunday.",
    primary: { label: "Plan Your Visit", href: "/plan-a-visit" },
    secondary: { label: "About DLCF Lugbe", href: "/about" },
  },
};

/* -------------------------------------------------------------------------- */
/* Messages                                                                    */
/* -------------------------------------------------------------------------- */

export type MessagesPageContent = {
  meta: PageMeta;
  hero: PageHeroContent;
  featured: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    body: string;
    points: string[];
    /** TODO: replace with a Lugbe archive link once local messages exist. */
    watchUrl: string;
  };
  archive: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    body: string;
    items: MessageItem[];
  };
  resources: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    body: string;
    items: ResourceLink[];
  };
  cta: PageCtaContent;
};

export const messagesPage: MessagesPageContent = {
  meta: {
    title: "Messages — DLCF Lugbe Region",
    description:
      "Be strengthened by God's Word. Watch the latest message from DLCF Lugbe Region and explore biblical teaching from Deeper Life.",
    path: "/messages",
    crumb: "Messages",
  },
  hero: {
    eyebrow: "Messages",
    titleLead: "Be strengthened",
    titleTail: "by God's Word.",
    body: "Take a moment to sit under sound, biblical teaching that speaks to everyday life, faith, and spiritual growth.",
  },
  featured: {
    eyebrow: "Featured message",
    titleLead: "Start with",
    titleTail: "the latest.",
    body: "Our latest messages are here to strengthen your faith, steady your heart, and help you walk with God through the week.",
    points: [
      "Clear, Bible-based teaching",
      "A word for everyday life",
    ],
    watchUrl: "https://dclm.org/sermons/",
  },
  archive: {
    eyebrow: "Recent messages",
    titleLead: "From the",
    titleTail: "archive.",
    body: "New messages from DLCF Lugbe Region will be added here as they are shared.",
    items: [],
  },
  resources: {
    eyebrow: "Keep listening",
    titleLead: "More teaching",
    titleTail: "from Deeper Life.",
    body: "Explore the wider Deeper Life sermon library by service and study.",
    items: [
      {
        label: "All sermons",
        description: "Browse the full Deeper Life sermon library.",
        href: "https://dclm.org/sermons/",
      },
      {
        label: "Sunday Service",
        description: "Teaching from Sunday service sermons.",
        href: "https://dclm.org/sermons/sunday-services/",
      },
      {
        label: "Bible Study",
        description: "Go deeper with Bible study messages.",
        href: "https://dclm.org/sermons/bible-studies/",
      },
    ],
  },
  cta: {
    eyebrow: "Come and see",
    titleLead: "Better yet,",
    titleTail: "join us in person.",
    body: "Teaching is meant to be lived out together. We'd love to welcome you at DLCF Lugbe Region this Sunday.",
    primary: { label: "Plan Your Visit", href: "/plan-a-visit" },
    secondary: { label: "Explore ministries", href: "/ministries" },
  },
};

/* -------------------------------------------------------------------------- */
/* Events                                                                      */
/* -------------------------------------------------------------------------- */

export type EventsPageContent = {
  meta: PageMeta;
  hero: PageHeroContent;
  recurring: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    body: string;
    items: RecurringGathering[];
  };
  upcoming: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    body: string;
    items: EventItem[];
    empty: {
      title: string;
      body: string;
      cta: SiteLink;
      secondary: SiteLink;
    };
  };
  cta: PageCtaContent;
};

export const eventsPage: EventsPageContent = {
  meta: {
    title: "Events — DLCF Lugbe Region",
    description:
      "Find out what's happening at DLCF Lugbe Region — weekly gatherings, upcoming events, and ways to connect in Abuja.",
    path: "/events",
    crumb: "Events",
  },
  hero: {
    eyebrow: "Events",
    titleLead: "There's always",
    titleTail: "a reason to gather.",
    body: "From prayer and Sunday worship to special services and outreach, come grow with us and get to know your church family.",
    image: {
      src: "/site/invite-community.jpg",
      alt: "A group of Nigerian friends smiling and celebrating together",
    },
    imagePosition: "50% 42%",
  },
  recurring: {
    eyebrow: "Every week",
    titleLead: "Gather with us",
    titleTail: "regularly.",
    body: "Two gatherings shape the rhythm of our life together. Come as you are — there's always room for one more.",
    items: [
      {
        title: "Prayer Rain",
        tag: "Prayer",
        body: "A focused time to seek God's face together, trusting that He hears and answers.",
        when: "[Add Prayer Rain day and time]",
        cta: { label: "Plan Your Visit", href: "/plan-a-visit" },
        image: {
          src: "/site/card-prayer.jpg",
          alt: "A man praying with his head bowed in a Nigerian church",
        },
      },
      {
        title: "Push Sunday",
        tag: "Sunday",
        body: "A weekly gathering for worship, the Word, and encouragement — a place to be refreshed and sent out.",
        when: "[Add Push Sunday day and time]",
        cta: { label: "Plan Your Visit", href: "/plan-a-visit" },
        image: {
          src: "/site/card-sunday.jpg",
          alt: "A Nigerian congregation worshipping together in church",
        },
      },
    ],
  },
  upcoming: {
    eyebrow: "Special gatherings",
    titleLead: "Upcoming",
    titleTail: "events.",
    body: "Watch this space for special services, outreach, and community gatherings.",
    items: [],
    empty: {
      title: "No special events are listed right now.",
      body: "Follow us on social media or check back soon — we'd love to see you at one of our weekly gatherings in the meantime.",
      cta: { label: "Plan Your Visit", href: "/plan-a-visit" },
      secondary: {
        label: "Follow on Instagram",
        href: "https://www.instagram.com/dlcflugberegion1",
      },
    },
  },
  cta: {
    eyebrow: "Save your seat",
    titleLead: "We'll see you",
    titleTail: "this Sunday.",
    body: "Let us know you're coming, or explore what a first visit looks like.",
    primary: { label: "Plan Your Visit", href: "/plan-a-visit" },
    secondary: { label: "Watch a message", href: "/messages" },
  },
};

/* -------------------------------------------------------------------------- */
/* Giving                                                                      */
/* -------------------------------------------------------------------------- */

export type GivingPageContent = {
  meta: PageMeta;
  hero: PageHeroContent;
  ways: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    body: string;
    online: {
      tag: string;
      title: string;
      body: string;
      cta: SiteLink;
    };
    bank: {
      tag: string;
      title: string;
      body: string;
      details: GivingDetail[];
    };
    inPerson: {
      tag: string;
      title: string;
      body: string;
      cta: SiteLink;
    };
  };
  why: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    paragraphs: string[];
    quote: {
      text: string;
      reference: string;
    };
  };
  help: {
    eyebrow: string;
    titleLead: string;
    titleTail: string;
    body: string;
  };
  cta: PageCtaContent;
};

export const givingPage: GivingPageContent = {
  meta: {
    title: "Giving — DLCF Lugbe Region",
    description:
      "Partner with the ministry of DLCF Lugbe Region. Learn more about giving online, by bank transfer, or in person.",
    path: "/giving",
    crumb: "Giving",
  },
  hero: {
    eyebrow: "Giving",
    titleLead: "Give cheerfully.",
    titleTail: "Advance the work.",
    body: "Giving is an act of worship, not an entrance fee. Thank you for partnering with what God is doing through DLCF Lugbe Region.",
  },
  ways: {
    eyebrow: "Ways to give",
    titleLead: "Partner with us",
    titleTail: "in the work.",
    body: "Whether you give online, by transfer, or in person, every gift is received with gratitude and used with care.",
    online: {
      tag: "Online",
      title: "Give online",
      body: "Give securely through the Deeper Life online giving portal.",
      cta: { label: "Give online", href: "https://dclm.org/give-online/" },
    },
    bank: {
      tag: "Bank transfer",
      title: "Bank transfer",
      body: "Use the details below for a direct transfer.",
      details: [
        { label: "Account name", value: "[Add account name]" },
        { label: "Account number", value: "[Add account number]" },
        { label: "Bank", value: "[Add bank name]" },
      ],
    },
    inPerson: {
      tag: "In person",
      title: "Give in person",
      body: "You can give during any of our Sunday gatherings. If you have a question about giving, speak to a member of the team — they'll be glad to help.",
      cta: { label: "Plan Your Visit", href: "/plan-a-visit" },
    },
  },
  why: {
    eyebrow: "Why we give",
    titleLead: "Generosity",
    titleTail: "is worship.",
    paragraphs: [
      "Giving is never an entrance fee or a pressure tactic. It is a joyful response to God's grace and a way to care for people around us.",
      "Your generosity helps sustain the ministry of DLCF Lugbe Region — worship, teaching, and reaching our campus and city with the gospel.",
    ],
    quote: {
      text: "Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion, for God loves a cheerful giver.",
      reference: "2 Corinthians 9:7",
    },
  },
  help: {
    eyebrow: "Need a hand?",
    titleLead: "Questions",
    titleTail: "about giving?",
    body: "If you need help with a gift or want to confirm any details before you give, reach out to us. We're happy to help.",
  },
  cta: {
    eyebrow: "Come and see",
    titleLead: "More than",
    titleTail: "a gift.",
    body: "Giving is part of a life shared together. We'd love to welcome you at one of our gatherings this week.",
    primary: { label: "Plan Your Visit", href: "/plan-a-visit" },
    secondary: { label: "About DLCF Lugbe", href: "/about" },
  },
};
