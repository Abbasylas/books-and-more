# Design

Every book brings its own colour. One book at a time fills the screen with it, and the rest stand on shelves, each in front of its own. Everything that isn't a book is black type on white.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| ink | `#0F1012` | type, buttons, shelf boards, the footer |
| paper | `#FFFFFF` | the page, the bar at the top, the labels under books |
| soft | `#5B6067` | second lines, 6:1 on white |
| line | `#DCDFE3` | the empty list count |

There is no brand accent. The gold of the logo appears once, in the logo itself.

**Grounds.** `scripts/colour.mjs` reads each cover, finds the hue it is remembered by, and makes a flat ground at a set lightness and strength for that hue. So 771 colours look like one set, and black type is at least 8:1 on all of them. A black and white cover takes the colour of its category.

**Type.** Zain, in Black, Bold and Regular. It has a Latin and an Arabic drawn together, so titles have the same weight in both. Nothing else is loaded.

**Titles that fill the screen.** At build time each title is broken into lines, and each line gets the size that makes it exactly as wide as the others. The browser only multiplies: by the width of the space, or by its height if that runs out first. Arabic is measured with its own letterforms, so it fills the space as English does.

**Corners.** Books are square. Everything that holds books is round, more so the bigger it is.

## Getting around

The bar stays at the top: Back, home, categories, Arabic books, how to order, search, the list. On a phone the links move into the menu.

**Back** is always in the same corner and always means one step: out of a book, a panel or a page. The button and the browser's own Back do the same, because opening anything is a step in the history. Someone who arrived straight at a book goes up to the categories instead.

**Home** shows no long runs of books. One book at a time, then the categories, then three themes. The books live on their own pages.

## A shelf

A book stands in front of its colour, on a black board that runs across the whole page. Under the board a white label with a border in the same colour says the title and the author. The colour tells you where one book ends, the label tells you what it is.

**The list** is the same books as wide cards in their colours. The cover stands taller than its card, and there is room for what the book is about.

**A row of books** sits in one block with its heading. Heading, books and board share a single ground, and white space ends it, so it is never unclear which heading belongs to which books.

## One book, one number

A book is a flat projection, not a 3D scene. `--turn` says how far it is turned: 0 is the cover, below 0 the edge of the pages. The width of each face is a sine or a cosine of it. Everything that moves uses that one number:

- **Shelf and list.** Each book on screen travels to its new place, and its colour stretches from bay to card, so you see it is the same book.
- **First screen.** The book in the middle faces you. Its neighbours are turned away, and turn as you swipe. The ground mixes from one colour to the next with your finger.
- **Opening a book.** Its colour block grows to the whole screen, the book comes forward and the title rolls in, in about 0.6 seconds. Back plays it the other way.
- **Holding a book.** Drag it to turn it.

Only transform, opacity and clip-path move. With reduced motion, nothing does.

## Spines

There was a view of spines standing side by side. The shop has no pictures of its spines, so they could only be type we set ourselves, and people looked for the books they know. It is gone. Where a book turns far enough to show its side, the artwork of the cover folds round the edge.

## Covers

633 books have a picture. They come from the shop's own posts, cut out, straightened and enlarged. The other 138 get a cover in our type: four plain layouts, in the colours of their category.
