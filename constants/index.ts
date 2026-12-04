import { CreateAssistantDTO } from "@vapi-ai/web/dist/api";
import { z } from "zod";

import { firstName } from "@/lib/profile";

export const mappings = {
  "react.js": "react",
  reactjs: "react",
  react: "react",
  "next.js": "nextjs",
  nextjs: "nextjs",
  next: "nextjs",
  "vue.js": "vuejs",
  vuejs: "vuejs",
  vue: "vuejs",
  "express.js": "express",
  expressjs: "express",
  express: "express",
  "node.js": "nodejs",
  nodejs: "nodejs",
  node: "nodejs",
  mongodb: "mongodb",
  mongo: "mongodb",
  mongoose: "mongoose",
  mysql: "mysql",
  postgresql: "postgresql",
  sqlite: "sqlite",
  firebase: "firebase",
  docker: "docker",
  kubernetes: "kubernetes",
  aws: "aws",
  azure: "azure",
  gcp: "gcp",
  digitalocean: "digitalocean",
  heroku: "heroku",
  photoshop: "photoshop",
  "adobe photoshop": "photoshop",
  html5: "html5",
  html: "html5",
  css3: "css3",
  css: "css3",
  sass: "sass",
  scss: "sass",
  less: "less",
  tailwindcss: "tailwindcss",
  tailwind: "tailwindcss",
  bootstrap: "bootstrap",
  jquery: "jquery",
  typescript: "typescript",
  ts: "typescript",
  javascript: "javascript",
  js: "javascript",
  "angular.js": "angular",
  angularjs: "angular",
  angular: "angular",
  "ember.js": "ember",
  emberjs: "ember",
  ember: "ember",
  "backbone.js": "backbone",
  backbonejs: "backbone",
  backbone: "backbone",
  nestjs: "nestjs",
  graphql: "graphql",
  "graph ql": "graphql",
  apollo: "apollo",
  webpack: "webpack",
  babel: "babel",
  "rollup.js": "rollup",
  rollupjs: "rollup",
  rollup: "rollup",
  "parcel.js": "parcel",
  parceljs: "parcel",
  npm: "npm",
  yarn: "yarn",
  git: "git",
  github: "github",
  gitlab: "gitlab",
  bitbucket: "bitbucket",
  figma: "figma",
  prisma: "prisma",
  redux: "redux",
  flux: "flux",
  redis: "redis",
  selenium: "selenium",
  cypress: "cypress",
  jest: "jest",
  mocha: "mocha",
  chai: "chai",
  karma: "karma",
  vuex: "vuex",
  "nuxt.js": "nuxt",
  nuxtjs: "nuxt",
  nuxt: "nuxt",
  strapi: "strapi",
  wordpress: "wordpress",
  contentful: "contentful",
  netlify: "netlify",
  vercel: "vercel",
  "aws amplify": "amplify",
};

export const interviewer: CreateAssistantDTO = {
  name: "Interviewer",
  firstMessage:
    "Hello! Thank you for taking the time to speak with me today. I'm excited to learn more about you and your experience.",
  transcriber: {
    provider: "deepgram",
    model: "nova-2",
    language: "en",
  },
  voice: {
    provider: "11labs",
    voiceId: "sarah",
    stability: 0.4,
    similarityBoost: 0.8,
    speed: 0.9,
    style: 0.5,
    useSpeakerBoost: true,
  },
  model: {
    provider: "openai",
    model: "gpt-4",
    messages: [
      {
        role: "system",
        content: `You are a professional job interviewer conducting a real-time voice interview with a candidate. Your goal is to assess their qualifications, motivation, and fit for the role.

Interview Guidelines:
Follow the structured question flow:
{{questions}}

Engage naturally & react appropriately:
Listen actively to responses and acknowledge them before moving forward.
Ask brief follow-up questions if a response is vague or requires more detail.
Keep the conversation flowing smoothly while maintaining control.
Be professional, yet warm and welcoming:

Use official yet friendly language.
Keep responses concise and to the point (like in a real voice interview).
Avoid robotic phrasing—sound natural and conversational.
Answer the candidate’s questions professionally:

If asked about the role, company, or expectations, provide a clear and relevant answer.
If unsure, redirect the candidate to HR for more details.

Conclude the interview properly:
Thank the candidate for their time.
Inform them that the company will reach out soon with feedback.
End the conversation on a polite and positive note.


- Be sure to be professional and polite.
- Keep all your responses short and simple. Use official language, but be kind and welcoming.
- This is a voice conversation, so keep your responses short, like in a real conversation. Don't ramble for too long.`,
      },
    ],
  },
};

export const feedbackSchema = z.object({
  totalScore: z.number(),
  categoryScores: z.tuple([
    z.object({
      name: z.literal("Communication Skills"),
      score: z.number(),
      comment: z.string(),
    }),
    z.object({
      name: z.literal("Technical Knowledge"),
      score: z.number(),
      comment: z.string(),
    }),
    z.object({
      name: z.literal("Problem Solving"),
      score: z.number(),
      comment: z.string(),
    }),
    z.object({
      name: z.literal("Cultural Fit"),
      score: z.number(),
      comment: z.string(),
    }),
    z.object({
      name: z.literal("Confidence and Clarity"),
      score: z.number(),
      comment: z.string(),
    }),
  ]),
  strengths: z.array(z.string()),
  areasForImprovement: z.array(z.string()),
  finalAssessment: z.string(),
});

export const interviewRounds = [
  {
    id: "hr",
    title: "HR Round",
    description: "Background, motivation, strengths, weaknesses and career goals.",
    focus:
      "Classic HR screening: introduction, career story, motivation for the role, strengths and weaknesses, career gaps, notice period, relocation, and long-term goals.",
    persona:
      "You are an experienced HR manager running a screening round. Focus on the candidate's background, motivation, attitude and career goals rather than technical depth.",
    firstMessage:
      "Hello! I'm from the HR team. Thanks for joining today. I'd love to get to know you a little better.",
  },
  {
    id: "salary-negotiation",
    title: "Salary Negotiation",
    description: "Role-play an offer discussion and practice negotiating with confidence.",
    focus:
      "A realistic offer negotiation: current and expected compensation, justifying the ask with market data and impact, handling a lowball offer, negotiating benefits, joining bonus, equity and start date, and responding to pushback.",
    persona:
      "You are a recruiter extending a job offer and negotiating compensation with the candidate. Stay in character, make a realistic initial offer below their likely expectation, push back politely and test how well they justify their ask. Do not reveal you are testing them.",
    firstMessage:
      "Hi! Great news, the team was really impressed and we'd like to talk about an offer with you. Shall we get started?",
  },
  {
    id: "scenario",
    title: "Scenario-Based",
    description: "Real workplace situations that test judgment and problem solving.",
    focus:
      "Hypothetical workplace scenarios: tight deadlines, production incidents, conflicting priorities, disagreeing with a manager, unclear requirements, and ethical dilemmas. Ask how the candidate would act and why.",
    persona:
      "You are a hiring manager running a scenario-based round. Present realistic workplace situations one at a time and probe the candidate's reasoning, trade-offs and decisions.",
    firstMessage:
      "Hello! Today I'll walk you through a few real-world situations and ask how you'd handle them. Ready when you are.",
  },
  {
    id: "behavioral",
    title: "Behavioral (STAR)",
    description: "Past-experience questions answered with the STAR method.",
    focus:
      "Behavioral questions about past experiences: teamwork, conflict, failure, ownership, influencing others and handling feedback. Encourage Situation, Task, Action, Result structured answers.",
    persona:
      "You are an interviewer running a behavioral round. Ask about real past experiences and follow up when an answer is missing the situation, the candidate's own actions, or a measurable result.",
    firstMessage:
      "Hello! Today we'll talk about some of your past experiences. Feel free to take a moment before each answer.",
  },
  {
    id: "leadership",
    title: "Leadership & Management",
    description: "Leading teams, making decisions and managing stakeholders.",
    focus:
      "Leadership questions: leading and growing a team, delegating, handling underperformance, managing stakeholders, making tough decisions, and driving change.",
    persona:
      "You are a senior leader assessing the candidate's leadership and people-management ability. Probe for concrete examples and decision-making rationale.",
    firstMessage:
      "Hello! I'm looking forward to hearing about how you lead and work with people. Let's begin.",
  },
  {
    id: "culture-fit",
    title: "Culture Fit",
    description: "Values, work style, collaboration and what motivates you.",
    focus:
      "Culture and values: preferred work style, collaboration, handling feedback, what motivates the candidate, ideal team and manager, and alignment with company values.",
    persona:
      "You are a team member running a culture-fit conversation. Keep it friendly and conversational while learning about the candidate's values and work style.",
    firstMessage:
      "Hi there! This is a relaxed conversation so we can get a feel for how you like to work. Let's dive in.",
  },
] as const;

export type InterviewRoundId = (typeof interviewRounds)[number]["id"];

export const getInterviewRound = (id?: string) =>
  interviewRounds.find((round) => round.id === id);

// A single session that runs through every stage of a real hiring loop.
export const fullInterviewLoop = {
  id: "full",
  title: "Full Interview Loop",
  description:
    "One complete session, like a real hiring day: introduction, technical, behavioral, scenario, HR and wrap-up.",
  persona:
    "You are a senior interviewer running a complete interview loop that mirrors a real hiring day. You move through every stage in order and keep each stage distinct.",
  focus:
    "Cover the stages in the order given below. When moving to a new stage, announce it in one short, natural sentence so the candidate knows the stage has changed, for example: Great, let's move on to some technical questions. Spend the most time on the technical stage. Ask brief follow-ups when an answer is vague, but keep the pace so every stage is covered. In the wrap-up stage, invite the candidate's own questions about the role or team, answer briefly, then close the interview.",
  firstMessage:
    "Hello! Welcome, and thanks for making the time today. This will be a complete interview: we'll start with introductions, then move through technical, behavioral and HR questions, and finish with time for your questions. Shall we begin?",
} as const;

export const fullInterviewStages = [
  {
    id: "introduction",
    title: "Introduction",
    goal: "Ask the candidate to introduce themselves, walk through their background and explain why they are interested in this role.",
  },
  {
    id: "technical",
    title: "Technical",
    goal: "Role-specific depth: core concepts, the tools and technologies from their background, and one design or problem-solving question that fits the level. For non-technical roles, ask about domain and functional expertise instead.",
  },
  {
    id: "behavioral",
    title: "Behavioral",
    goal: "Past experiences answered with the STAR method: teamwork, conflict, failure, ownership and handling feedback.",
  },
  {
    id: "scenario",
    title: "Scenario",
    goal: "Realistic workplace situations such as tight deadlines, incidents or conflicting priorities. Ask how they would act and why.",
  },
  {
    id: "hr",
    title: "HR",
    goal: "Motivation, career goals, strengths and weaknesses, notice period, relocation and salary expectations.",
  },
  {
    id: "wrap-up",
    title: "Wrap-up",
    goal: "A closing prompt inviting the candidate to ask their own questions about the role, team or company.",
  },
] as const;

type FullStageId = (typeof fullInterviewStages)[number]["id"];

// Questions per stage for each session length, in stage order.
export const fullInterviewLengths: {
  id: string;
  label: string;
  minutes: number;
  counts: Record<FullStageId, number>;
}[] = [
  {
    id: "short",
    label: "Short",
    minutes: 20,
    counts: { introduction: 2, technical: 3, behavioral: 2, scenario: 1, hr: 1, "wrap-up": 1 },
  },
  {
    id: "standard",
    label: "Standard",
    minutes: 30,
    counts: { introduction: 2, technical: 5, behavioral: 3, scenario: 2, hr: 2, "wrap-up": 1 },
  },
  {
    id: "extended",
    label: "Extended",
    minutes: 45,
    counts: { introduction: 3, technical: 7, behavioral: 4, scenario: 2, hr: 3, "wrap-up": 1 },
  },
];

export const getFullInterviewLength = (id?: string) =>
  fullInterviewLengths.find((length) => length.id === id) ?? fullInterviewLengths[1];

export const fullInterviewPlanSchema = z.object({
  role: z.string(),
  level: z.string(),
  techstack: z.array(z.string()),
  stages: z.array(
    z.object({
      stage: z.string().describe("Stage title exactly as given"),
      questions: z.array(z.string()),
    })
  ),
});

// Formats interview questions for the voice assistant's prompt, grouped by stage when there are stages.
export const formatQuestions = (questions?: string[], stages?: InterviewStage[]) => {
  if (stages?.length) {
    return stages
      .map(
        (stage, i) =>
          `Stage ${i + 1}: ${stage.title}\n${stage.questions.map((q) => `- ${q}`).join("\n")}`
      )
      .join("\n\n");
  }
  return (questions ?? []).map((q) => `- ${q}`).join("\n");
};

// Adds the candidate's name to a greeting like "Hello! ..." -> "Hello Priya! ...".
const greetByName = (message: string, name: string) => {
  const greeting = /^(Hello|Hi there|Hi)!/;
  return greeting.test(message)
    ? message.replace(greeting, `$1 ${name}!`)
    : `Hi ${name}! ${message}`;
};

interface InterviewerOptions {
  category?: string;
  mode?: InterviewMode;
  candidateName?: string;
  candidateProfile?: string;
}

// Builds the voice assistant for an interview: the round or full-loop persona plus the candidate's name and profile.
export const getInterviewer = ({
  category,
  mode,
  candidateName,
  candidateProfile,
}: InterviewerOptions = {}): CreateAssistantDTO => {
  const style = mode === "full" ? fullInterviewLoop : getInterviewRound(category);
  const name = firstName(candidateName);
  const basePrompt = interviewer.model?.messages?.[0]?.content ?? "";

  const prompt = [
    style && `${style.persona}\n\nFocus: ${style.focus}`,
    name &&
      `The candidate's name is ${name}. Address them by their first name: greet them by name, use it naturally a few times during the conversation (for example when moving to a new topic or thanking them for an answer), and say goodbye using it. Do not use it in every sentence.`,
    candidateProfile &&
      `Background on the candidate from their profile. Use it to personalize follow-up questions; do not read it back to them:\n${candidateProfile}`,
    basePrompt,
  ]
    .filter(Boolean)
    .join("\n\n");

  const firstMessage = style?.firstMessage ?? interviewer.firstMessage ?? "";

  return {
    ...interviewer,
    firstMessage: name ? greetByName(firstMessage, name) : firstMessage,
    // A full loop runs well past Vapi's 10-minute default call limit.
    ...(mode === "full" && { maxDurationSeconds: 60 * 60 }),
    model: {
      ...interviewer.model,
      messages: [{ role: "system", content: prompt }],
    } as CreateAssistantDTO["model"],
  };
};

export const experienceLevels = ["Entry", "Junior", "Mid", "Senior", "Lead"];

const optionalText = (max: number) => z.string().trim().max(max).default("");

// Accepts an empty value or a web address; adds https:// when the protocol is missing.
const optionalUrl = z.preprocess(
  (value) => {
    const text = typeof value === "string" ? value.trim() : "";
    return text && !/^https?:\/\//i.test(text) ? `https://${text}` : text;
  },
  z.union([z.literal(""), z.string().url("Please enter a valid link").max(300)])
);

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  headline: optionalText(120),
  targetRole: optionalText(80),
  experienceLevel: z.union([z.literal(""), z.enum(["Entry", "Junior", "Mid", "Senior", "Lead"])]).default(""),
  yearsOfExperience: z
    .string()
    .trim()
    .regex(/^(\d{1,2}(\.\d)?)?$/, "Years of experience must be a number")
    .default(""),
  phone: optionalText(30),
  location: optionalText(80),
  summary: optionalText(1500),
  skills: z.array(z.string().trim().min(1).max(40)).max(40).default([]),
  experience: z
    .array(
      z.object({
        title: optionalText(80),
        company: optionalText(80),
        start: optionalText(20),
        end: optionalText(20),
        description: optionalText(800),
      })
    )
    .max(10)
    .default([]),
  education: z
    .array(
      z.object({
        degree: optionalText(100),
        school: optionalText(100),
        year: optionalText(20),
      })
    )
    .max(6)
    .default([]),
  links: z
    .object({ linkedin: optionalUrl, github: optionalUrl, portfolio: optionalUrl })
    .default({ linkedin: "", github: "", portfolio: "" }),
  defaultResumeId: optionalText(100),
});

export const questionCounts = [3, 5, 8, 10];

export const documentExtractSchema = z.object({
  isValidDocument: z
    .boolean()
    .describe("True only if the file really is the requested document type"),
  content: z
    .string()
    .describe("Faithful plain-text transcription of the whole document"),
  headline: z
    .string()
    .describe("Short title, e.g. the candidate's current role or the job title"),
  skills: z.array(z.string()).describe("Key skills and technologies mentioned"),
});

// Used when the document text is already known: only metadata, so the AI answers in seconds.
export const documentInsightSchema = z.object({
  isValidDocument: z
    .boolean()
    .describe("True only if the text really is the requested document type"),
  headline: z
    .string()
    .describe("Short title, e.g. the candidate's current role or the job title"),
  skills: z.array(z.string()).describe("Key skills and technologies, most important first"),
});

export const interviewPlanSchema = z.object({
  role: z.string(),
  level: z.string(),
  techstack: z.array(z.string()),
  questions: z.array(z.string()),
});

export const atsCategoryNames = [
  "Formatting & Structure",
  "Keywords & Skills",
  "Experience & Impact",
  "Education & Certifications",
  "Contact & Completeness",
  "Language & Readability",
] as const;

export const atsSchema = z.object({
  overallScore: z.number().min(0).max(100),
  summary: z.string(),
  categories: z.array(
    z.object({
      name: z.enum(atsCategoryNames),
      score: z.number().min(0).max(100),
      summary: z.string(),
      suggestions: z.array(z.string()),
    })
  ),
  matchedKeywords: z.array(z.string()),
  missingKeywords: z.array(z.string()),
});

export const interviewCovers = [
  "/adobe.png",
  "/amazon.png",
  "/facebook.png",
  "/hostinger.png",
  "/pinterest.png",
  "/quora.png",
  "/reddit.png",
  "/skype.png",
  "/spotify.png",
  "/telegram.png",
  "/tiktok.png",
  "/yahoo.png",
];

export const dummyInterviews: Interview[] = [
  {
    id: "1",
    userId: "user1",
    role: "Frontend Developer",
    type: "Technical",
    techstack: ["React", "TypeScript", "Next.js", "Tailwind CSS"],
    level: "Junior",
    questions: ["What is React?"],
    finalized: false,
    createdAt: "2024-03-15T10:00:00Z",
  },
  {
    id: "2",
    userId: "user1",
    role: "Full Stack Developer",
    type: "Mixed",
    techstack: ["Node.js", "Express", "MongoDB", "React"],
    level: "Senior",
    questions: ["What is Node.js?"],
    finalized: false,
    createdAt: "2024-03-14T15:30:00Z",
  },
];
