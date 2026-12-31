"use client";

import type { IAuthUser, TAuthProviderId, TOAuthProvider } from "@keydown/schemas";
import type { Icon } from "@tabler/icons-react";
import type { FC } from "react";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { IconBrandGithub, IconBrandGoogle, IconLink } from "@tabler/icons-react";

import { ApiFetchError } from "@/api/apiError";
import { apiFetch } from "@/api/apiFetch";
import { Card } from "@/components/Card";
import { useAuth } from "@/contexts/auth";
import { logError } from "@/utils/logError";
import { notify } from "@/utils/notify";

export const LinkedProvidersCard: FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshUser } = useAuth();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const linkedIds = user?.providerData.map((p) => p.providerId) ?? [];
  const canUnlink = (user?.providerData.length ?? 0) > 1;

  useEffect(() => {
    const linked = searchParams.get("linked");
    const error = searchParams.get("error");

    if (!linked && error !== "link_failed") return;

    if (linked) {
      const config = PROVIDERS.find((p) => p.slug === linked);

      notify({
        type: "success",
        data: `${config?.name ?? linked} connected`,
      });
    }

    if (error === "link_failed") {
      notify({
        type: "error",
        data: "Failed to connect the account. It may already be linked to another user.",
      });
    }

    router.replace("/profile/settings");
  }, [searchParams, router]);

  const onUnlink = async (config: IProviderConfig) => {
    setLoadingId(config.id);

    try {
      await apiFetch<IAuthUser>("/auth/unlink", {
        method: "POST",
        body: { providerId: config.id },
      });

      await refreshUser();

      notify({
        type: "success",
        data: `${config.name} disconnected`,
      });
    } catch (error) {
      if (
        error instanceof ApiFetchError &&
        (error.code === "conflict" || error.code === "invalid_request")
      ) {
        return notify({
          type: "error",
          data: error.message,
        });
      }

      logError({
        error: {
          message: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
        },
        context: {
          component: "LinkedProvidersCard",
          function: "onUnlink",
        },
      });

      notify({
        type: "error",
        data: `Failed to disconnect ${config.name}. Please try again.`,
      });
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <Card icon={IconLink} title="Linked accounts">
      <ul className="list p-0">
        {PROVIDERS.map((config) => {
          const isLinked = linkedIds.includes(config.id);
          const isLoading = loadingId === config.id;

          return (
            <li
              key={config.id}
              className="list-row items-center gap-2.5 px-0 not-last:after:inset-x-0 first:pt-1.5 last:pb-1.5"
            >
              <config.icon size={20} className="text-base-content/70" />
              <div className="list-col-grow text-sm font-medium">{config.name}</div>
              {isLinked ? (
                <>
                  <span className="badge badge-soft badge-success badge-sm">
                    Connected
                  </span>
                  {canUnlink && (
                    <button
                      className="btn btn-ghost btn-xs text-error -mr-2"
                      disabled={loadingId !== null}
                      onClick={() => onUnlink(config)}
                    >
                      {isLoading && (
                        <span className="loading loading-spinner loading-xs" />
                      )}
                      Disconnect
                    </button>
                  )}
                </>
              ) : (
                <a
                  className="btn btn-outline btn-xs"
                  href={`/api/auth/oauth/${config.slug}/start?intent=link&next=/profile/settings`}
                >
                  Connect
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
};

interface IProviderConfig {
  id: TAuthProviderId;
  name: string;
  icon: Icon;
  slug: TOAuthProvider;
}

const PROVIDERS: IProviderConfig[] = [
  {
    id: "google.com",
    name: "Google",
    icon: IconBrandGoogle,
    slug: "google",
  },
  {
    id: "github.com",
    name: "GitHub",
    icon: IconBrandGithub,
    slug: "github",
  },
];
