import { z } from "zod";
import { generateObject } from "ai";

import { db } from "@/firebase/admin";
import { aiCallOptions, geminiModel } from "@/lib/ai.server";
import { getRandomInterviewCover } from "@/lib/utils";
import { serverErrorMessage } from "@/lib/errors";

// Called by the Vapi "Quick Interview" workflow once it has collected the details by voice.
const AI_TIMEOUT_MS = 45_000;

const questionsSchema = z.object({ questions: z.array(z.string()) });

const toList = (value: unknown) =>
  (Array.isArray(value) ? value : String(value ?? "").split(","))
    .map((item) => String(item).trim())
    .filter(Boolean);

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const { type, role, level, techstack, amount, userid } = body ?? {};

    if (!role || !userid) {
      return Response.json(
        { success: false, error: "Role and user are required." },
        { status: 400 }
      );
    }

    const count = Math.min(Math.max(Number(amount) || 5, 1), 15);
    const stack = toList(techstack);

    // Structured output instead of parsing free text: no failures when the model adds stray words.
    const { object } = await generateObject({
      model: geminiModel(),
      schema: questionsSchema,
      ...aiCallOptions(AI_TIMEOUT_MS),
      prompt: `Prepare questions for a job interview.
The job role is ${role}.
The job experience level is ${level || "not specified"}.
The tech stack used in the job is: ${stack.join(", ") || "not specified"}.
The focus between behavioural and technical questions should lean towards: ${type || "a balanced mix"}.
The amount of questions required is: ${count}.
The questions are going to be read by a voice assistant so do not use "/" or "*" or any other special characters which might break the voice assistant.`,
    });

    await db.collection("interviews").add({
      role,
      type: type || "Mixed",
      level: level || "",
      techstack: stack,
      questions: object.questions.slice(0, count),
      userId: userid,
      finalized: true,
      isPrivate: false,
      coverImage: getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
    });

    return Response.json({ success: true }, { status: 200 });
  } catch (error) {
    return Response.json(
      { success: false, error: serverErrorMessage(error, "Quick interview generation") },
      { status: 500 }
    );
  }
}

export async function GET() {
  return Response.json({ success: true, data: "Thank you!" }, { status: 200 });
}
