"use client";

import dayjs from "dayjs";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, FileText, LoaderCircle, Upload } from "lucide-react";

import { errorMessage, uploadResume } from "@/lib/api.client";

interface ResumePickerProps {
  resumes: ResumeSummary[];
  value: string;
  onChange: (resumeId: string) => void;
  label?: string;
  name?: string;
  allowNone?: boolean;
  noneLabel?: string;
}

const ResumePicker = ({
  resumes,
  value,
  onChange,
  label = "Resume",
  name = "resume",
  allowNone = false,
  noneLabel = "Don't personalize with a resume",
}: ResumePickerProps) => {
  const router = useRouter();
  const [items, setItems] = useState(resumes);
  const [uploading, setUploading] = useState(false);

  useEffect(() => setItems(resumes), [resumes]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const { resume, duplicate } = await uploadResume(file);
      setItems((prev) =>
        prev.some((r) => r.id === resume.id) ? prev : [resume, ...prev]
      );
      onChange(resume.id);
      toast.success(
        duplicate
          ? "You've already uploaded this resume, so we selected the saved copy."
          : "Resume uploaded and analyzed."
      );
      router.refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  return (
    <fieldset className="field">
      <legend className="field-label">{label}</legend>

      <div className="flex flex-col gap-2">
        {allowNone && (
          <label className="resume-option">
            <input
              type="radio"
              name={name}
              value=""
              checked={value === ""}
              onChange={() => onChange("")}
              className="sr-only"
            />
            <span className="text-sm text-light-100">{noneLabel}</span>
            {value === "" && (
              <CircleCheck className="ml-auto size-5 text-cerulean-300" aria-hidden />
            )}
          </label>
        )}

        {items.map((resume) => (
          <label key={resume.id} className="resume-option">
            <input
              type="radio"
              name={name}
              value={resume.id}
              checked={value === resume.id}
              onChange={() => onChange(resume.id)}
              className="sr-only"
            />
            <FileText className="size-5 shrink-0 text-cerulean-300" aria-hidden />
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium text-white">
                {resume.fileName}
              </span>
              <span className="truncate text-xs text-light-400">
                {resume.headline} · {dayjs(resume.createdAt).format("MMM D, YYYY")}
              </span>
            </span>
            {value === resume.id && (
              <CircleCheck className="ml-auto size-5 shrink-0 text-cerulean-300" aria-hidden />
            )}
          </label>
        ))}

        {items.length === 0 && !allowNone && (
          <p className="text-sm text-light-400">
            No resumes yet. Upload one to get started.
          </p>
        )}

        <label className="upload-zone" aria-busy={uploading}>
          <input
            type="file"
            accept=".pdf,application/pdf"
            className="sr-only"
            onChange={handleUpload}
            disabled={uploading}
          />
          {uploading ? (
            <LoaderCircle className="size-5 animate-spin text-cerulean-300" aria-hidden />
          ) : (
            <Upload className="size-5 text-cerulean-300" aria-hidden />
          )}
          <span>
            {uploading
              ? "Reading your resume…"
              : "Upload a new resume (PDF, max 2MB)"}
          </span>
        </label>
      </div>
    </fieldset>
  );
};

export default ResumePicker;
