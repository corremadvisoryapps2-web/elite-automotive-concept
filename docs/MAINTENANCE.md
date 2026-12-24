# Looking after the website

## Regular jobs

| How often | What to do |
| --- | --- |
| Weekly | Approve reviews, check stock, open the site on your phone and press each contact button. |
| Monthly | Download a backup (below). Check Admin users and remove leavers. Check usage in Supabase and Vercel. |
| Every 3 months | Ask a developer to install security updates and run the tests (see [DEVELOPER.md](DEVELOPER.md)). |
| Yearly | Renew the domain. Reread the policies. |

## Backups

There are three parts to back up:

- **Database** (products, reviews, settings). Supabase's paid plan makes daily backups you can restore under **Database > Backups**. The free plan does not, so someone must export the data by hand. A developer can do this with one command: `npx supabase db dump --remote --data-only -f backup.sql` (after `npx supabase link`). Keep the file private because it contains customer emails.
- **Uploaded photos and videos.** Database backups do **not** include these. Keep your original files in a folder on Google Drive or a hard disk.
- **Code.** GitHub keeps every version.

If an update breaks the website, open Vercel > **Deployments**, find the last good one, and choose **Instant Rollback**.

## If something goes wrong

| Problem | Try |
| --- | --- |
| Contact button says details are being updated | Fill in Settings. |
| A product is missing | Check it is Published and its category is not hidden. |
| Cannot sign in after several tries | Wait 15 minutes. Then use "Forgot password" or a password link. |
| No password email | See Step 7 in [SETUP.md](SETUP.md). |
| The site shows an error everywhere | Check status.supabase.com and vercel-status.com. On Supabase's free plan, check the project has not been paused for inactivity. |
| The secret key was shared by mistake | In Supabase create a new secret key, put it in Vercel, redeploy, then delete the old key. |

## Services and running costs

Prices are approximate, usually in US dollars before tax, and can change. Check each provider before paying.

| Service | What it does | Cost |
| --- | --- | --- |
| Vercel | Runs the website | About $20 per month (Pro). The free plan does not allow business use. |
| Supabase | Database, admin logins, photos and videos | Free to start. About $25 per month (Pro) for daily backups, more storage and no pausing. Recommended once you are live. |
| Domain | Your web address | Usually ₹500 to ₹1,500 per year |
| Email service, such as Resend | "Forgot password" emails | Free allowance is normally enough |
| GitHub | Stores the code | Free |
| Google Search Console and Analytics | Search listing and visitor reports | Free |
| WhatsApp, Instagram and phone links | Customer contact | Free. These are ordinary links, not the paid WhatsApp API. |

Many large videos raise storage and data costs. YouTube links cost nothing.

**Why no Cloudinary?** Supabase already stores files, and the website makes the smaller photo sizes itself. That is one account and one bill fewer.
