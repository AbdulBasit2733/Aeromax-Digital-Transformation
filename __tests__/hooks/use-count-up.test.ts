import { vi, describe, it, expect, beforeEach } from "vitest";
import React from "react";
import { render, screen, cleanup } from "@testing-library/react";
import { CountUpStat } from "@/hooks/use-count-up";

const mockObserve = vi.fn();
const mockDisconnect = vi.fn();

beforeEach(() => {
  cleanup();
  mockObserve.mockClear();
  mockDisconnect.mockClear();

  class MockIntersectionObserver {
    constructor(public callback: IntersectionObserverCallback) {}
    observe = mockObserve;
    disconnect = mockDisconnect;
    unobserve = vi.fn();
    root = null;
    rootMargin = "";
    thresholds: number[] = [];
    takeRecords = vi.fn().mockReturnValue([]);
  }
  global.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver;
});

describe("CountUpStat", () => {
  it("renders initial display value with suffix", () => {
    render(React.createElement("div", { "data-testid": "wrapper" },
      React.createElement(CountUpStat, { end: 100, suffix: "+ HP" })
    ));
    expect(screen.getByTestId("wrapper").textContent).toBe("0+ HP");
  });

  it("renders initial display value with custom prefix", () => {
    render(React.createElement("div", { "data-testid": "wrapper" },
      React.createElement(CountUpStat, { end: 50, prefix: "$", suffix: "" })
    ));
    expect(screen.getByTestId("wrapper").textContent).toBe("$0");
  });

  it("observer is created and observes the element", () => {
    render(React.createElement(CountUpStat, { end: 100 }));
    expect(mockObserve).toHaveBeenCalled();
  });

  it("cleans up observer on unmount", () => {
    const { unmount } = render(React.createElement(CountUpStat, { end: 100 }));
    unmount();
    expect(mockDisconnect).toHaveBeenCalled();
  });
});
