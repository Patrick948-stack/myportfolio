"use client";

import { useState } from "react";
import { uploadImageClient } from "@/lib/upload-client";
import type { ProjectImage } from "@/types";

export interface ListFieldConfig {
  name: string;
  label: string;
  type?: "text" | "textarea" | "url" | "select" | "array" | "image" | "gallery";
  options?: string[];
  /** Text that visitors read, so it also gets a French box. */
  french?: boolean;
}

type ListValue = string | string[] | ProjectImage[] | undefined;
type ListItem = Record<string, ListValue> & { fr?: never };
type French = Record<string, string | string[]>;

const frenchOf = (item: ListItem) => (item as { fr?: French }).fr ?? {};

const inputClass =
  "w-full rounded-lg border border-white/10 bg-[#0a0b0d] px-3 py-2 text-sm text-white outline-none focus:border-[#ff004f]";

function blankItem(fields: ListFieldConfig[]): ListItem {
  return Object.fromEntries(
    fields.map((field) => [
      field.name,
      field.type === "array" || field.type === "gallery" ? [] : field.type === "select" ? field.options?.[0] ?? "" : "",
    ])
  );
}

function ImageValue({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  return (
    <div>
      {value && (
        // A clip shows its still picture.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value.replace(/\.mp4$/, ".webp")} alt="" className="mb-2 h-24 w-full rounded-lg object-cover" />
      )}
      <input
        id={id}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        disabled={uploading}
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          setUploading(true);
          try {
            onChange(await uploadImageClient(file));
          } catch (error) {
            alert(error instanceof Error ? error.message : "Upload failed.");
          } finally {
            setUploading(false);
          }
        }}
        className="text-sm text-[#ababab]"
      />
    </div>
  );
}

const splitList = (text: string) => text.split(",").map((s) => s.trim()).filter(Boolean);

/** Keeps the text as typed, so a comma isn't erased before the next word. */
function CommaList({ id, value, onChange }: { id: string; value: string[]; onChange: (list: string[]) => void }) {
  const [text, setText] = useState(value.join(", "));
  // Moving or removing an item puts a different list in this same input.
  const shown = splitList(text).join() === value.join() ? text : value.join(", ");
  return (
    <input
      id={id}
      value={shown}
      onChange={(e) => {
        setText(e.target.value);
        onChange(splitList(e.target.value));
      }}
      placeholder="Comma separated"
      className={inputClass}
    />
  );
}

/** The French beside an English field. Left blank, the French page shows the English. */
function FrenchField({
  id,
  field,
  value,
  onChange,
}: {
  id: string;
  field: ListFieldConfig;
  value?: string | string[];
  onChange: (value: string | string[]) => void;
}) {
  return (
    <div className="mt-2 border-l-2 border-white/10 pl-3">
      <label htmlFor={id} className="mb-1 block text-xs uppercase tracking-wider text-[#666]">
        {field.label} in French
      </label>
      {field.type === "array" ? (
        <CommaList id={id} value={(value as string[]) ?? []} onChange={onChange} />
      ) : field.type === "textarea" ? (
        <textarea id={id} lang="fr" rows={3} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      ) : (
        <input id={id} lang="fr" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      )}
    </div>
  );
}

/** Images with alt text and a caption each. */
function GalleryValue({
  id,
  value,
  onChange,
}: {
  id: string;
  value: ProjectImage[];
  onChange: (images: ProjectImage[]) => void;
}) {
  const edit = (at: number, change: Partial<ProjectImage>) =>
    onChange(value.map((image, i) => (i === at ? { ...image, ...change } : image)));
  return (
    <div className="flex flex-col gap-3">
      {value.map((image, i) => (
        <div key={i} className="flex flex-col gap-2 rounded-lg border border-white/10 p-3">
          <ImageValue id={i === 0 ? id : `${id}-${i}`} value={image.src} onChange={(src) => edit(i, { src })} />
          <input
            aria-label={`Image ${i + 1}: what it shows, for screen readers`}
            placeholder="What it shows, for screen readers"
            value={image.alt}
            onChange={(e) => edit(i, { alt: e.target.value })}
            className={inputClass}
          />
          <input
            aria-label={`Image ${i + 1}: caption`}
            placeholder="Caption"
            value={image.caption}
            onChange={(e) => edit(i, { caption: e.target.value })}
            className={inputClass}
          />
          {(["alt", "caption"] as const).map((name) => (
            <input
              key={name}
              lang="fr"
              aria-label={`Image ${i + 1}: ${name === "alt" ? "what it shows" : "caption"}, in French`}
              placeholder={name === "alt" ? "What it shows, in French" : "Caption in French"}
              value={image.fr?.[name] ?? ""}
              onChange={(e) => edit(i, { fr: { ...image.fr, [name]: e.target.value } })}
              className={inputClass}
            />
          ))}
          <button
            type="button"
            onClick={() => onChange(value.filter((_, at) => at !== i))}
            className="self-start text-xs text-[#ff004f]"
          >
            Remove image
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { src: "", alt: "", caption: "" }])}
        className="self-start text-sm font-medium text-[#ff004f]"
      >
        + Add image
      </button>
    </div>
  );
}

export default function RepeatableList({
  name,
  fields,
  initialItems,
  addLabel = "Add item",
}: {
  name: string;
  fields: ListFieldConfig[];
  // Callers pass typed domain arrays (Experience[], Project[], ...) — plain
  // interfaces don't have index signatures, so TS won't structurally match
  // them against a Record-shaped prop. Accept unknown[] and treat items as
  // generic field bags internally instead.
  initialItems: readonly unknown[];
  addLabel?: string;
}) {
  const [items, setItems] = useState<ListItem[]>(initialItems as ListItem[]);

  function updateFrench(index: number, fieldName: string, value: string | string[]) {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? ({ ...item, fr: { ...frenchOf(item), [fieldName]: value } } as unknown as ListItem) : item))
    );
  }
  function update(index: number, fieldName: string, value: ListValue) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [fieldName]: value } : item)));
  }
  function addItem() {
    setItems((prev) => [...prev, blankItem(fields)]);
  }
  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }
  function moveItem(index: number, direction: -1 | 1) {
    setItems((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(items)} readOnly />

      <div className="flex flex-col gap-4">
        {items.map((item, index) => (
          <div key={index} className="rounded-lg border border-white/10 bg-[#141414] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-[#666]">
                Item {index + 1}
              </span>
              <div className="flex items-center gap-3 text-xs text-[#ababab]">
                <button
                  type="button"
                  onClick={() => moveItem(index, -1)}
                  disabled={index === 0}
                  className="disabled:opacity-30"
                  aria-label="Move up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => moveItem(index, 1)}
                  disabled={index === items.length - 1}
                  className="disabled:opacity-30"
                  aria-label="Move down"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="text-[#ff004f]"
                >
                  Remove
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {fields.map((field) => {
                const rawValue = item[field.name];
                const fieldId = `${name}-${index}-${field.name}`;

                return (
                  <div key={field.name}>
                    <label
                      htmlFor={fieldId}
                      className="mb-1 block text-xs uppercase tracking-wider text-[#666]"
                    >
                      {field.label}
                    </label>
                    {field.type === "textarea" ? (
                      <textarea
                        id={fieldId}
                        value={(rawValue as string) ?? ""}
                        onChange={(e) => update(index, field.name, e.target.value)}
                        rows={3}
                        className={inputClass}
                      />
                    ) : field.type === "select" ? (
                      <select
                        id={fieldId}
                        value={(rawValue as string) ?? field.options?.[0] ?? ""}
                        onChange={(e) => update(index, field.name, e.target.value)}
                        className={inputClass}
                      >
                        {field.options?.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : field.type === "array" ? (
                      <CommaList
                        id={fieldId}
                        value={(rawValue as string[]) ?? []}
                        onChange={(list) => update(index, field.name, list)}
                      />
                    ) : field.type === "gallery" ? (
                      <GalleryValue
                        id={fieldId}
                        value={(rawValue as ProjectImage[]) ?? []}
                        onChange={(images) => update(index, field.name, images)}
                      />
                    ) : field.type === "image" ? (
                      <ImageValue
                        id={fieldId}
                        value={(rawValue as string) ?? ""}
                        onChange={(url) => update(index, field.name, url)}
                      />
                    ) : (
                      <input
                        id={fieldId}
                        type={field.type === "url" ? "url" : "text"}
                        value={(rawValue as string) ?? ""}
                        onChange={(e) => update(index, field.name, e.target.value)}
                        className={inputClass}
                      />
                    )}
                    {field.french && (
                      <FrenchField
                        id={`${fieldId}-fr`}
                        field={field}
                        value={frenchOf(item)[field.name]}
                        onChange={(value) => updateFrench(index, field.name, value)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addItem}
        className="mt-3 text-sm font-medium text-[#ff004f]"
      >
        + {addLabel}
      </button>
    </div>
  );
}
