"use client";

import { toast } from "sonner";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  GraduationCap,
  Link2,
  LoaderCircle,
  Mail,
  Plus,
  Save,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import ResumePicker from "@/components/ResumePicker";
import { Button } from "@/components/ui/button";
import { experienceLevels } from "@/constants";
import { updateProfile } from "@/lib/actions/profile.action";
import { profileCompleteness } from "@/lib/profile";

const emptyExperience: ExperienceEntry = {
  title: "",
  company: "",
  start: "",
  end: "",
  description: "",
};
const emptyEducation: EducationEntry = { degree: "", school: "", year: "" };

const toDetails = (user: User): ProfileDetails => ({
  name: user.name ?? "",
  headline: user.headline ?? "",
  targetRole: user.targetRole ?? "",
  experienceLevel: user.experienceLevel ?? "",
  yearsOfExperience: user.yearsOfExperience ?? "",
  phone: user.phone ?? "",
  location: user.location ?? "",
  summary: user.summary ?? "",
  skills: user.skills ?? [],
  experience: user.experience ?? [],
  education: user.education ?? [],
  links: {
    linkedin: user.links?.linkedin ?? "",
    github: user.links?.github ?? "",
    portfolio: user.links?.portfolio ?? "",
  },
  defaultResumeId: user.defaultResumeId ?? "",
});

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}

const TextField = ({ id, label, value, onChange, ...rest }: TextFieldProps) => (
  <div className="field">
    <label htmlFor={id} className="field-label">
      {label}
    </label>
    <input
      id={id}
      className="text-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      {...rest}
    />
  </div>
);

interface ProfileFormProps {
  user: User;
  resumes: ResumeSummary[];
}

const ProfileForm = ({ user, resumes }: ProfileFormProps) => {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileDetails>(() => toDetails(user));
  const [skillDraft, setSkillDraft] = useState("");
  const [saving, setSaving] = useState(false);

  const completeness = profileCompleteness(profile);

  const set = <K extends keyof ProfileDetails>(key: K, value: ProfileDetails[K]) =>
    setProfile((prev) => ({ ...prev, [key]: value }));

  const addSkills = (raw: string) => {
    const incoming = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!incoming.length) return;

    setProfile((prev) => {
      const existing = new Set(prev.skills.map((s) => s.toLowerCase()));
      const fresh = incoming.filter((s) => !existing.has(s.toLowerCase()));
      return { ...prev, skills: [...prev.skills, ...fresh].slice(0, 40) };
    });
    setSkillDraft("");
  };

  const updateExperience = (index: number, patch: Partial<ExperienceEntry>) =>
    set(
      "experience",
      profile.experience.map((e, i) => (i === index ? { ...e, ...patch } : e))
    );

  const updateEducation = (index: number, patch: Partial<EducationEntry>) =>
    set(
      "education",
      profile.education.map((e, i) => (i === index ? { ...e, ...patch } : e))
    );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Keep a skill that was typed but not yet added.
    const pending = skillDraft.trim();
    const payload = pending
      ? { ...profile, skills: [...profile.skills, ...pending.split(",").map((s) => s.trim()).filter(Boolean)] }
      : profile;

    setSaving(true);
    const result = await updateProfile(payload);
    setSaving(false);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    if (pending) {
      setProfile(payload);
      setSkillDraft("");
    }
    toast.success(result.message);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8" aria-busy={saving}>
      <header className="page-header">
        <span className="eyebrow">Your profile</span>
        <h1 className="page-title">Tell your interviewer about you</h1>
        <p className="max-w-2xl">
          Your interviewer uses these details to address you by name and ask
          questions that fit your background. Only you can see them.
        </p>
      </header>

      <section className="panel profile-hero" aria-label="Account">
        <div className="flex items-center gap-5 max-sm:flex-col max-sm:items-start">
          <span className="profile-avatar" aria-hidden>
            {initials(profile.name || user.name)}
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="truncate text-2xl">{profile.name || user.name}</h2>
            <p className="flex items-center gap-2 text-sm text-light-400">
              <Mail className="size-4 shrink-0" aria-hidden />
              <span className="truncate">{user.email}</span>
            </p>
            {profile.headline && (
              <p className="text-sm text-light-100">{profile.headline}</p>
            )}
          </div>
        </div>

        <div className="flex min-w-56 flex-col gap-2 max-sm:w-full">
          <div className="flex items-center justify-between text-sm">
            <span className="text-light-400">Profile completeness</span>
            <span className="font-semibold text-white">{completeness}%</span>
          </div>
          <div
            className="profile-meter"
            role="progressbar"
            aria-valuenow={completeness}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Profile completeness"
          >
            <span style={{ width: `${completeness}%` }} />
          </div>
        </div>
      </section>

      <fieldset className="panel" disabled={saving}>
        <legend className="sr-only">Basic details</legend>
        <h2 className="panel-title flex items-center gap-2">
          <UserRound className="size-5 text-cerulean-300" aria-hidden />
          Basic details
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="name"
            label="Full name"
            value={profile.name}
            onChange={(v) => set("name", v)}
            autoComplete="name"
            required
          />
          <div className="field">
            <label htmlFor="email" className="field-label">
              Email
            </label>
            <input
              id="email"
              className="text-input"
              value={user.email}
              readOnly
              aria-describedby="email-hint"
            />
            <span id="email-hint" className="text-xs text-light-400">
              Your sign-in email can&apos;t be changed here.
            </span>
          </div>
          <TextField
            id="headline"
            label="Headline"
            value={profile.headline}
            onChange={(v) => set("headline", v)}
            placeholder="e.g. Frontend Engineer at Acme"
          />
          <TextField
            id="target-role"
            label="Target role"
            value={profile.targetRole}
            onChange={(v) => set("targetRole", v)}
            placeholder="e.g. Senior React Developer"
          />
          <div className="field">
            <label htmlFor="level" className="field-label">
              Experience level
            </label>
            <select
              id="level"
              className="select"
              value={profile.experienceLevel}
              onChange={(e) => set("experienceLevel", e.target.value)}
            >
              <option value="">Not set</option>
              {experienceLevels.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <TextField
            id="years"
            label="Years of experience"
            value={profile.yearsOfExperience}
            onChange={(v) => set("yearsOfExperience", v)}
            placeholder="e.g. 3"
            type="text"
          />
          <TextField
            id="phone"
            label="Phone"
            value={profile.phone}
            onChange={(v) => set("phone", v)}
            type="tel"
            autoComplete="tel"
          />
          <TextField
            id="location"
            label="Location"
            value={profile.location}
            onChange={(v) => set("location", v)}
            placeholder="e.g. Bengaluru, India"
          />
        </div>

        <div className="field">
          <label htmlFor="summary" className="field-label">
            Professional summary
          </label>
          <textarea
            id="summary"
            className="textarea"
            rows={4}
            value={profile.summary}
            onChange={(e) => set("summary", e.target.value)}
            placeholder="A few lines about what you do, what you're good at and what you're looking for."
          />
        </div>
      </fieldset>

      <fieldset className="panel" disabled={saving}>
        <legend className="sr-only">Skills</legend>
        <h2 className="panel-title flex items-center gap-2">
          <Sparkles className="size-5 text-cerulean-300" aria-hidden />
          Skills
        </h2>

        <div className="field">
          <label htmlFor="skill-input" className="field-label">
            Add skills
          </label>
          <div className="flex gap-2">
            <input
              id="skill-input"
              className="text-input"
              value={skillDraft}
              onChange={(e) => setSkillDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addSkills(skillDraft);
                }
              }}
              placeholder="Type a skill and press Enter, e.g. React, SQL"
            />
            <Button
              type="button"
              className="btn-secondary min-h-12"
              onClick={() => addSkills(skillDraft)}
            >
              <Plus aria-hidden />
              Add
            </Button>
          </div>
        </div>

        {profile.skills.length > 0 ? (
          <ul className="flex list-none flex-wrap gap-2" aria-label="Your skills">
            {profile.skills.map((skill) => (
              <li key={skill} className="chip chip-match">
                {skill}
                <button
                  type="button"
                  className="-mr-1 rounded-full p-0.5 hover:bg-white/10"
                  onClick={() =>
                    set("skills", profile.skills.filter((s) => s !== skill))
                  }
                  aria-label={`Remove ${skill}`}
                >
                  <X className="size-3" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-light-400">No skills added yet.</p>
        )}
      </fieldset>

      <fieldset className="panel" disabled={saving}>
        <legend className="sr-only">Work experience</legend>
        <div className="flex items-center justify-between gap-4">
          <h2 className="panel-title flex items-center gap-2">
            <Briefcase className="size-5 text-cerulean-300" aria-hidden />
            Work experience
          </h2>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => set("experience", [...profile.experience, { ...emptyExperience }])}
            disabled={profile.experience.length >= 10}
          >
            <Plus className="size-4" aria-hidden />
            Add role
          </button>
        </div>

        {profile.experience.length === 0 && (
          <p className="text-sm text-light-400">
            Add your recent roles so technical and behavioral questions can build on them.
          </p>
        )}

        {profile.experience.map((entry, i) => (
          <div key={i} className="profile-entry">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id={`exp-title-${i}`}
                label="Job title"
                value={entry.title}
                onChange={(v) => updateExperience(i, { title: v })}
              />
              <TextField
                id={`exp-company-${i}`}
                label="Company"
                value={entry.company}
                onChange={(v) => updateExperience(i, { company: v })}
              />
              <TextField
                id={`exp-start-${i}`}
                label="Start"
                value={entry.start}
                onChange={(v) => updateExperience(i, { start: v })}
                placeholder="e.g. Jan 2022"
              />
              <TextField
                id={`exp-end-${i}`}
                label="End"
                value={entry.end}
                onChange={(v) => updateExperience(i, { end: v })}
                placeholder="e.g. Present"
              />
            </div>
            <div className="field">
              <label htmlFor={`exp-desc-${i}`} className="field-label">
                What you did
              </label>
              <textarea
                id={`exp-desc-${i}`}
                className="textarea"
                rows={3}
                value={entry.description}
                onChange={(e) => updateExperience(i, { description: e.target.value })}
                placeholder="Key responsibilities, projects and results."
              />
            </div>
            <button
              type="button"
              className="icon-button self-end"
              onClick={() => set("experience", profile.experience.filter((_, j) => j !== i))}
              aria-label={`Remove ${entry.title || "this role"}`}
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
        ))}
      </fieldset>

      <fieldset className="panel" disabled={saving}>
        <legend className="sr-only">Education</legend>
        <div className="flex items-center justify-between gap-4">
          <h2 className="panel-title flex items-center gap-2">
            <GraduationCap className="size-5 text-cerulean-300" aria-hidden />
            Education
          </h2>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => set("education", [...profile.education, { ...emptyEducation }])}
            disabled={profile.education.length >= 6}
          >
            <Plus className="size-4" aria-hidden />
            Add education
          </button>
        </div>

        {profile.education.length === 0 && (
          <p className="text-sm text-light-400">No education added yet.</p>
        )}

        {profile.education.map((entry, i) => (
          <div key={i} className="profile-entry">
            <div className="grid gap-4 sm:grid-cols-[2fr_2fr_1fr]">
              <TextField
                id={`edu-degree-${i}`}
                label="Degree"
                value={entry.degree}
                onChange={(v) => updateEducation(i, { degree: v })}
                placeholder="e.g. B.Tech Computer Science"
              />
              <TextField
                id={`edu-school-${i}`}
                label="School"
                value={entry.school}
                onChange={(v) => updateEducation(i, { school: v })}
              />
              <TextField
                id={`edu-year-${i}`}
                label="Year"
                value={entry.year}
                onChange={(v) => updateEducation(i, { year: v })}
                placeholder="2023"
              />
            </div>
            <button
              type="button"
              className="icon-button self-end"
              onClick={() => set("education", profile.education.filter((_, j) => j !== i))}
              aria-label={`Remove ${entry.degree || "this education"}`}
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
        ))}
      </fieldset>

      <fieldset className="panel" disabled={saving}>
        <legend className="sr-only">Links and resume</legend>
        <h2 className="panel-title flex items-center gap-2">
          <Link2 className="size-5 text-cerulean-300" aria-hidden />
          Links & resume
        </h2>

        <div className="grid gap-5 sm:grid-cols-3">
          <TextField
            id="linkedin"
            label="LinkedIn"
            value={profile.links.linkedin}
            onChange={(v) => set("links", { ...profile.links, linkedin: v })}
            placeholder="linkedin.com/in/you"
          />
          <TextField
            id="github"
            label="GitHub"
            value={profile.links.github}
            onChange={(v) => set("links", { ...profile.links, github: v })}
            placeholder="github.com/you"
          />
          <TextField
            id="portfolio"
            label="Portfolio"
            value={profile.links.portfolio}
            onChange={(v) => set("links", { ...profile.links, portfolio: v })}
            placeholder="yoursite.com"
          />
        </div>

        <ResumePicker
          resumes={resumes}
          value={profile.defaultResumeId}
          onChange={(id) => set("defaultResumeId", id)}
          label="Default resume (pre-selected when you start an interview)"
          name="default-resume"
          allowNone
          noneLabel="No default resume"
        />
      </fieldset>

      <div className="profile-savebar">
        <p className="text-sm text-light-400 max-sm:hidden">
          Changes apply to your next interview.
        </p>
        <Button type="submit" className="btn-primary min-h-12 px-7" disabled={saving}>
          {saving ? (
            <>
              <LoaderCircle className="animate-spin" aria-hidden />
              Saving…
            </>
          ) : (
            <>
              <Save aria-hidden />
              Save profile
            </>
          )}
        </Button>
      </div>
    </form>
  );
};

export default ProfileForm;
