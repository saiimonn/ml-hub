import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const onClient = () => true;
const onServer = () => false;

// Streamed HTML may be present before React attaches its event handlers.
export function useHydrated() {
  return useSyncExternalStore(subscribe, onClient, onServer);
}
