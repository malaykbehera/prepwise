"use client";

import { toast } from "sonner";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  Compass,
  FileText,
  HandCoins,
  HeartHandshake,
  Lightbulb,
  LoaderCircle,
  LucideIcon,
  Layers,
  MessagesSquare,
  Shuffle,
  Users,
} from "lucide-react";

import Agent from "@/components/Agent";
import ResumePicker from "@/components/ResumePicker";
import JobDescriptionInput from "@/components/JobDescriptionInput";
import { Button } from "@/components/ui/button";
import { errorMessage, postForm } from "@/lib/api.client";
import {
  experienceLevels,
  fullInterviewLengths,
  fullInterviewLoop,
  fullInterviewStages,
  getInterviewRound,
  InterviewRoundId,
  interviewRounds,
  questionCounts,
} from "@/constants";

type Selection = "full" | "quick" | "resume" | "resume-jd" | InterviewRoundId;

const modes: {
  id: Selection;
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    id: "quick",
    title: "Quick Interview",
    description:
      "Tell the voice assistant your role and stack and it builds a fresh interview for you.",
    icon: Shuffle,
  },
  {
    id: "resume",
    title: "Resume-Based",
    description:
      "We analyze your resume and ask about your real projects, skills and achievements.",
    icon: FileText,
  },
  {
    id: "resume-jd",
    title: "Resume + Job Description",
    description:
      "Match your resume against a job post and practice for that exact role.",
    icon: Briefcase,
  },
];

const roundIcons: Record<InterviewRoundId, LucideIcon> = {
  hr: Users,
  "salary-negotiation": HandCoins,
  scenario: Lightbulb,
  behavioral: MessagesSquare,
  leadership: Compass,
  "culture-fit": HeartHandshake,
};

const isSelection = (value?: string): value is Selection =>
  value === "full" ||
  modes.some((mode) => mode.id === value) ||
  Boolean(getInterviewRound(value));

interface OptionCardProps {
  value: Selection;
  title: string;
  description: string;
  icon: LucideIcon;
  checked: boolean;
  onSelect: (value: Selection) => void;
  featured?: boolean;
  children?: React.ReactNode;
}

const OptionCard = ({
  value,
  title,
  description,
  icon: Icon,
  checked,
  onSelect,
  featured = false,
  children,
}: OptionCardProps) => (
  <label className={featured ? "option-card option-card-featured" : "option-card"}>
    <input
      type="radio"
      name="interview-option"
      value={value}
      checked={checked}
      onChange={() => onSelect(value)}
      className="sr-only"
    />
    <span className="option-icon">
      <Icon className="size-5" aria-hidden />
    </span>
    <span className="option-title">{title}</span>
    <span className="option-description">{description}</span>
    {children}
  </label>
);

interface InterviewSetupProps {
  userName: string;
  userId?: string;
  resumes: ResumeSummary[];
  initialSelection?: string;
  profile?: {
    targetRole?: string;
    experienceLevel?: string;
    defaultResumeId?: string;
  };
}

const InterviewSetup = ({
  userName,
  userId,
  resumes,
  initialSelection,
  profile = {},
}: InterviewSetupProps) => {
  const router = useRouter();
  const defaultResumeId = resumes.some((r) => r.id === profile.defaultResumeId)
    ? profile.defaultResumeId!
    : "";

  const [selection, setSelection] = useState<Selection>(
    isSelection(initialSelection) ? initialSelection : "full"
  );
  const [resumeId, setResumeId] = useState(defaultResumeId || resumes[0]?.id || "");
  const [roundResumeId, setRoundResumeId] = useState(defaultResumeId);
  const [jobDescription, setJobDescription] = useState("");
  const [jobDescriptionFile, setJobDescriptionFile] = useState<File | null>(null);
  const [role, setRole] = useState(profile.targetRole ?? "");
  const [level, setLevel] = useState(
    experienceLevels.includes(profile.experienceLevel ?? "") ? profile.experienceLevel! : "Mid"
  );
  const [amount, setAmount] = useState(5);
  const [length, setLength] = useState("standard");
  const [submitting, setSubmitting] = useState(false);

  const isFull = selection === "full";
  const round = getInterviewRound(selection);
  const mode = modes.find((m) => m.id === selection);
  const selectedTitle = isFull ? fullInterviewLoop.title : (round?.title ?? mode?.title ?? "");
  const asksForRole = isFull || Boolean(round);

  const handleStart = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData();
    formData.set("amount", String(amount));

    if (isFull) {
      if (!role.trim()) return toast.error("Please enter the role you're preparing for.");
      formData.set("mode", "full");
      formData.set("role", role.trim());
      formData.set("level", level);
      formData.set("length", length);
      formData.set("resumeId", roundResumeId);
    } else if (round) {
      if (!role.trim()) return toast.error("Please enter the role you're preparing for.");
      formData.set("mode", "round");
      formData.set("category", round.id);
      formData.set("role", role.trim());
      formData.set("level", level);
      formData.set("resumeId", roundResumeId);
    } else {
      if (!resumeId) return toast.error("Please select or upload a resume.");
      formData.set("mode", selection);
      formData.set("resumeId", resumeId);

      if (selection === "resume-jd") {
        if (!jobDescription.trim() && !jobDescriptionFile)
          return toast.error("Please paste or upload the job description.");
        formData.set("jobDescription", jobDescription);
        if (jobDescriptionFile) formData.set("jobDescriptionFile", jobDescriptionFile);
      }
    }

    setSubmitting(true);
    try {
      const { interviewId } = await postForm<{ interviewId: string }>(
        "/api/interviews/create",
        formData
      );
      toast.success("Your interview is ready.");
      router.push(`/interview/${interviewId}`);
    } catch (error) {
      toast.error(errorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-10">
      <header className="page-header">
        <span className="eyebrow">New interview</span>
        <h1 className="page-title">Choose how you want to practice</h1>
        <p className="max-w-2xl">
          Run a full interview loop from introduction to HR, tailor one to your
          resume or a real job post, or rehearse a single round.
        </p>
      </header>

      <fieldset className="flex flex-col gap-4" disabled={submitting}>
        <legend className="section-title">Interview mode</legend>
        <div className="option-grid">
          <OptionCard
            value="full"
            title={fullInterviewLoop.title}
            description={fullInterviewLoop.description}
            icon={Layers}
            checked={isFull}
            onSelect={setSelection}
            featured
          >
            <span className="chip chip-match absolute top-5 right-5 max-sm:hidden">
              Recommended
            </span>
            <ol className="stage-track mt-1" aria-label="Stages">
              {fullInterviewStages.map((stage, i) => (
                <li key={stage.id} className="stage-pill">
                  <span className="stage-index">{i + 1}</span>
                  {stage.title}
                </li>
              ))}
            </ol>
          </OptionCard>
          {modes.map((m) => (
            <OptionCard
              key={m.id}
              value={m.id}
              title={m.title}
              description={m.description}
              icon={m.icon}
              checked={selection === m.id}
              onSelect={setSelection}
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4" disabled={submitting}>
        <legend className="section-title">Specialized voice rounds</legend>
        <p className="-mt-2 text-sm text-light-400">
          The interviewer adapts its persona and questions to the round you pick.
        </p>
        <div className="option-grid">
          {interviewRounds.map((r) => (
            <OptionCard
              key={r.id}
              value={r.id}
              title={r.title}
              description={r.description}
              icon={roundIcons[r.id]}
              checked={selection === r.id}
              onSelect={setSelection}
            />
          ))}
        </div>
      </fieldset>

      <section aria-labelledby="setup-title" className="panel">
        <div className="flex flex-col gap-1">
          <span className="eyebrow">Selected</span>
          <h2 id="setup-title" className="panel-title">
            {selectedTitle}
          </h2>
        </div>

        {selection === "quick" ? (
          <div className="flex flex-col gap-8">
            <p className="text-sm text-light-400">
              Press Call and answer the assistant&apos;s questions about the role,
              level and tech stack. Your interview will appear on the dashboard.
            </p>
            <Agent userName={userName} userId={userId} type="generate" />
          </div>
        ) : (
          <form onSubmit={handleStart} className="flex flex-col gap-6" aria-busy={submitting}>
            {asksForRole && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="field">
                  <label htmlFor="round-role" className="field-label">
                    Target role
                  </label>
                  <input
                    id="round-role"
                    className="text-input"
                    placeholder="e.g. Product Manager"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="round-level" className="field-label">
                    Experience level
                  </label>
                  <select
                    id="round-level"
                    className="select"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                  >
                    {experienceLevels.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <ResumePicker
              resumes={resumes}
              value={asksForRole ? roundResumeId : resumeId}
              onChange={asksForRole ? setRoundResumeId : setResumeId}
              label={asksForRole ? "Personalize with your resume (optional)" : "Resume"}
              allowNone={asksForRole}
            />

            {selection === "resume-jd" && (
              <JobDescriptionInput
                text={jobDescription}
                onTextChange={setJobDescription}
                file={jobDescriptionFile}
                onFileChange={setJobDescriptionFile}
              />
            )}

            {isFull ? (
              <fieldset className="field">
                <legend className="field-label">Session length</legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  {fullInterviewLengths.map((option) => {
                    const total = Object.values(option.counts).reduce((a, b) => a + b, 0);
                    return (
                      <label key={option.id} className="option-card !gap-1 !p-4">
                        <input
                          type="radio"
                          name="length"
                          value={option.id}
                          checked={length === option.id}
                          onChange={() => setLength(option.id)}
                          className="sr-only"
                        />
                        <span className="option-title">{option.label}</span>
                        <span className="option-description">
                          {total} questions · about {option.minutes} min
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ) : (
            <div className="field max-w-xs">
              <label htmlFor="question-count" className="field-label">
                Number of questions
              </label>
              <select
                id="question-count"
                className="select"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
              >
                {questionCounts.map((count) => (
                  <option key={count} value={count}>
                    {count} questions
                  </option>
                ))}
              </select>
            </div>
            )}

            <Button type="submit" className="btn-primary min-h-12 px-7" disabled={submitting}>
              {submitting ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden />
                  Preparing your questions…
                </>
              ) : (
                <>
                  Generate interview
                  <ArrowRight aria-hidden />
                </>
              )}
            </Button>
          </form>
        )}
      </section>
    </div>
  );
};

export default InterviewSetup;
