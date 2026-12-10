import type { AuthorKey } from "@/db/schema";

/** The host's display name — the one who signs the invitation. */
export const HOST_NAME = "Isaac";

/** Author key → display name, for everyone who can write on a trip. */
export type People = Record<string, string>;

export function passAuthor(passId: string): AuthorKey {
  return `pass:${passId}`;
}

/** Display name for a row's author; null authors predate authorship and read as shared. */
export function authorName(author: string | null | undefined, people: People): string {
  if (!author) return "Shared";
  return people[author] ?? (author === "host" ? HOST_NAME : "Guest");
}

/** A legacy (authorless) row counts for everyone, so nobody is nagged to redo it. */
export function isMineOrShared(author: string | null | undefined, me: string): boolean {
  return !author || author === me;
}
