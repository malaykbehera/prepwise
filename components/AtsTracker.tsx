"use client";

import dayjs from "dayjs";
import { toast } from "sonner";
import { useRef, useState } from "react";
import { History, LoaderCircle, ScanSearch } from "lucide-react";

import ResumePicker from "@/components/ResumePicker";
import JobDescriptionInput from "@/components/JobDescriptionInput";
import { ScoreBar, ScoreRing, scoreTone } from "@/components/Score";
import { Button } from "@/components/ui/button";
import { errorMessage, postForm } from "@/lib/api.client";
import { cn } from "@/lib/utils";

const AtsReportView = ({ report }: { report: AtsReport }) => (
  <div className="flex flex-col gap-8">
    <div className="flex items-center gap-6 max-sm:flex-col max-sm:text-center">
      <ScoreRing score={report.overallScore} label="ATS score" />
      <div className="flex flex-col gap-2">
        <span className="eyebrow">{report.resumeName}</span>
        <h2>{scoreTone(report.overallScore).label} ATS match</h2>
        <p>{report.summary}</p>
        <p className="text-xs !text-light-400">
          {report.hasJobDescription
            ? "Compared against your job description"
            : "General ATS check"}{" "}
          · {dayjs(report.createdAt).format("MMM D, YYYY h:mm A")}
        </p>
      </div>
    </div>

    <div className="grid gap-4 md:grid-cols-2">
      <div className="flex flex-col gap-3">
        <h3 className="text-base">Keywords found</h3>
        <div className="flex flex-wrap gap-2">
          {report.matchedKeywords.length ? (
            report.matchedKeywords.map((k) => (
              <span key={k} className="chip chip-match">{k}</span>
            ))
          ) : (
            <p className="text-sm !text-light-400">None detected.</p>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <h3 className="text-base">Missing keywords</h3>
        <div className="flex flex-wrap gap-2">
          {report.missingKeywords.length ? (
            report.missingKeywords.map((k) => (
              <span key={k} className="chip chip-missing">{k}</span>
            ))
          ) : (
            <p className="text-sm !text-light-400">Nothing important missing.</p>
          )}
        </div>
      </div>
    </div>

    <div className="flex flex-col gap-4">
      <h3 className="text-xl">Category breakdown</h3>
      <div className="grid gap-4 md:grid-cols-2">
        {report.categories.map((category) => (
          <article key={category.name} className="category-card">
            <div className="flex items-baseline justify-between gap-4">
              <h4 className="font-semibold text-white">{category.name}</h4>
              <span
                className="text-lg font-bold"
                style={{ color: scoreTone(category.score).color }}
              >
                {category.score}
                <span className="text-xs font-normal text-light-400">/100</span>
              </span>
            </div>
            <ScoreBar score={category.score} label={`${category.name} score`} />
            <p className="text-sm">{category.summary}</p>
            {category.suggestions.length > 0 && (
              <ul className="flex flex-col gap-1.5 text-sm">
                {category.suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </div>
  </div>
);

interface AtsTrackerProps {
  resumes: ResumeSummary[];
  reports: AtsReport[];
}

const AtsTracker = ({ resumes, reports }: AtsTrackerProps) => {
  const resultRef = useRef<HTMLElement>(null);
  const [resumeId, setResumeId] = useState(resumes[0]?.id ?? "");
  const [jobDescription, setJobDescription] = useState("");
  const [jobDescriptionFile, setJobDescriptionFile] = useState<File | null>(null);
  const [history, setHistory] = useState(reports);
  const [activeId, setActiveId] = useState(reports[0]?.id ?? "");
  const [analyzing, setAnalyzing] = useState(false);

  const activeReport = history.find((r) => r.id === activeId);

  const handleAnalyze = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!resumeId) return toast.error("Please select or upload a resume.");

    const formData = new FormData();
    formData.set("resumeId", resumeId);
    formData.set("jobDescription", jobDescription);
    if (jobDescriptionFile) formData.set("jobDescriptionFile", jobDescriptionFile);

    setAnalyzing(true);
    try {
      const { report } = await postForm<{ report: AtsReport }>(
        "/api/ats/analyze",
        formData
      );
      setHistory((prev) => [report, ...prev]);
      setActiveId(report.id);
      toast.success("ATS analysis complete.");
      resultRef.current?.focus();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="flex flex-col gap-10">
      <header className="page-header">
        <span className="eyebrow">ATS tracker</span>
        <h1 className="page-title">See how your resume scores with an ATS</h1>
        <p className="max-w-2xl">
          Get an overall score, a score for each category and specific
          suggestions. Add a job description to check keyword match for a role.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <form onSubmit={handleAnalyze} className="panel" aria-busy={analyzing}>
            <h2 className="panel-title">Analyze a resume</h2>
            <ResumePicker resumes={resumes} value={resumeId} onChange={setResumeId} />
            <JobDescriptionInput
              text={jobDescription}
              onTextChange={setJobDescription}
              file={jobDescriptionFile}
              onFileChange={setJobDescriptionFile}
              optional
            />
            <Button type="submit" className="btn-primary !w-full min-h-12" disabled={analyzing}>
              {analyzing ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden />
                  Analyzing…
                </>
              ) : (
                <>
                  <ScanSearch aria-hidden />
                  Check ATS score
                </>
              )}
            </Button>
          </form>

          {history.length > 0 && (
            <nav aria-label="Previous ATS reports" className="panel !gap-3">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <History className="size-4 text-cerulean-300" aria-hidden />
                Recent reports
              </h2>
              <ul className="flex list-none flex-col gap-2">
                {history.slice(0, 8).map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => setActiveId(r.id)}
                      aria-pressed={r.id === activeId}
                      className={cn("history-item", r.id === activeId && "history-item-active")}
                    >
                      <span className="flex min-w-0 flex-col text-left">
                        <span className="truncate text-sm text-white">{r.resumeName}</span>
                        <span className="text-xs text-light-400">
                          {dayjs(r.createdAt).format("MMM D, YYYY")}
                          {r.hasJobDescription && " · with JD"}
                        </span>
                      </span>
                      <span
                        className="text-sm font-bold"
                        style={{ color: scoreTone(r.overallScore).color }}
                      >
                        {r.overallScore}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        <section
          ref={resultRef}
          tabIndex={-1}
          aria-live="polite"
          aria-label="ATS report"
          className="panel min-h-96 outline-none"
        >
          {analyzing ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center">
              <LoaderCircle className="size-10 animate-spin text-cerulean-300" aria-hidden />
              <p>Scanning your resume like an ATS would…</p>
            </div>
          ) : activeReport ? (
            <AtsReportView report={activeReport} />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center">
              <span className="option-icon size-14">
                <ScanSearch className="size-7" aria-hidden />
              </span>
              <h2 className="text-xl">No report yet</h2>
              <p className="max-w-sm text-sm">
                Pick a resume and run a check. Your score and suggestions will
                appear here.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AtsTracker;
