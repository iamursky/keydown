import type { FC } from "react";

import { RegisterFormSkeleton } from "./RegisterForm";

const RegisterLoading: FC = () => (
  <div className="flex h-full items-center justify-center">
    <RegisterFormSkeleton />
  </div>
);

export default RegisterLoading;
