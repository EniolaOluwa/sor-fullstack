/**
 * December Retreat photo gallery data.
 *
 * Each day folder on Google Drive holds one subfolder per category. Drive
 * folder names vary slightly in casing/wording between days, so categories are
 * canonical here and every day maps its folder IDs into a single keyed record.
 */

export const PHOTO_BOOTH_PATH = "/photo-booth";

export const PHOTO_BOOTH_META = {
  title: "December Retreat Photos | DLCF Lugbe Region",
  description:
    "Browse and save photos from the Deeper Life December Retreat at DLCF Lugbe Region. Choose a day and open the photo moments you want to keep.",
  crumb: "December Retreat Photos",
} as const;

export const PHOTO_BOOTH_HERO = {
  eyebrow: "December Retreat · Photo Gallery",
  titleLead: "Find and save",
  titleTail: "your pictures",
  body: "December Retreat photos, Deeper Life Campus Church. Choose a day to see and save your pictures.",
} as const;

const REMOVAL_WHATSAPP_MESSAGE =
  "Hello, I’d like to request removal of my photo from the December Retreat gallery.";

export const PHOTO_REMOVAL_CONTACT = {
  displayNumber: "0907 606 1806",
  whatsappHref: `https://wa.me/2349076061806?text=${encodeURIComponent(
    REMOVAL_WHATSAPP_MESSAGE,
  )}`,
} as const;

export const PHOTO_CATEGORIES = [
  { id: "posing", label: "I’m Posing, Snap Me!" },
  { id: "amen", label: "Amen Face, Caught in 4K" },
  { id: "unawares", label: "Unawares" },
  { id: "focusing", label: "Focusing on Jesus with a Friend" },
  { id: "crowd", label: "Find Me in the Crowd" },
] as const;

export type PhotoCategoryId = (typeof PHOTO_CATEGORIES)[number]["id"];

export type PhotoDay = {
  links: Record<PhotoCategoryId, string | null>;
};

const DRIVE_FOLDER_BASE = "https://drive.google.com/drive/folders/";

export function driveFolderUrl(folderId: string): string {
  return `${DRIVE_FOLDER_BASE}${folderId}`;
}

/** Days are labelled from their position (Day 1 … Day 5) — no duplicate labels. */
export const PHOTO_DAYS: readonly PhotoDay[] = [
  {
    links: {
      posing: "1VmXadh6dQvSNweg6wTt8YRCwdiDerKWc",
      amen: "1GfqA2pK92IUb4AcnwAx8eFXBbzws2F0c",
      unawares: "1LpDbgb6j5_AeXGDX15YJyFT4td1F3PY5",
      focusing: "1XtkWv05Dds3K3Cq14TSLGG1_u17m9KJe",
      crowd: "19LvID5GawyhE7TudZTFOMWiYJFyfYBOb",
    },
  },
  {
    links: {
      posing: "1biE_fxyX3pqgmrMXHU0Lxk_ezqeC8Lyb",
      amen: "19Io3qvRKFM0yZzqVylAKvOSPlhtW5hZC",
      unawares: "1wzXeRzqj9Dr0U3k6enaHMnnAA2O0lRcU",
      focusing: "1doTwaEAEW1hH-m1ue3TXf3QmmNaBwT7-",
      crowd: "1a5_hOYu5OMkEHzZVaN9yvm0DrGhgRM_B",
    },
  },
  {
    links: {
      posing: "1wlcOhIlukJcBwOOfPUFWhRgzr7EdQWOL",
      amen: "17q_BDQLNhabHiEZ4_uv21OkltcjcpZwF",
      unawares: "1bwRabc64qwiwaJYj9ttXC4mcZNMBZoky",
      focusing: "17-KiMkS2xIc3vChk-KNAXjO-VekxYwvL",
      crowd: "1ssQQnLUVRdiMRfIKj28pps8rZxpKarlN",
    },
  },
  {
    links: {
      posing: "1it0exfjp-ElnfWRyUae_w2TgLu3YgBBI",
      amen: "1vrMnkm2wnBXLFxFsfo7qoP3aVAzk_-1Y",
      unawares: "1iROPhXsuKH-raD9DqeWAwFvKMAUutQjy",
      focusing: "16L_JuMc2GVuLT9ofOImeMIi-cCsxllHB",
      crowd: "1OKtsLr7Dzxfna4wLhdanMaVnGTwmrn2p",
    },
  },
  {
    links: {
      posing: "1nfkYtJqqj16I_MPV9qmjf1RgdmTXCZX3",
      amen: "17WfoCcJSiZd-p-AvB9Hli0SJricqumQL",
      unawares: "1AXSgWxjql_5May44lb3oqmiM-sf03EPO",
      focusing: "1eIl5U1qd3wxhSc1siuGu3Con1QWx_x3I",
      crowd: "1-ICWRr-7kSyhcIN9ZGbbmWHRPQ-gsjAy",
    },
  },
];

export const PHOTO_DAY_COUNT = PHOTO_DAYS.length;

export const PHOTO_ALBUM_COUNT = PHOTO_DAYS.reduce(
  (total, day) =>
    total +
    PHOTO_CATEGORIES.filter((category) => day.links[category.id]).length,
  0,
);
