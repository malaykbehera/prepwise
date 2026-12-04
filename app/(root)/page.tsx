import Link from "next/link";
import { redirect } from "next/navigation";
import Image from "next/image";

import {
  ArrowRight,
  Briefcase,
  FileText,
  HandCoins,
  Layers,
  ScanSearch,
  Sparkles,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import InterviewCard from "@/components/InterviewCard";

import { getCurrentUser } from "@/lib/actions/auth.action";
import {
  getFeedbackPreviewsByUserId,
  getInterviewsByUserId,
  getLatestInterviews,
} from "@/lib/interview.server";
import { firstName, profileCompleteness } from "@/lib/profile";

const features = [
  {
    href: "/interview?mode=full",
    title: "Full Interview Loop",
    description: "Introduction, technical, behavioral, scenario and HR in one session.",
    icon: Layers,
  },
  {
    href: "/interview?mode=resume",
    title: "Resume-Based Interview",
    description: "Questions built from your own projects and experience.",
    icon: FileText,
  },
  {
    href: "/interview?mode=resume-jd",
    title: "Job Description Match",
    description: "Practice for a specific job using your resume and the job post.",
    icon: Briefcase,
  },
  {
    href: "/interview?mode=hr",
    title: "HR & Negotiation Rounds",
    description: "Rehearse HR, salary negotiation, scenario and behavioral rounds.",
    icon: HandCoins,
  },
  {
    href: "/ats",
    title: "ATS Resume Tracker",
    description: "Score your resume by category and get targeted suggestions.",
    icon: ScanSearch,
  },
  {
    href: "/profile",
    title: "Your Profile",
    description: "Add your skills and experience so every interview fits you.",
    icon: UserRound,
  },
];

async function Home() {
  const user = await getCurrentUser();

  if (!user) redirect("/sign-in");

  const [userInterviews, allInterview, feedbackByInterview] = await Promise.all([
    getInterviewsByUserId(user.id),
    getLatestInterviews({ userId: user.id }),
    getFeedbackPreviewsByUserId(user.id),
  ]);

  const hasPastInterviews = userInterviews.length > 0;
  const hasUpcomingInterviews = allInterview.length > 0;

  return (
    <>
      <section className="card-cta">
        <div className="flex flex-col gap-6 max-w-xl py-6">
          <span className="eyebrow flex items-center gap-2">
            <Sparkles className="size-4" aria-hidden />
            {user.name ? `Welcome back, ${firstName(user.name)}` : "AI mock interviews"}
          </span>
          <h1 className="text-4xl font-bold leading-tight max-sm:text-3xl">
            Get Interview-Ready with AI-Powered Practice &{" "}
            <span className="text-gradient">Feedback</span>
          </h1>
          <p className="text-lg">
            Practice real interview questions & get instant feedback
          </p>

          <div className="flex flex-wrap gap-3">
            <Button asChild className="btn-primary max-sm:w-full min-h-12 px-7">
              <Link href="/interview?mode=full">
                Start Full Interview
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild className="btn-secondary max-sm:w-full min-h-12 px-7">
              <Link href="/ats">Check ATS Score</Link>
            </Button>
          </div>
        </div>

        <Image
          src="/robot.png"
          alt=""
          width={400}
          height={400}
          className="max-sm:hidden relative drop-shadow-[0_0_40px_rgba(0,123,167,0.35)]"
        />
      </section>

      {profileCompleteness(user) < 50 && (
        <Link href="/profile" className="profile-nudge">
          <span className="option-icon shrink-0">
            <UserRound className="size-5" aria-hidden />
          </span>
          <span className="flex flex-col">
            <span className="font-semibold text-white">Complete your profile</span>
            <span className="text-sm text-light-400">
              Add your skills and experience so interviewers can tailor questions to you.
            </span>
          </span>
          <ArrowRight className="ml-auto size-5 shrink-0 text-cerulean-300" aria-hidden />
        </Link>
      )}

      <section aria-labelledby="features-title" className="flex flex-col gap-6">
        <h2 id="features-title">Practice your way</h2>
        <ul className="feature-grid">
          {features.map(({ href, title, description, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="feature-card">
                <span className="option-icon">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="option-title">{title}</span>
                <span className="option-description">{description}</span>
                <span className="feature-link">
                  Get started <ArrowRight className="size-4" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-6">
        <h2>Your Interviews</h2>

        <div className="interviews-section">
          {hasPastInterviews ? (
            userInterviews.map((interview) => (
              <InterviewCard
                key={interview.id}
                userId={user.id}
                interviewId={interview.id}
                role={interview.role}
                type={interview.type}
                techstack={interview.techstack}
                createdAt={interview.createdAt}
                feedback={feedbackByInterview[interview.id]}
              />
            ))
          ) : (
            <p>You haven&apos;t taken any interviews yet</p>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2>Take Interviews</h2>

        <div className="interviews-section">
          {hasUpcomingInterviews ? (
            allInterview.map((interview) => (
              <InterviewCard
                key={interview.id}
                userId={user.id}
                interviewId={interview.id}
                role={interview.role}
                type={interview.type}
                techstack={interview.techstack}
                createdAt={interview.createdAt}
                feedback={feedbackByInterview[interview.id]}
              />
            ))
          ) : (
            <p>There are no interviews available</p>
          )}
        </div>
      </section>
    </>
  );
}

export default Home;
