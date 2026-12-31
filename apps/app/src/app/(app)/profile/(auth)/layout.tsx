import type { FC, PropsWithChildren } from "react";

import { Logo } from "@/components/Logo";

const AuthLayout: FC<PropsWithChildren> = ({ children }) => (
  <div className="flex min-h-dvh w-full flex-col items-center justify-center gap-6 px-4 py-6">
    <Logo />
    {children}
  </div>
);

export default AuthLayout;
