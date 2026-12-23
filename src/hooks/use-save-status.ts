import { useEffect, useSyncExternalStore } from "react";
import {
  getSaveStatus,
  hasPendingChanges,
  sendPendingChanges,
  subscribeToSaveStatus,
  type SaveStatus,
} from "@/services/pending-changes";

export { sendPendingChanges };

export const useSaveStatus = () =>
  useSyncExternalStore<SaveStatus>(
    subscribeToSaveStatus,
    getSaveStatus,
    () => "idle",
  );

/** Leaving the app does not wait, and coming back online tries again. */
export function useSendChangesBeforeLeaving() {
  useEffect(() => {
    const sendWhenHidden = () => {
      if (document.visibilityState === "hidden") sendPendingChanges();
    };
    const warnAboutUnsavedChanges = (event: BeforeUnloadEvent) => {
      if (!hasPendingChanges()) return;
      sendPendingChanges();
      event.preventDefault();
    };
    document.addEventListener("visibilitychange", sendWhenHidden);
    window.addEventListener("online", sendPendingChanges);
    window.addEventListener("beforeunload", warnAboutUnsavedChanges);
    return () => {
      document.removeEventListener("visibilitychange", sendWhenHidden);
      window.removeEventListener("online", sendPendingChanges);
      window.removeEventListener("beforeunload", warnAboutUnsavedChanges);
    };
  }, []);
}
