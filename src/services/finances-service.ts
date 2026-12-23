// The only access point to the person's finances; hooks call these functions.
import type { Finances } from "@/types/finances";
import { applyChanges, type FinancesChange } from "@/utils/finances-changes";
import { getCurrentUser } from "./authentication-service";
import {
  isMissingPermissionError,
  readFinances,
  updateFinances,
} from "./finances-store";

export { isMissingPermissionError };

export async function getFinances(): Promise<Finances> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Nobody is signed in.");
  return applyChanges(await readFinances(user.id), []);
}

/** However many the changes, one read and one write. Returns what was saved. */
export const saveChanges = (userId: string, changes: FinancesChange[]) =>
  updateFinances(userId, (finances) => applyChanges(finances, changes));
