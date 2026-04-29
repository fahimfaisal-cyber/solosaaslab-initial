"use server";

import { signIn, signOut } from "@/auth";

/**
 * Server action to sign in with a specific provider.
 * Called from client components via form action or button onClick.
 */
export async function signInWithProvider(provider: string) {
  await signIn(provider, { redirectTo: "/dashboard" });
}

/**
 * Server action to sign out and redirect to home.
 */
export async function signOutUser() {
  await signOut({ redirectTo: "/" });
}
