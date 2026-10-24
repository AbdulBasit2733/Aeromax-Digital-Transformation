import { vi, describe, it, expect } from "vitest";
import React from "react";
import { render, screen, act } from "@testing-library/react";
import { PublicFooter } from "@/components/public-footer";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) =>
    React.createElement("img", props),
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
  }) => React.createElement("a", props, children),
}));

vi.mock("lucide-react", () => ({
  ArrowUpRight: (props: Record<string, unknown>) =>
    React.createElement("svg", { ...props, "data-testid": "arrow-up-right" }),
  Phone: (props: Record<string, unknown>) =>
    React.createElement("svg", { ...props, "data-testid": "phone" }),
}));

describe("PublicFooter", () => {
  it("renders the current year in copyright text after mount", async () => {
    await act(async () => {
      render(React.createElement(PublicFooter));
    });
    const currentYear = new Date().getFullYear().toString();
    expect(
      screen.getByText(
        (content) =>
          content.includes(currentYear) &&
          content.includes("Aeromax Engineering Solutions")
      )
    ).toBeInTheDocument();
  });

  it('contains "Aeromax Engineering Solutions"', () => {
    render(React.createElement(PublicFooter));
    expect(
      screen.getByText((content) =>
        content.includes("Aeromax Engineering Solutions")
      )
    ).toBeInTheDocument();
  });
});
