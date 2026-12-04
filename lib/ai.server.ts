import { generateObject } from "ai";
import { google } from "@ai-sdk/google";

import { documentExtractSchema, documentInsightSchema } from "@/constants";

// Change GEMINI_MODEL in .env.local to switch models across the whole app.
export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

export const geminiModel = () =>
  google(GEMINI_MODEL, {
    structuredOutputs: false,
  });

// Every AI call gets one retry and a hard time limit, so a slow model can't hang a request.
export const aiCallOptions = (timeoutMs: number) => ({
  maxRetries: 1,
  abortSignal: AbortSignal.timeout(timeoutMs),
});

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["application/pdf", "text/plain"];

// Below this many characters a PDF is treated as scanned (image only) and read by the AI instead.
const MIN_TEXT_CHARS = 200;
// The AI only needs the start of a long document to judge it and pick out skills.
const MAX_INSIGHT_CHARS = 12_000;

const INSIGHT_TIMEOUT_MS = 30_000;
const TRANSCRIBE_TIMEOUT_MS = 90_000;

// Returns an error message, or null when the upload is acceptable.
export function validateUpload(file: FormDataEntryValue | null) {
  if (!(file instanceof File) || file.size === 0) return "Please select a file.";
  if (!ALLOWED_TYPES.includes(file.type))
    return "Please upload a PDF or TXT file.";
  if (file.size > MAX_UPLOAD_BYTES) return "That file is too large. Please upload a file under 2MB.";
  return null;
}

type DocumentKind = "resume" | "job description";

export interface ExtractedDocument {
  isValidDocument: boolean;
  content: string;
  headline: string;
  skills: string[];
}

// Tidies text pulled from a PDF: single spaces, no stray blank lines.
const cleanText = (text: string) =>
  text
    .replace(/\r/g, "")
    .replace(/[ \t ]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

interface PositionedText {
  str: string;
  width: number;
  transform: number[];
  hasEOL?: boolean;
}

// Reads the text layer of a PDF locally. Takes milliseconds and needs no AI call.
// Lines are rebuilt from each text item's position so headings and bullets stay on their own lines.
async function readPdfText(data: Uint8Array): Promise<string> {
  const { getDocumentProxy } = await import("unpdf");
  // pdf.js may take ownership of the buffer, so give it a copy.
  const pdf = await getDocumentProxy(data.slice());

  try {
    const pages: string[] = [];

    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const { items } = await page.getTextContent();

      let text = "";
      let lastY: number | undefined;
      let lastXEnd = 0;

      for (const raw of items) {
        if (!("str" in raw)) continue;
        const item = raw as PositionedText;
        const [, , , , x, y] = item.transform;

        if (lastY !== undefined && Math.abs(y - lastY) > 2) {
          if (!text.endsWith("\n")) text += "\n";
        } else if (text && x - lastXEnd > 1 && !text.endsWith(" ") && !item.str.startsWith(" ")) {
          text += " ";
        }

        text += item.str;
        if (item.hasEOL) text += "\n";
        lastY = y;
        lastXEnd = x + item.width;
      }

      pages.push(text);
      page.cleanup();
    }

    return cleanText(pages.join("\n\n"));
  } finally {
    await pdf.destroy().catch(() => undefined);
  }
}

// Small, fast AI call: validates the document and picks out a headline and skills.
async function describeText(text: string, kind: DocumentKind) {
  const { object } = await generateObject({
    model: geminiModel(),
    schema: documentInsightSchema,
    ...aiCallOptions(INSIGHT_TIMEOUT_MS),
    prompt: `The text below should be a ${kind}.
Set isValidDocument to false if it is clearly not a ${kind}.
Return a short headline (the candidate's current or target role for a resume, the job title for a job description) and up to 25 key skills and technologies, most important first.

${kind} text:
${text.slice(0, MAX_INSIGHT_CHARS)}`,
  });
  return object;
}

// Slow path for scanned PDFs with no text layer: the AI reads the page images and transcribes them.
async function transcribeWithAi(data: Uint8Array, mimeType: string, kind: DocumentKind) {
  const { object } = await generateObject({
    model: geminiModel(),
    schema: documentExtractSchema,
    ...aiCallOptions(TRANSCRIBE_TIMEOUT_MS),
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `You will receive a file that should be a ${kind}.
Set isValidDocument to false if it is clearly not a ${kind}.
Transcribe the entire document as clean plain text in "content", keeping section order and bullet points.
Fill "headline" and "skills" from the document.`,
          },
          { type: "file", data, mimeType },
        ],
      },
    ],
  });
  return { ...object, content: cleanText(object.content) };
}

export async function extractDocument(
  data: Uint8Array,
  mimeType: string,
  kind: DocumentKind
): Promise<ExtractedDocument> {
  const started = Date.now();

  let text = "";
  if (mimeType === "text/plain") {
    text = cleanText(new TextDecoder().decode(data));
  } else {
    text = await readPdfText(data).catch((error) => {
      console.warn("Local PDF text extraction failed, using AI instead:", error);
      return "";
    });
  }

  if (text.length < MIN_TEXT_CHARS && mimeType === "application/pdf") {
    const result = await transcribeWithAi(data, mimeType, kind);
    console.info(`Extracted ${kind} with AI transcription in ${Date.now() - started}ms`);
    return result;
  }

  const insight = await describeText(text, kind);
  console.info(`Extracted ${kind} from text layer in ${Date.now() - started}ms`);
  return { ...insight, content: text };
}

// Reads the job description from pasted text or an uploaded file.
export async function resolveJobDescription(formData: FormData) {
  const pasted = String(formData.get("jobDescription") ?? "").trim();
  if (pasted) return pasted;

  const file = formData.get("jobDescriptionFile");
  if (!(file instanceof File) || file.size === 0) return "";

  const error = validateUpload(file);
  if (error) throw new Error(error);

  const data = new Uint8Array(await file.arrayBuffer());

  // A job description only needs its text; skip the AI entirely when the file has a text layer.
  if (file.type === "text/plain") return cleanText(new TextDecoder().decode(data));
  const text = await readPdfText(data).catch(() => "");
  if (text.length >= MIN_TEXT_CHARS) return text;

  const extracted = await transcribeWithAi(data, file.type, "job description");
  if (!extracted.isValidDocument)
    throw new Error("The uploaded file doesn't look like a job description.");
  return extracted.content;
}
