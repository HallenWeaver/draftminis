import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Strip SQLite LIKE wildcards so user input is matched literally. */
export function escapeLikePattern(query: string) {
  return query.replace(/[%_]/g, "");
}
