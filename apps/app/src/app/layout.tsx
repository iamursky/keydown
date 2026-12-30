import "./globals.css";

import type { Metadata } from "next";
import type { FC, PropsWithChildren } from "react";

import { GoogleAnalytics } from "@next/third-parties/google";

import { SITE_URL } from "@/constants/links";

import { Providers } from "./Providers";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "KeyDown",
  description:
    "Adaptive typing trainer that analyzes your mistakes and generates text targeting your weak spots. Built on real English word frequency data.",
  openGraph: { siteName: "KeyDown", type: "website" },
  twitter: { card: "summary_large_image" },
};

const RootLayout: FC<PropsWithChildren> = ({ children }) => (
  <html lang="en">
    <body className="bg-base-200 text-base-content antialiased">
      <Providers>{children}</Providers>
      <GoogleAnalytics gaId="G-WB0GZR2Y6B" />
    </body>
  </html>
);

export default RootLayout;
