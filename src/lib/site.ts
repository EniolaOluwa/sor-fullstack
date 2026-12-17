export const SITE_NAME = "DLCF Lugbe Region";

export const SITE_DESCRIPTION =
  "DLCF Lugbe Region is a campus church in Abuja and home of Prayer Rain and Push Sunday — serving DLCF Lugbe, DLCF Abuja and Baze Church.";

export const SITE_ALTERNATE_NAMES = [
  "DLCF Lugbe",
  "DLCF Abuja",
  "Baze Church",
  "Campus Church Abuja",
];

export const SITE_KEYWORDS = [
  "DLCF Lugbe Region",
  "DLCF Lugbe",
  "DLCF Abuja",
  "Prayer Rain",
  "Push Sunday",
  "Baze Church",
  "Campus Church Abuja",
];

export const SOCIAL_LINKS = [
  {
    platform: "facebook",
    label: "Facebook",
    href: "https://web.facebook.com/dlcflugberegion",
  },
  {
    platform: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/dlcflugberegion1",
  },
  {
    platform: "x",
    label: "X",
    href: "https://x.com/DlcfLugbe",
  },
] as const;

export type SocialPlatform = (typeof SOCIAL_LINKS)[number]["platform"];
