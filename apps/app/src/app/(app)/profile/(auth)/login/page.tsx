import type { NextPage } from "next";

import { Suspense } from "react";

import { LoginForm, LoginFormSkeleton } from "./LoginForm";

const LoginPage: NextPage = () => (
  <Suspense fallback={<LoginFormSkeleton />}>
    <LoginForm />
  </Suspense>
);

export default LoginPage;
