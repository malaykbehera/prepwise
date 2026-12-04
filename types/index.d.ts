interface Feedback {
  id: string;
  interviewId: string;
  totalScore: number;
  categoryScores: Array<{
    name: string;
    score: number;
    comment: string;
  }>;
  strengths: string[];
  areasForImprovement: string[];
  finalAssessment: string;
  createdAt: string;
}

interface Interview {
  id: string;
  role: string;
  level: string;
  questions: string[];
  techstack: string[];
  createdAt: string;
  userId: string;
  type: string;
  finalized: boolean;
  mode?: InterviewMode;
  category?: string;
  resumeId?: string;
  isPrivate?: boolean;
  stages?: InterviewStage[];
}

type InterviewMode = "resume" | "resume-jd" | "round" | "full";

interface InterviewStage {
  title: string;
  questions: string[];
}

interface Resume {
  id: string;
  userId: string;
  fileName: string;
  content: string;
  headline: string;
  skills: string[];
  contentHash?: string;
  createdAt: string;
}

type ResumeSummary = Omit<Resume, "content" | "userId" | "contentHash">;

interface AtsCategory {
  name: string;
  score: number;
  summary: string;
  suggestions: string[];
}

interface AtsReport {
  id: string;
  userId: string;
  resumeId: string;
  resumeName: string;
  overallScore: number;
  summary: string;
  categories: AtsCategory[];
  matchedKeywords: string[];
  missingKeywords: string[];
  hasJobDescription: boolean;
  createdAt: string;
}

interface CreateFeedbackParams {
  interviewId: string;
  // Ignored by the server, which uses the signed-in user.
  userId?: string;
  transcript: { role: string; content: string }[];
  feedbackId?: string;
}

interface ExperienceEntry {
  title: string;
  company: string;
  start: string;
  end: string;
  description: string;
}

interface EducationEntry {
  degree: string;
  school: string;
  year: string;
}

interface ProfileLinks {
  linkedin: string;
  github: string;
  portfolio: string;
}

// Everything on the profile page except the sign-up email, which is read-only.
interface ProfileDetails {
  name: string;
  headline: string;
  targetRole: string;
  experienceLevel: string;
  yearsOfExperience: string;
  phone: string;
  location: string;
  summary: string;
  skills: string[];
  experience: ExperienceEntry[];
  education: EducationEntry[];
  links: ProfileLinks;
  defaultResumeId: string;
}

interface User extends Partial<Omit<ProfileDetails, "name">> {
  name: string;
  email: string;
  id: string;
}

interface InterviewCardProps {
  interviewId?: string;
  userId?: string;
  role: string;
  type: string;
  techstack: string[];
  createdAt?: string;
}

interface AgentProps {
  userName: string;
  userId?: string;
  interviewId?: string;
  feedbackId?: string;
  type: "generate" | "interview";
  questions?: string[];
  category?: string;
  mode?: InterviewMode;
  stages?: InterviewStage[];
  candidateProfile?: string;
}

interface RouteParams {
  params: Promise<Record<string, string>>;
  searchParams: Promise<Record<string, string>>;
}

interface GetFeedbackByInterviewIdParams {
  interviewId: string;
  userId: string;
}

interface GetLatestInterviewsParams {
  userId: string;
  limit?: number;
}

interface SignInParams {
  email: string;
  idToken: string;
}

interface SignUpParams {
  uid: string;
  name: string;
  email: string;
  password: string;
}

type FormType = "sign-in" | "sign-up";

interface InterviewFormProps {
  interviewId: string;
  role: string;
  level: string;
  type: string;
  techstack: string[];
  amount: number;
}

interface TechIconProps {
  techStack: string[];
}
