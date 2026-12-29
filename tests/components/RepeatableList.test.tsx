import { expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import RepeatableList from "@/components/admin/RepeatableList";

vi.mock("@/lib/upload-client", () => ({ uploadImageClient: async () => "https://blob.example/new.png" }));

const saved = (container: HTMLElement) => JSON.parse(container.querySelector<HTMLInputElement>("input[type=hidden]")!.value);

it("lets you type a comma separated list", async () => {
  const { container } = render(<RepeatableList name="items" initialItems={[{ stack: [] }]} fields={[{ name: "stack", label: "Stack", type: "array" }]} />);
  await userEvent.type(screen.getByLabelText("Stack"), "Python, PyQt6");
  expect(saved(container)).toEqual([{ stack: ["Python", "PyQt6"] }]);
});

it("moves lists along with their items", async () => {
  render(<RepeatableList name="items" initialItems={[{ stack: ["A"] }, { stack: ["B"] }]} fields={[{ name: "stack", label: "Stack", type: "array" }]} />);
  fireEvent.click(screen.getAllByRole("button", { name: "Move down" })[0]);
  expect(screen.getAllByLabelText("Stack").map((el) => (el as HTMLInputElement).value)).toEqual(["B", "A"]);
});

it("edits images with alt text and captions, including on older items without any", async () => {
  const { container } = render(<RepeatableList name="items" initialItems={[{ title: "Old" }]} fields={[{ name: "gallery", label: "More images", type: "gallery" }]} />);
  fireEvent.click(screen.getByRole("button", { name: "+ Add image" }));
  await userEvent.upload(screen.getByLabelText("More images"), new File(["x"], "x.png", { type: "image/png" }));
  await userEvent.type(screen.getByLabelText("Image 1: caption"), "A caption");
  await userEvent.type(screen.getByLabelText("Image 1: what it shows, for screen readers"), "A thing");
  expect(saved(container)).toEqual([{ title: "Old", gallery: [{ src: "https://blob.example/new.png", alt: "A thing", caption: "A caption" }] }]);
  fireEvent.click(screen.getByRole("button", { name: "Remove image" }));
  expect(saved(container)[0].gallery).toEqual([]);
});

it("puts the French beside its English, and moves them together", async () => {
  const items = [{ title: "One", fr: { title: "Un" } }, { title: "Two" }];
  const { container } = render(<RepeatableList name="items" initialItems={items} fields={[{ name: "title", label: "Title", french: true }]} />);
  await userEvent.type(screen.getAllByLabelText("Title in French")[1], "Deux");
  fireEvent.click(screen.getAllByRole("button", { name: "Move down" })[0]);
  expect(JSON.parse(container.querySelector<HTMLInputElement>("input[type=hidden]")!.value)).toEqual([
    { title: "Two", fr: { title: "Deux" } },
    { title: "One", fr: { title: "Un" } },
  ]);
});
