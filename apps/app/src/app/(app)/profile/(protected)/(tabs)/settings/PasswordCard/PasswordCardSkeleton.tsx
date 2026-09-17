import type { FC } from "react";

import { IconLock } from "@tabler/icons-react";

import { Card } from "@/components/Card";

export const PasswordCardSkeleton: FC = () => (
  <Card icon={IconLock} title="Password">
    <fieldset className="fieldset">
      <label className="floating-label">
        <span>Current password</span>
        <input
          type="password"
          disabled
          className="input skeleton w-full"
          placeholder="Current password"
        />
      </label>
      <p className="h-5" />

      <label className="floating-label">
        <span>New password</span>
        <input
          type="password"
          disabled
          className="input skeleton w-full"
          placeholder="New password"
        />
      </label>
      <p className="h-5" />

      <label className="floating-label">
        <span>Confirm password</span>
        <input
          type="password"
          disabled
          className="input skeleton w-full"
          placeholder="Confirm password"
        />
      </label>
      <p className="h-5" />

      <button type="button" disabled className="btn btn-neutral btn-sm mt-1 w-full">
        Update password
      </button>
    </fieldset>
  </Card>
);
