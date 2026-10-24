"use client";

import { useState, useMemo } from "react";

interface UsePaginatedSearchOptions<T> {
  searchableFields: (keyof T)[];
  pageSize?: number;
}

interface UsePaginatedSearchResult<T> {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  paginatedItems: T[];
  totalPages: number;
  totalFiltered: number;
  resetPage: () => void;
}

export function usePaginatedSearch<T>(
  items: T[],
  options: UsePaginatedSearchOptions<T>
): UsePaginatedSearchResult<T> {
  const { searchableFields, pageSize = 10 } = options;
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) {
      return items;
    }

    const lowerQuery = searchQuery.toLowerCase();
    return items.filter((item) => {
      return searchableFields.some((field) => {
        const value = item[field];
        if (value === null || value === undefined) {
          return false;
        }

        if (Array.isArray(value)) {
          return value.some((v) =>
            String(v).toLowerCase().includes(lowerQuery)
          );
        }

        return String(value).toLowerCase().includes(lowerQuery);
      });
    });
  }, [items, searchQuery, searchableFields]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));

  const paginatedItems = useMemo(() => {
    const validPage = Math.min(currentPage, totalPages);
    const startIndex = (validPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize, totalPages]);

  const resetPage = () => {
    setCurrentPage(1);
  };

  return {
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    paginatedItems,
    totalPages,
    totalFiltered: filteredItems.length,
    resetPage,
  };
}
