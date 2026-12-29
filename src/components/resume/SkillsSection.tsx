import type { SkillsData } from "@/types/resume";
import { LIMITS } from "@/lib/resume";
import { SectionCard } from "./SectionCard";
import { TagInput } from "./TagInput";

export function SkillsSection({ skills, onChange }: { skills: SkillsData; onChange: (s: SkillsData) => void }) {
  return (
    <SectionCard title="Skills" description="List only skills you genuinely have.">
      <TagInput
        label="Technical skills"
        values={skills.technical}
        max={LIMITS.skills}
        placeholder="e.g. Python, React, SQL"
        onChange={(technical) => onChange({ ...skills, technical })}
      />
      <TagInput
        label="Soft skills"
        values={skills.soft}
        max={LIMITS.skills}
        placeholder="e.g. Communication, Teamwork"
        onChange={(soft) => onChange({ ...skills, soft })}
      />
    </SectionCard>
  );
}
