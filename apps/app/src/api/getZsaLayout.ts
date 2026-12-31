import type { TZsaGeometry, TZsaLayout } from "@keydown/schemas";

import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/constants/queryKeys";

import { apiFetch } from "./apiFetch";

export interface IZsaLayoutId {
  geometry: TZsaGeometry;
  layoutId: string;
  revisionId: string;
}

export function useZsaLayout(id: IZsaLayoutId | null) {
  const { geometry = "", layoutId = "", revisionId = "" } = id ?? {};

  return useQuery({
    enabled: id !== null,
    queryKey: queryKeys.zsaLayout(geometry, layoutId, revisionId),
    queryFn: () =>
      apiFetch<TZsaLayout>(`/zsa/layouts/${geometry}/${layoutId}/${revisionId}`),
    /* A revision never changes. */
    staleTime: Infinity,
  });
}
