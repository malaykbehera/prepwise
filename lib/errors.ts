// Turns technical errors into short, clear messages people can act on.
// Safe to import on both the client and the server.

const GENERIC = "Something went wrong on our side. Please try again.";

const firebaseAuthMessages: Record<string, string> = {
  "auth/invalid-credential": "Incorrect email or password. Please check them and try again.",
  "auth/invalid-login-credentials": "Incorrect email or password. Please check them and try again.",
  "auth/wrong-password": "Incorrect email or password. Please check them and try again.",
  "auth/user-not-found": "No account found with this email. Check the spelling or sign up.",
  "auth/email-already-in-use": "An account with this email already exists. Try signing in instead.",
  "auth/email-already-exists": "An account with this email already exists. Try signing in instead.",
  "auth/weak-password": "Please choose a stronger password with at least 6 characters.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/missing-password": "Please enter your password.",
  "auth/missing-email": "Please enter your email address.",
  "auth/too-many-requests":
    "Too many attempts. Please wait a few minutes, or reset your password.",
  "auth/network-request-failed":
    "We couldn't reach the server. Check your internet connection and try again.",
  "auth/user-disabled": "This account has been disabled. Please contact support.",
  "auth/operation-not-allowed": "Email sign-in isn't enabled for this app yet.",
  "auth/internal-error": GENERIC,
};

const codeOf = (error: unknown): string | undefined =>
  typeof error === "object" && error !== null && "code" in error
    ? String((error as { code: unknown }).code)
    : undefined;

// Messages for errors thrown by the Firebase Auth client SDK.
export function authErrorMessage(error: unknown): string {
  const code = codeOf(error);
  if (code && firebaseAuthMessages[code]) return firebaseAuthMessages[code];
  if (isNetworkError(error)) return firebaseAuthMessages["auth/network-request-failed"];
  return "We couldn't complete that request. Please try again.";
}

export function isNetworkError(error: unknown) {
  return (
    error instanceof TypeError &&
    /fetch|network|load failed/i.test(error.message)
  );
}

// Messages for errors from AI calls, the database and other server work. Logs the real error.
export function serverErrorMessage(error: unknown, context = "Request"): string {
  console.error(`${context} failed:`, error);

  const status =
    typeof error === "object" && error !== null && "statusCode" in error
      ? Number((error as { statusCode: unknown }).statusCode)
      : undefined;
  const text = error instanceof Error ? error.message : String(error ?? "");

  if (status === 429 || /quota|rate limit|resource.?exhausted/i.test(text)) {
    return "Our AI service is busy right now. Please wait a minute and try again.";
  }
  if (status === 404 && /model/i.test(text)) {
    return "The AI model is unavailable. Please contact support or try again later.";
  }
  if (status === 401 || status === 403 || /api key/i.test(text)) {
    return "The AI service isn't configured correctly. Please contact support.";
  }
  if (/timeout|timed out|ETIMEDOUT|ECONNRESET|ENOTFOUND/i.test(text)) {
    return "The request took too long. Please try again.";
  }
  if (/No object generated|could not parse|JSON/i.test(text)) {
    return "The AI returned an unexpected answer. Please try again.";
  }
  return GENERIC;
}

// Fallback messages for API responses that carry no message of their own.
export function httpErrorMessage(status: number): string {
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You don't have access to this.";
  if (status === 404) return "We couldn't find what you were looking for.";
  if (status === 413) return "That file is too large. Please upload a file under 2MB.";
  if (status === 429) return "Too many requests. Please wait a moment and try again.";
  if (status >= 500) return GENERIC;
  return "That didn't work. Please check your input and try again.";
}
