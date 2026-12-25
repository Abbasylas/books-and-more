# Design

Every book brings its own colour. One book at a time fills the screen with it, and the rest stand next to each other on theirs. Everything that isn't a book is black type on white.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| ink | `#0F1012` | type, buttons, the dock, the footer |
| paper | `#FFFFFF` | the page between the books |
| soft | `#5B6067` | second lines, 6:1 on white |
| line | `#DCDFE3` | list view only |

There is no brand accent. The gold of the logo appears once, in the logo itself.

**Grounds.** `scripts/colour.mjs` reads each cover, finds the hue it is remembered by, and makes a flat ground at a set lightness and strength for that hue. So 771 colours look like one set, and black type is at least 8:1 on all of them. A black and white cover takes the colour of its shelf.

**Type.** Zain, in Black, Bold and Regular. It has a Latin and an Arabic drawn together, so titles have the same weight in both. Nothing else is loaded.

**Size.** Titles are fitted at build time to one box: 100 wide, 50 deep. The browser only multiplies, so nothing jumps and no title is cut.

**Corners.** Books are square. Things you press are 12px.

## One book, one number

A book is a flat projection, not a 3D scene. `--turn` says how far it is turned: 0 is the cover, 90 the spine, below 0 the edge of the pages. The width of each face is a sine or a cosine of it. Everything that moves uses that one number:

- **Covers and Shelf.** The visitor picks in the dock and the choice is remembered. Each book on screen travels to its new place while it turns, so you see it is the same book.
- **First screen.** The book in the middle faces you. Its neighbours are turned away, and turn as you swipe. The ground mixes from one colour to the next with your finger.
- **Opening a book.** Its colour block grows to the whole screen, the book comes forward and the title rolls in, in about 0.6 seconds. Close, Escape or Back plays it the other way.
- **Holding a book.** Drag it to turn it. Tap it to see the spine.

Only transform, opacity and clip-path move. With reduced motion, nothing does.

## Covers we set ourselves

232 books have no picture yet. They get a cover in the same type: four plain layouts, colours from their shelf.

## What changed from the first version, and why

The first version was a wall of spines on black boards with a serif, plaster grey and a burgundy ribbon. It read as an old bookshop. The shelf is now one of two views, the serif, boards, grain, gilt rules and ribbon are gone, and covers lead.

## Three obvious answers, rejected

1. **Covers in white cards with a title and a button under each.** Every bookshop template does it. Colour blocks edge to edge need no cards, borders or captions.
2. **Dark page, gold accent.** The logo invites it and it would look like perfume.
3. **A headline over a photo of books.** The first thing on the page is a book you can add to your list.
