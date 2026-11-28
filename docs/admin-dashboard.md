# Admin dashboard

Open `/admin` and sign in. The admin accounts are `me.harshit1308@gmail.com` and `tripathiayush912@gmail.com`; the password is stored as a server-side bcrypt hash in `src/app/api/admin/login/route.ts`. Set `ADMIN_PASSWORD_HASH` to change it without a code change, and `ADMIN_EMAILS` (comma-separated) to change who can sign in. `JWT_SECRET` is required. Login is rate limited; the session is a 7-day HttpOnly `admin-token` cookie. Admin pages, APIs and plan actions all check this session.

## Workspaces: ICSE ⇄ CBSE

The sidebar has a workspace switcher. Saviours ICSE (saviours.pro) and Saviours CBSE (cbse.saviours.pro) are separate apps with separate databases; clicking the other workspace plays a hand-off screen and opens that app's admin already signed in.

How it works: the current app issues a 60-second signed pass for the target workspace (`/api/admin/switch`). The browser carries it in the URL fragment, so it never reaches server logs, to `/admin-switch` on the other app, which exchanges it for its own admin session (`/api/admin/switch/accept`). The email must be an admin in both workspaces.

Setup, in **both** Vercel projects:

| Variable | Value |
|---|---|
| `ADMIN_SWITCH_SECRET` | The same random string (32+ characters) in both projects, e.g. `openssl rand -base64 48` |
| `NEXT_PUBLIC_ICSE_ADMIN_ORIGIN` | Optional. Defaults to `https://saviours.pro` |
| `NEXT_PUBLIC_CBSE_ADMIN_ORIGIN` | Optional. Defaults to `https://cbse.saviours.pro` |

Without `ADMIN_SWITCH_SECRET` the switcher still works but opens the other workspace's sign-in page. `src/lib/admin-workspaces.ts` is identical in both repos except `CURRENT_WORKSPACE`.

## Metrics

Everything in the CBSE workspace is **all-time**; there is no reporting-period split. The demo account (`demo@saviours.test`) is always excluded.

- **Total signups:** registered user records.
- **Paid users:** current paid access, including manual grants; expired access is excluded. This is not a count of verified purchases.
- **E-book owners:** students with the Sidekick bundle or at least one ₹49 e-book. The Sidekick ownership panel splits this by book.
- **Online now:** distinct students with a visible dashboard heartbeat in the past two minutes. Visible dashboard tabs heartbeat every minute.
- **Active today:** students whose latest dashboard heartbeat is today in IST.
- **Most opened features:** dashboard feature opens, de-duplicated per student/feature/minute.
- Dates and daily charts use Asia/Kolkata.

Presence and feature opens are stored in the existing `audit_logs` table (no migration). Only allowlisted feature ids from `src/lib/dashboard-activity.ts` are recorded, never page content or full URLs. The panel refreshes every 30 seconds while visible.

## Revenue

Revenue is read-only from Razorpay's Payments API (cached for five minutes) and includes refunds, fees, product notes and payment methods. The revenue window can be Today, Last 7 days, This month, All time or a custom range; the **Total revenue** card is always all-time. If Razorpay can't be reached, the page falls back to `PAYMENT_CAPTURED` records in `audit_logs`.

The overview can show the Instagram follower count through Meta's API: set `INSTAGRAM_USER_ID`, a long-lived `INSTAGRAM_ACCESS_TOKEN` and optionally `INSTAGRAM_USERNAME`.

Manual plan changes do not create payment records.
