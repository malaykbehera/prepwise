"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/firebase/admin";
import { profileSchema } from "@/constants";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { getResumeById } from "@/lib/resume.server";

export async function updateProfile(input: ProfileDetails) {
  const user = await getCurrentUser();
  if (!user) return { success: false, message: "Your session has expired. Please sign in again." };

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Please check your details.",
    };
  }

  const profile = parsed.data;

  // Drop rows the user added but left empty.
  profile.experience = profile.experience.filter((e) => e.title || e.company);
  profile.education = profile.education.filter((e) => e.degree || e.school);
  profile.skills = [...new Set(profile.skills)];

  if (profile.defaultResumeId && !(await getResumeById(profile.defaultResumeId, user.id))) {
    profile.defaultResumeId = "";
  }

  try {
    // Email comes from sign-up and is never changed here.
    await db
      .collection("users")
      .doc(user.id)
      .set({ ...profile, updatedAt: new Date().toISOString() }, { merge: true });

    revalidatePath("/", "layout");
    return { success: true, message: "Profile saved." };
  } catch (error) {
    console.error("Error saving profile:", error);
    return { success: false, message: "Could not save your profile. Please try again." };
  }
}
