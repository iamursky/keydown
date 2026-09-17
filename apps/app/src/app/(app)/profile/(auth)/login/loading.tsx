import type { FC } from "react";

import { LoginFormSkeleton } from "./LoginForm";

const LoginLoading: FC = () => (
  <div className="flex h-full items-center justify-center">
    <LoginFormSkeleton />
  </div>
);

export default LoginLoading;
