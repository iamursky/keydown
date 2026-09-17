import type { ISharedSession } from "@keydown/schemas";
import type { NextPage } from "next";

import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";

import { ApiFetchError } from "@/api/apiError";
import { serverApiFetch } from "@/api/serverApiFetch";
import { queryKeys } from "@/constants/queryKeys";

import { CSRSharedSessionPage } from "./page.client";

interface IPageProps {
  params: Promise<{ sharedSessionId: string }>;
}

const SharedSessionPage: NextPage<IPageProps> = async ({ params }) => {
  const { sharedSessionId } = await params;

  const queryClient = new QueryClient();

  /* undefined = API unreachable: seed nothing, the client hook refetches
   * (public endpoint). Only a confirmed 404 seeds null. */
  let sharedSession: ISharedSession | null | undefined;

  try {
    sharedSession = await serverApiFetch<ISharedSession>(`/shared/${sharedSessionId}`);
  } catch (error) {
    sharedSession =
      error instanceof ApiFetchError && error.status === 404 ? null : undefined;
  }

  if (sharedSession !== undefined) {
    queryClient.setQueryData(queryKeys.sharedSession(sharedSessionId), sharedSession);
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CSRSharedSessionPage />
    </HydrationBoundary>
  );
};

export default SharedSessionPage;
