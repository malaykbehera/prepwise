import { httpErrorMessage, isNetworkError } from "@/lib/errors";

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

const OFFLINE =
  "We couldn't reach the server. Check your internet connection and try again.";

// POSTs form data to one of our API routes and throws a clear message on failure.
export async function postForm<T>(url: string, body: FormData): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { method: "POST", body });
  } catch (error) {
    throw new Error(isNetworkError(error) ? OFFLINE : httpErrorMessage(500));
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.success) {
    const message = typeof data.error === "string" && data.error.trim() ? data.error : "";
    throw new Error(message || httpErrorMessage(response.status));
  }

  return data as T;
}

// Uploads a resume as multipart form data. `duplicate` is true when this exact file was already saved.
export async function uploadResume(
  file: File
): Promise<{ resume: ResumeSummary; duplicate: boolean }> {
  if (file.type !== "application/pdf")
    throw new Error("Please upload your resume as a PDF file.");
  if (file.size > MAX_UPLOAD_BYTES)
    throw new Error("That file is too large. Please upload a PDF under 2MB.");

  const body = new FormData();
  body.append("resume", file);

  const { resume, duplicate } = await postForm<{
    resume: ResumeSummary;
    duplicate?: boolean;
  }>("/api/resumes/storeindb", body);
  return { resume, duplicate: Boolean(duplicate) };
}

export const errorMessage = (error: unknown) =>
  error instanceof Error && error.message
    ? error.message
    : "Something went wrong. Please try again.";
