import { generateObject } from "ai";

import { db } from "@/firebase/admin";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { aiCallOptions, geminiModel, resolveJobDescription } from "@/lib/ai.server";
import { getResumeById } from "@/lib/resume.server";
import { getRandomInterviewCover } from "@/lib/utils";
import { describeCandidate } from "@/lib/profile";
import { serverErrorMessage } from "@/lib/errors";
import {
  fullInterviewLoop,
  fullInterviewPlanSchema,
  fullInterviewStages,
  getFullInterviewLength,
  getInterviewRound,
  interviewPlanSchema,
} from "@/constants";

const modeLabels: Record<InterviewMode, string> = {
  resume: "Resume-Based",
  "resume-jd": "Job-Matched",
  round: "Specialized Round",
  full: fullInterviewLoop.title,
};

const AI_TIMEOUT_MS = 60_000;

const VOICE_RULES = `The questions are going to be read by a voice assistant so do not use "/" or "*" or any other special characters which might break the voice assistant.`;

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
    const mode = String(formData.get("mode")) as InterviewMode;
    const resumeId = String(formData.get("resumeId") ?? "");
    const amount = Math.min(
      Math.max(Number(formData.get("amount")) || 5, 3),
      15
    );

    if (!(mode in modeLabels)) {
      return Response.json(
        { success: false, error: "Please choose an interview type." },
        { status: 400 }
      );
    }

    const round =
      mode === "round"
        ? getInterviewRound(String(formData.get("category")))
        : undefined;
    if (mode === "round" && !round) {
      return Response.json(
        { success: false, error: "Please choose an interview round." },
        { status: 400 }
      );
    }

    // Independent: load the resume and read the job description at the same time.
    const [resume, jobDescription] = await Promise.all([
      resumeId ? getResumeById(resumeId, user.id) : null,
      mode === "resume-jd" ? resolveJobDescription(formData) : "",
    ]);
    if ((mode === "resume" || mode === "resume-jd") && !resume) {
      return Response.json(
        { success: false, error: "Please select a resume." },
        { status: 400 }
      );
    }

    if (mode === "resume-jd" && !jobDescription) {
      return Response.json(
        { success: false, error: "Please add a job description." },
        { status: 400 }
      );
    }

    const role = String(formData.get("role") ?? "").trim() || (mode === "full" ? user.targetRole ?? "" : "");
    const level = String(formData.get("level") ?? "").trim() || (mode === "full" ? user.experienceLevel ?? "" : "");

    if (mode === "full" && !role) {
      return Response.json(
        { success: false, error: "Please enter the role you're preparing for." },
        { status: 400 }
      );
    }

    // Public round interviews stay generic; every other mode is private, so it can use the profile.
    const profile = mode === "round" ? "" : describeCandidate(user);

    const context = [
      round && `Interview round: ${round.title}. ${round.focus}`,
      role && `Target role: ${role}.`,
      level && `Experience level: ${level}.`,
      profile && `Candidate profile:\n${profile}`,
      resume && `Candidate resume:\n${resume.content}`,
      jobDescription && `Job description:\n${jobDescription}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    if (mode === "full") {
      const length = getFullInterviewLength(String(formData.get("length") ?? ""));
      const stagePlan = fullInterviewStages
        .map((stage) => `- ${stage.title} (${length.counts[stage.id]} questions): ${stage.goal}`)
        .join("\n");

      const { object: plan } = await generateObject({
        model: geminiModel(),
        schema: fullInterviewPlanSchema,
        ...aiCallOptions(AI_TIMEOUT_MS),
        prompt: `Prepare a complete mock interview loop that runs through every stage of a real hiring process, in this order:
${stagePlan}

Return one entry per stage, using the stage titles exactly as written, with exactly the number of questions shown. Personalize the questions to the candidate's profile and resume when they are provided, and match the difficulty to the experience level.
${VOICE_RULES}
Also return the role being interviewed for, the experience level, and the main technologies (empty list if not relevant). Use the target role and level when provided.

${context}`,
      });

      // Keep our stage order and counts even if the model reorders or over-delivers.
      const stages = fullInterviewStages
        .map((stage) => {
          const match = plan.stages.find(
            (s) => s.stage.trim().toLowerCase() === stage.title.toLowerCase()
          );
          return {
            title: stage.title,
            questions: (match?.questions ?? []).slice(0, length.counts[stage.id]),
          };
        })
        .filter((stage) => stage.questions.length > 0);

      if (stages.length < 3) {
        return Response.json(
          { success: false, error: "Could not build the full interview. Please try again." },
          { status: 502 }
        );
      }

      const ref = await db.collection("interviews").add({
        role,
        type: fullInterviewLoop.title,
        level: level || plan.level,
        techstack: plan.techstack,
        questions: stages.flatMap((stage) => stage.questions),
        stages,
        userId: user.id,
        finalized: true,
        coverImage: getRandomInterviewCover(),
        createdAt: new Date().toISOString(),
        mode,
        ...(resume && { resumeId: resume.id }),
        isPrivate: true,
      });

      return Response.json({ success: true, interviewId: ref.id }, { status: 200 });
    }

    const goal =
      mode === "resume-jd"
        ? "Analyze how well the resume fits the job description. Ask questions that probe the job's key requirements, the candidate's relevant experience, and any gaps between the resume and the role."
        : mode === "resume"
          ? "Analyze the resume and ask questions about the candidate's actual projects, roles, skills and achievements listed in it, mixing technical depth and behavioural questions."
          : "Ask questions that fit this interview round. If a resume is provided, personalize the questions to the candidate's background.";

    const { object: plan } = await generateObject({
      model: geminiModel(),
      schema: interviewPlanSchema,
      ...aiCallOptions(AI_TIMEOUT_MS),
      prompt: `Prepare questions for a mock job interview.
${goal}
The amount of questions required is: ${amount}.
${VOICE_RULES}
Also return the role being interviewed for, the experience level, and the main technologies (empty list if not relevant). Use the target role and level when provided.

${context}`,
    });

    const interview = {
      role: role || plan.role,
      type: round?.title ?? modeLabels[mode],
      level: level || plan.level,
      techstack: plan.techstack,
      questions: plan.questions.slice(0, amount),
      userId: user.id,
      finalized: true,
      coverImage: getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
      mode,
      ...(round && { category: round.id }),
      ...(resume && { resumeId: resume.id }),
      // Questions built from personal documents stay out of the public list.
      isPrivate: Boolean(resume || jobDescription || profile),
    };

    const ref = await db.collection("interviews").add(interview);

    return Response.json(
      { success: true, interviewId: ref.id },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { success: false, error: serverErrorMessage(error, "Interview creation") },
      { status: 500 }
    );
  }
}
