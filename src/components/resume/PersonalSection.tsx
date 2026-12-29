import type { PersonalInfo } from "@/types/resume";
import { isValidEmail, isValidUrl, normalizeUrl } from "@/lib/resume";
import { TextField } from "@/components/ui/TextField";
import { TextArea } from "@/components/ui/TextArea";
import { SectionCard } from "./SectionCard";

interface Props {
  personal: PersonalInfo;
  summary: string;
  onPersonal: (p: PersonalInfo) => void;
  onSummary: (s: string) => void;
}

export function PersonalSection({ personal, summary, onPersonal, onSummary }: Props) {
  const set = (k: keyof PersonalInfo) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onPersonal({ ...personal, [k]: e.target.value });
  const fixUrl = (k: "linkedin" | "github" | "portfolio") => () =>
    personal[k] && onPersonal({ ...personal, [k]: normalizeUrl(personal[k]) });

  return (
    <SectionCard title="Personal details" description="How employers will contact you. Pre-filled from your profile.">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Full name" name="fullName" maxLength={100} value={personal.fullName} onChange={set("fullName")} />
        <TextField
          label="Email" name="email" type="email" maxLength={120} value={personal.email} onChange={set("email")}
          error={personal.email && !isValidEmail(personal.email) ? "Enter a valid email address." : undefined}
        />
        <TextField label="Phone" name="phone" type="tel" maxLength={30} value={personal.phone} onChange={set("phone")} />
        <TextField label="Location" name="location" maxLength={100} placeholder="City, Country" value={personal.location} onChange={set("location")} />
        <TextField
          label="LinkedIn" name="linkedin" maxLength={200} placeholder="linkedin.com/in/your-name"
          value={personal.linkedin} onChange={set("linkedin")} onBlur={fixUrl("linkedin")}
          error={!isValidUrl(personal.linkedin) ? "Enter a valid link." : undefined}
        />
        <TextField
          label="GitHub" name="github" maxLength={200} placeholder="github.com/your-username"
          value={personal.github} onChange={set("github")} onBlur={fixUrl("github")}
          error={!isValidUrl(personal.github) ? "Enter a valid link." : undefined}
        />
        <TextField
          label="Portfolio / website" name="portfolio" maxLength={200} placeholder="yourname.dev"
          value={personal.portfolio} onChange={set("portfolio")} onBlur={fixUrl("portfolio")}
          error={!isValidUrl(personal.portfolio) ? "Enter a valid link." : undefined}
        />
      </div>
      <TextArea
        label="Professional summary (optional)" name="summary" rows={4} maxLength={1500}
        placeholder="2–4 sentences about your background and goals. You can write it yourself now; AI help for this arrives in a later module."
        value={summary} onChange={(e) => onSummary(e.target.value)}
      />
    </SectionCard>
  );
}
