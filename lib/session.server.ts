import { cache } from "react";
import { cookies } from "next/headers";

import { auth, db } from "@/firebase/admin";

// Reads the signed-in user once per request. The layout, the page and any server
// component can all ask for the user and share one session check and one database read.
export const readSessionUser = cache(async (): Promise<User | null> => {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("session")?.value;
  if (!sessionCookie) return null;

  try {
    // checkRevoked keeps signed-out or disabled accounts out; cached, it runs once per request.
    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
    const userRecord = await db.collection("users").doc(decodedClaims.uid).get();
    if (!userRecord.exists) return null;

    return { ...userRecord.data(), id: userRecord.id } as User;
  } catch {
    // Invalid or expired session.
    return null;
  }
});
