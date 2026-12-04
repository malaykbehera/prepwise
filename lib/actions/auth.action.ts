"use server";

import { auth, db } from "@/firebase/admin";
import { cookies } from "next/headers";

import { authErrorMessage } from "@/lib/errors";
import { readSessionUser } from "@/lib/session.server";

// Session duration (1 week)
const SESSION_DURATION = 60 * 60 * 24 * 7;

// Set session cookie
export async function setSessionCookie(idToken: string) {
  const cookieStore = await cookies();

  // Create session cookie
  const sessionCookie = await auth.createSessionCookie(idToken, {
    expiresIn: SESSION_DURATION * 1000, // milliseconds
  });

  // Set cookie in the browser
  cookieStore.set("session", sessionCookie, {
    maxAge: SESSION_DURATION,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    sameSite: "lax",
  });
}

export async function signUp(params: SignUpParams) {
  const { uid, name, email } = params;

  try {
    // check if user exists in db
    const userRecord = await db.collection("users").doc(uid).get();
    if (userRecord.exists)
      return {
        success: false,
        message: "An account with this email already exists. Try signing in instead.",
      };

    await db.collection("users").doc(uid).set({
      name: name.trim(),
      email,
      createdAt: new Date().toISOString(),
    });

    return {
      success: true,
      message: "Your account is ready. Please sign in to continue.",
    };
  } catch (error) {
    console.error("Error creating user:", error);
    return {
      success: false,
      message: authErrorMessage(error),
    };
  }
}

export async function signIn(params: SignInParams) {
  const { idToken } = params;

  try {
    const decoded = await auth.verifyIdToken(idToken);

    // Accounts whose profile record went missing would otherwise bounce back to sign-in forever.
    const userRef = db.collection("users").doc(decoded.uid);
    if (!(await userRef.get()).exists) {
      const email = decoded.email ?? params.email;
      await userRef.set({
        name: decoded.name || email.split("@")[0],
        email,
        createdAt: new Date().toISOString(),
      });
    }

    await setSessionCookie(idToken);
    return { success: true, message: "Signed in." };
  } catch (error) {
    console.error("Error signing in:", error);
    return {
      success: false,
      message: "We couldn't start your session. Please try signing in again.",
    };
  }
}

// Sign out user by clearing the session cookie
export async function signOut() {
  const cookieStore = await cookies();

  cookieStore.delete("session");
}

// Get current user from session cookie
// Cached per request: repeated calls in one render share a single session check.
export async function getCurrentUser(): Promise<User | null> {
  return readSessionUser();
}

// Check if user is authenticated
export async function isAuthenticated() {
  const user = await getCurrentUser();

  return !!user;
}
