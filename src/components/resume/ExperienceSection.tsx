import type { ExperienceEntry } from "@/types/resume";
import { LIMITS, newExperience } from "@/lib/resume";
import { TextField } from "@/components/ui/TextField";
import { TextArea } from "@/components/ui/TextArea";
import { DateRange } from "./DateRange";
import { RepeatableList } from "./RepeatableList";
import { SectionCard } from "./SectionCard";

export function ExperienceSection({ items, onChange }: { items: ExperienceEntry[]; onChange: (v: ExperienceEntry[]) => void }) {
  return (
    <SectionCard title="Work experience" description="Include internships and part-time roles. No experience yet? Skip this and add projects instead.">
      <RepeatableList
        items={items}
        onChange={onChange}
        createItem={newExperience}
        max={LIMITS.experience}
        addLabel="Add experience"
        emptyText="No experience added yet."
        itemLabel={(e, i) => [e.jobTitle, e.company].filter(Boolean).join(" at ") || `Experience ${i + 1}`}
        renderItem={(e, update) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Job title" id={`exp-${e.id}-t`} maxLength={120} value={e.jobTitle} onChange={(ev) => update({ jobTitle: ev.target.value })} />
              <TextField label="Company" id={`exp-${e.id}-c`} maxLength={120} value={e.company} onChange={(ev) => update({ company: ev.target.value })} />
              <TextField label="Location (optional)" id={`exp-${e.id}-l`} maxLength={100} value={e.location} onChange={(ev) => update({ location: ev.target.value })} />
            </div>
            <DateRange idPrefix={`exp-${e.id}`} start={e.startDate} end={e.endDate} current={e.current} currentLabel="I currently work here" onChange={update} />
            <TextArea
              label="Responsibilities & achievements"
              id={`exp-${e.id}-r`}
              rows={5}
              maxLength={2500}
              hint="One bullet point per line. Describe what you actually did."
              value={e.responsibilities.join("\n")}
              onChange={(ev) => update({ responsibilities: ev.target.value.split("\n") })}
            />
          </>
        )}
      />
    </SectionCard>
  );
}
