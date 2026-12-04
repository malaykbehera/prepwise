import { cache } from "react";

import { db } from "@/firebase/admin";

const byNewest = (a: { createdAt: string }, b: { createdAt: string }) =>
  b.createdAt.localeCompare(a.createdAt);

const MAX_ATS_REPORTS = 30;

// Lists a user's resumes without their full text. Cached per request, because the
// layout (Add Resume dialog) and the page often both need the list.
export const getResumesByUserId = cache(
  async (userId: string): Promise<ResumeSummary[]> => {
    const snapshot = await db
      .collection("resumes")
      .where("userId", "==", userId)
      // Only the fields the list shows; skips downloading each resume's full text.
      .select("fileName", "headline", "skills", "createdAt")
      .get();

    return snapshot.docs
      .map((doc) => {
        const { fileName, headline, skills, createdAt } = doc.data() as Resume;
        return { id: doc.id, fileName, headline, skills, createdAt };
      })
      .sort(byNewest);
  }
);

// Only returns the resume when it belongs to the given user.
export async function getResumeById(
  resumeId: string,
  userId: string
): Promise<Resume | null> {
  if (!resumeId) return null;

  const doc = await db.collection("resumes").doc(resumeId).get();
  const data = doc.data() as Resume | undefined;
  if (!data || data.userId !== userId) return null;

  return { ...data, id: doc.id };
}

export async function getAtsReportsByUserId(
  userId: string
): Promise<AtsReport[]> {
  const snapshot = await db
    .collection("atsReports")
    .where("userId", "==", userId)
    .get();

  return snapshot.docs
    .map((doc) => ({ ...(doc.data() as AtsReport), id: doc.id }))
    .sort(byNewest)
    .slice(0, MAX_ATS_REPORTS);
}
