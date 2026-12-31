import type { FC, PropsWithChildren } from "react";

import { TrainProvider } from "@/contexts/train";
import { ZsaKeyboardProvider } from "@/contexts/zsaKeyboard";

const TrainerLayout: FC<PropsWithChildren> = ({ children }) => (
  <div className="relative h-dvh overflow-hidden">
    <ZsaKeyboardProvider>
      <TrainProvider>{children}</TrainProvider>
    </ZsaKeyboardProvider>
  </div>
);

export default TrainerLayout;
