export type ID = string;

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
}

export interface EducationEntry {
  id: ID;
  qualification: string;
  institution: string;
  startDate: string; // "YYYY-MM"
  endDate: string; // "YYYY-MM" or ""
  current: boolean;
  grade: string; // grade / CGPA
  details: string;
}

export interface ExperienceEntry {
  id: ID;
  jobTitle: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  responsibilities: string[]; // one bullet per item
}

export interface SkillsData {
  technical: string[];
  soft: string[];
}

export interface ProjectEntry {
  id: ID;
  title: string;
  description: string;
  technologies: string[];
  liveUrl: string;
  repoUrl: string;
}

export interface CertificationEntry {
  id: ID;
  name: string;
  issuer: string;
  date: string;
  credentialUrl: string;
}

export interface CourseEntry {
  id: ID;
  name: string;
  provider: string;
  date: string;
}

export interface LanguageEntry {
  id: ID;
  name: string;
  proficiency: string;
}

export interface AchievementEntry {
  id: ID;
  title: string;
  description: string;
}

/** Everything the user types into a resume (stored at the top level of the Firestore document). */
export interface ResumeContent {
  summary: string;
  personal: PersonalInfo;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  skills: SkillsData;
  projects: ProjectEntry[];
  certifications: CertificationEntry[];
  courses: CourseEntry[];
  languages: LanguageEntry[];
  achievements: AchievementEntry[];
}

export interface Resume {
  id: ID;
  title: string;
  templateId: string; // used by Module 5
  content: ResumeContent;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface ResumeListItem {
  id: ID;
  title: string;
  templateId: string;
  updatedAt: Date | null;
  completion: number; // 0-100
}
