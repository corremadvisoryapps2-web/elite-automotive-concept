# Ask McQueen, the AI assistant

**What it does:** answers customers' questions about car accessories, your products, prices, delivery, warranty and policies, in English, Hindi or Hinglish. It shows matching products under the answer and a "Talk to Our Team" button when your team should take over.

**What it knows:** your published products, FAQs, published shipping and return policies, buying guides and contact details. Change something in the admin panel and McQueen knows it too.

**What it will not do:** take orders, promise discounts or delivery dates, or show an amount of money that is not written on your website.

## Switch it on

1. Open aistudio.google.com, sign in and press **Get API key > Create API key**. Copy the key. Never send it in chat or email.
2. In Vercel open **Settings > Environment Variables**. Add `GEMINI_API_KEY` with the key as value, for **Production**, marked **Sensitive**.
3. Open **Deployments**, press the three dots on the newest one and choose **Redeploy**.

To switch it off, remove `GEMINI_API_KEY` and redeploy. The button disappears.

## Cost and limits

- Google has a free level with limits per minute and per day. On the free level Google may use the questions to improve its products. With billing switched on it does not.
- The website stops at 300 answers per day in total and 30 per customer. Change the total with `ASK_DAILY_LIMIT`.
- Conversations are not stored on your website.
- The privacy policy has a paragraph about McQueen. Publish the policy when its open points are filled in.

## For developers

`src/lib/ask.ts` holds the rules, the choice of facts and the check on amounts; `src/lib/ai-text.ts` calls Google; `src/app/api/ask/route.ts` is the public address with the limits; `src/components/site/ask.tsx` is the window.
