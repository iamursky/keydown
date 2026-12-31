import type { FC } from "react";

import {
  IconFileTypeCsv,
  IconFileTypePdf,
  IconTrash,
  IconUser,
} from "@tabler/icons-react";

import { Card } from "@/components/Card";

export const AccountDataCardSkeleton: FC = () => (
  <Card icon={IconUser} title="Account Data">
    <p className="text-base-content/65 mb-3 text-sm">
      Download your complete typing history and analytics.
    </p>
    <div className="join">
      <button className="btn btn-sm join-item btn-disabled gap-1.5">
        <IconFileTypeCsv size={20} />
        Export CSV
      </button>
      <button className="btn btn-sm join-item btn-disabled gap-1.5">
        <IconFileTypePdf size={20} />
        Export PDF
      </button>
    </div>

    <ul className="menu menu-sm p-0">
      <li>
        <button className="btn btn-error btn-ghost btn-xs">
          <IconTrash size={20} />
          <span>Delete account</span>
        </button>
      </li>
    </ul>
  </Card>
);
