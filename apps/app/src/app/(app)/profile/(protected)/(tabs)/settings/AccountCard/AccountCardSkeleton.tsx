import type { FC } from "react";

import { IconTrash, IconUser } from "@tabler/icons-react";

import { Card } from "@/components/Card";

export const AccountCardSkeleton: FC = () => (
  <Card icon={IconUser} title="Account">
    <fieldset className="fieldset">
      <div className="flex w-full items-start gap-2 lg:gap-4">
        <div className="avatar avatar-placeholder">
          <div className="skeleton h-12.5 w-12.5 rounded-md" />
        </div>

        <label className="floating-label flex-1">
          <span>Name</span>
          <input
            type="text"
            disabled
            className="input skeleton w-full"
            placeholder="Name"
          />
        </label>
      </div>
    </fieldset>

    <div className="border-base-content/30 border-t pt-2">
      <ul className="menu w-full gap-1 p-0">
        <li>
          <button className="-mx-2 flex items-center justify-between px-2" disabled>
            <span className="text-error flex items-center gap-2.5">
              <IconTrash size={20} />
              Delete account
            </span>
          </button>
        </li>
      </ul>
    </div>
  </Card>
);
