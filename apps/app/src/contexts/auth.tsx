"use client";

import type { IAuthMeResponse, IAuthUser } from "@keydown/schemas";
import type { FC, PropsWithChildren } from "react";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch } from "@/api/apiFetch";
import { queryKeys } from "@/constants/queryKeys";

interface IAuthContext {
  user: IAuthUser | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<IAuthContext>({
  user: null,
  loading: true,
  refreshUser: async () => {},
});

/**
 * Auth state is a react-query query over GET /auth/me — the httpOnly
 * `__session` cookie is the single source of truth, so there is no
 * client-side SDK listener anymore. RSC pages seed this query via
 * setQueryData(queryKeys.authUser(), ...) so the first render is
 * already authenticated.
 */
export const AuthProvider: FC<PropsWithChildren> = ({ children }) => {
  const queryClient = useQueryClient();

  const authUser = useQuery({
    queryKey: queryKeys.authUser(),
    queryFn: () => apiFetch<IAuthMeResponse>("/auth/me"),
    staleTime: 60 * 1000,
    retry: false,
  });

  const refreshUser = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.authUser() });
  }, [queryClient]);

  const value = useMemo<IAuthContext>(
    () => ({
      user: authUser.data?.user ?? null,
      loading: authUser.isPending,
      refreshUser,
    }),
    [authUser.data, authUser.isPending, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth<TAuthenticated extends boolean = false>() {
  return useContext(AuthContext) as TAuthenticated extends true
    ? { user: IAuthUser; loading: false; refreshUser: () => Promise<void> }
    : IAuthContext;
}
