# The Digital Automotive Showroom

Redesign on the branch `feature/premium-automotive-experience`. Before and after pictures of the whole homepage are in `docs/showroom/`.

## 1. Audit of the live website (27 December 2026)

Method: every public page (about 140) opened at 360, 768 and 1366 px, axe-core on 360 and 1366, Lighthouse and a slowed-down phone profile, manual reading of every template. The basics were already sound: no sideways scroll, no broken pictures, no accessibility violations found by axe, Lighthouse 97 to 100. The problems were in the experience, not in the engineering.

| # | Page | Evidence | Problem | Effect on the customer | Effect on the business | Severity | Resolution |
|---|---|---|---|---|---|---|---|
| 1 | Home | No way to start from a car | 104 products, and the only entry is by category | "Is there something for my car?" stays open | Visitors leave before asking | High | Find Your Fit, second on the page and in the menu |
| 2 | Home | Category names only | Buyers who do not know terms such as diffuser or splitter cannot choose | Guessing | Fewer products seen | High | Explore the Machine |
| 3 | Header | Search shows nothing until submitted | No feedback, no spelling help while typing | Extra page loads | Lost searches | High | Suggestions with photos from two letters |
| 4 | Home | Headline printed over the photo | Flat first screen, like many templates | Weak first impression | Lower perceived value | Medium | Headline passes behind the car |
| 5 | Home | Body kit shown as one photo | Nobody sees what the kit contains | Questions before enquiring | More work per enquiry | Medium | Spotlight with marked details |
| 6 | Home | Two exhaust sections, one after the other | Repetition, long page | Scrolling fatigue | Fewer reach the contact section | Medium | One section with a waveform and Enquire |
| 7 | Home | Videos without a link to the product | Interest leads nowhere | Has to search for it | Lost enquiry | Medium | Product link and Enquire under each video |
| 8 | Product | All information open, one below the other | Long page on a phone | Hard to scan | Drop-off | Medium | Sections fold; the important ones start open |
| 9 | Product | "You may also like" shows the same type of part | Someone with a spoiler is offered spoilers | No reason to continue | Smaller orders | Medium | Complete Your Build: other parts for the same car |
| 10 | Cards | 57 products have more photos, cards show one | Must open each product | Slower choice | Fewer products seen | Low | Second photo on hover |
| 11 | Menu | Text only | Nothing to look at | Reading instead of recognising | Lower use | Low | Category photos |
| 12 | Product | No way back to earlier products | Repeats the search | Frustration | Lost comparison | Low | Recently viewed, kept on the visitor's device |
| 13 | Admin | Spotlight could not be managed | Owner depends on a developer | None | Old content | Medium | Spotlight editor, before/after fields |

## 2. Creative direction

**Idea:** a showroom at night. The room is black, the car is lit, and white "plinths" carry the products. Dark and off-white sections alternate, so the eye rests.

- **Colour:** #050505 room, #14181D and #252B32 surfaces, #ECEDED plinths, #00B4E6 only for actions and chosen things, #006B9E for the two invitation bands, #D32F35 for the gift offer and small marks.
- **Type:** Barlow Condensed for headlines (up to 12% of the screen width), Inter for reading. Sentence case except in headlines.
- **Material:** a carbon-fibre weave appears once, on the panel beside the car. Nowhere else.
- **Layout:** left-aligned, off-centre, photos reach the edge of the screen.
- **Motion:** the headline drifts slowly behind the car, slides fade. Everything stops for visitors who ask their device for less movement.
- Tokens and utilities: `src/app/globals.css`. Components: `src/components/home`, `machine`, `site`.

**Homepage order:** first screen (3 slides), trust strip, See It on Your Car, Instagram, gift and warranty, Find Your Fit, categories, spotlight, featured products, exhaust sound, before and after (hidden), new arrivals, reviews, contact, map.

### Where the brief was not followed literally, and why
- **Gallery:** stays removed, as the owner decided.
- **Three slides changing every 4 seconds, no visible controls:** kept, as the owner asked.
- **1,000+ orders, full COD:** newer facts are used (1,200+, partial COD).
- **Tyre accessories on the car:** prepared, but hidden until such a product is published.
- **Before and after:** built, and hidden until two real photos of the same car exist.
- **360-degree product view:** not built. There are no suitable photos, and it must not be faked.
- **No personal quotes:** the reviews section uses the real Google rating and video only.

## 3. See It on Your Car
Replaced the interactive 3D car on 28 December 2026.

- The visitor picks a part and a product, adds a photo of that side of the car (front, back, left, right or interior) and gets a before and after picture. Without a photo it uses our sample car.
- Pictures are made by Google's Gemini image AI, about US$0.067 each. There are two ways to pay. With `GEMINI_API_KEY` set in Vercel, the website goes straight to Google and uses the prepaid balance in Google AI Studio (UPI possible). Without it, the website uses Vercel AI Gateway, which needs a card but no key.
- **Limits:** 8 pictures a day per device, 40 a day for the whole website. Change the second one with the setting `TRY_ON_DAILY_LIMIT` in Vercel. Pictures of the sample car are made once and kept, so repeats are free.
- **Exhausts:** the finished car is cut out (a second picture) and drives on a road drawn in the browser. It only plays real recordings: the product's own "Exhaust sound" video, or the homepage's Polo recording for valvetronic systems. Other exhausts say that there is no recording yet.
- **Privacy:** visitors must agree before a photo is sent. Photos and previews of customers are not stored. Through Vercel, only AI providers that agree not to keep them are allowed.
- Which photo a part needs, and where it goes: `src/lib/try-on.ts`. The server part: `src/app/api/try-on/route.ts`.
- Sample car: "Car Concept" by Khronos Group, CC BY 4.0, changed. The credit is required. The model and the page that makes the pictures are in `brand-source/sample-car`.

## 4. Test cases

Automated in `tests/e2e/run.mjs`, with a real browser and a local copy of the database. No live data was written. "Pass" means passed in the last complete run.

| ID | Module | Scenario | Expected | Result | Severity if broken |
|---|---|---|---|---|---|
| S-01 | Find Your Fit | Brand, model, year, category at 1280 and 360 px | Matching address and products | Pass | High |
| S-02 | Find Your Fit | Change brand after choosing a model | Model is cleared | Pass | Medium |
| S-03 | Find Your Fit | Any car / not listed | Universal parts / contact options | Pass | High |
| S-04 | See It on Your Car | Own photo, consent, before/after, drive with sound, at 1280 and 360 px | Works; nothing is sent without consent | Pass | High |
| S-05 | See It on Your Car | Every part | Asks for the right photo; no sound without a recording | Pass | High |
| S-06 | See It on Your Car | Limit reached, wrong file, forged requests | Clear message, refused | Pass | High |
| S-09 | Spotlight | Change detail and product | Photo, name and enquiry follow | Pass | Medium |
| S-10 | Search | "exaust", nonsense, "spoil" + Enter | Suggestions, clear message, results | Pass | High |
| S-11 | Search | Code typed as a search | Handled as text | Pass | High |
| S-12 | Product | Complete Your Build, Recently viewed, folding | Right car, right history | Pass | Medium |
| S-13 | Before/after | One photo only, then two | Hidden, then shown | Pass | High |
| S-14 | Admin | Remove a spotlight product, add a marker | Website follows | Pass | High |
| R-01 to R-49 | Everything built earlier | Regression: catalogue, contact, login, roles, uploads, reviews, videos, policies, phone sizes | Unchanged | Pass | High |

**Defects found and fixed while testing**
1. The "before" photo would have been invisible to visitors, because the database only allowed photos linked in the usual way. Fixed in the migration.
2. "See all 13" steering wheels led to a page with a different number. The count now appears only when it matches.
3. The car list touched the headline at 1024 px. Fixed.
4. On very wide screens too much of "STOCK." disappeared behind the car. Fixed; checked at six window sizes.
5. "Just Landed" could show a single product in a wide empty row. The newest products now fill it.
6. An out-of-stock product could fill a featured place. Excluded.

## 5. Simulated customers

These are scripted journeys, not real people. They ran on the redesign with the real catalogue, read only.

| Customer | Device | Journey | Taps until the message is ready | Outcome |
|---|---|---|---|---|
| Lamborghini Urus owner | Phone | Find Your Fit, brand, Enquire | 4 | Body kit is the first result; WhatsApp message names it |
| Polo owner who wants sound | Phone | Hears the exhaust, opens the range, Enquire | 3 | Video starts silent, sound after a tap |
| Swift owner who wants a steering wheel | Laptop | Car explorer, steering wheels | 2 to the range | Found defect 2 above |
| Dealer | Desktop | Menu, dual-tip exhausts, Contact | 3 | 10 products on one page |
| First-time buyer | Phone | Looks for proof | 0 | Orders, COD, Google rating, address and three policies found |
| Keyboard only | Laptop | Search, product, Contact | Keys only | Works; focus returns to the button after the popup |

From any product card, the WhatsApp message is two taps away.

## 6. Accessibility and security
- axe-core: 222 page visits at three widths, 0 violations. Also 0 with the car panel, the menu and the search open.
- Markers on the car have names and a list with the same choices beside them. Sliders, videos and folding sections work with the keyboard.
- Automatic checks find only part of all problems. A test with a screen-reader user is still worthwhile.
- Security (read only): private tables refuse visitors, security headers present, 0 known vulnerabilities in the packages the website uses. The content policy now also allows WebAssembly, which the 3D file format needs.
- **Open:** the Supabase secret key was shared in the past and should still be replaced.

## 7. Speed
Lighthouse, phone profile, one run each, live website against the preview on Vercel. Lab figures, not visitors' real experience.

| Page | | Performance | Accessibility | LCP (goal 2.5 s) | Blocking time | CLS (goal 0.1) | Size |
|---|---|---|---|---|---|---|---|
| Home | before | 99 | 100 | 1.6 s | 98 ms | 0 | 993 KB |
| Home | after | 97 | 100 | 1.8 s | 172 ms | 0 | 869 KB |
| Product | before | 97 | 100 | 2.5 s | 78 ms | 0 | 926 KB |
| Product | after | 99 | 100 | 1.9 s | 74 ms | 0 | 1160 KB |

The homepage does more and is slightly slower than before, well inside the goals. Slowest reaction to a tap in the car section (pictures): 40 ms on desktop size, 24 ms on phone size, without a slowed-down processor; the goal is 200 ms.
On the preview, Lighthouse shows 92 for best practices and 61 for SEO. The causes exist only there: Vercel's comment toolbar is blocked by the content policy, and Vercel hides previews from Google. Measure both again after going live.

## 8. Analytics
Steps towards an enquiry are sent to Google Analytics, only if an ID is set in Settings and the visitor agreed: `search`, `find_your_fit`, `try_on`, `try_on_drive`, `spotlight`, `clip_sound`, `enquire_open`, `contact_click`. No names, numbers or messages. The admin dashboard keeps counting visits, product views and contact clicks as before.

## 9. Scorecard

Own judgement, not a measurement. The missing points need real material, listed below.

| Area | Before | After | What is still missing |
|---|---|---|---|
| First impression | 74 | 90 | A professional photo of a car fitted by the business |
| Finding the right part | 62 | 88 | Compatible cars for more products (8 brands today) |
| Product presentation | 66 | 80 | Better photos, more specifications |
| Path to an enquiry | 78 | 90 | Business hours |
| Trust | 74 | 78 | Written customer reviews, before/after photos |
| Phone use | 82 | 89 | A test on real phones |
| Accessibility | 90 | 92 | A test with real users |
| Speed | 95 | 95 | |
| Managing content | 78 | 87 | |
| **Average** | **78** | **88** | |

## 10. Going live
Approved by the owner on 27 December 2026. The live database received `supabase/migrations/20261227000005_showroom.sql` and the branch was merged into `main`.

To go back: use "Instant Rollback" in Vercel, then run `docs/showroom/undo.sql` on the live database. It restores the homepage texts, links and order from before the redesign.

Previews read the live catalogue but have no secret key, so they cannot change anything. The admin panel and review form therefore do not work on a preview.

### Phone pass (after going live)
Homepage on a 390 px phone about 16% shorter on the live site. Parts of the car and spotlight products are rows to swipe; the two smaller categories, and most pairs of buttons, sit side by side. Product photos change by swiping. Form fields use 16 px text, so iPhones do not zoom in. Footer links are taller. A phone held sideways shows the headline and buttons on the first screen (`flat:` in `globals.css`). Checked in a phone-sized browser at 320 to 844 px, not on real phones.

## 11. Material that would help most
1. Before and after photos of the same car, from the same place.
2. Exhaust recordings with the name of the product.
3. Photos of fitted products from Indian customers, with permission.
4. Which cars each product fits.
5. Business hours, and whether the valvetronic warranty covers the whole kit.

## Fit to screen (28 December 2026)
The owner reported that a single topic did not fit on a laptop screen. At 1536 x 730 (a common laptop at 125% Windows scaling) eight homepage sections were taller than the space below the menu, up to 1,404 px against 650. A website cannot set the visitor's browser zoom, so the sections now size themselves from the height of the screen (`--free` and `fit-y` in `globals.css`). Phones are unchanged, apart from the reviews block. A browser test checks 1366 x 650, 1536 x 730 and 1920 x 950.
