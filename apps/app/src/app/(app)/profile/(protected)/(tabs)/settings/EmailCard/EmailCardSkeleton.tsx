import type { FC } from "react";

import { IconMailFilled } from "@tabler/icons-react";

import { Card } from "@/components/Card";

export const EmailCardSkeleton: FC = () => (
  <Card icon={IconMailFilled} title="Email">
    <fieldset className="fieldset">
      <label className="floating-label">
        <span>New email</span>
        <input
          type="email"
          disabled
          className="input skeleton w-full"
          placeholder="Enter your email"
        />
      </label>
      <p className="h-5" />

      <button type="button" disabled className="btn btn-neutral btn-sm mt-1 w-full">
        Update email
      </button>
    </fieldset>
  </Card>
);
