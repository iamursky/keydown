import type { FC } from "react";

import { IconBrandGithub, IconBrandGoogle, IconLink } from "@tabler/icons-react";

import { Card } from "@/components/Card";

export const LinkedProvidersCardSkeleton: FC = () => (
  <Card icon={IconLink} title="Linked accounts">
    <ul className="list p-0">
      <li className="list-row items-center px-0">
        <IconBrandGoogle size={22} className="text-base-content/70" />
        <div className="list-col-grow text-sm font-medium">Google</div>
        <span className="skeleton inline-block h-5 w-20 rounded-full" />
      </li>
      <li className="list-row items-center px-0">
        <IconBrandGithub size={22} className="text-base-content/70" />
        <div className="list-col-grow text-sm font-medium">GitHub</div>
        <span className="skeleton inline-block h-5 w-20 rounded-full" />
      </li>
    </ul>
  </Card>
);
