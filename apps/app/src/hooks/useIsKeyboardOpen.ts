import { useEffect, useState } from "react";

export function useIsKeyboardOpen(): boolean {
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    const initialHeight = vv.height;

    const handler = () => {
      setIsKeyboardOpen(vv.height < initialHeight - 100);
    };

    vv.addEventListener("resize", handler);
    return () => vv.removeEventListener("resize", handler);
  }, []);

  return isKeyboardOpen;
}
