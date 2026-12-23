// Where each person's finances are kept: one document per person, folga/{uid}.
import { FirebaseError } from "firebase/app";
import { doc, getDoc, runTransaction } from "firebase/firestore";
import { EMPTY_FINANCES, type Finances } from "@/types/finances";
import { getFirebaseFirestore } from "./firebase-client";

const getFinancesReference = (userId: string) =>
  doc(getFirebaseFirestore(), "folga", userId);

/** Firestore refused: the rules for "folga" are not published. */
export const isMissingPermissionError = (error: unknown) =>
  error instanceof FirebaseError && error.code === "permission-denied";

/** Fields added after the document was saved start empty. */
const fillMissingFields = (data: object | undefined): Finances => ({
  ...EMPTY_FINANCES,
  ...data,
});

export async function readFinances(userId: string): Promise<Finances> {
  const snapshot = await getDoc(getFinancesReference(userId));
  return fillMissingFields(snapshot.data());
}

/**
 * Reads and saves as one atomic step, so two devices never undo each other's
 * changes. Returns what was saved, so nobody has to read it again.
 */
export function updateFinances(
  userId: string,
  getUpdated: (finances: Finances) => Finances,
): Promise<Finances> {
  const reference = getFinancesReference(userId);
  return runTransaction(getFirebaseFirestore(), async (transaction) => {
    const snapshot = await transaction.get(reference);
    const updated = getUpdated(fillMissingFields(snapshot.data()));
    transaction.set(reference, updated);
    return updated;
  });
}
