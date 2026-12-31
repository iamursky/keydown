import type { FC } from "react";

import Image from "next/image";
import Link from "next/link";

export const Logo: FC = () => (
  <Link
    href="/"
    aria-label="KeyDown home"
    className="flex w-fit items-center gap-2 text-base font-semibold tracking-tight no-underline outline-offset-4"
  >
    <Image src="/images/logo.svg" width={28} height={28} alt="" />
    KeyDown
  </Link>
);
