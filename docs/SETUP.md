# Putting your website online

You need about two hours and no programming. Do the steps in order. Menu names on these services change now and then; if one looks different, search for the nearest match.

**Accounts you will create:** GitHub (stores the code), Supabase (database, logins, photos and videos) and Vercel (runs the website). You also need a domain name such as `your-name.in`.

**Keep private:** your passwords and the key that starts with `sb_secret_`. Never send them in chat or email, and never put them in a file on GitHub.

## Step 1. Put the code on GitHub

1. Create an account at github.com.
2. Install **GitHub Desktop** from desktop.github.com and sign in.
3. Unzip the project on your computer.
4. In GitHub Desktop choose **File > Add local repository**, pick the project folder, and accept the offer to **create a repository** there.
5. Press **Publish repository** and keep **Keep this code private** ticked.

## Step 2. Create the database on Supabase

1. Create an account at supabase.com and press **New project**.
2. Choose the **Mumbai (ap-south-1)** region, so the site is quick in India. Save the database password somewhere safe.
3. When the project is ready, open **SQL Editor**.
4. Open the file `supabase/setup.sql` from the project folder in Notepad, copy everything, paste it into the editor and press **Run**. Do this **once only**. It creates all tables, security rules, categories, FAQs and your 14 products.
5. Open **Authentication > Sign In / Providers**. Switch **off** "Allow new users to sign up". Leave Email switched on. Under the Email settings set the minimum password length to **10**.

## Step 3. Create your own admin login

1. In Supabase open **Authentication > Users > Add user > Create new user**.
2. Enter your email and a strong password (10 or more characters), and tick **Auto Confirm User**.
3. Go back to **SQL Editor**, open a new query, paste this line with your own email, and press **Run**:

```sql
select make_super_admin('you@example.com');
```

It answers that you are now a Super Admin. Other staff are added later inside the admin panel.

## Step 4. Start the website on Vercel

1. Create an account at vercel.com using **Continue with GitHub**.
2. Press **Add New > Project** and import the repository from Step 1.
3. Before pressing Deploy, open **Environment Variables** and add these five:

| Name | Where to find the value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase > Project Settings > Data API. Looks like `https://abcd.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase > Project Settings > API Keys. Starts with `sb_publishable_` |
| `SUPABASE_SECRET_KEY` | Same page. Starts with `sb_secret_`. **Private.** |
| `NEXT_PUBLIC_SITE_URL` | Your website address, such as `https://www.your-name.in`, with no slash at the end |
| `VISITOR_HASH_SECRET` | Type 40 or more random letters and numbers |

Optional, for "See It on Your Car": `GEMINI_API_KEY`, from Google AI Studio > API keys, with billing set up there. **Private.** Leave it out to pay through Vercel AI Gateway instead.

4. Press **Deploy**. After a few minutes Vercel shows a temporary address ending in `.vercel.app`.
5. In Vercel open **Settings > Functions** and set the region to **Mumbai (bom1)**, then redeploy.

If you change any of these values later, open **Deployments**, press the three dots on the newest one and choose **Redeploy**.

> Vercel's free Hobby plan is for non-commercial use only. A business website needs the Pro plan. See [MAINTENANCE.md](MAINTENANCE.md) for costs.

## Step 5. Connect your domain

1. In Vercel open **Settings > Domains**, type your domain and press **Add**. Add both `your-name.in` and `www.your-name.in`.
2. Vercel shows one or two records (type, name and value). Log in where you bought the domain, open its **DNS settings**, and add exactly those records.
3. Wait until Vercel shows the domain as valid. This can take from minutes to a day. The secure padlock (HTTPS) is added for you.
4. Check that `NEXT_PUBLIC_SITE_URL` is the final address, and redeploy if you changed it.
5. In Supabase open **Authentication > URL Configuration**. Set **Site URL** to your website address, and add `https://www.your-name.in/**` under **Redirect URLs**.

## Step 6. Fill in your business details

Open `https://www.your-name.in/admin/login` and sign in. The dashboard lists what is missing.

1. **Settings:** WhatsApp, calling number, Instagram, email, address, hours. Each option stays hidden on the website until you fill it in.
2. **Products:** check every description, stock status and COD setting against the real product.
3. **Pages & policies:** replace every `[OWNER TO CONFIRM: …]` note with your real terms, ideally with a legal adviser, then tick **Published**. The website refuses to publish a policy that still has open points.
4. On your phone, open a product and test WhatsApp, Instagram and Call.

## Step 7. Email for "Forgot password"

Supabase's built-in email is only for testing: it sends very few messages and may only deliver to members of your Supabase team. To make "Forgot password" reliable:

1. Create an account with an email service such as Resend and verify your domain there.
2. In Supabase open **Authentication > Emails > SMTP Settings**, switch on custom SMTP and enter the details from the email service.
3. Test it from the admin login page.

Until then, a Super Admin can create a **Password Link** for any staff member under **Admin users**. That needs no email service. If the only Super Admin is locked out, change the password in Supabase under **Authentication > Users**.

## Step 8. Google (optional)

**Search Console** helps Google find your site.
1. Go to search.google.com/search-console, add a property of type **URL prefix** and enter your full website address.
2. Choose **HTML tag**. Copy only the code between the quotes after `content=`.
3. Paste it into **Admin > Settings > Search Console verification code** and save. Return to Google and press **Verify**.
4. Open **Sitemaps**, type `sitemap.xml` and press **Submit**.

**Analytics:** create a property at analytics.google.com and paste the ID that starts with `G-` into **Admin > Settings**. Visitors are asked for consent before it loads. Your dashboard counts work without it.
