// Who is signed in, through Google sign-in on Firebase.
import { FirebaseError } from "firebase/app";
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
  signInWithPopup,
  signOut as signOutFromFirebase,
} from "firebase/auth";
import type { User } from "@/types/user";
import { normalizeEmail } from "@/utils/email";
import { getFirebaseAuth } from "./firebase-client";

export async function getCurrentUser(): Promise<User | null> {
  const auth = getFirebaseAuth();
  await auth.authStateReady();
  const firebaseUser = auth.currentUser;
  if (!firebaseUser?.email) return null;
  return {
    id: firebaseUser.uid,
    name: firebaseUser.displayName || firebaseUser.email,
    email: normalizeEmail(firebaseUser.email),
  };
}

/** Without keepSignedIn, the session ends when the browser tab is closed. */
export async function signInWithGoogle(keepSignedIn: boolean): Promise<void> {
  const auth = getFirebaseAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  try {
    await setPersistence(
      auth,
      keepSignedIn ? browserLocalPersistence : browserSessionPersistence,
    );
    await signInWithPopup(auth, provider);
  } catch (error) {
    const isCancelled =
      error instanceof FirebaseError &&
      ["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(
        error.code,
      );
    if (!isCancelled) throw error;
  }
}

export async function signOut(): Promise<void> {
  await signOutFromFirebase(getFirebaseAuth());
}

/** The site's address is missing from the authorized domains in Firebase. */
export const isUnauthorizedDomainError = (error: unknown) =>
  error instanceof FirebaseError && error.code === "auth/unauthorized-domain";
