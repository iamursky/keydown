import type { FC } from "react";

import { IconBrandGithubFilled, IconBrandGoogleFilled } from "@tabler/icons-react";

export const RegisterFormSkeleton: FC = () => (
  <fieldset className="fieldset bg-base-100 rounded-box w-full max-w-sm p-6 text-base">
    <legend className="sr-only">Register</legend>

    <button className="btn btn-soft mb-4 w-full">
      <IconBrandGoogleFilled />
      <span className="skeleton skeleton-text">Register with Google</span>
    </button>

    <button className="btn btn-soft mb-4 w-full">
      <IconBrandGithubFilled />
      <span className="skeleton skeleton-text">Register with GitHub</span>
    </button>

    <div>
      <fieldset className="fieldset mt-3">
        <label className="floating-label">
          <span>Email</span>
          <input disabled type="email" className="input w-full" placeholder="Email" />
        </label>
        <p className="text-error h-5" />
      </fieldset>

      <fieldset className="fieldset mt-1">
        <label className="floating-label">
          <span>Password</span>
          <input
            disabled
            type="password"
            className="input w-full"
            placeholder="Password"
          />
        </label>
        <p className="text-error h-5" />
      </fieldset>

      <button type="submit" className="btn btn-neutral skeleton mt-2 w-full">
        Register
      </button>

      <p className="text-base-content/65 skeleton skeleton-text mt-2 text-center text-sm">
        Already have an account? Log in
      </p>
    </div>
  </fieldset>
);
