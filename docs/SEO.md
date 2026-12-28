# Search engines and AI assistants

What the website does by itself:

- **Buying guides** at `/guides`. Text: `src/content/guides.ts`. The price guide reads current prices from the admin panel.
- **Car pages** at `/cars`. A car gets a page as soon as three published products list it under Compatible cars. Introductions: `src/content/cars.ts`.
- **Category help** below each product list. Text: `src/content/categories.ts`.
- **Wholesale page** at `/wholesale`.
- **Product questions**, titles and descriptions are made from the product's own details. "SEO title" and "SEO description" in the admin panel replace the automatic ones.
- **Structured data:** business with address, products with price, breadcrumbs, questions, articles. Product data is sent only when there is a price or an approved review.
- **`/sitemap.xml`** and **`/llms.txt`** update by themselves. Google says it ignores `llms.txt`.

What the owner should do, most important first:

1. Connect the own domain, then set `NEXT_PUBLIC_SITE_URL` (see SETUP.md).
2. Add the site to Google Search Console and Bing Webmaster Tools, and submit `/sitemap.xml`. The Google code goes in Admin > Settings.
3. Add prices to products. Google can show a price in the result only when the product page has one.
4. Put the website address on the Google Business Profile, Instagram, IndiaMART and TradeIndia, with the same name, address and phone everywhere.
5. Ask customers for Google reviews and for reviews on the product pages.

No one can promise the first position on Google.

Write only facts in guides. Check the exhaust law guide once a year, or when the rules change.
