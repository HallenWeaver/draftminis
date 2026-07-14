"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Debounced `q` URL sync for admin list pages, with page + clear helpers.
 * `pushedQueryRef` avoids resetting the input when this hook itself pushed the URL.
 */
export function useAdminListSearch(basePath: string) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));

  const [input, setInput] = useState(query);
  const pushedQueryRef = useRef(query);

  useEffect(() => {
    if (query === pushedQueryRef.current) return;
    pushedQueryRef.current = query;
    setInput(query);
  }, [query]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = input.trim();
      if (trimmed === query) return;
      pushedQueryRef.current = trimmed;
      const params = new URLSearchParams(searchParams.toString());
      if (trimmed) params.set("q", trimmed);
      else params.delete("q");
      params.delete("page");
      const qs = params.toString();
      router.replace(qs ? `${basePath}?${qs}` : basePath);
    }, 300);
    return () => clearTimeout(timer);
  }, [input, query, router, searchParams, basePath]);

  const replaceWithParams = (mutate: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    const qs = params.toString();
    router.replace(qs ? `${basePath}?${qs}` : basePath);
  };

  const goToPage = (nextPage: number) => {
    replaceWithParams((params) => {
      if (nextPage <= 1) params.delete("page");
      else params.set("page", String(nextPage));
    });
  };

  const clearSearch = () => {
    setInput("");
    pushedQueryRef.current = "";
    replaceWithParams((params) => {
      params.delete("q");
      params.delete("page");
    });
  };

  return {
    query,
    page,
    input,
    setInput,
    clearSearch,
    goToPage,
    searchParams,
  };
}
