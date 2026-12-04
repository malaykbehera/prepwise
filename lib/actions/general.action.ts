"use server";

import { generateObject } from "ai";

import { db } from "@/firebase/admin";
import { feedbackSchema } from "@/constants";
import { aiCallOptions, geminiModel } from "@/lib/ai.server";
import { readSessionUser } from "@/lib/session.server";
import { canViewInterview, getInterviewById } from "@/lib/interview.server";

const FEEDBACK_TIMEOUT_MS = 60_000;

export async function createFeedback(params: CreateFeedbackParams) {
  const { interviewId, transcript, feedbackId } = params;

  try {
    // The signed-in user, never a user id sent from the browser.
    const [user, interview] = await Promise.all([
      readSessionUser(),
      getInterviewById(interviewId),
    ]);
    if (!user || !interview || !canViewInterview(interview, user.id)) {
      return { success: false };
    }

    const formattedTranscript = transcript
      .map((sentence) => `- ${sentence.role}: ${sentence.content}\n`)
      .join("");

    const interviewContext = `This was a ${interview.type} interview for the ${interview.role} role (${interview.level} level). For non-technical rounds, judge Technical Knowledge by the role and domain understanding the candidate showed.${
      interview.stages?.length
        ? ` It was a full interview loop with these stages: ${interview.stages.map((s) => s.title).join(", ")}. Weigh performance across every stage, and name in the final assessment the stage where the candidate was strongest and the one that needs the most work.`
        : ""
    }`;

    // Reuse the existing feedback document on a retake, but only if it is this user's.
    const existingRef = feedbackId ? db.collection("feedback").doc(feedbackId) : null;

    const [{ object }, existing] = await Promise.all([
      generateObject({
        model: geminiModel(),
        schema: feedbackSchema,
        ...aiCallOptions(FEEDBACK_TIMEOUT_MS),
        system:
          "You are a professional interviewer analyzing a mock interview. Your task is to evaluate the candidate based on structured categories",
        prompt: `
        You are an AI interviewer analyzing a mock interview. Your task is to evaluate the candidate based on structured categories. Be thorough and detailed in your analysis. Don't be lenient with the candidate. If there are mistakes or areas for improvement, point them out.
        ${interviewContext}
        Transcript:
        ${formattedTranscript}

        Please score the candidate from 0 to 100 in the following areas. Do not add categories other than the ones provided:
        - **Communication Skills**: Clarity, articulation, structured responses.
        - **Technical Knowledge**: Understanding of key concepts for the role.
        - **Problem-Solving**: Ability to analyze problems and propose solutions.
        - **Cultural & Role Fit**: Alignment with company values and job role.
        - **Confidence & Clarity**: Confidence in responses, engagement, and clarity.
        `,
      }),
      existingRef?.get(),
    ]);

    const feedbackRef =
      existingRef && existing?.exists && existing.data()?.userId === user.id
        ? existingRef
        : db.collection("feedback").doc();

    await feedbackRef.set({
      interviewId,
      userId: user.id,
      totalScore: object.totalScore,
      categoryScores: object.categoryScores,
      strengths: object.strengths,
      areasForImprovement: object.areasForImprovement,
      finalAssessment: object.finalAssessment,
      createdAt: new Date().toISOString(),
    });

    return { success: true, feedbackId: feedbackRef.id };
  } catch (error) {
    console.error("Error saving feedback:", error);
    return { success: false };
  }
}
