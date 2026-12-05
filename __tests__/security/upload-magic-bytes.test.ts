import { describe, it, expect } from "vitest";
import { hasValidMagicBytes } from "@/lib/supabase";

describe("hasValidMagicBytes", () => {
  it("accepts valid JPEG, PNG, WebP, and PDF headers", () => {
    expect(hasValidMagicBytes(Buffer.from([0xff, 0xd8, 0xff, 0xe0]), "image/jpeg")).toBe(true);
    expect(hasValidMagicBytes(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]), "image/png")).toBe(true);
    expect(
      hasValidMagicBytes(
        Buffer.from([0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]),
        "image/webp"
      )
    ).toBe(true);
    expect(hasValidMagicBytes(Buffer.from("%PDF-1.7"), "application/pdf")).toBe(true);
  });

  it("rejects mismatched or spoofed MIME types", () => {
    expect(hasValidMagicBytes(Buffer.from("<script>alert(1)</script>"), "image/jpeg")).toBe(false);
    expect(hasValidMagicBytes(Buffer.from([0x89, 0x50, 0x4e, 0x47]), "image/jpeg")).toBe(false);
    expect(hasValidMagicBytes(Buffer.from("tiny"), "image/webp")).toBe(false);
    expect(hasValidMagicBytes(Buffer.from("%PDF-1.7"), "text/html")).toBe(false);
  });
});
