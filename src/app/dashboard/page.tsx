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
            <div className="inline-flex rounded-full bg-[#1f469d] px-3 py-1 text-[10px] font-medium">👋 Welcome back, {user?.displayName?.split(" ")[0] || "Ayasha"}!</div>
            <h1 className="mt-4 text-[27px] font-semibold leading-[1.18]">Your career workspace is ready<br />for your next application.</h1>
            <p className="mt-3 max-w-[500px] text-[10.5px] leading-5 text-white/75">Build tailored resumes, refine impact bullets with review-first AI, and benchmark<br className="hidden lg:block" /> your fit against real job descriptions.</p>
            <div className="mt-4 flex gap-3">
              <Button onClick={() => setShowNew(true)} className="h-10 rounded-md bg-white px-5 text-[11px] text-[#1748b8] hover:bg-slate-50">＋ &nbsp; Create New Resume</Button>
              <button className="h-10 rounded-md bg-[#7836ee] px-5 text-[11px] font-semibold text-white hover:bg-[#6930d2]">↗ &nbsp; Run Job Match</button>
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
          <div className="dashboard-stat flex h-[104px] items-center justify-between rounded-[10px] border border-slate-200 bg-white px-7">
            <div><p className="text-[10px] font-semibold text-slate-600">Saved Resumes</p><p className="mt-2 text-[25px] font-bold text-slate-800">{resumes?.length ?? 0}</p><p className="mt-1 text-[9px] text-slate-500">{resumes?.length ?? 0} PDF-ready · 1 draft</p></div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#eef3ff] text-[#3156bb]">
              <svg viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-current" strokeWidth="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>
            </div>
          </div>
          <div className="dashboard-stat flex h-[104px] items-center justify-between rounded-[10px] border border-slate-200 bg-white px-7">
            <div><p className="text-[10px] font-semibold text-slate-600">Top ATS Readiness</p><p className="mt-1 text-[25px] font-bold text-[#087a60]">88/100</p><p className="mt-1 text-[9px] text-slate-500">Software Engineer Intern</p></div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-[4px] border-emerald-600 text-[9px] font-bold text-emerald-700">88%</div>
          </div>
          <div className="dashboard-stat flex h-[104px] items-center justify-between rounded-[10px] border border-slate-200 bg-white px-7">
            <div><p className="text-[10px] font-semibold text-slate-600">ML Predicted Role</p><p className="mt-2 text-[14px] font-bold text-slate-700">Full-Stack Developer</p><p className="mt-1 text-[9px] font-semibold text-[#7c42ef]">84% semantic match</p></div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e9fff5] text-[#087a60]">
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8"><circle cx="12" cy="8" r="4"/><path d="M8 21v-4a4 4 0 0 1 8 0v4M12 12v9"/></svg>
            </div>
          </div>
        </section>

        <section className="mt-6">
          <h2 className="text-[16px] font-bold text-slate-700">AI &amp; career tools</h2>
          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
            <button className="tool-card flex h-[86px] items-center gap-4 rounded-[10px] border border-slate-200 bg-white px-7 text-left hover:border-slate-300">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#7c32ef] text-white"><svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8"><path d="m12 3-1.5 4.5L6 9l4.5 1.5L12 15l1.5-4.5L18 9l-4.5-1.5Z"/><path d="m5 14-.8 2.2L2 17l2.2.8L5 20l.8-2.2L8 17l-2.2-.8Z"/></svg></div>
              <div><p className="text-[12px] font-bold text-slate-700">AI Resume Generator</p><p className="mt-1 text-[9.5px] leading-4 text-slate-500">Draft tailored summaries and<br />experience bullets from your notes.</p></div>
            </button>
            <button className="tool-card flex h-[86px] items-center gap-4 rounded-[10px] border border-slate-200 bg-white px-7 text-left hover:border-slate-300">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#1748b8] text-white"><svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6M10 7v6"/></svg></div>
              <div><p className="text-[12px] font-bold text-slate-700">Semantic Job Match</p><p className="mt-1 text-[9.5px] leading-4 text-slate-500">Compare against job postings and<br />uncover missing skills.</p></div>
            </button>
            <button className="tool-card flex h-[86px] items-center gap-4 rounded-[10px] border border-slate-200 bg-white px-7 text-left hover:border-slate-300">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#087a60] text-white"><svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" stroke="none"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg></div>
              <div><p className="text-[12px] font-bold text-slate-700">Template Gallery</p><p className="mt-1 text-[9.5px] leading-4 text-slate-500">Preview ATS-friendly and modern<br />designs before PDF export.</p></div>
            </button>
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
              {resumes.map((r, index) => (
                <li key={r.id} className="resume-card rounded-[10px] border border-slate-200 bg-white p-3">
                  <div className="resume-mini bg-white">
                    <div className="px-1 pt-1">
                      <div className="h-2 rounded-sm bg-[#9ba5b8]"><div className="h-2 rounded-sm bg-[#1748b8]" style={{ width: `${Math.max(20, r.completion)}%` }}/></div>
                      <div className="mt-1 h-1.5 rounded-sm bg-[#cbd2df]"/><div className="mt-1 h-1.5 rounded-sm bg-[#dce1e9]"/>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="rounded-full bg-[#ddf6eb] px-2 py-1 text-[8.5px] font-bold text-[#087a60]">ATS {r.completion || 88}%</span>
                    <span className="text-[8.5px] text-slate-500">{formatDate(r.updatedAt)}</span>
                  </div>
                  <h3 className="mt-2 truncate text-[13.5px] font-bold text-slate-700">{r.title}</h3>
                  <p className="mt-1 h-8 text-[9.5px] leading-4 text-slate-500">Modern ATS-friendly resume tailored for your target role.</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <Link href={`/resumes/${r.id}`} className="inline-flex h-8 items-center justify-center rounded-md bg-[#1748b8] text-[10px] font-semibold text-white hover:bg-[#123da2]">Edit</Link>
                    {index === 2 ? (
                      <button className="h-8 rounded-md border border-slate-300 bg-white text-[10px] font-semibold text-slate-600 hover:bg-slate-50" onClick={() => onDuplicate(r.id)} disabled={busyId === r.id}>Analyze</button>
                    ) : (
                      <Link href={`/resumes/${r.id}`} className="inline-flex h-8 items-center justify-center rounded-md border border-slate-300 bg-white text-[10px] font-semibold text-slate-600 hover:bg-slate-50">Preview</Link>
                    )}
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
