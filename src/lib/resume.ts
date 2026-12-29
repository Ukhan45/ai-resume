import type {
  AchievementEntry,
  CertificationEntry,
  CourseEntry,
  EducationEntry,
  ExperienceEntry,
  LanguageEntry,
  PersonalInfo,
  ProjectEntry,
  ResumeContent,
} from "@/types/resume";

/** Keep in sync with firestore.rules. */
export const LIMITS = {
  maxResumes: 10,
  education: 20,
  experience: 30,
  projects: 30,
  certifications: 30,
  courses: 30,
  languages: 20,
  achievements: 30,
  skills: 50,
} as const;

export const PROFICIENCY_LEVELS = ["Native", "Fluent", "Professional", "Intermediate", "Basic"] as const;
export const DEFAULT_TEMPLATE_ID = "classic";

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/* ---------- factories ---------- */
export const newEducation = (): EducationEntry => ({
  id: newId(), qualification: "", institution: "", startDate: "", endDate: "", current: false, grade: "", details: "",
});
export const newExperience = (): ExperienceEntry => ({
  id: newId(), jobTitle: "", company: "", location: "", startDate: "", endDate: "", current: false, responsibilities: [""],
});
export const newProject = (): ProjectEntry => ({
  id: newId(), title: "", description: "", technologies: [], liveUrl: "", repoUrl: "",
});
export const newCertification = (): CertificationEntry => ({ id: newId(), name: "", issuer: "", date: "", credentialUrl: "" });
export const newCourse = (): CourseEntry => ({ id: newId(), name: "", provider: "", date: "" });
export const newLanguage = (): LanguageEntry => ({ id: newId(), name: "", proficiency: "Professional" });
export const newAchievement = (): AchievementEntry => ({ id: newId(), title: "", description: "" });

export function emptyContent(personal: Partial<PersonalInfo> = {}): ResumeContent {
  return {
    summary: "",
    personal: { fullName: "", email: "", phone: "", location: "", linkedin: "", github: "", portfolio: "", ...personal },
    education: [],
    experience: [],
    skills: { technical: [], soft: [] },
    projects: [],
    certifications: [],
    courses: [],
    languages: [],
    achievements: [],
  };
}

/* ---------- reading from Firestore (tolerant of missing/odd fields) ---------- */
type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const bool = (v: unknown) => v === true;
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
function list<T>(v: unknown, map: (x: Raw) => T): T[] {
  return Array.isArray(v) ? v.filter((x) => x && typeof x === "object").map((x) => map(x as Raw)) : [];
}

export function normalizeContent(raw: Raw): ResumeContent {
  const p = (raw.personal ?? {}) as Raw;
  const s = (raw.skills ?? {}) as Raw;
  return {
    summary: str(raw.summary),
    personal: {
      fullName: str(p.fullName), email: str(p.email), phone: str(p.phone), location: str(p.location),
      linkedin: str(p.linkedin), github: str(p.github), portfolio: str(p.portfolio),
    },
    education: list(raw.education, (x) => ({
      id: str(x.id) || newId(), qualification: str(x.qualification), institution: str(x.institution),
      startDate: str(x.startDate), endDate: str(x.endDate), current: bool(x.current), grade: str(x.grade), details: str(x.details),
    })),
    experience: list(raw.experience, (x) => ({
      id: str(x.id) || newId(), jobTitle: str(x.jobTitle), company: str(x.company), location: str(x.location),
      startDate: str(x.startDate), endDate: str(x.endDate), current: bool(x.current),
      responsibilities: strArr(x.responsibilities).length ? strArr(x.responsibilities) : [""],
    })),
    skills: { technical: strArr(s.technical), soft: strArr(s.soft) },
    projects: list(raw.projects, (x) => ({
      id: str(x.id) || newId(), title: str(x.title), description: str(x.description),
      technologies: strArr(x.technologies), liveUrl: str(x.liveUrl), repoUrl: str(x.repoUrl),
    })),
    certifications: list(raw.certifications, (x) => ({
      id: str(x.id) || newId(), name: str(x.name), issuer: str(x.issuer), date: str(x.date), credentialUrl: str(x.credentialUrl),
    })),
    courses: list(raw.courses, (x) => ({ id: str(x.id) || newId(), name: str(x.name), provider: str(x.provider), date: str(x.date) })),
    languages: list(raw.languages, (x) => ({ id: str(x.id) || newId(), name: str(x.name), proficiency: str(x.proficiency) || "Professional" })),
    achievements: list(raw.achievements, (x) => ({ id: str(x.id) || newId(), title: str(x.title), description: str(x.description) })),
  };
}

/* ---------- preparing for Firestore ---------- */
function trimDeep<T>(v: T): T {
  if (typeof v === "string") return v.trim() as T;
  if (Array.isArray(v)) return v.map(trimDeep).filter((x) => x !== "") as T; // drops empty bullets/tags
  if (v && typeof v === "object") {
    return Object.fromEntries(Object.entries(v as Raw).map(([k, x]) => [k, trimDeep(x)])) as T;
  }
  return v;
}

function isBlankEntry(e: object): boolean {
  return Object.entries(e).every(([k, v]) => {
    if (k === "id" || k === "current") return true;
    if (typeof v === "string") return v === "";
    if (Array.isArray(v)) return v.length === 0;
    return true;
  });
}

/** Trim text, drop empty bullets/tags and entries the user added but never filled in. */
export function cleanForSave(content: ResumeContent): ResumeContent {
  const c = trimDeep(content);
  const keep = <T extends object>(items: T[]) => items.filter((i) => !isBlankEntry(i));
  return {
    ...c,
    education: keep(c.education),
    experience: keep(c.experience),
    projects: keep(c.projects),
    certifications: keep(c.certifications),
    courses: keep(c.courses),
    languages: keep(c.languages),
    achievements: keep(c.achievements),
  };
}

/* ---------- completion ---------- */
export function sectionStatus(c: ResumeContent) {
  return {
    personal: !!(c.personal.fullName.trim() && c.personal.email.trim() && c.personal.phone.trim()),
    education: c.education.some((e) => e.qualification.trim() && e.institution.trim()),
    experience: c.experience.some((e) => e.jobTitle.trim() && e.company.trim()),
    skills: c.skills.technical.length + c.skills.soft.length > 0,
    projects: c.projects.some((p) => p.title.trim()),
    more: c.certifications.length + c.courses.length + c.languages.length + c.achievements.length > 0,
  };
}

/** Personal 25 + education 25 + skills 20 + (experience OR projects) 30, so fresh graduates can reach 100%. */
export function computeCompletion(c: ResumeContent): number {
  const s = sectionStatus(c);
  return (s.personal ? 25 : 0) + (s.education ? 25 : 0) + (s.skills ? 20 : 0) + (s.experience || s.projects ? 30 : 0);
}

/* ---------- validators (used for inline hints; drafts are still saved) ---------- */
export const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export function normalizeUrl(v: string): string {
  const t = v.trim();
  if (!t) return "";
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}

export function isValidUrl(v: string): boolean {
  if (!v.trim()) return true;
  try {
    const u = new URL(normalizeUrl(v));
    return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".");
  } catch {
    return false;
  }
}

export function dateOrderError(start: string, end: string, current: boolean): string {
  if (current || !start || !end) return "";
  return end < start ? "End date can't be before the start date." : "";
}
