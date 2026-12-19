import { founders } from "../home";
import type { Author, Block } from "./types";

/** Pure helpers, safe for client components (no article data). */
export const authorFor = (a: Author) => (a === "divyani" ? founders.people[0] : founders.people[1]);

/** Reading time from the article's own words (~220 wpm). */
export function readingMinutes(body: readonly Block[]) {
  const words = body
    .map((b) => ("text" in b ? b.text : b.type === "list" ? b.items.join(" ") : ""))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
