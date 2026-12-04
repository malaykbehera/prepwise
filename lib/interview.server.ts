import { cache } from "react";

import { db } from "@/firebase/admin";

// Fields an interview card needs; list queries skip questions and stages.
const CARD_FIELDS = [
  "role",
  "type",
  "level",
  "techstack",
  "createdAt",
  "userId",
  "isPrivate",
  "finalized",
] as const;

const MAX_OWN_INTERVIEWS = 50;

export type FeedbackPreview = Pick<Feedback, "id" | "totalScore" | "finalAssessment" | "createdAt">;

const toInterview = (doc: FirebaseFirestore.DocumentSnapshot) =>
  ({ id: doc.id, ...doc.data() }) as Interview;

// Cached per request so the page and its metadata share one read.
export const getInterviewById = cache(async (id: string): Promise<Interview | null> => {
  if (!id) return null;
  const doc = await db.collection("interviews").doc(id).get();
  return doc.exists ? toInterview(doc) : null;
});

// Private interviews are built from personal documents: only their owner may open them.
export const canViewInterview = (interview: Interview, userId?: string) =>
  !interview.isPrivate || interview.userId === userId;

export const getFeedbackByInterviewId = cache(
  async (interviewId: string, userId: string): Promise<Feedback | null> => {
    if (!interviewId || !userId) return null;

    const snapshot = await db
      .collection("feedback")
      .where("interviewId", "==", interviewId)
      .where("userId", "==", userId)
      .limit(1)
      .get();

    if (snapshot.empty) return null;
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() } as Feedback;
  }
);

// One query for all of a user's feedback, keyed by interview, instead of one query per card.
export const getFeedbackPreviewsByUserId = cache(
  async (userId: string): Promise<Record<string, FeedbackPreview>> => {
    const snapshot = await db
      .collection("feedback")
      .where("userId", "==", userId)
      .select("interviewId", "totalScore", "finalAssessment", "createdAt")
      .get();

    const previews: Record<string, FeedbackPreview> = {};
    for (const doc of snapshot.docs) {
      const data = doc.data() as Feedback;
      const existing = previews[data.interviewId];
      // Keep the most recent feedback if an interview was retaken.
      if (!existing || data.createdAt > existing.createdAt) {
        previews[data.interviewId] = {
          id: doc.id,
          totalScore: data.totalScore,
          finalAssessment: data.finalAssessment,
          createdAt: data.createdAt,
        };
      }
    }
    return previews;
  }
);

export async function getInterviewsByUserId(userId: string): Promise<Interview[]> {
  const snapshot = await db
    .collection("interviews")
    .where("userId", "==", userId)
    .orderBy("createdAt", "desc")
    .select(...CARD_FIELDS)
    .limit(MAX_OWN_INTERVIEWS)
    .get();

  return snapshot.docs.map(toInterview);
}

export async function getLatestInterviews({
  userId,
  limit = 20,
}: GetLatestInterviewsParams): Promise<Interview[]> {
  const snapshot = await db
    .collection("interviews")
    .orderBy("createdAt", "desc")
    .where("finalized", "==", true)
    .where("userId", "!=", userId)
    .select(...CARD_FIELDS)
    // Private interviews are filtered out below, so fetch extra to still fill the list.
    .limit(limit * 2)
    .get();

  return snapshot.docs
    .map(toInterview)
    .filter((interview) => !interview.isPrivate)
    .slice(0, limit);
}
