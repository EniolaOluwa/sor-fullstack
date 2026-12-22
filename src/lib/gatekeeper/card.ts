export type GatekeeperCardData = {
  fullName: string;
  registrationNumber: string;
  /** Null for invitees, who do not belong to a Bible study group. */
  bibleStudyGroup: number | null;
  theme: string;
  qrDataUrl: string;
  /** Absolute public URL that opens this participant's downloadable card. */
  cardUrl: string;
  /** Absolute URL encoded inside the QR code. */
  verifyUrl: string;
};
