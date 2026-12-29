"use client";

import RepeatableList from "@/components/admin/RepeatableList";
import { updateServicesAction } from "@/app/admin/site-actions";
import type { ServicesContent } from "@/types";

const SERVICE_ICON_OPTIONS = ["flask", "code", "microchip", "rocket", "bolt", "cloud", "tools", "cubes"];

export default function ServicesForm({ content }: { content: ServicesContent }) {
  return (
    <form action={updateServicesAction} className="flex max-w-2xl flex-col gap-6">
      <RepeatableList
        name="items"
        addLabel="Add service"
        initialItems={content.items}
        fields={[
          { name: "iconKey", label: "Icon", type: "select", options: SERVICE_ICON_OPTIONS },
          { name: "title", label: "Title", french: true },
          { name: "description", label: "Description", type: "textarea", french: true },
          { name: "extra", label: "Extra note (optional)", type: "textarea", french: true },
          { name: "stack", label: "Stack / tags", type: "array", french: true },
          { name: "ctaLabel", label: "Button label", french: true },
          { name: "ctaHref", label: "Button link (e.g. #contact or /blog)" },
          { name: "track", label: "Show on", type: "select", options: ["both", "mechanical", "software"] },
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
