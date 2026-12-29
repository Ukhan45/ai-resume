import type { AchievementEntry, CertificationEntry, CourseEntry, LanguageEntry } from "@/types/resume";
import {
  isValidUrl, LIMITS, newAchievement, newCertification, newCourse, newLanguage, normalizeUrl, PROFICIENCY_LEVELS,
} from "@/lib/resume";
import { TextField } from "@/components/ui/TextField";
import { TextArea } from "@/components/ui/TextArea";
import { SelectField } from "@/components/ui/SelectField";
import { RepeatableList } from "./RepeatableList";
import { SectionCard } from "./SectionCard";

interface Props {
  certifications: CertificationEntry[];
  courses: CourseEntry[];
  languages: LanguageEntry[];
  achievements: AchievementEntry[];
  onCertifications: (v: CertificationEntry[]) => void;
  onCourses: (v: CourseEntry[]) => void;
  onLanguages: (v: LanguageEntry[]) => void;
  onAchievements: (v: AchievementEntry[]) => void;
}

export function ExtrasSection(p: Props) {
  return (
    <div className="space-y-6">
      <SectionCard title="Certifications">
        <RepeatableList
          items={p.certifications} onChange={p.onCertifications} createItem={newCertification} max={LIMITS.certifications}
          addLabel="Add certification" emptyText="No certifications added yet."
          itemLabel={(c, i) => c.name || `Certification ${i + 1}`}
          renderItem={(c, update) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Name" id={`cer-${c.id}-n`} maxLength={150} value={c.name} onChange={(e) => update({ name: e.target.value })} />
                <TextField label="Issuing organization" id={`cer-${c.id}-i`} maxLength={120} value={c.issuer} onChange={(e) => update({ issuer: e.target.value })} />
                <TextField label="Date" id={`cer-${c.id}-d`} type="month" value={c.date} onChange={(e) => update({ date: e.target.value })} />
                <TextField
                  label="Credential link (optional)" id={`cer-${c.id}-u`} maxLength={200} value={c.credentialUrl}
                  onChange={(e) => update({ credentialUrl: e.target.value })}
                  onBlur={() => c.credentialUrl && update({ credentialUrl: normalizeUrl(c.credentialUrl) })}
                  error={!isValidUrl(c.credentialUrl) ? "Enter a valid link." : undefined}
                />
              </div>
            </>
          )}
        />
      </SectionCard>

      <SectionCard title="Courses">
        <RepeatableList
          items={p.courses} onChange={p.onCourses} createItem={newCourse} max={LIMITS.courses}
          addLabel="Add course" emptyText="No courses added yet."
          itemLabel={(c, i) => c.name || `Course ${i + 1}`}
          renderItem={(c, update) => (
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField label="Course name" id={`crs-${c.id}-n`} maxLength={150} value={c.name} onChange={(e) => update({ name: e.target.value })} />
              <TextField label="Provider" id={`crs-${c.id}-p`} maxLength={120} placeholder="Coursera, Udemy…" value={c.provider} onChange={(e) => update({ provider: e.target.value })} />
              <TextField label="Date" id={`crs-${c.id}-d`} type="month" value={c.date} onChange={(e) => update({ date: e.target.value })} />
            </div>
          )}
        />
      </SectionCard>

      <SectionCard title="Languages">
        <RepeatableList
          items={p.languages} onChange={p.onLanguages} createItem={newLanguage} max={LIMITS.languages}
          addLabel="Add language" emptyText="No languages added yet."
          itemLabel={(l, i) => l.name || `Language ${i + 1}`}
          renderItem={(l, update) => (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Language" id={`lng-${l.id}-n`} maxLength={60} value={l.name} onChange={(e) => update({ name: e.target.value })} />
              <SelectField label="Proficiency" id={`lng-${l.id}-p`} options={PROFICIENCY_LEVELS} value={l.proficiency} onChange={(e) => update({ proficiency: e.target.value })} />
            </div>
          )}
        />
      </SectionCard>

      <SectionCard title="Achievements">
        <RepeatableList
          items={p.achievements} onChange={p.onAchievements} createItem={newAchievement} max={LIMITS.achievements}
          addLabel="Add achievement" emptyText="No achievements added yet."
          itemLabel={(a, i) => a.title || `Achievement ${i + 1}`}
          renderItem={(a, update) => (
            <>
              <TextField label="Title" id={`ach-${a.id}-t`} maxLength={150} placeholder="Dean's List, Hackathon winner…" value={a.title} onChange={(e) => update({ title: e.target.value })} />
              <TextArea label="Details (optional)" id={`ach-${a.id}-d`} rows={2} maxLength={500} value={a.description} onChange={(e) => update({ description: e.target.value })} />
            </>
          )}
        />
      </SectionCard>
    </div>
  );
}
