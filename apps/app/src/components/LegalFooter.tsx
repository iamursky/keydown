import type { FC } from "react";

import Link from "next/link";

import { SOURCE_CODE_URL } from "@/constants/links";

const CURRENT_YEAR = new Date().getFullYear();

export const LegalFooter: FC = () => (
  <footer
    id="legal-footer"
    className="text-base-content/65 mx-auto flex w-full max-w-5xl items-center justify-start gap-1 text-xs transition-opacity duration-200 sm:justify-center"
  >
    <span>© {CURRENT_YEAR} Eternity Cat LLC</span>
    <span aria-hidden="true">•</span>
    <nav className="flex gap-1">
      <Link href="/privacy" className="link link-hover">
        Privacy
      </Link>
      <span aria-hidden="true">•</span>
      <Link href="/terms" className="link link-hover">
        Terms
      </Link>
      <span aria-hidden="true">•</span>
      <a
        href={SOURCE_CODE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="link link-hover"
      >
        Source
      </a>
    </nav>
  </footer>
);
