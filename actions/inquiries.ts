"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { store, Inquiry } from "@/lib/store";
import { contactRateLimiter, getClientIp } from "@/lib/rate-limit";

export interface SubmitInquiryInput {
  name: string;
  email: string;
  phone?: string;
  service: string;
  message: string;
}

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  retryAfter?: number;
}

/**
 * Server Action: Submit a client inquiry from the public website
 */
export async function submitInquiryAction(
  input: SubmitInquiryInput
): Promise<ActionResult<{ inquiryId: string; message: string }>> {
  try {
    const headersList = await headers();
    const ip = getClientIp(headersList);

    // 1. Sliding-window rate limit validation
    const rateLimit = await contactRateLimiter.check(`contact:${ip}`);
    if (!rateLimit.success) {
      return {
        success: false,
        error: "Too many messages sent. Please wait before submitting another inquiry.",
        retryAfter: rateLimit.retryAfter,
      };
    }

    // 2. Input validation
    const { name, email, phone, service, message } = input;
    if (!name || name.trim().length < 2) {
      return { success: false, error: "Please provide a valid full name." };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      return { success: false, error: "Please provide a valid email address." };
    }

    if (!message || message.trim().length < 5) {
      return {
        success: false,
        error: "Please provide project specifications of at least 5 characters.",
      };
    }

    // 3. Store inquiry in Prisma / PostgreSQL / store
    const saved = await store.addInquiry({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? String(phone).trim() : undefined,
      service: service ? String(service).trim() : "General Engineering",
      message: message.trim(),
    });

    // 4. Revalidate admin dashboards
    revalidatePath("/admin");
    revalidatePath("/admin/inquiries");

    return {
      success: true,
      data: {
        inquiryId: saved.id,
        message:
          "Your inquiry has been received. Our team will review your requirement and get back to you shortly.",
      },
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Internal server error occurred.",
    };
  }
}

/**
 * Server Action: Fetch all inquiries for administrative review
 */
export async function getInquiriesAction(): Promise<ActionResult<Inquiry[]>> {
  try {
    const inquiries = await store.getInquiries();
    return { success: true, data: inquiries };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load inquiries.",
    };
  }
}

/**
 * Server Action: Update the status of an inquiry
 */
export async function updateInquiryStatusAction(
  id: string,
  status: Inquiry["status"]
): Promise<ActionResult<{ id: string; status: Inquiry["status"] }>> {
  try {
    if (!id || !status) {
      return { success: false, error: "Missing inquiry ID or status value." };
    }

    const updated = await store.updateInquiryStatus(id, status);
    if (!updated) {
      return { success: false, error: "Inquiry not found." };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/inquiries");

    return { success: true, data: { id, status } };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update inquiry status.",
    };
  }
}
