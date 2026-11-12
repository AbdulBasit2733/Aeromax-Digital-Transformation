"use client";

import React from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SearchPaginationProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems: number;
  pageSize: number;
  searchPlaceholder?: string;
}

export function SearchPagination({
  searchQuery,
  onSearchChange,
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  pageSize,
  searchPlaceholder = "Search...",
}: SearchPaginationProps) {
  const startIndex = Math.min((currentPage - 1) * pageSize + 1, totalItems);
  const endIndex = Math.min(currentPage * pageSize, totalItems);

  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      {/* Search Input */}
      <div className="relative w-full sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-deep-purple/50" aria-hidden="true" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="h-11 w-full rounded-xl border border-deep-purple/20 bg-white pl-10 pr-4 text-sm text-deep-purple shadow-sm transition-colors placeholder:text-deep-purple/40 focus:border-vibrant-purple focus:outline-none focus:ring-2 focus:ring-vibrant-purple/20"
        />
      </div>

      {/* Results Info & Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
        <span className="text-xs text-deep-purple/60" aria-live="polite">
          {totalItems > 0 ? (
            <>
              Showing {startIndex}-{endIndex} of {totalItems}
            </>
          ) : (
            "No results"
          )}
        </span>

        {totalPages > 1 && (
          <nav aria-label="Pagination" className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePrevious}
              disabled={currentPage === 1}
              aria-label="Previous page"
              title="Previous page"
              className="h-11 w-11 rounded-xl p-0 sm:h-9 sm:w-9"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>

            {/* Compact indicator on phones */}
            <span className="px-2 text-xs font-semibold text-deep-purple/70 sm:hidden">
              Page {currentPage} of {totalPages}
            </span>

            {/* Numbered pages from sm up */}
            <div className="hidden items-center gap-1 sm:flex">
              {getPageNumbers().map((page, index) => (
                <React.Fragment key={index}>
                  {page === "..." ? (
                    <span className="px-1.5 text-sm text-deep-purple/60">...</span>
                  ) : (
                    <Button
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => onPageChange(page as number)}
                      aria-label={`Page ${page}`}
                      aria-current={currentPage === page ? "page" : undefined}
                      className="h-9 w-9 rounded-lg p-0 text-xs"
                    >
                      {page}
                    </Button>
                  )}
                </React.Fragment>
              ))}
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={handleNext}
              disabled={currentPage === totalPages}
              aria-label="Next page"
              title="Next page"
              className="h-11 w-11 rounded-xl p-0 sm:h-9 sm:w-9"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </nav>
        )}
      </div>
    </div>
  );
}