import "./globals.css";

import type { Metadata } from "next";
import type { FC, PropsWithChildren } from "react";

import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";

import { SITE_URL } from "@/constants/links";

import { Providers } from "./Providers";

const plexSans = IBM_Plex_Sans({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-plex-sans",
});

const plexMono = IBM_Plex_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "KeyDown",
  description:
    "Free typing trainer for a new keyboard or layout. Letters open one by one, and the text adapts to your mistakes.",
  openGraph: { siteName: "KeyDown", type: "website" },
  twitter: { card: "summary_large_image" },
};

const RootLayout: FC<PropsWithChildren> = ({ children }) => (
  <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
    <body className="bg-base-200 text-base-content antialiased">
      <Providers>{children}</Providers>
      <GoogleAnalytics gaId="G-WB0GZR2Y6B" />
    </body>
  </html>
);

export default RootLayout;
