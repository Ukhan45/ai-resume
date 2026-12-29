"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getResume, saveResume } from "@/lib/resumes-service";
import { computeCompletion, sectionStatus } from "@/lib/resume";
import { friendlyError } from "@/lib/firebase-errors";
import type { ResumeContent } from "@/types/resume";
import { AppShell } from "@/components/AppShell";
import { RouteGuard } from "@/components/RouteGuard";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { PersonalSection } from "@/components/resume/PersonalSection";
import { EducationSection } from "@/components/resume/EducationSection";
import { ExperienceSection } from "@/components/resume/ExperienceSection";
import { SkillsSection } from "@/components/resume/SkillsSection";
import { ProjectsSection } from "@/components/resume/ProjectsSection";
import { ExtrasSection } from "@/components/resume/ExtrasSection";

type SectionKey = "personal" | "education" | "experience" | "skills" | "projects" | "more";
type SaveStatus = "saved" | "unsaved" | "saving" | "error";
type LoadState = "loading" | "ready" | "notfound" | "error";

const SECTIONS: { key: SectionKey; label: string }[] = [
  { key: "personal", label: "Personal details" },
  { key: "education", label: "Education" },
  { key: "experience", label: "Experience" },
  { key: "skills", label: "Skills" },
  { key: "projects", label: "Projects" },
  { key: "more", label: "Certifications & more" },
];

export default function ResumeEditorPage() {
  return (
    <RouteGuard mode="protected">
      <Editor />
    </RouteGuard>
  );
}

function Editor() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const uid = user?.uid;

  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState<ResumeContent | null>(null);
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [saveError, setSaveError] = useState("");
  const [section, setSection] = useState<SectionKey>("personal");

  const latest = useRef({ title, content });
  latest.current = { title, content };
  const version = useRef(0);

  /* ---------- load ---------- */
  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    getResume(uid, id)
      .then((r) => {
        if (cancelled) return;
        if (!r) return setLoadState("notfound");
        setTitle(r.title);
        setContent(r.content);
        setLoadState("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        // Someone else's resume id is denied by the security rules; treat it as "not found".
        setLoadState((err as { code?: string }).code === "permission-denied" ? "notfound" : "error");
      });
    return () => {
      cancelled = true;
    };
  }, [uid, id]);

  /* ---------- editing + autosave ---------- */
  const markDirty = useCallback(() => {
    version.current += 1;
    setStatus("unsaved");
  }, []);

  const patch = useCallback(
    <K extends keyof ResumeContent>(key: K, value: ResumeContent[K]) => {
      setContent((prev) => (prev ? { ...prev, [key]: value } : prev));
      markDirty();
    },
    [markDirty],
  );

  const doSave = useCallback(async () => {
    const { title: t, content: c } = latest.current;
    if (!uid || !c) return;
    const v = version.current;
    setStatus("saving");
    setSaveError("");
    try {
      await saveResume(uid, id, { title: t, content: c });
      setStatus(version.current === v ? "saved" : "unsaved"); // edited while saving -> save again
    } catch (err) {
      setSaveError(friendlyError(err, "Could not save your changes."));
      setStatus("error");
    }
  }, [uid, id]);

  useEffect(() => {
    if (status !== "unsaved") return;
    const timer = setTimeout(() => void doSave(), 1500);
    return () => clearTimeout(timer);
  }, [status, content, title, doSave]);

  useEffect(() => {
    if (status === "saved") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);

  async function goToDashboard() {
    if (status !== "saved") await doSave();
    router.push("/dashboard");
  }

  /* ---------- render ---------- */
  if (loadState === "loading") {
    return (
      <AppShell>
        <div className="flex justify-center py-20">
          <Spinner />
        </div>
      </AppShell>
    );
  }

  if (loadState !== "ready" || !content) {
    return (
      <AppShell>
        <Alert>{loadState === "notfound" ? "This resume doesn't exist or you don't have access to it." : "Could not load this resume. Please try again."}</Alert>
        <Link href="/dashboard" className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:underline">
          ← Back to dashboard
        </Link>
      </AppShell>
    );
  }

  const done = sectionStatus(content);
  const completion = computeCompletion(content);
  const index = SECTIONS.findIndex((s) => s.key === section);
  const prev = SECTIONS[index - 1];
  const next = SECTIONS[index + 1];

  const statusText = {
    saved: "All changes saved",
    unsaved: "Unsaved changes…",
    saving: "Saving…",
    error: "Not saved",
  }[status];

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button onClick={goToDashboard} className="text-sm font-medium text-indigo-600 hover:underline">
          ← Dashboard
        </button>
        <input
          aria-label="Resume title"
          value={title}
          maxLength={100}
          onChange={(e) => {
            setTitle(e.target.value);
            markDirty();
          }}
          className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-xl font-semibold outline-none hover:border-slate-300 focus:border-indigo-500 focus:bg-white"
        />
        <span className={`text-sm ${status === "error" ? "text-red-600" : "text-slate-500"}`}>{statusText}</span>
        <Button variant="secondary" onClick={() => void doSave()} disabled={status === "saved" || status === "saving"}>
          Save now
        </Button>
      </div>

      {saveError && (
        <div className="mb-4">
          <Alert>{saveError}</Alert>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <aside className="space-y-4">
          <nav className="flex gap-2 overflow-x-auto md:flex-col md:gap-1">
            {SECTIONS.map((s) => (
              <button
                key={s.key}
                onClick={() => setSection(s.key)}
                className={`flex shrink-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm ${
                  section === s.key ? "bg-indigo-600 text-white" : "bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                {s.label}
                {done[s.key] && <span aria-label="Completed">✓</span>}
              </button>
            ))}
          </nav>
          <div className="hidden rounded-lg bg-white p-3 md:block">
            <p className="text-xs text-slate-500">Resume completion</p>
            <div className="mt-2 h-2 rounded-full bg-slate-200">
              <div className="h-2 rounded-full bg-indigo-600 transition-all" style={{ width: `${completion}%` }} />
            </div>
            <p className="mt-1 text-sm font-medium">{completion}%</p>
          </div>
        </aside>

        <div className="space-y-6">
          {section === "personal" && (
            <PersonalSection
              personal={content.personal}
              summary={content.summary}
              onPersonal={(v) => patch("personal", v)}
              onSummary={(v) => patch("summary", v)}
            />
          )}
          {section === "education" && <EducationSection items={content.education} onChange={(v) => patch("education", v)} />}
          {section === "experience" && <ExperienceSection items={content.experience} onChange={(v) => patch("experience", v)} />}
          {section === "skills" && <SkillsSection skills={content.skills} onChange={(v) => patch("skills", v)} />}
          {section === "projects" && <ProjectsSection items={content.projects} onChange={(v) => patch("projects", v)} />}
          {section === "more" && (
            <ExtrasSection
              certifications={content.certifications}
              courses={content.courses}
              languages={content.languages}
              achievements={content.achievements}
              onCertifications={(v) => patch("certifications", v)}
              onCourses={(v) => patch("courses", v)}
              onLanguages={(v) => patch("languages", v)}
              onAchievements={(v) => patch("achievements", v)}
            />
          )}

          <div className="flex justify-between">
            {prev ? (
              <Button variant="secondary" onClick={() => setSection(prev.key)}>
                ← {prev.label}
              </Button>
            ) : (
              <span />
            )}
            {next ? (
              <Button onClick={() => setSection(next.key)}>{next.label} →</Button>
            ) : (
              <Button onClick={goToDashboard}>Done</Button>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
