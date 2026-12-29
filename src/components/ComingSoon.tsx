"use client";

import { useEffect, useRef } from "react";

export const FEATURES = {
  generator: { name: "AI Resume Generator", color: "#7c32ef", text: "Draft tailored summaries and experience bullets from your notes.", plan: ["Turn rough notes into clear bullets", "Draft a summary for your target role", "Review every suggestion before using it"] },
  match: { name: "Semantic Job Match", color: "#1748b8", text: "Compare your resume with a job posting and find missing skills.", plan: ["Paste any job description", "See how closely you match", "Get a list of skills to add"] },
  templates: { name: "Template Gallery", color: "#087a60", text: "Preview ATS-friendly and modern designs before you export.", plan: ["Browse classic and modern layouts", "Switch designs without retyping", "See your own details in each one"] },
  analysis: { name: "Resume Analysis", color: "#b45309", text: "Get an ATS readiness score with clear fixes.", plan: ["Score out of 100", "Spot weak or missing sections", "Fix issues one at a time"] },
  role: { name: "Role Prediction", color: "#0e7490", text: "Find the roles your skills and projects point to.", plan: ["Suggested job titles", "The skills behind each suggestion", "Gaps to close for your goal"] },
  export: { name: "Preview & Export", color: "#be185d", text: "See the finished page and download it as a PDF.", plan: ["Full-page preview", "One-click PDF download", "Layout that job portals can read"] },
};
export type FeatureKey = keyof typeof FEATURES;

/** A small picture of what each tool will do. */
export function FeatureArt({ feature, className = "" }: { feature: FeatureKey; className?: string }) {
  const c = FEATURES[feature].color;
  const bar = (x: number, y: number, w: number, o = 0.3) => <rect x={x} y={y} width={w} height="6" rx="3" fill={c} opacity={o} />;
  const page = (x: number, y = 14) => <rect x={x} y={y} width="54" height="72" rx="5" fill="white" stroke={c} strokeOpacity=".35" />;
  const art: Record<FeatureKey, React.ReactNode> = {
    generator: <>{bar(30, 30, 50)}{bar(30, 46, 38)}{bar(30, 62, 46)}<path d="m112 32 5 13 13 5-13 5-5 13-5-13-13-5 13-5Z" fill={c} />{bar(146, 30, 66, 0.9)}{bar(146, 46, 56, 0.7)}{bar(146, 62, 62, 0.5)}</>,
    match: <><circle cx="102" cy="50" r="34" fill={c} opacity=".2" /><circle cx="138" cy="50" r="34" fill={c} opacity=".2" /><path d="m110 50 7 7 13-14" fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" /></>,
    templates: <>{page(30)}{bar(38, 24, 38, 0.9)}{bar(38, 38, 30)}{bar(38, 50, 36)}{page(93, 8)}<rect x="93" y="8" width="18" height="72" rx="5" fill={c} opacity=".8" />{bar(117, 20, 22)}{bar(117, 34, 22)}{page(156)}<rect x="156" y="14" width="54" height="18" rx="5" fill={c} opacity=".8" />{bar(164, 42, 36)}{bar(164, 56, 30)}</>,
    analysis: <><circle cx="80" cy="50" r="30" fill="none" stroke={c} strokeOpacity=".2" strokeWidth="9" /><path d="M80 20a30 30 0 1 1-28 41" fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" />{bar(130, 30, 70, 0.8)}{bar(130, 47, 54, 0.5)}{bar(130, 64, 62)}</>,
    role: <><path d="M45 50h60l45-27M105 50l45 27M105 50h70" fill="none" stroke={c} strokeOpacity=".4" strokeWidth="3" /><circle cx="45" cy="50" r="14" fill={c} /><circle cx="150" cy="23" r="10" fill={c} opacity=".4" /><circle cx="180" cy="50" r="13" fill={c} opacity=".9" /><circle cx="150" cy="77" r="10" fill={c} opacity=".4" /></>,
    export: <>{page(70)}{bar(78, 26, 38, 0.9)}{bar(78, 40, 30)}{bar(78, 52, 36)}<circle cx="162" cy="50" r="24" fill={c} /><path d="M162 38v22m-9-9 9 9 9-9" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" /></>,
  };
  return <svg viewBox="0 0 240 100" className={className} aria-hidden="true">{art[feature]}</svg>;
}

export function ComingSoon({ feature, onClose }: { feature: FeatureKey | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (feature) ref.current?.showModal();
    else ref.current?.close();
  }, [feature]);
  const f = feature ? FEATURES[feature] : null;

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="soon-title"
      className="soon-dialog m-auto w-[min(92vw,420px)] overflow-hidden rounded-3xl bg-white text-center shadow-2xl">
      {f && feature && (
        <>
          <div className="px-8 py-6" style={{ background: `${f.color}14` }}>
            <FeatureArt feature={feature} className="soon-float mx-auto h-32 w-full" />
          </div>
          <div className="px-8 pb-7 pt-5">
            <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: `${f.color}18`, color: f.color }}>Coming soon</span>
            <h2 id="soon-title" className="mt-3 text-2xl font-bold text-slate-800">{f.name}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{f.text}</p>
            <ul className="mt-5 space-y-2 text-left text-sm text-slate-700">
              {f.plan.map((p) => (
                <li key={p} className="flex items-center gap-3"><span style={{ color: f.color }} aria-hidden="true">✓</span>{p}</li>
              ))}
            </ul>
            <button onClick={onClose} className="mt-6 h-11 w-full rounded-xl text-sm font-semibold text-white hover:brightness-110" style={{ background: f.color }}>Got it</button>
          </div>
        </>
      )}
    </dialog>
  );
}
