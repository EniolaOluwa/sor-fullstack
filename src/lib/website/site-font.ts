import { Montserrat } from "next/font/google";

/**
 * Shared display face for every surface built on the DLCF Lugbe website
 * visual system: the public church pages, public Testimony and Gatekeeper.
 */
export const siteMontserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});
