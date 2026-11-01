import { vi, describe, it, expect, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";

let currentPathname = "/";

vi.mock("next/navigation", () => ({
  usePathname: () => currentPathname,
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
    onClick?: React.MouseEventHandler;
  }) => React.createElement("a", props, children),
}));

vi.mock("lucide-react", () => ({
  Home: (props: Record<string, unknown>) =>
    React.createElement("svg", { ...props, "data-testid": "icon-home" }),
  Layers: (props: Record<string, unknown>) =>
    React.createElement("svg", { ...props, "data-testid": "icon-layers" }),
  Package: (props: Record<string, unknown>) =>
    React.createElement("svg", { ...props, "data-testid": "icon-products" }),
  Compass: (props: Record<string, unknown>) =>
    React.createElement("svg", { ...props, "data-testid": "icon-approach" }),
  Send: (props: Record<string, unknown>) =>
    React.createElement("svg", { ...props, "data-testid": "icon-contact" }),
}));

describe("MobileBottomNav", () => {
  beforeEach(() => {
    currentPathname = "/";
  });

  it("renders all 5 tabs with their labels and icons", () => {
    render(React.createElement(MobileBottomNav));

    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("Services")).toBeInTheDocument();
    expect(screen.getByText("Products")).toBeInTheDocument();
    expect(screen.getByText("Approach")).toBeInTheDocument();
    expect(screen.getByText("Contact")).toBeInTheDocument();

    expect(screen.getByTestId("icon-home")).toBeInTheDocument();
    expect(screen.getByTestId("icon-layers")).toBeInTheDocument();
    expect(screen.getByTestId("icon-products")).toBeInTheDocument();
    expect(screen.getByTestId("icon-approach")).toBeInTheDocument();
    expect(screen.getByTestId("icon-contact")).toBeInTheDocument();
  });

  it("links to correct destinations", () => {
    render(React.createElement(MobileBottomNav));

    const homeLink = screen.getByRole("link", { name: /home/i });
    const servicesLink = screen.getByRole("link", { name: /services/i });
    const productsLink = screen.getByRole("link", { name: /products/i });
    const approachLink = screen.getByRole("link", { name: /approach/i });
    const contactLink = screen.getByRole("link", { name: /contact/i });

    expect(homeLink).toHaveAttribute("href", "/");
    expect(servicesLink).toHaveAttribute("href", "/#services");
    expect(productsLink).toHaveAttribute("href", "/products");
    expect(approachLink).toHaveAttribute("href", "/#approach");
    expect(contactLink).toHaveAttribute("href", "/#contact");
  });

  it("applies fixed bottom and lg:hidden responsive styling", () => {
    render(React.createElement(MobileBottomNav));
    const nav = screen.getByRole("navigation", {
      name: /mobile navigation tabs/i,
    });
    expect(nav).toHaveClass("fixed");
    expect(nav).toHaveClass("bottom-0");
    expect(nav).toHaveClass("lg:hidden");
  });

  it("highlights Products tab when pathname is /products", () => {
    currentPathname = "/products";
    render(React.createElement(MobileBottomNav));

    const productsLink = screen.getByRole("link", { name: /products/i });
    expect(productsLink).toHaveClass("text-[#d99a36]");
  });

  it("highlights Home tab by default on homepage", () => {
    currentPathname = "/";
    render(React.createElement(MobileBottomNav, { activeSection: "home" }));

    const homeLink = screen.getByRole("link", { name: /home/i });
    expect(homeLink).toHaveClass("text-[#d99a36]");
  });

  it("highlights Services tab when activeSection is services", () => {
    currentPathname = "/";
    render(React.createElement(MobileBottomNav, { activeSection: "services" }));

    const servicesLink = screen.getByRole("link", { name: /services/i });
    expect(servicesLink).toHaveClass("text-[#d99a36]");
  });

  it("calls onSelectSection callback when a tab is clicked", () => {
    const handleSelect = vi.fn();
    render(
      React.createElement(MobileBottomNav, {
        activeSection: "home",
        onSelectSection: handleSelect,
      })
    );

    const contactLink = screen.getByRole("link", { name: /contact/i });
    fireEvent.click(contactLink);

    expect(handleSelect).toHaveBeenCalledWith("contact");
  });
});
