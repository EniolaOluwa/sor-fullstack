import type {
  AboutPageContent,
  EventsPageContent,
  GivingPageContent,
  MessagesPageContent,
  MinistriesPageContent,
  PlanVisitPageContent,
} from "./website/schema";

/**
 * Fallback defaults and CMS seed source for the DLCF Lugbe subpages.
 *
 * Live content is loaded from the `website_content` table; these objects seed
 * the CMS and keep pages resilient if a document is missing. Image paths use
 * `/site/*` here — the seed script replaces them with Cloudinary references.
 */

export const defaultPlanVisitPage: PlanVisitPageContent = {
  meta: {
    title: "Plan a Visit & Service Times | DLCF Lugbe, Abuja",
    description:
      "Planning your first visit to DLCF Lugbe Region? See Sunday service times, directions in Lugbe, Abuja and answers to common questions before you come.",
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
    body: "We gather in Lugbe, Abuja every Sunday. Check our service times, use the map buttons for directions, or send us a message if you'd like help finding your way.",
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

export const defaultAboutPage: AboutPageContent = {
  meta: {
    title: "About DLCF Lugbe Region | Deeper Life Church Abuja",
    description:
      "Meet DLCF Lugbe Region, a Deeper Life campus church in Abuja. Learn what we believe, our values and how to connect with our church family.",
  },
  hero: {
    eyebrow: "About DLCF Lugbe Region",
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

export const defaultMinistriesPage: MinistriesPageContent = {
  meta: {
    title: "Ministries | Prayer Rain & Push Sunday | DLCF Lugbe",
    description:
      "Explore ministries at DLCF Lugbe Region: Prayer Rain, Push Sunday and Testimony. Find a place to pray, grow in God's Word and share your story.",
  },
  hero: {
    eyebrow: "DLCF Lugbe Ministries",
    titleLead: "Find your place.",
    titleTail: "Grow with us.",
    body: "Ministry is simply people serving God together. At DLCF Lugbe Region in Abuja, here are three places to start.",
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

export const defaultMessagesPage: MessagesPageContent = {
  meta: {
    title: "Messages & Sermons | DLCF Lugbe Region, Abuja",
    description:
      "Listen to Bible-based messages from DLCF Lugbe Region and explore Deeper Life sermons online. Be encouraged and strengthened in God's Word today.",
  },
  hero: {
    eyebrow: "Messages & Sermons",
    titleLead: "Be strengthened",
    titleTail: "by God's Word.",
    body: "Take a moment to sit under sound, Bible teaching from DLCF Lugbe Region in Abuja that speaks to everyday life, faith, and spiritual growth.",
    image: null,
    imagePosition: "50% 45%",
  },
  featured: {
    eyebrow: "Featured message",
    titleLead: "Start with",
    titleTail: "the latest.",
    body: "Our latest messages are here to strengthen your faith, steady your heart, and help you walk with God through the week.",
    points: ["Clear, Bible-based teaching", "A word for everyday life"],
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

export const defaultEventsPage: EventsPageContent = {
  meta: {
    title: "Church Events in Lugbe, Abuja | DLCF Lugbe Region",
    description:
      "Find upcoming church events and weekly gatherings at DLCF Lugbe Region in Abuja — Prayer Rain, Push Sunday, special services and outreach.",
  },
  hero: {
    eyebrow: "Church Events in Lugbe, Abuja",
    titleLead: "There's always",
    titleTail: "a reason to gather.",
    body: "From prayer and Sunday worship to special services and outreach, our church events in Lugbe, Abuja are a place to grow with us and get to know your church family.",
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

export const defaultGivingPage: GivingPageContent = {
  meta: {
    title: "Giving | DLCF Lugbe Region | Deeper Life Church",
    description:
      "Partner with DLCF Lugbe Region through giving. Find online giving, bank transfer details and in-person options to support the ministry in Abuja.",
  },
  hero: {
    eyebrow: "Giving to DLCF Lugbe",
    titleLead: "Give cheerfully.",
    titleTail: "Advance the work.",
    body: "Giving is an act of worship, not an entrance fee. Thank you for partnering with what God is doing through DLCF Lugbe Region in Abuja.",
    image: null,
    imagePosition: "50% 45%",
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
    body: "Giving is part of a life shared together. We'd love to welcome you to one of our gatherings this week.",
    primary: { label: "Plan Your Visit", href: "/plan-a-visit" },
    secondary: { label: "About DLCF Lugbe", href: "/about" },
  },
};
