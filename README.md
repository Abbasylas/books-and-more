# Books And More

The website of Books And More, a Lebanese bookshop. 771 books, in English and Arabic. The home page leads to 15 categories and 5 themes. Visitors look at the books on shelves or as a list, open one to read what it is about, put books on a list add a phone number and where to deliver, and send it all on WhatsApp or Instagram. There are no prices, payments or accounts.

The phone number, address and location go only into that message. The site has no server to send them to, and the browser forgets them when the tab closes. The location button needs `https`, which Vercel gives, or `localhost`.

It builds to plain files, so it needs no server and no database.

## Run it

Needs Node 22.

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
3. **Descriptions.** They were written for this site, not taken from the publishers. The 66 marked `"check": true` in `data/about.json` are for books that were hard to place, so the text says little more than the title does. Ask the owner to look at those first.
4. **Covers.** Run `CONTACT_EMAIL=you@example.com npm run covers` once, then build again. It looks each book up on Open Library, keeps only covers whose title and author match, and saves the answer in `data/covers.json`. Commit that file. You can stop it and run it again. Until then books show the shop's own picture or a cover set in type.

## Put it online

On Vercel, import the repository and keep the defaults. Anywhere else, upload `out/`. The host must serve `/how-to-order` from `how-to-order.html` and unknown addresses from `404.html`, which most static hosts do.

## Change the books

Edit `data/books.json` and build. Colours, sizes and type are worked out from it.

| Field | Meaning |
| --- | --- |
| `mature` | Never on the home page. Hidden on shelves and in search until the visitor turns on "Show adult titles" |
| `ownerReview` | Not on the site at all |
| `coverQuality` | `rough edges` pictures stay off the home page and are shown a little smaller |
| `confidence` | How the title was read. Anything other than `read from cover` is worth a second look |

What a book is about is in `data/about.json`, in English and Arabic. Themes are in `data/themes.json`: a list of books, or every book in a language. The home page is `data/front.json`: the books on the first screen, the category cards and the rows of books, in order.

A cover needs two files: `public/covers/<id>.webp`, 360 by 540, and the same in `public/covers/large/`, 720 by 1080.

## Where things are

| | |
| --- | --- |
| `data/` | Books, shelves and shop facts |
| `scripts/` | Turns the data into colours, fitted type, share pictures and covers |
| `components/NavBar.tsx` | The bar at the top, and `BackButton.tsx` in it |
| `components/Book.tsx` | A book, and its place on a shelf |
| `components/ShelfView.tsx` | A category or theme, as shelves or as a list |
| `components/Panel.tsx` | A row of books with its heading |
| `components/Stage.tsx` | The first screen |
| `components/Detail.tsx` | Opening and closing a book |
| `lib/turn.ts` | Switching between shelf and list |
| `components/ListSheet.tsx` | The list and the order |
| `lib/i18n.ts` | Every word on the site, in both languages |
| `app/globals.css` | All the styling |
| `DESIGN.md` | Why it looks like this |

The typefaces are EB Garamond and Amiri, under the Open Font License. The licences are in `app/fonts/`.
