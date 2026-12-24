# Homepage redesign: audit, direction and layout

## Audit of the first version
| Finding | Effect |
| --- | --- |
| Hero and all four category pictures are blue-lit 3D renders | Reads as computer-made. The real photographs were hidden in small cards |
| Every section repeats heading, paragraph, equal card grid | No rhythm and nothing to remember |
| Orbitron and Rajdhani typefaces | Generic "futuristic" look |
| Icon rows, rounded bordered cards, blue gradients, a badge on every product | Software-template look |
| Cyan on every button, link, icon and badge | Nothing stands out as the main action |
| Same company facts shown three times (bar, icon row, six-box grid) | Long page that says little |
| Phone version is the desktop page stacked | About 20 screens of scrolling |

## Direction: "The parts are the story"
- **Photography leads.** Only the owner's real photographs. The car stays untouched; only the surroundings are darkened.
- **Dark road, light workshop.** Cars and sound sit on black. Parts, photographed on a white wall, sit on off-white, where they look intentional.
- **One voice.** Barlow Condensed Bold capitals, very large, against small, quiet Inter.
- **Hard edges.** No rounded corners, shadows, glow or decorative shapes. A slanted red mark is the only ornament.
- **Blue has a job.** Electric Blue marks the main action. Deep Metallic Blue appears once, as the closing contact block.
- **Nothing pretends.** A section without genuine content is not shown to visitors.

## Layout
| # | Section | Composition | Shown to visitors when |
| --- | --- | --- | --- |
| 1 | Navigation | Transparent over the hero, solid after scrolling | Always |
| 2 | Hero | Full-screen photograph, oversized headline bottom left | Always |
| 3 | Trust strip | One line of type, no icons | Always |
| 4 | Categories | Large photograph running off the right edge, three offset smaller ones | Always |
| 5a | Spotlight | Photograph off the left edge, product name as headline (first featured product) | A product is featured |
| 5b | Featured products | Four-across grid, equal square photographs, off-white | Always |
| 6 | Before and after | Full-width drag comparison | A gallery item has a "before" photo |
| 7 | Sound | Half-screen photograph, exhaust list, sound and video players | Exhaust products exist; players need real clips |
| 8 | Find Your Fit | Headline beside oversized selectors | Always |
| 9 | Customer builds | Uneven photo mosaic | Gallery category "Customer Vehicles" has photos |
| 10 | New arrivals | Stepped columns; swipe rail on phones | A product is marked New Arrival |
| 11 | Reviews | Google rating in very large figures, then one large quotation and a ruled list | The rating is filled in, or a review is approved |
| 12 | Contact | Solid blue block | Always |
| 13 | Footer | Address and contact first, then links | Always |

Preview deployments show labelled placeholders for sections 6, 7, 9 and 11. The live site never does.

## Going live
1. Run `supabase/migrations/20261224000001_homepage_redesign.sql` on the live database. It changes only text that is still the original.
2. Merge `redesign/homepage` into `main`.
3. `src/lib/homepage-draft.ts` supplies the new words and pictures to previews, so the live database is untouched before approval. Delete it after launch.
