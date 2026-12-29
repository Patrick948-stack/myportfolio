import { describe, expect, it } from "vitest";
import { ART_HEIGHT, ART_WIDTH, drawingFor } from "@/data/binary-art";
import { digitsFor } from "@/components/BinaryArt";
import { brightness, facing, makeWall, ROWS } from "@/lib/wall";
import { descriptions } from "@/scripts/coming-next-text.mjs";
import { fillNext, fingerprint } from "@/scripts/fill-coming-next.mjs";

describe("makeWall", () => {
  it.each([1, 2, 5, 20, 21, 22, 43, 100])("fits every one of %i projects, with no holes", (count) => {
    const { bricks, columns } = makeWall(count);
    expect(bricks).toHaveLength(columns * ROWS);
    expect(bricks.filter((brick) => !brick.copy).map((brick) => brick.project)).toEqual([...Array(count).keys()]);
    expect(new Set(bricks.map(({ row, column }) => `${row},${column}`)).size).toBe(bricks.length);
  });

  it("puts the second copy of 21 projects on the far side", () => {
    const wall = makeWall(21);
    expect(wall.columns).toBe(14);
    for (const brick of wall.bricks.filter((b) => b.copy)) {
      const first = wall.bricks.find((b) => b.project === brick.project)!;
      expect([brick.column - first.column, brick.row]).toEqual([7, first.row]);
    }
  });

  it("knows which way a column faces after any number of turns", () => {
    const wall = makeWall(21);
    expect(facing(wall, 0, 0)).toBe(0);
    expect(facing(wall, 0, 730)).toBeCloseTo(10);
    expect(facing(wall, 13, 0)).toBeCloseTo(-wall.step);
    expect(brightness(0)).toBe(1);
    expect(brightness(180)).toBeLessThan(0.1);
  });
});

describe("drawings", () => {
  it("each project has its own, all the same size", () => {
    const seen = Object.keys(descriptions).map((id) => drawingFor(id).join("\n"));
    expect(new Set(seen).size).toBe(21);
    for (const id of [...Object.keys(descriptions), "something new", "constructor"]) {
      expect(drawingFor(id)).toHaveLength(ART_HEIGHT);
      for (const line of drawingFor(id)) expect(line).toMatch(new RegExp(`^[.#*]{${ART_WIDTH}}$`));
    }
  });

  it("has exactly one digit in every place, the same each time", () => {
    const { dim, bright, pink } = digitsFor("clev");
    expect(digitsFor("clev")).toEqual({ dim, bright, pink });
    [...dim].forEach((mark, i) => {
      if (mark !== "\n") expect([mark, bright[i], pink[i]].filter((m) => m !== " ")).toHaveLength(1);
    });
  });
});

describe("fillNext", () => {
  const source = { a: { description: { from: fingerprint("Old"), to: "New" } } };
  const project = { id: "a", name: "A", description: "Old", todos: [{ id: "1", text: "I build it", done: true }] };

  it("replaces text it knows, and nothing the second time", () => {
    const { data, changes, kept } = fillNext({ items: [project] }, source);
    expect(data.items[0]).toEqual({ ...project, description: "New", todos: [{ id: "1", text: "Build it", done: true }] });
    expect([changes.length, kept]).toEqual([2, []]);
    expect(fillNext(data, source).changes).toEqual([]);
  });

  it("keeps text that was edited since", () => {
    const { data, kept } = fillNext({ items: [{ ...project, description: "Edited" }] }, source);
    expect(data.items[0].description).toBe("Edited");
    expect(kept).toEqual(["a.description"]);
  });
});
