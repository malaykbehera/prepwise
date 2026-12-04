import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Layers, Mic, ScanSearch, ShieldCheck } from "lucide-react";

import Logo from "@/components/Logo";
import { isAuthenticated } from "@/lib/actions/auth.action";

const highlights = [
  {
    icon: Mic,
    title: "Realistic voice interviews",
    text: "Talk to an AI interviewer that listens, follows up and calls you by name.",
  },
  {
    icon: Layers,
    title: "The full hiring loop",
    text: "Introduction, technical, behavioral and HR rounds in one session.",
  },
  {
    icon: ScanSearch,
    title: "Resume and ATS insights",
    text: "See how your resume scores and exactly what to improve.",
  },
];

// Illustrative preview of the feedback screen, not real user data.
const sampleScores = [
  { name: "Communication", score: 88 },
  { name: "Technical knowledge", score: 81 },
  { name: "Confidence", score: 85 },
];

const AuthLayout = async ({ children }: { children: ReactNode }) => {
  const isUserAuthenticated = await isAuthenticated();
  if (isUserAuthenticated) redirect("/");

  return (
    <div className="auth-layout">
      <section className="auth-brand" aria-label="About PrepWise">
        <Logo size={40} />

        <div className="flex flex-col gap-5">
          <span className="eyebrow">Your AI interview coach</span>
          <h2 className="text-5xl leading-[1.1] font-semibold tracking-tight xl:text-[3.5rem]">
            Walk into your next interview{" "}
            <span className="text-gradient">prepared.</span>
          </h2>
          <p className="max-w-md text-lg text-light-400">
            Practice with an interviewer that adapts to your role, your resume and
            your experience, then get clear feedback on every answer.
          </p>
        </div>

        <ul className="flex list-none flex-col gap-5">
          {highlights.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-4">
              <span className="option-icon shrink-0">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="font-semibold text-white">{title}</span>
                <span className="text-sm text-light-400">{text}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="auth-preview" aria-hidden>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-[0.14em] text-light-400 uppercase">
              Sample feedback
            </span>
            <span className="text-2xl font-semibold text-white">
              85<span className="text-sm text-light-400">/100</span>
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {sampleScores.map(({ name, score }) => (
              <div key={name} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-light-100">{name}</span>
                  <span className="text-light-400">{score}</span>
                </div>
                <div className="profile-meter">
                  <span style={{ width: `${score}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="flex items-center gap-2 text-sm text-light-400">
          <ShieldCheck className="size-4 text-cerulean-300" aria-hidden />
          Private by default. Your resume and answers are visible only to you.
        </p>
      </section>

      <div className="auth-panel">{children}</div>
    </div>
  );
};

export default AuthLayout;
