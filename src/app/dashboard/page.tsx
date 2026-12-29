"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { createResume, deleteResume, duplicateResume, subscribeResumes } from "@/lib/resumes-service";
import { friendlyError } from "@/lib/firebase-errors";
import type { ResumeListItem } from "@/types/resume";
import { AppShell } from "@/components/AppShell";
import { RouteGuard } from "@/components/RouteGuard";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { TextField } from "@/components/ui/TextField";
import { ComingSoon, FeatureArt, FEATURES, type FeatureKey } from "@/components/ComingSoon";

export default function DashboardPage() {
  return (
    <RouteGuard mode="protected">
      <DashboardContent />
    </RouteGuard>
  );
}

function formatDate(d: Date | null) {
  return d ? d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "just now";
}

function DashboardContent() {
  const { user } = useAuth();
  const router = useRouter();
  const uid = user?.uid;

  const [resumes, setResumes] = useState<ResumeListItem[] | null>(null);
  const [error, setError] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState("My Resume");
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [soon, setSoon] = useState<FeatureKey | null>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("new")) setShowNew(true);
  }, []);

  useEffect(() => {
    if (!uid) return;
    return subscribeResumes(uid, setResumes, (err) => {
      setError(friendlyError(err, "Could not load your resumes."));
      setResumes([]);
    });
  }, [uid]);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!uid) return;
    setError("");
    setCreating(true);
    try {
      const id = await createResume(uid, newTitle);
      router.push(`/resumes/${id}`);
    } catch (err) {
      setError(friendlyError(err));
      setCreating(false);
    }
  }

  async function onDuplicate(id: string) {
    if (!uid) return;
    setError("");
    setBusyId(id);
    try {
      await duplicateResume(uid, id);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusyId(null);
    }
  }

  async function onDelete(r: ResumeListItem) {
    if (!uid || !window.confirm(`Delete "${r.title}"? This can't be undone.`)) return;
    setError("");
    setBusyId(r.id);
    try {
      await deleteResume(uid, r.id);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-[1080px] px-10 py-6">
        <ComingSoon feature={soon} onClose={() => setSoon(null)} />
        {error && <div className="mb-4"><Alert>{error}</Alert></div>}

        {showNew && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 px-4">
          <form onSubmit={onCreate} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold">Name your resume</h2>
            <TextField
              label="Resume title"
              name="title"
              maxLength={100}
              autoFocus
              hint="For example: Software Engineer Resume"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowNew(false)} disabled={creating}>
                Cancel
              </Button>
              <Button type="submit" loading={creating} disabled={!newTitle.trim()}>
                Create
              </Button>
            </div>
          </form>
        </div>
        )}

        <section className="dashboard-hero relative overflow-hidden rounded-[14px] bg-[#2d58bd] text-white">
          <div className="relative z-10 max-w-[560px] px-10 py-6">
            <div className="inline-flex rounded-full bg-[#1f469d] px-3 py-1 text-[10px] font-medium">👋 Welcome back, {user?.displayName?.split(" ")[0] || "there"}!</div>
            <h1 className="mt-4 text-[27px] font-semibold leading-[1.18]">Your career workspace is ready<br />for your next application.</h1>
            <p className="mt-3 max-w-[500px] text-[10.5px] leading-5 text-white/75">Build tailored resumes, refine impact bullets with review-first AI, and benchmark<br className="hidden lg:block" /> your fit against real job descriptions.</p>
            <div className="mt-4 flex gap-3">
              <Button onClick={() => setShowNew(true)} className="h-10 rounded-md bg-white px-5 text-[11px] text-[#1748b8] hover:bg-slate-50">＋ &nbsp; Create New Resume</Button>
              <button onClick={() => setSoon("match")} className="h-10 rounded-md bg-[#7836ee] px-5 text-[11px] font-semibold text-white hover:bg-[#6930d2]">↗ &nbsp; Run Job Match</button>
            </div>
          </div>
          <div className="hero-visual absolute bottom-0 right-10 top-0 hidden w-[48%] items-center lg:flex" aria-hidden="true">
            <svg viewBox="0 0 430 190" className="h-[170px] w-full" fill="none">
              <defs>
                <linearGradient id="blueCard" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#7ca8ff"/><stop offset="1" stopColor="#4357c8"/></linearGradient>
                <linearGradient id="cyanCard" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#56d4f3"/><stop offset="1" stopColor="#5e72de"/></linearGradient>
              </defs>
              <ellipse cx="235" cy="155" rx="160" ry="18" fill="#173780" opacity=".55"/>
              <g transform="translate(70 35) rotate(-20 60 55)">
                <rect width="115" height="92" rx="8" fill="url(#blueCard)" opacity=".9"/>
                <circle cx="24" cy="25" r="10" fill="#c9d8ff"/><rect x="45" y="17" width="45" height="7" rx="3" fill="#dbe4ff"/><rect x="45" y="30" width="58" height="5" rx="2" fill="#99adee"/>
                <rect x="16" y="52" width="82" height="5" rx="2" fill="#b7c6f7"/><rect x="16" y="64" width="68" height="5" rx="2" fill="#8fa4e6"/>
              </g>
              <g transform="translate(160 24) rotate(-8 55 55)">
                <rect width="116" height="98" rx="8" fill="#8a56df" opacity=".95"/><rect x="14" y="14" width="88" height="8" rx="4" fill="#d7c8ff"/>
                <circle cx="25" cy="44" r="9" fill="#d7c8ff"/><rect x="43" y="39" width="55" height="6" rx="3" fill="#c5b0f6"/><rect x="43" y="50" width="43" height="5" rx="2" fill="#ae91ea"/><rect x="15" y="68" width="86" height="5" rx="2" fill="#c5b0f6"/>
              </g>
              <g transform="translate(250 28) rotate(8 55 55)">
                <rect width="116" height="98" rx="8" fill="url(#cyanCard)" opacity=".95"/><rect x="14" y="14" width="88" height="8" rx="4" fill="#c0f4ff"/>
                <circle cx="25" cy="44" r="9" fill="#c0f4ff"/><rect x="43" y="39" width="55" height="6" rx="3" fill="#9ae6f5"/><rect x="43" y="50" width="43" height="5" rx="2" fill="#7fd1e8"/><rect x="15" y="68" width="86" height="5" rx="2" fill="#9ae6f5"/>
              </g>
              <g transform="translate(310 70)">
                <path d="M15 86 48 53l32 16 48-64" stroke="#a55cff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
                <rect x="40" y="44" width="15" height="44" rx="3" fill="#20c7ad"/><rect x="64" y="54" width="15" height="34" rx="3" fill="#4b8cff"/><rect x="88" y="29" width="15" height="59" rx="3" fill="#20c7ad"/><rect x="112" y="0" width="15" height="88" rx="3" fill="#4b8cff"/>
                <circle cx="48" cy="53" r="5" fill="#d09cff"/><circle cx="80" cy="69" r="5" fill="#d09cff"/><circle cx="128" cy="5" r="5" fill="#d09cff"/>
              </g>
            </svg>
          </div>
        </section>

        <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="dash-card rounded-2xl p-5">
            <p className="text-sm font-semibold text-slate-600">Saved resumes</p>
            <p className="mt-2 text-4xl font-bold text-slate-800">{resumes?.length ?? "–"}</p>
            <p className="mt-2 text-xs text-slate-500">{resumes?.filter((r) => r.completion === 100).length ?? 0} fully complete</p>
          </div>
          {([["analysis", "ATS readiness"], ["role", "Predicted role"]] as const).map(([key, label]) => (
            <button key={key} onClick={() => setSoon(key)} className="dash-card dash-action flex items-center justify-between gap-3 rounded-2xl p-5 text-left" style={{ "--accent": FEATURES[key].color } as React.CSSProperties}>
              <span>
                <span className="block text-sm font-semibold text-slate-600">{label}</span>
                <span className="soon-pill mt-3">Coming soon</span>
                <span className="mt-2 block text-xs text-slate-500">See what’s planned</span>
              </span>
              <FeatureArt feature={key} className="h-20 w-36 shrink-0" />
            </button>
          ))}
        </section>

        <section className="mt-8">
          <h2 className="text-lg font-bold text-slate-700">AI &amp; career tools</h2>
          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
            {(["generator", "match", "templates"] as const).map((key) => (
              <button key={key} onClick={() => setSoon(key)} className="dash-card dash-action flex flex-col overflow-hidden rounded-2xl text-left" style={{ "--accent": FEATURES[key].color } as React.CSSProperties}>
                <span className="block w-full py-3" style={{ background: `${FEATURES[key].color}12` }}>
                  <FeatureArt feature={key} className="h-24 w-full" />
                </span>
                <span className="block p-5">
                  <span className="block text-base font-bold text-slate-800">{FEATURES[key].name}</span>
                  <span className="mt-1 block text-[13px] leading-5 text-slate-500">{FEATURES[key].text}</span>
                  <span className="soon-pill mt-3">Coming soon</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-slate-700">Your resumes</h2>
            <span className="text-[9.5px] text-slate-500">{resumes?.length ?? 0} saved resumes</span>
          </div>
          {resumes === null ? (
            <div className="flex justify-center py-10"><Spinner /></div>
          ) : resumes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-slate-600">You don&apos;t have any resumes yet.</p>
              <Button className="mt-4" onClick={() => setShowNew(true)}>Create your first resume</Button>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {resumes.map((r) => (
                <li key={r.id} className="dash-card resume-card overflow-hidden rounded-2xl">
                  <Link href={`/resumes/${r.id}`} aria-label={`Edit ${r.title}`} className="block bg-[#eef2fb] px-8 pt-5">
                    <div className="resume-paper h-28 rounded-t-md bg-white p-4" aria-hidden="true">
                      <div className="h-2.5 w-1/2 rounded bg-[#182747]" />
                      <div className="mt-2 h-1.5 w-3/4 rounded bg-slate-300" />
                      <div className="mt-4 h-1.5 w-1/4 rounded bg-[#1748b8]" />
                      <div className="mt-2 h-1.5 rounded bg-slate-200" />
                      <div className="mt-1.5 h-1.5 w-5/6 rounded bg-slate-200" />
                    </div>
                  </Link>
                  <div className="p-4">
                    <h3 className="truncate text-base font-bold text-slate-800">{r.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">Updated {formatDate(r.updatedAt)}</p>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-2 flex-1 rounded-full bg-slate-100">
                        <div className={`h-2 rounded-full ${r.completion === 100 ? "bg-emerald-600" : "bg-[#1748b8]"}`} style={{ width: `${r.completion}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-slate-600">{r.completion}% complete</span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <Link href={`/resumes/${r.id}`} className="inline-flex h-9 items-center justify-center rounded-lg bg-[#1748b8] text-xs font-semibold text-white hover:bg-[#123da2]">Edit</Link>
                      <button onClick={() => setSoon("export")} className="h-9 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50">Preview</button>
                    </div>
                    <div className="mt-3 flex justify-between text-xs font-medium">
                      <button onClick={() => onDuplicate(r.id)} disabled={busyId === r.id} className="text-slate-500 hover:text-[#1748b8]">Duplicate</button>
                      <button onClick={() => onDelete(r)} disabled={busyId === r.id} className="text-slate-500 hover:text-red-600">Delete</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}
