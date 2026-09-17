import type { TUserProfile } from "@/types/profile";
import type { IAuthUser } from "@keydown/schemas";
import type { NextPage } from "next";

import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { getServerAuthUser } from "@/api/getServerAuthUser";
import { serverApiFetch } from "@/api/serverApiFetch";
import { queryKeys } from "@/constants/queryKeys";
import { getQueryClient } from "@/utils/getQueryClient";

import { CSRTrainerPage } from "./page.client";

const TrainerPage: NextPage = async () => {
  /* undefined = API unreachable: seed nothing and let the client resolve
   * auth itself — dehydrating {user: null} would flip a signed-in user
   * into the guest flow (localStorage saves) for the staleTime window. */
  let user: IAuthUser | null | undefined;

  try {
    user = await getServerAuthUser();
  } catch {
    user = undefined;
  }

  const queryClient = getQueryClient();

  if (user !== undefined) {
    /* Seed even when user is null — the trainer renders for guests and
     * seeding the signed-out state avoids a loading flash. */
    queryClient.setQueryData(queryKeys.authUser(), { user });
  }

  if (user) {
    /* No .catch here: a failed prefetch dehydrates nothing and the
     * client refetches on mount — transient API errors must not hydrate
     * as authoritative nulls. */
    await queryClient.prefetchQuery({
      queryKey: queryKeys.userProfile(),
      queryFn: () => serverApiFetch<TUserProfile>("/profile"),
    });
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CSRTrainerPage />
    </HydrationBoundary>
  );
};

export default TrainerPage;
