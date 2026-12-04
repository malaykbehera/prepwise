"use client"
import React, { useRef, useState } from 'react'
import dayjs from 'dayjs';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { FileText, LoaderCircle, Plus, ScanSearch, Trash2, Upload } from 'lucide-react';
import { deleteResume } from '@/lib/actions/resume.action';
import { errorMessage, uploadResume } from '@/lib/api.client';
interface ResumemodalProps {
    userId: string;
    resumes?: ResumeSummary[];
}


const Resumemodal: React.FC<ResumemodalProps> = ({ resumes = [] }) => {
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);
    const [open, setOpen] = useState(false);
    const [resume, setResume] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const uploadresumetodatabase = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!resume) {
            toast.error("Please select a resume file to upload.");
            return;
        }

        setUploading(true);
        try {
            const { duplicate } = await uploadResume(resume);
            toast.success(
                duplicate
                    ? "You've already uploaded this resume, so we kept the saved copy."
                    : "Resume uploaded and analyzed."
            );
            setResume(null);
            if (inputRef.current) inputRef.current.value = "";
            router.refresh();
        } catch (error) {
            console.error("Error:", error);
            toast.error(errorMessage(error));
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (resumeId: string) => {
        setDeletingId(resumeId);
        const result = await deleteResume(resumeId);
        setDeletingId(null);

        if (result.success) {
            toast.success("Resume removed.");
            router.refresh();
        } else {
            toast.error(result.message);
        }
    };

    return (
        <div>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button className="btn-primary max-sm:w-full">
                        <Plus aria-hidden />
                        Add Resume
                    </Button>
                </DialogTrigger>
                <DialogContent className="modal">
                    <DialogHeader>
                        <DialogTitle className="text-xl text-white">Upload your Resume</DialogTitle>
                        <DialogDescription>
                            Upload your resume in PDF format. Make sure it is less than 2MB.
                        </DialogDescription>
                    </DialogHeader>

                    <form className="flex flex-col gap-4" onSubmit={uploadresumetodatabase} aria-busy={uploading}>
                        <label className="upload-zone">
                            <Upload className="size-5 text-cerulean-300" aria-hidden />
                            <span className="truncate">{resume ? resume.name : "Select Resume (PDF)"}</span>
                            <input
                                ref={inputRef}
                                type="file"
                                accept=".pdf,application/pdf"
                                className="sr-only"
                                name="resume"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        setResume(file);
                                    }
                                }
                                }
                            />
                        </label>

                        <Button type="submit" className="btn-primary !w-full" disabled={uploading}>
                            {uploading ? (
                                <>
                                    <LoaderCircle className="animate-spin" aria-hidden />
                                    Uploading & analyzing…
                                </>
                            ) : "Upload"}
                        </Button>
                    </form>

                    {resumes.length > 0 && (
                        <div className="flex flex-col gap-2">
                            <h3 className="text-sm font-semibold text-light-100">Your resumes</h3>
                            <ul className="flex max-h-48 list-none flex-col gap-2 overflow-y-auto">
                                {resumes.map((r) => (
                                    <li key={r.id} className="resume-option">
                                        <FileText className="size-5 shrink-0 text-cerulean-300" aria-hidden />
                                        <span className="flex min-w-0 flex-col">
                                            <span className="truncate text-sm text-white">{r.fileName}</span>
                                            <span className="text-xs text-light-400">
                                                {dayjs(r.createdAt).format("MMM D, YYYY")}
                                            </span>
                                        </span>
                                        <button
                                            type="button"
                                            className="icon-button ml-auto"
                                            onClick={() => handleDelete(r.id)}
                                            disabled={deletingId === r.id}
                                            aria-label={`Delete ${r.fileName}`}
                                        >
                                            {deletingId === r.id ? (
                                                <LoaderCircle className="size-4 animate-spin" aria-hidden />
                                            ) : (
                                                <Trash2 className="size-4" aria-hidden />
                                            )}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="flex items-center gap-3 text-xs text-light-400">
                        <span className="h-px flex-1 bg-white/10" />
                        or
                        <span className="h-px flex-1 bg-white/10" />
                    </div>

                    <Link
                        href="/ats"
                        onClick={() => setOpen(false)}
                        className="ats-link"
                    >
                        <ScanSearch className="size-5 shrink-0" aria-hidden />
                        <span className="flex flex-col">
                            <span className="font-semibold">Check your ATS score</span>
                            <span className="text-xs text-light-400">
                                Get a score per category with suggestions to improve.
                            </span>
                        </span>
                    </Link>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default Resumemodal
