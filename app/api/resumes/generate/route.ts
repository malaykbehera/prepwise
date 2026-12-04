import { generateText } from "ai";
import { aiCallOptions, geminiModel } from "@/lib/ai.server";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { serverErrorMessage } from "@/lib/errors";

const AI_TIMEOUT_MS = 60_000;

export async function POST(request: Request) {
    // Signed-in users only, so the endpoint can't be used to spend the AI quota anonymously.
    const user = await getCurrentUser();
    if (!user) {
        return Response.json(
            { success: false, error: "Your session has expired. Please sign in again." },
            { status: 401 }
        );
    }

    try {
        const { role, level, techstack, resumeData } = await request.json();
        const prompt = `Generate a professional, modern, and ATS-friendly resume using the candidate data provided below.

- The job role is: ${role}.
- The experience level is: ${level}.
- The tech stack includes: ${techstack}.
- Use the following candidate details to populate the resume:
${JSON.stringify(resumeData, null, 2)}

Format the resume in clean, structured HTML or markdown suitable for PDF export and ATS parsing.

Design Guidelines:
- Place the candidate's **name and contact information centered at the top**
- Use **clearly labeled sections** like: "Professional Summary", "Skills", "Experience", "Education", "Certifications", "Projects", "Languages"
- Ensure each section is **visually separated** (use horizontal rules, section titles with bold or border styling, etc.)
- Use **bullet points** for experience and responsibilities
- Highlight keywords relevant to the role for ATS compatibility

Return only the formatted resume content without any extra explanations, JSON, or commentary.

Thank you! <3
        `;

        const { text: generatedResume } = await generateText({
            model: geminiModel(),
            prompt,
            ...aiCallOptions(AI_TIMEOUT_MS),
        });

        // Save or process the generated resume content if needed
        // Example: save to Firestore or return it for PDF generation

        return Response.json({ success: true, content: generatedResume }, { status: 200 });

    } catch (error) {
        return Response.json(
            { success: false, error: serverErrorMessage(error, "Resume generation") },
            { status: 500 }
        );
    }
}
