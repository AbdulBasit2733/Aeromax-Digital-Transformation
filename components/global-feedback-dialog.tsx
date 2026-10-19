"use client";

import React, { useState } from "react";
import { useFeedback } from "@/context/feedback-context";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export function GlobalFeedbackDialog() {
  const { isOpen, options, close } = useFeedback();
  const [showDetails, setShowDetails] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!options) return null;

  const {
    type,
    title,
    message,
    details,
    actionLabel,
    onAction,
    cancelLabel,
    onCancel,
  } = options;

  const handleAction = async () => {
    if (onAction) {
      try {
        setLoading(true);
        await onAction();
      } finally {
        setLoading(false);
        close();
      }
    } else {
      close();
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
    close();
  };

  const getIcon = () => {
    switch (type) {
      case "error":
        return (
          <div className="mx-auto sm:mx-0 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
        );
      case "success":
        return (
          <div className="mx-auto sm:mx-0 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
        );
      case "warning":
      case "confirm":
        return (
          <div className="mx-auto sm:mx-0 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
        );
      case "info":
      default:
        return (
          <div className="mx-auto sm:mx-0 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <Info className="h-6 w-6" aria-hidden="true" />
          </div>
        );
    }
  };

  const getActionButtonVariant = () => {
    switch (type) {
      case "error":
        return "destructive";
      case "success":
        return "amber";
      case "warning":
      case "confirm":
        return "amber";
      default:
        return "default";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-[480px]">
        <div className="flex flex-col sm:flex-row items-start gap-4 pt-2">
          {getIcon()}
          <div className="flex-1 text-center sm:text-left space-y-2">
            <DialogHeader>
              <DialogTitle className="text-xl font-serif font-normal text-[#1d2339]">
                {title}
              </DialogTitle>
              <DialogDescription className="text-slate-600 pt-1 text-sm leading-relaxed whitespace-pre-line">
                {message}
              </DialogDescription>
            </DialogHeader>

            {details && (
              <div className="pt-2 text-left">
                <button
                  type="button"
                  onClick={() => setShowDetails(!showDetails)}
                  className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                >
                  {showDetails ? (
                    <>
                      <ChevronUp className="h-3.5 w-3.5" /> Hide Technical Details
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3.5 w-3.5" /> Show Technical Details
                    </>
                  )}
                </button>
                {showDetails && (
                  <pre className="mt-2 max-h-36 overflow-auto rounded bg-slate-100 p-2 text-xs font-mono text-slate-700 whitespace-pre-wrap break-all border border-slate-200">
                    {details}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="mt-4 gap-2 sm:gap-0">
          {cancelLabel && (
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={loading}
            >
              {cancelLabel}
            </Button>
          )}
          <Button
            type="button"
            variant={getActionButtonVariant()}
            onClick={handleAction}
            disabled={loading}
          >
            {loading ? "Processing..." : actionLabel || "Close"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
