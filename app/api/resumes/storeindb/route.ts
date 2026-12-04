import { createHash } from "crypto";

import { db } from "@/firebase/admin";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { extractDocument, validateUpload } from "@/lib/ai.server";
import { serverErrorMessage } from "@/lib/errors";

const toSummary = (id: string, resume: Omit<Resume, "id">): ResumeSummary => ({
  id,
  fileName: resume.fileName,
  headline: resume.headline,
  skills: resume.skills,
  createdAt: resume.createdAt,
});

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
    const file = formData.get("resume");

    const uploadError = validateUpload(file);
    if (uploadError) {
      return Response.json({ success: false, error: uploadError }, { status: 400 });
    }

    const resumeFile = file as File;
    const data = new Uint8Array(await resumeFile.arrayBuffer());
    const contentHash = createHash("sha256").update(data).digest("hex");

    // The same file uploaded again: hand back the saved copy instead of processing it twice.
    const existing = await db
      .collection("resumes")
      .where("userId", "==", user.id)
      .where("contentHash", "==", contentHash)
      .limit(1)
      .get();

    if (!existing.empty) {
      const doc = existing.docs[0];
      return Response.json(
        { success: true, duplicate: true, resume: toSummary(doc.id, doc.data() as Resume) },
        { status: 200 }
      );
    }

    const extracted = await extractDocument(data, resumeFile.type, "resume");
    if (!extracted.isValidDocument) {
      return Response.json(
        {
          success: false,
          error: "This file doesn't look like a resume. Please upload your resume as a PDF.",
        },
        { status: 422 }
      );
    }

    const resume = {
      userId: user.id,
      fileName: resumeFile.name,
      content: extracted.content,
      headline: extracted.headline,
      skills: extracted.skills,
      contentHash,
      createdAt: new Date().toISOString(),
    };

    const ref = await db.collection("resumes").add(resume);

    return Response.json(
      { success: true, duplicate: false, resume: toSummary(ref.id, resume) },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { success: false, error: serverErrorMessage(error, "Resume upload") },
      { status: 500 }
    );
  }
}
