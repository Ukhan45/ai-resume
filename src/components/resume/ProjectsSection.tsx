import type { ProjectEntry } from "@/types/resume";
import { isValidUrl, LIMITS, newProject, normalizeUrl } from "@/lib/resume";
import { TextField } from "@/components/ui/TextField";
import { TextArea } from "@/components/ui/TextArea";
import { RepeatableList } from "./RepeatableList";
import { SectionCard } from "./SectionCard";
import { TagInput } from "./TagInput";

export function ProjectsSection({ items, onChange }: { items: ProjectEntry[]; onChange: (v: ProjectEntry[]) => void }) {
  return (
    <SectionCard title="Projects" description="Academic, personal or professional projects you built or contributed to.">
      <RepeatableList
        items={items}
        onChange={onChange}
        createItem={newProject}
        max={LIMITS.projects}
        addLabel="Add project"
        emptyText="No projects added yet."
        itemLabel={(p, i) => p.title || `Project ${i + 1}`}
        renderItem={(p, update) => (
          <>
            <TextField label="Project title" id={`prj-${p.id}-t`} maxLength={120} value={p.title} onChange={(ev) => update({ title: ev.target.value })} />
            <TextArea label="Description" id={`prj-${p.id}-d`} rows={4} maxLength={1200} hint="What it does and what your role was." value={p.description} onChange={(ev) => update({ description: ev.target.value })} />
            <TagInput label="Technologies used" values={p.technologies} max={30} placeholder="e.g. Next.js, Firebase" onChange={(technologies) => update({ technologies })} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Live link (optional)" id={`prj-${p.id}-l`} maxLength={200} value={p.liveUrl}
                onChange={(ev) => update({ liveUrl: ev.target.value })}
                onBlur={() => p.liveUrl && update({ liveUrl: normalizeUrl(p.liveUrl) })}
                error={!isValidUrl(p.liveUrl) ? "Enter a valid link." : undefined}
              />
              <TextField
                label="Source code link (optional)" id={`prj-${p.id}-r`} maxLength={200} value={p.repoUrl}
                onChange={(ev) => update({ repoUrl: ev.target.value })}
                onBlur={() => p.repoUrl && update({ repoUrl: normalizeUrl(p.repoUrl) })}
                error={!isValidUrl(p.repoUrl) ? "Enter a valid link." : undefined}
              />
            </div>
          </>
        )}
      />
    </SectionCard>
  );
}
