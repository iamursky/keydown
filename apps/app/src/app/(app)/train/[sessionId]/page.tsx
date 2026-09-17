import type { TSessionStats } from "@/types/stats";
import type { IAuthUser } from "@keydown/schemas";
import type { NextPage } from "next";

import { notFound } from "next/navigation";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { ApiFetchError } from "@/api/apiError";
import { getServerAuthUser } from "@/api/getServerAuthUser";
import { serverApiFetch } from "@/api/serverApiFetch";
import { queryKeys } from "@/constants/queryKeys";
import { getQueryClient } from "@/utils/getQueryClient";

import { CSRTrainSessionPage } from "./page.client";

interface IPageProps {
  params: Promise<{ sessionId: string }>;
}

const TrainSessionPage: NextPage<IPageProps> = async ({ params }) => {
  const { sessionId } = await params;

  /* undefined = API unreachable (seed nothing); null = confirmed absent. */
  let user: IAuthUser | null | undefined;

  try {
    user = await getServerAuthUser();
  } catch {
    user = undefined;
  }

  const queryClient = getQueryClient();

  if (user !== undefined) {
    queryClient.setQueryData(queryKeys.authUser(), { user });
  }

  let session: TSessionStats | null | undefined;

  try {
    session = await serverApiFetch<TSessionStats>(`/sessions/${sessionId}`);
  } catch (error) {
    /* Only a confirmed 404 means "not found" — transport failures must
     * not 404 a session that exists (guests get 401 here and render from
     * the locally seeded cache instead). */
    session = error instanceof ApiFetchError && error.status === 404 ? null : undefined;
  }

  if (user && session === null) notFound();

  if (session) queryClient.setQueryData(queryKeys.session(sessionId), session);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CSRTrainSessionPage sessionId={sessionId} />
    </HydrationBoundary>
  );
};

export default TrainSessionPage;
