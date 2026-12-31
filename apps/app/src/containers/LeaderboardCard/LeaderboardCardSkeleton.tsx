import type { FC } from "react";

import { IconTrophy } from "@tabler/icons-react";

import { Card } from "@/components/Card";

export const LeaderboardCardSkeleton: FC = () => (
  <Card
    icon={IconTrophy}
    title="This week"
    action={<span className="skeleton h-4 w-24" />}
  >
    <div className="-mx-4 overflow-x-auto">
      <table className="table">
        <thead>
          <tr>
            <th className="w-12">#</th>
            <th>Name</th>
            <th className="text-right">Faster by</th>
            <th className="text-right">WPM</th>
            <th className="hidden text-right sm:table-cell">Sessions</th>
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3].map((rank) => (
            <tr key={rank}>
              <td className="text-base-content/65">{rank}</td>
              <td>
                <span className="skeleton inline-block h-4 w-32" />
              </td>
              <td className="text-right">
                <span className="skeleton inline-block h-4 w-16" />
              </td>
              <td className="text-right">
                <span className="skeleton inline-block h-4 w-8" />
              </td>
              <td className="hidden text-right sm:table-cell">
                <span className="skeleton inline-block h-4 w-8" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Card>
);
