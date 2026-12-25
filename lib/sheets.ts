/** Anything on the page can open the list or the search. The sheets put themselves here. */
export const sheets: Record<"list" | "search", () => void> = { list: () => {}, search: () => {} };
