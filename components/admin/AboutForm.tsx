"use client";

import ImageField from "@/components/admin/ImageField";
import RepeatableList from "@/components/admin/RepeatableList";
import { updateAboutAction } from "@/app/admin/site-actions";
import type { AboutContent } from "@/types";

const inputClass =
  "w-full rounded-lg border border-white/10 bg-[#141414] px-4 py-3 text-white outline-none focus:border-[#ff004f]";

const SKILL_ICON_OPTIONS = [
  "code",
  "cubes",
  "tools",
  "cloud",
  "concepts",
  "people",
  "language",
  "certificate",
];

const BIO_FIELDS = [
  { name: "bioMechanical", label: "Mechanical & Physics bio" },
  { name: "bioSoftware", label: "Software bio" },
  { name: "bio", label: "Fallback bio, used when a page’s own bio is empty" },
] as const;

export default function AboutForm({ content }: { content: AboutContent }) {
  return (
    <form action={updateAboutAction} className="flex max-w-2xl flex-col gap-8">
      <ImageField name="photo" label="Photo" initialUrl={content.photo} />

      {BIO_FIELDS.map(({ name, label }) => (
        <div key={name}>
          {[
            { id: name, label, value: content[name], lang: undefined },
            { id: `${name}-fr`, label: `${label}, in French`, value: content.fr?.[name], lang: "fr" },
          ].map((field) => (
            <div key={field.id} className="mb-4 last:mb-0">
              <label htmlFor={field.id} className="mb-2 block text-sm text-[#ababab]">
                {field.label} (leave a blank line between paragraphs)
              </label>
              <textarea id={field.id} name={field.id} lang={field.lang} defaultValue={field.value?.join("\n\n")} rows={8} className={inputClass} />
            </div>
          ))}
        </div>
      ))}

      <div>
        <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-[#666]">
          Skills
        </h2>
        <RepeatableList
          name="skills"
          addLabel="Add skill category"
          initialItems={content.skills}
          fields={[
            { name: "category", label: "Category name", french: true },
            { name: "iconKey", label: "Icon", type: "select", options: SKILL_ICON_OPTIONS },
            { name: "items", label: "Items", type: "array", french: true },
            { name: "track", label: "Show on", type: "select", options: ["both", "mechanical", "software"] },
          ]}
        />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-[#666]">
          Experience
        </h2>
        <RepeatableList
          name="experiences"
          addLabel="Add experience"
          initialItems={content.experiences}
          fields={[
            { name: "period", label: "Period (e.g. Jan 2025 – Present)", french: true },
            { name: "role", label: "Role", french: true },
            { name: "org", label: "Organization", french: true },
            { name: "category", label: "Category (e.g. Robotics)", french: true },
            { name: "link", label: "Link (optional)", type: "url" },
            { name: "description", label: "Description", type: "textarea", french: true },
            { name: "track", label: "Show on", type: "select", options: ["both", "mechanical", "software"] },
          ]}
        />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-[#666]">
          Education
        </h2>
        <RepeatableList
          name="educations"
          addLabel="Add education"
          initialItems={content.educations}
          fields={[
            { name: "year", label: "Year", french: true },
            { name: "institution", label: "Institution", french: true },
            { name: "location", label: "Location", french: true },
            { name: "degree", label: "Degree", french: true },
          ]}
        />
      </div>

      <button
        type="submit"
        className="w-fit rounded-lg bg-[#ff004f] px-6 py-3 text-sm font-medium text-white"
      >
        Save
      </button>
    </form>
  );
}
