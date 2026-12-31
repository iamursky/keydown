"use client";

import type { IZsaLayoutId } from "@/api/getZsaLayout";
import type { TZsaLayout } from "@keydown/schemas";
import type { FC, PropsWithChildren } from "react";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import { useZsaLayout } from "@/api/getZsaLayout";
import { ZSA_PRODUCTS, ZSA_USAGE, ZSA_USAGE_PAGE, ZSA_VENDOR_ID } from "@/constants/zsa";
import { notify } from "@/utils/notify";
import { getSavedZsaLayoutId, saveZsaLayoutId } from "@/utils/zsaLayoutId";
import { parseZsaReport, ZSA_HELLO_REPORTS } from "@/utils/zsaReports";

interface IZsaKeyboardContext {
  /** False in browsers without WebHID: Safari, Firefox and phones. */
  isSupported: boolean;
  isConnected: boolean;
  /** Null until the layout is loaded. Stays when the keyboard is unplugged. */
  layout: TZsaLayout | null;
  /** The layer that is on now. */
  layer: number;
  pressedKeyIds: string[];

  /** Lets the user pick the keyboard. Returns whether it is connected. */
  connect: () => Promise<boolean>;
  /** Also forgets the layout. */
  disconnect: () => Promise<void>;
}

const ZsaKeyboardContext = createContext<IZsaKeyboardContext>({
  isSupported: false,
  isConnected: false,
  layout: null,
  layer: 0,
  pressedKeyIds: [],
  connect: async () => false,
  disconnect: async () => {},
});

/** A ZSA keyboard connected to the page: its own layout, live. */
export const ZsaKeyboardProvider: FC<PropsWithChildren> = ({ children }) => {
  const isSupported = useSyncExternalStore(
    subscribeToNothing,
    () => "hid" in navigator,
    () => false,
  );

  const [device, setDevice] = useState<HIDDevice | null>(null);
  const [layoutId, setLayoutId] = useState<IZsaLayoutId | null>(null);
  const [layer, setLayer] = useState(0);
  const [pressedKeyIds, setPressedKeyIds] = useState<string[]>([]);

  const zsaLayout = useZsaLayout(layoutId);

  const connect = useCallback(async () => {
    try {
      const [picked] = await navigator.hid.requestDevice({ filters: ZSA_FILTERS });

      /* The user closed the list without a choice. */
      if (!picked) return false;

      setDevice(picked);
      return true;
    } catch {
      return false;
    }
  }, []);

  const disconnect = useCallback(async () => {
    setDevice(null);
    setLayoutId(null);
    saveZsaLayoutId(null);

    /* Without this the keyboard would connect again on the next visit. */
    await device?.forget();
  }, [device]);

  //#region Connect again to a keyboard the user has already allowed
  useEffect(() => {
    if (!isSupported) return;

    const findKnown = async () => {
      const devices = await navigator.hid.getDevices();

      /* The keyboard itself may be unplugged or busy with Keymapp. */
      setLayoutId((current) => current ?? getSavedZsaLayoutId());

      setDevice((current) => current ?? devices.find(isZsaKeyboard) ?? null);
    };

    const handleConnect = ({ device }: HIDConnectionEvent) => {
      if (isZsaKeyboard(device)) setDevice(device);
    };

    const handleDisconnect = ({ device }: HIDConnectionEvent) => {
      setDevice((current) => (current === device ? null : current));
    };

    void findKnown();

    navigator.hid.addEventListener("connect", handleConnect);
    navigator.hid.addEventListener("disconnect", handleDisconnect);

    return () => {
      navigator.hid.removeEventListener("connect", handleConnect);
      navigator.hid.removeEventListener("disconnect", handleDisconnect);
    };
  }, [isSupported]);
  //#endregion

  //#region Listen to the keyboard
  useEffect(() => {
    if (!device) return;

    const geometry = ZSA_PRODUCTS.get(device.productId);
    if (!geometry) return;

    let isActive = true;

    const handleReport = ({ data }: HIDInputReportEvent) => {
      const event = parseZsaReport(data);

      switch (event?.type) {
        case "firmware": {
          const id = {
            geometry,
            layoutId: event.layoutId,
            revisionId: event.revisionId,
          };

          setLayoutId(id);
          return saveZsaLayoutId(id);
        }
        case "layer":
          return setLayer(event.layer);
        case "keyDown":
          return setPressedKeyIds((ids) => [
            ...ids.filter((id) => id !== event.keyId),
            event.keyId,
          ]);
        case "keyUp":
          return setPressedKeyIds((ids) => ids.filter((id) => id !== event.keyId));
      }
    };

    const start = async () => {
      try {
        if (!device.opened) await device.open();
        for (const report of ZSA_HELLO_REPORTS) await device.sendReport(0, report);
      } catch {
        if (!isActive) return;

        setDevice(null);
        notify({
          data: "Couldn't connect the keyboard. Close Keymapp and other tabs that use it, then try again.",
        });
      }
    };

    device.addEventListener("inputreport", handleReport);
    void start();

    return () => {
      isActive = false;
      device.removeEventListener("inputreport", handleReport);
      setLayer(0);
      setPressedKeyIds([]);
      void device.close();
    };
  }, [device]);
  //#endregion

  useEffect(() => {
    if (!zsaLayout.isError) return;

    notify({ data: "Couldn't load your layout from Oryx. Is it public?" });
  }, [zsaLayout.isError]);

  const layout = zsaLayout.data ?? null;

  const value = useMemo<IZsaKeyboardContext>(
    () => ({
      isSupported,
      isConnected: device !== null,
      layout,
      layer,
      pressedKeyIds,
      connect,
      disconnect,
    }),
    [isSupported, device, layout, layer, pressedKeyIds, connect, disconnect],
  );

  return (
    <ZsaKeyboardContext.Provider value={value}>{children}</ZsaKeyboardContext.Provider>
  );
};

export function useZsaKeyboard() {
  return useContext(ZsaKeyboardContext);
}

const ZSA_FILTERS: HIDDeviceFilter[] = Array.from(ZSA_PRODUCTS.keys(), (productId) => ({
  vendorId: ZSA_VENDOR_ID,
  productId,
  usagePage: ZSA_USAGE_PAGE,
  usage: ZSA_USAGE,
}));

/* A keyboard shows up as several devices. Only one of them speaks to programs. */
function isZsaKeyboard({ vendorId, productId, collections }: HIDDevice): boolean {
  return (
    vendorId === ZSA_VENDOR_ID &&
    ZSA_PRODUCTS.has(productId) &&
    collections.some(({ usagePage }) => usagePage === ZSA_USAGE_PAGE)
  );
}

function subscribeToNothing() {
  return () => {};
}
