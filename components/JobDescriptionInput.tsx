"use client";

import { useId } from "react";
import { toast } from "sonner";
import { FileText, Upload, X } from "lucide-react";

import { MAX_UPLOAD_BYTES } from "@/lib/api.client";

interface JobDescriptionInputProps {
  text: string;
  onTextChange: (text: string) => void;
  file: File | null;
  onFileChange: (file: File | null) => void;
  optional?: boolean;
}

const JobDescriptionInput = ({
  text,
  onTextChange,
  file,
  onFileChange,
  optional = false,
}: JobDescriptionInputProps) => {
  const id = useId();

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    e.target.value = "";
    if (!selected) return;

    if (selected.size > MAX_UPLOAD_BYTES) {
      toast.error("That file is too large. Please upload a file under 2MB.");
      return;
    }
    onFileChange(selected);
  };

  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        Job description{" "}
        {optional && <span className="font-normal text-light-400">(optional)</span>}
      </label>

      <textarea
        id={id}
        rows={6}
        className="textarea"
        placeholder={
          file ? "Using the uploaded file" : "Paste the job description here…"
        }
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        disabled={Boolean(file)}
        aria-describedby={`${id}-hint`}
      />

      <div className="flex flex-wrap items-center gap-3">
        {file ? (
          <span className="chip chip-neutral">
            <FileText className="size-4" aria-hidden />
            <span className="max-w-56 truncate">{file.name}</span>
            <button
              type="button"
              onClick={() => onFileChange(null)}
              className="icon-button"
              aria-label="Remove job description file"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </span>
        ) : (
          <label className="btn-ghost">
            <input
              type="file"
              accept=".pdf,.txt,application/pdf,text/plain"
              className="sr-only"
              onChange={handleFile}
            />
            <Upload className="size-4" aria-hidden />
            Upload file
          </label>
        )}
        <span id={`${id}-hint`} className="text-xs text-light-400">
          Paste the text or upload a PDF or TXT file.
        </span>
      </div>
    </div>
  );
};

export default JobDescriptionInput;
