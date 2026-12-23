// Changes wait here for a moment, so several taps are sent to Firestore
// together. The screen shows them at once and never waits for the internet.
import type { Finances } from "@/types/finances";
import { applyChanges, type FinancesChange } from "@/utils/finances-changes";
import { saveChanges } from "./finances-service";

/** "idle" until the first change; "saving" also covers the short wait. */
export type SaveStatus = "idle" | "saving" | "saved" | "failed";

const WAIT_AFTER_LAST_CHANGE = 2000;

let ownerId: string | null = null;
let pendingChanges: FinancesChange[] = [];
let showFinances: (finances: Finances) => void = () => {};
let saveStatus: SaveStatus = "idle";
let sendTimer: ReturnType<typeof setTimeout> | undefined;
let lastSending = Promise.resolve();
const statusListeners = new Set<() => void>();

export const getSaveStatus = () => saveStatus;

export function subscribeToSaveStatus(listener: () => void) {
  statusListeners.add(listener);
  return () => {
    statusListeners.delete(listener);
  };
}

function setSaveStatus(newStatus: SaveStatus) {
  saveStatus = newStatus;
  statusListeners.forEach((listener) => listener());
}

export const hasPendingChanges = () => pendingChanges.length > 0;

/** For when the account changes: they belong to the previous person. */
export function discardPendingChanges() {
  clearTimeout(sendTimer);
  ownerId = null;
  pendingChanges = [];
  setSaveStatus("idle");
}

export function queueChange(
  userId: string,
  change: FinancesChange,
  onSaved: (finances: Finances) => void,
) {
  if (ownerId !== userId) discardPendingChanges();
  ownerId = userId;
  showFinances = onSaved;
  pendingChanges = [...pendingChanges, change];
  setSaveStatus("saving");
  clearTimeout(sendTimer);
  sendTimer = setTimeout(sendPendingChanges, WAIT_AFTER_LAST_CHANGE);
}

/** Never rejects: the save status tells how it went. */
export function sendPendingChanges(): Promise<void> {
  clearTimeout(sendTimer);
  // One batch at a time, so changes arrive in the order they were made.
  lastSending = lastSending.then(sendBatch);
  return lastSending;
}

async function sendBatch() {
  const batchOwnerId = ownerId;
  const batch = pendingChanges;
  if (batchOwnerId === null || batch.length === 0) return;
  setSaveStatus("saving");
  try {
    const savedFinances = await saveChanges(batchOwnerId, batch);
    if (ownerId !== batchOwnerId) return;
    // Changes made while this batch was on its way still wait for theirs.
    pendingChanges = pendingChanges.slice(batch.length);
    showFinances(applyChanges(savedFinances, pendingChanges));
    setSaveStatus(hasPendingChanges() ? "saving" : "saved");
  } catch {
    // The changes stay here, so trying again sends all of them.
    if (ownerId === batchOwnerId) setSaveStatus("failed");
  }
}
