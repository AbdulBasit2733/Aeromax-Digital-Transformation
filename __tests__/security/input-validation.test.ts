import { describe, it, expect, vi, beforeEach } from "vitest";
import { submitInquiryAction } from "@/actions/inquiries";
import { uploadProjectMediaAction } from "@/actions/upload";
import { store } from "@/lib/store";

// Mock next/headers
vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers({ "x-real-ip": "192.168.1.10" })),
}));

// Mock next/cache
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

// Mock auth
vi.mock("@/auth", () => ({
  auth: vi.fn(),
}));

import { auth } from "@/auth";

describe("Security Hardening: Input Validation & Threat Prevention", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Anti-Spam Honeypot Detection", () => {
    it("silently discards spam bots that populate the honeypot field", async () => {
      const initialInquiries = await store.getInquiries();
      const initialCount = initialInquiries.length;

      const result = await submitInquiryAction({
        name: "Bot Automator",
        email: "bot@spammer.net",
        message: "Buy our cheap backlink packages immediately!",
        service: "HVAC",
        website_hp: "https://spamlink.xyz", // Bot trapped
      });

      expect(result.success).toBe(true);
      expect(result.data?.inquiryId).toBe("inq-bot-discarded");

      // Verify that no inquiry was persisted in the store
      const updatedInquiries = await store.getInquiries();
      expect(updatedInquiries.length).toBe(initialCount);
    });
  });

  describe("Public Form Boundary & Length Limits", () => {
    it("rejects names exceeding 100 characters", async () => {
      const excessiveName = "A".repeat(101);
      const result = await submitInquiryAction({
        name: excessiveName,
        email: "valid@aeromax.com",
        message: "Valid project specifications for industrial facility.",
        service: "HVAC",
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain("up to 100 characters");
    });

    it("rejects invalid email formats", async () => {
      const result = await submitInquiryAction({
        name: "Ramesh Sharma",
        email: "invalid-email-address",
        message: "Valid specifications for air handling unit.",
        service: "Mechanical",
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain("valid email address");
    });

    it("rejects phone numbers exceeding 25 characters", async () => {
      const excessivePhone = "+91 " + "9".repeat(30);
      const result = await submitInquiryAction({
        name: "Ramesh Sharma",
        email: "ramesh@example.com",
        phone: excessivePhone,
        message: "Valid project requirements for cleanroom.",
        service: "HVAC",
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain("Phone number is too long");
    });

    it("rejects messages exceeding 3000 characters", async () => {
      const floodMessage = "X".repeat(3001);
      const result = await submitInquiryAction({
        name: "Ramesh Sharma",
        email: "ramesh@example.com",
        message: floodMessage,
        service: "HVAC",
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain("between 5 and 3000 characters");
    });
  });

  describe("File Upload Restrictions & SVG Defense", () => {
    it("rejects SVG files to prevent stored cross-site scripting (XSS)", async () => {
      // Mock active admin session so upload auth passes and checks format
      vi.mocked(auth).mockResolvedValueOnce({
        user: { email: "admin@aeromaxengineering.com", role: "admin" },
      } as unknown as Awaited<ReturnType<typeof auth>>);

      const fakeSvgFile = new File(
        [`<svg xmlns="http://www.w3.org/2000/svg"><script>alert('XSS')</script></svg>`],
        "exploit.svg",
        { type: "image/svg+xml" }
      );

      const formData = new FormData();
      formData.append("file", fakeSvgFile);

      const result = await uploadProjectMediaAction(formData);

      expect(result.success).toBe(false);
      expect(result.error).toContain("Invalid file format");
      expect(result.error).not.toContain("SVG");
    });
  });
});
