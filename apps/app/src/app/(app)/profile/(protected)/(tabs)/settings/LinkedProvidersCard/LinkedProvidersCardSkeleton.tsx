import type { FC } from "react";

import { IconBrandGithub, IconBrandGoogle, IconLink } from "@tabler/icons-react";

import { Card } from "@/components/Card";

export const LinkedProvidersCardSkeleton: FC = () => (
  <Card icon={IconLink} title="Linked accounts">
    <ul className="list p-0">
      <li className="list-row items-center gap-2.5 px-0 not-last:after:inset-x-0 first:pt-1.5 last:pb-1.5">
        <IconBrandGoogle size={20} className="text-base-content/70" />
        <div className="list-col-grow text-sm font-medium">Google</div>
        <span className="skeleton inline-block h-5 w-20 rounded-full" />
      </li>
      <li className="list-row items-center gap-2.5 px-0 not-last:after:inset-x-0 first:pt-1.5 last:pb-1.5">
        <IconBrandGithub size={20} className="text-base-content/70" />
        <div className="list-col-grow text-sm font-medium">GitHub</div>
        <span className="skeleton inline-block h-5 w-20 rounded-full" />
      </li>
    </ul>
  </Card>
);
