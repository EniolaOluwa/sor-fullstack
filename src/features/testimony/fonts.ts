import { Instrument_Serif } from "next/font/google";

/**
 * Display serif for the standalone Testimony product (public page + admin).
 * Shared so both surfaces use the same font instance and CSS variable.
 */
export const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});