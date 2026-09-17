import type { NextPage } from "next";

import { Suspense } from "react";

import { RegisterForm, RegisterFormSkeleton } from "./RegisterForm";

const RegisterPage: NextPage = () => (
  <Suspense fallback={<RegisterFormSkeleton />}>
    <RegisterForm />
  </Suspense>
);

export default RegisterPage;
