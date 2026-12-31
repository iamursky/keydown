import type { FC } from "react";

import { IconBraces, IconFileTypeCsv, IconUpload, IconUser } from "@tabler/icons-react";

import { Card } from "@/components/Card";

export const AccountDataCardSkeleton: FC = () => (
  <Card icon={IconUser} title="Account Data">
    <ul className="menu w-full gap-1 p-0">
      {MENU_ITEMS.map(({ label, icon: Icon }) => (
        <li key={label}>
          <button className="-mx-2 flex items-center justify-between px-2" disabled>
            <span className="flex items-center gap-2.5">
              <Icon size={20} />
              {label}
            </span>
          </button>
        </li>
      ))}
    </ul>
  </Card>
);

const MENU_ITEMS = [
  { label: "Export CSV", icon: IconFileTypeCsv },
  { label: "Export JSON", icon: IconBraces },
  { label: "Import sessions", icon: IconUpload },
];
