import { generateObject } from "ai";

import { db } from "@/firebase/admin";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { aiCallOptions, geminiModel, resolveJobDescription } from "@/lib/ai.server";
import { getResumeById } from "@/lib/resume.server";
import { atsCategoryNames, atsSchema } from "@/constants";
import { serverErrorMessage } from "@/lib/errors";

const AI_TIMEOUT_MS = 60_000;

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json(
      { success: false, error: "Your session has expired. Please sign in again." },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();

    // Independent: load the resume and read the job description at the same time.
    const [resume, jobDescription] = await Promise.all([
      getResumeById(String(formData.get("resumeId") ?? ""), user.id),
      resolveJobDescription(formData),
    ]);
    if (!resume) {
      return Response.json(
        { success: false, error: "Please select a resume." },
        { status: 400 }
      );
    }

    const { object } = await generateObject({
      model: geminiModel(),
      schema: atsSchema,
      ...aiCallOptions(AI_TIMEOUT_MS),
      system:
        "You are an Applicant Tracking System (ATS) and senior recruiter. Score resumes strictly and give specific, actionable suggestions.",
      prompt: `Analyze the resume below for ATS compatibility.
Score from 0 to 100 overall and in exactly these categories, once each: ${atsCategoryNames.join(", ")}.
For every category give a one-sentence summary and 2 to 4 concrete suggestions that reference the resume's actual content.
${
  jobDescription
    ? "Score Keywords & Skills against the job description. matchedKeywords are job keywords found in the resume, missingKeywords are important job keywords that are absent."
    : "No job description was provided: use keywords typical for the candidate's target role. matchedKeywords are strong keywords present, missingKeywords are common keywords for that role that are absent."
}

Resume:
${resume.content}
${jobDescription ? `\nJob description:\n${jobDescription}` : ""}`,
    });

    // Keep one entry per category, in a fixed order.
    const categories = atsCategoryNames
      .map((name) => object.categories.find((c) => c.name === name))
      .filter((c): c is (typeof object.categories)[number] => Boolean(c));

    const report = {
      userId: user.id,
      resumeId: resume.id,
      resumeName: resume.fileName,
      overallScore: Math.round(object.overallScore),
      summary: object.summary,
      categories,
      matchedKeywords: object.matchedKeywords,
      missingKeywords: object.missingKeywords,
      hasJobDescription: Boolean(jobDescription),
      createdAt: new Date().toISOString(),
    };

    const ref = await db.collection("atsReports").add(report);

    return Response.json(
      { success: true, report: { ...report, id: ref.id } },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { success: false, error: serverErrorMessage(error, "ATS analysis") },
      { status: 500 }
    );
  }
}
