"use client";

import { useSyncExternalStore } from "react";
import { useAppStore } from "@/store/app-store";

const emptySubscribe = () => () => {};

export function useHydrated(): boolean {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const storeHasHydrated = useAppStore((state) => state._hasHydrated);

  return isClient && storeHasHydrated;
}
