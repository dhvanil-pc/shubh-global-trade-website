export const SEARCH_LENGTH = 60;

/**
 * The words of a search, at most six. Only letters and numbers of any language stay, so a sign that means something
 * to the database can never reach it.
 */
export const searchWords = (query: string) =>
  query
    .slice(0, SEARCH_LENGTH)
    .toLowerCase()
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean)
    .slice(0, 6);
