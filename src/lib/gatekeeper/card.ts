export type GatekeeperCardData = {
  fullName: string;
  registrationNumber: string;
  bibleStudyGroup: number;
  theme: string;
  qrDataUrl: string;
  /** Absolute public URL that opens this participant's downloadable card. */
  cardUrl: string;
  /** Absolute URL encoded inside the QR code. */
  verifyUrl: string;
};
