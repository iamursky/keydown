import type { IAuthUser } from "@keydown/schemas";
import type { PropsWithChildren } from "react";

import { redirect } from "next/navigation";

import { getServerAuthUser } from "@/api/getServerAuthUser";

async function ProtectedLayout({ children }: PropsWithChildren) {
  let user: IAuthUser | null = null;

  try {
    user = await getServerAuthUser();
  } catch {
    /* API unreachable — same degradation as the pre-migration
     * getServerUser (verification failure -> treated as signed out). */
    user = null;
  }

  if (!user) redirect("/profile/login");

  return <>{children}</>;
}

export default ProtectedLayout;
