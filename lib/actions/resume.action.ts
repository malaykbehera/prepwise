"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/firebase/admin";
import { getCurrentUser } from "@/lib/actions/auth.action";

export async function deleteResume(resumeId: string) {
  const user = await getCurrentUser();
  if (!user)
    return { success: false, message: "Your session has expired. Please sign in again." };

  try {
    const ref = db.collection("resumes").doc(resumeId);
    const doc = await ref.get();
    if (!doc.exists || doc.data()?.userId !== user.id)
      return { success: false, message: "This resume no longer exists. Refresh the page." };

    await ref.delete();
    revalidatePath("/", "layout");

    return { success: true };
  } catch (error) {
    console.error("Resume delete failed:", error);
    return { success: false, message: "We couldn't remove this resume. Please try again." };
  }
}
