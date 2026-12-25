export type Locale = "en" | "ar";

/** One book, as written by scripts/build-catalogue.mjs. Short keys keep the file small. */
export type Book = {
  /** id */ i: string;
  /** title */ t: string;
  /** author */ a?: string;
  /** language code */ l: string;
  /** shelf id */ s: string;
  /** series */ r?: string;
  /** number in series */ n?: number;
  /** edition */ e?: string;
  /** adult themes */ m?: 1;
  /** last posted, ISO date */ d?: string;
  /** Open Library cover id */ o?: number;
  /** our crop: 1 clean, 2 rough edges */ p?: 1 | 2;
  /** height and thickness on the shelf, in units */ h: number;
  w: number;
  /** spine layout, index into LAYOUTS */ y: number;
  /** colours: back, text, accent, text on accent */ k: [string, string, string, string];
  /** the flat colour the book stands on */ g: string;
  /** hue of that colour, if the cover has one */ u?: number;
  /** spine type: size, lines, shows author, foot length */ f: [number, string[], 0 | 1, number];
  /** type on a cover we set ourselves: size, lines */ c: [number, string[]];
  /** title at full screen, in hundredths of the box width: height, then each line and its size */ T: [number, [string, number][]];
  /** what it is about, in the language of the page. Added per page, see `told` in lib/books.ts */ x?: string;
};

export const LAYOUTS = ["plain", "over", "head", "foot"] as const;

export type View = "shelf" | "list";

/** A category or a theme: anything with a page of its own full of books. */
export type Shelf = { id: string; name: Record<Locale, string>; ground: string; count: number; withoutMature: number };

/** A line on the visitor's list: a book, or a title they asked us to find. */
export type ListItem = { id: string; title: string; author?: string; lang?: string; color?: string; ground?: string; pic?: string; wanted?: true };

/** Where someone was standing, and how many metres that may be off. */
export type Pin = { lat: number; lng: number; within: number };

/** What the shop needs to bring an order. */
export type Delivery = { phone: string; city: string; address: string; pin: Pin | null; note: string };
