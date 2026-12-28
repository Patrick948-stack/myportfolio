import { describe, expect, it } from "vitest";
import { renderWithProviders } from "../test-utils";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import Portfolio from "@/components/Portfolio";
import type { PortfolioContent } from "@/types";

const content: PortfolioContent = {
  items: [
    {
      id: "p1",
      title: "Test Project",
      description: "A test project.",
      image: "/images/work-1.png",
      href: "https://github.com/example/test",
    },
  ],
};

describe("Portfolio", () => {
  it("renders multiple project cards", () => {
    const { container } = renderWithProviders(<Portfolio content={content} />);
    expect(screen.getByRole("heading", { name: "Test Project" })).toBeInTheDocument();
    expect(screen.getByText("A test project.")).toBeVisible();
    expect(screen.getByRole("link", { name: "View project: Test Project" })).toHaveAttribute(
      "href", "https://github.com/example/test"
    );
    // Decorative: the title right beside it already names the project.
    expect(container.querySelector('img[alt=""]')).toBeInTheDocument();
  });

  it("filters by tag and brings everything back", async () => {
    const project = (id: string, tags: string[]) => ({
      id, title: `Project ${id}`, description: "Text.", href: "#", tags,
    });
    renderWithProviders(
      <Portfolio
        content={{ items: [project("a", ["Physics"]), project("b", ["Web"]), project("c", ["Physics", "Web"])] }}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Physics" }));
    await waitFor(() => expect(screen.queryByRole("heading", { name: "Project b" })).toBeNull());
    expect(screen.getByRole("heading", { name: "Project c" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(await screen.findByRole("heading", { name: "Project b" })).toBeInTheDocument();
  });

  it("does not link a project that has nowhere to link to", () => {
    renderWithProviders(
      <Portfolio content={{ items: [{ id: "x", title: "Offline", description: "Text.", href: "#" }] }} />
    );
    expect(screen.queryByRole("link", { name: /Offline/ })).toBeNull();
  });
});
