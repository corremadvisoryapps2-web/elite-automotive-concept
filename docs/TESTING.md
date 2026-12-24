# Testing checklist and results

Tested on a production build of the website connected to a local copy of Supabase, in Chromium (the engine behind Chrome and Edge).

**Results:** 38 of 38 browser checks passed, twice in a row. 26 of 26 database and link checks passed. The code check, type check and production build passed. An automated WCAG A/AA accessibility scan of 15 pages found no problems. The package security check found no known vulnerabilities.

| # | Requirement | Result |
| --- | --- | --- |
| 1 | Visitors can browse products | Passed |
| 2 | Categories and filters work | Passed |
| 3 | Search by product, SKU and car | Passed |
| 4 | Product pages open | Passed |
| 5 | Photos and videos load | Passed |
| 6 | Stock status displays correctly | Passed |
| 7 | WhatsApp opens with the exact product message | Passed: link checked, not sent to a real account |
| 8 | Instagram button and profile fallback | Passed: links checked, not opened with a real account |
| 9 | Phone button | Passed: link checked, no real call made |
| 10 | Customers can submit reviews with photos | Passed |
| 11 | Pending reviews stay hidden | Passed |
| 12 | Approved reviews appear | Passed |
| 13 | Admin sign-in, password reset, lock-out after repeated guesses | Passed |
| 14 | Add and publish products | Passed |
| 15 | Edit products | Passed |
| 16 | Change stock | Passed |
| 17 | Upload, replace and delete photos | Passed |
| 18 | Upload, replace and delete videos | Passed with a WebM clip; MP4 and MOV use the same steps but were not tried |
| 19 | Manage categories, cars and gallery | Passed |
| 20 | Change contact details; empty ones stay hidden | Passed |
| 21 | Change homepage content, FAQs, policies | Passed |
| 22 | Views and clicks counted per product and channel | Passed |
| 23 | Unauthorised people blocked from admin pages, data and files | Passed |
| 24 | Works at 320, 390, 820 and 1440 px wide | Passed |
| 25 | Changes survive refresh and sign-out | Passed |
| 26 | Brand colours and fonts | Passed |
| 27 | No broken links or pictures | Passed: 46 pages and 26 pictures crawled |
| 28 | No cart, checkout, payment or registration | Passed |
| 29 | Production build | Passed |
| 30 | Ready to deploy | Code is ready. The live accounts still have to be created: see [SETUP.md](SETUP.md) |

## Not tested yet

Check these after going live:

- The live Vercel, Supabase, domain and email accounts, which do not exist yet
- WhatsApp, Instagram and calls on real phones
- Safari and Firefox, and real iPhones and Android phones
- YouTube, Vimeo and Instagram videos playing inside the page (links were accepted; the test computer cannot reach those sites)
- Google Analytics and Search Console
- Page speed on Indian mobile networks. Use pagespeed.web.dev.

To repeat the tests, see [DEVELOPER.md](DEVELOPER.md).
