import type { FC, PropsWithChildren } from "react";

import { TrainProvider } from "@/contexts/train";

const TrainerLayout: FC<PropsWithChildren> = ({ children }) => (
  <div className="relative h-dvh overflow-hidden">
    <TrainProvider>{children}</TrainProvider>
  </div>
);

export default TrainerLayout;
