import type { EducationEntry } from "@/types/resume";
import { LIMITS, newEducation } from "@/lib/resume";
import { TextField } from "@/components/ui/TextField";
import { TextArea } from "@/components/ui/TextArea";
import { DateRange } from "./DateRange";
import { RepeatableList } from "./RepeatableList";
import { SectionCard } from "./SectionCard";

export function EducationSection({ items, onChange }: { items: EducationEntry[]; onChange: (v: EducationEntry[]) => void }) {
  return (
    <SectionCard title="Education" description="Add your degrees and qualifications, most recent first.">
      <RepeatableList
        items={items}
        onChange={onChange}
        createItem={newEducation}
        max={LIMITS.education}
        addLabel="Add education"
        emptyText="No education added yet."
        itemLabel={(e, i) => e.qualification || e.institution || `Education ${i + 1}`}
        renderItem={(e, update) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Qualification / degree" id={`edu-${e.id}-q`} maxLength={120} placeholder="BS Computer Science" value={e.qualification} onChange={(ev) => update({ qualification: ev.target.value })} />
              <TextField label="Institution" id={`edu-${e.id}-i`} maxLength={120} value={e.institution} onChange={(ev) => update({ institution: ev.target.value })} />
            </div>
            <DateRange idPrefix={`edu-${e.id}`} start={e.startDate} end={e.endDate} current={e.current} currentLabel="I'm currently studying here" onChange={update} />
            <TextField label="Grade / CGPA (optional)" id={`edu-${e.id}-g`} maxLength={40} placeholder="3.6 / 4.0" value={e.grade} onChange={(ev) => update({ grade: ev.target.value })} />
            <TextArea label="Relevant details (optional)" id={`edu-${e.id}-d`} rows={3} maxLength={600} placeholder="Relevant coursework, thesis, honours…" value={e.details} onChange={(ev) => update({ details: ev.target.value })} />
          </>
        )}
      />
    </SectionCard>
  );
}
