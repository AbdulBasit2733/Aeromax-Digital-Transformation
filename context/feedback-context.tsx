"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

export type FeedbackType = "error" | "success" | "warning" | "info" | "confirm";

export interface FeedbackOptions {
  type: FeedbackType;
  title: string;
  message: string;
  details?: string;
  actionLabel?: string;
  onAction?: () => void | Promise<void>;
  cancelLabel?: string;
  onCancel?: () => void;
}

interface FeedbackContextType {
  isOpen: boolean;
  options: FeedbackOptions | null;
  showError: (opts: { title?: string; message: string; details?: string; actionLabel?: string; onAction?: () => void }) => void;
  showSuccess: (opts: { title?: string; message: string; details?: string; actionLabel?: string; onAction?: () => void }) => void;
  showWarning: (opts: { title?: string; message: string; details?: string }) => void;
  showConfirm: (opts: { title: string; message: string; confirmLabel?: string; cancelLabel?: string; onConfirm: () => void | Promise<void> }) => void;
  close: () => void;
}

const FeedbackContext = createContext<FeedbackContextType | null>(null);

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<FeedbackOptions | null>(null);

  const showError = useCallback(
    ({
      title = "Something went wrong",
      message,
      details,
      actionLabel,
      onAction,
    }: {
      title?: string;
      message: string;
      details?: string;
      actionLabel?: string;
      onAction?: () => void;
    }) => {
      setOptions({
        type: "error",
        title,
        message,
        details,
        actionLabel: actionLabel || "Dismiss",
        onAction,
      });
      setIsOpen(true);
    },
    []
  );

  const showSuccess = useCallback(
    ({
      title = "Operation Successful",
      message,
      details,
      actionLabel,
      onAction,
    }: {
      title?: string;
      message: string;
      details?: string;
      actionLabel?: string;
      onAction?: () => void;
    }) => {
      setOptions({
        type: "success",
        title,
        message,
        details,
        actionLabel: actionLabel || "Continue",
        onAction,
      });
      setIsOpen(true);
    },
    []
  );

  const showWarning = useCallback(
    ({
      title = "Attention Required",
      message,
      details,
    }: {
      title?: string;
      message: string;
      details?: string;
    }) => {
      setOptions({
        type: "warning",
        title,
        message,
        details,
        actionLabel: "Understood",
      });
      setIsOpen(true);
    },
    []
  );

  const showConfirm = useCallback(
    ({
      title,
      message,
      confirmLabel = "Confirm",
      cancelLabel = "Cancel",
      onConfirm,
    }: {
      title: string;
      message: string;
      confirmLabel?: string;
      cancelLabel?: string;
      onConfirm: () => void | Promise<void>;
    }) => {
      setOptions({
        type: "confirm",
        title,
        message,
        actionLabel: confirmLabel,
        cancelLabel,
        onAction: onConfirm,
      });
      setIsOpen(true);
    },
    []
  );

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <FeedbackContext.Provider
      value={{
        isOpen,
        options,
        showError,
        showSuccess,
        showWarning,
        showConfirm,
        close,
      }}
    >
      {children}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error("useFeedback must be used within a FeedbackProvider");
  }
  return context;
}
