import type { FC, PropsWithChildren } from "react";

const AuthLayout: FC<PropsWithChildren> = ({ children }) => (
  <div className="flex h-dvh w-full items-center justify-center px-4 sm:px-0">
    {children}
  </div>
);

export default AuthLayout;
