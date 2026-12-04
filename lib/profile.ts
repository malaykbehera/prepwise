// Profile helpers shared by the server (question generation) and the client (voice interviewer).

export const firstName = (name?: string) => name?.trim().split(/\s+/)[0] ?? "";

const clip = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;

// A compact plain-text summary of the candidate for AI prompts. Empty when the profile has nothing useful.
export function describeCandidate(user?: Partial<User> | null): string {
  if (!user) return "";

  const level = [
    user.experienceLevel && `${user.experienceLevel} level`,
    user.yearsOfExperience && `${user.yearsOfExperience} years of experience`,
  ]
    .filter(Boolean)
    .join(", ");

  const experience = (user.experience ?? [])
    .filter((e) => e.title || e.company)
    .slice(0, 4)
    .map((e) => {
      const period = [e.start, e.end].filter(Boolean).join(" to ");
      const head = [e.title, e.company && `at ${e.company}`, period && `(${period})`]
        .filter(Boolean)
        .join(" ");
      return e.description ? `${head}: ${clip(e.description, 240)}` : head;
    });

  const education = (user.education ?? [])
    .filter((e) => e.degree || e.school)
    .slice(0, 3)
    .map((e) => [e.degree, e.school && `from ${e.school}`, e.year && `(${e.year})`]
      .filter(Boolean)
      .join(" "));

  const lines = [
    user.headline && `Headline: ${user.headline}`,
    user.targetRole && `Target role: ${user.targetRole}`,
    level && `Experience: ${level}`,
    user.location && `Location: ${user.location}`,
    user.skills?.length && `Skills: ${user.skills.slice(0, 25).join(", ")}`,
    user.summary && `Summary: ${clip(user.summary, 600)}`,
    experience.length && `Work history:\n${experience.map((e) => `- ${e}`).join("\n")}`,
    education.length && `Education:\n${education.map((e) => `- ${e}`).join("\n")}`,
  ].filter(Boolean);

  return lines.join("\n");
}

// Rough share of the profile that is filled in, for the completeness meter.
export function profileCompleteness(user: Partial<User>): number {
  const checks = [
    user.name,
    user.headline,
    user.targetRole,
    user.experienceLevel,
    user.yearsOfExperience,
    user.location,
    user.summary,
    user.skills?.length,
    user.experience?.length,
    user.education?.length,
    user.defaultResumeId,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
