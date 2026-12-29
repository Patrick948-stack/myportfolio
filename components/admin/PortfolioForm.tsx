"use client";

import RepeatableList from "@/components/admin/RepeatableList";
import { updatePortfolioAction } from "@/app/admin/site-actions";
import type { PortfolioContent } from "@/types";

export default function PortfolioForm({ content }: { content: PortfolioContent }) {
  return (
    <form action={updatePortfolioAction} className="flex max-w-2xl flex-col gap-6">
      <RepeatableList
        name="items"
        addLabel="Add project"
        initialItems={content.items}
        fields={[
          { name: "title", label: "Title", french: true },
          { name: "description", label: "Description", type: "textarea", french: true },
          { name: "track", label: "Show on", type: "select", options: ["software", "mechanical", "both"] },
          { name: "image", label: "Thumbnail image", type: "image" },
          { name: "href", label: "Link (GitHub, live site, or # if none)" },
          { name: "demoHref", label: "Demo link (optional)", type: "url" },
          { name: "tags", label: "Filter tags", type: "array" },
          { name: "years", label: "Years (for example 2025–26)", french: true },
          { name: "org", label: "Kind of project (for example Personal project)", french: true },
          { name: "role", label: "Your role", french: true },
          { name: "status", label: "Status (for example Tested in simulation)", french: true },
          { name: "stack", label: "Stack", type: "array", french: true },
          { name: "problem", label: "Problem", type: "textarea", french: true },
          { name: "approach", label: "Approach", type: "textarea", french: true },
          { name: "result", label: "Result", type: "textarea", french: true },
          { name: "gallery", label: "More images", type: "gallery" },
        ]}
      />

      <button
        type="submit"
        className="w-fit rounded-lg bg-[#ff004f] px-6 py-3 text-sm font-medium text-white"
      >
        Save
      </button>
    </form>
  );
}
