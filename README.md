# Books And More

The website of Books And More, a Lebanese bookshop. 771 books, in English and Arabic. Visitors look at covers or at a shelf of spines, put books on a list and send the list on WhatsApp or Instagram. There are no prices, payments or accounts.

It builds to plain files, so it needs no server and no database.

## Run it

Needs Node 22 or newer.

```
npm install
npm run dev       # http://localhost:3000
npm run build     # writes the finished site to out/
npm start         # serves out/
```

`npm run lint`, `npm run typecheck` and `npm test` check the code.

## Before it goes live

1. **WhatsApp number.** It is in `data/shop.json` under `whatsapp`. The shop's own posts show two numbers, so ask the owner which is right. If it isn't this one, change both `display` and `e164`.
2. **Web address.** Set `NEXT_PUBLIC_SITE_URL`, for example `https://example.com`. Links shown in chats and search results use it.
3. **Covers.** Run `CONTACT_EMAIL=you@example.com npm run covers` once, then build again. It looks each book up on Open Library, keeps only covers whose title and author match, and saves the answer in `data/covers.json`. Commit that file. You can stop it and run it again. Until then books show the shop's own picture or a cover set in type.

## Put it online

On Vercel, import the repository and keep the defaults. Anywhere else, upload `out/`. The host must serve `/how-to-order` from `how-to-order.html` and unknown addresses from `404.html`, which most static hosts do.

## Change the books

Edit `data/books.json` and build. Colours, sizes and type are worked out from it.

| Field | Meaning |
| --- | --- |
| `mature` | Never on the home page. Hidden on shelves and in search until the visitor turns on "Show adult titles" |
| `ownerReview` | Not on the site at all |
| `coverQuality` | `clean` pictures can be shown large, `rough edges` ones stay small on the home page |
| `confidence` | How the title was read. Anything other than `read from cover` is worth a second look |

The books on the first screen are in `data/front.json`, in order.

A cover goes in `public/covers/<id>.webp`, 300 by 450. If `coverQuality` is `clean`, put a 600 by 900 one in `public/covers/large/` too.

## Where things are

| | |
| --- | --- |
| `data/` | Books, shelves and shop facts |
| `scripts/` | Turns the data into colours, fitted type, share pictures and covers |
| `components/Book.tsx` | A book: cover, spine and pages |
| `components/Stage.tsx` | The first screen |
| `components/Detail.tsx` | Opening and closing a book |
| `lib/turn.ts` | Switching between covers and shelf |
| `components/ListSheet.tsx` | The list and the order |
| `lib/i18n.ts` | Every word on the site, in both languages |
| `app/globals.css` | All the styling |
| `DESIGN.md` | Why it looks like this |

The typeface is Zain, under the Open Font License. The licence is in `app/fonts/`.
