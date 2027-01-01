# 🌊 Gyanith 2027

> The festival website for **National Institute of Technology Puducherry**. Explore the city tour, browse the programme, and manage registrations and passes.
>
> **All rights reserved.** See the [usage notice](LICENSE) before reusing any part of this project.

## ✨ Festival portal

| Area | Where to find it |
| --- | --- |
| City tour and campus map | `/` and `/map` |
| Events, workshops, and gaming | `/events`, `/workshops`, and `/gaming` |
| Schedule and live updates | `/schedule` and `/live` |
| Tickets and attendee profiles | `/tickets` and `/login?view=registrations` |
| Festival team and contacts | `/team` and `/contact` |

## 🎟️ Festival operations

Organisers use `/admin` for event management, team profiles, and QR scanning. The server handles Appwrite sessions, staff permissions, registrations, and Razorpay payments. Keep credentials in the deployment environment. Manage desk access in the owner dashboard.

## 🛠️ Architecture

- **Next.js 16 and React 19** render the [festival pages](app/FestivalPage.tsx) and [admin portal](app/admin/page.tsx).
- **Appwrite** provides authentication and database access. Start with the [request handler](app/%5B...endpoint%5D/route.ts) and [server logic](server/main.mjs) for backend changes.
- **Three.js** powers the city tour. The [public assets](public/) include the tour scripts, artwork, and fonts.
- **Razorpay, QRCode, and ZXing** support checkout, pass generation, and scanning.

## 🚀 Local development

For authorised maintainers using Node.js 24, run the following commands from a terminal.

```sh
git clone https://github.com/Abhi9942/Gyanith-2027.git
cd Gyanith-2027
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For backend work, use a development Appwrite project and put local settings in the ignored `.env.local` file. The server reads `APPWRITE_FUNCTION_API_ENDPOINT`, `APPWRITE_FUNCTION_PROJECT_ID`, `APPWRITE_API_KEY`, and `PUBLIC_ORIGIN`. Keep payment credentials out of Git.

## ☁️ Appwrite Sites

In the existing site's **Settings → Version control (Git)**, connect `Abhi9942/Gyanith-2027` and choose `main` as the production branch. With **Deploy on push** enabled, pushes to that branch activate new builds. Use a separate branch for testing and open a pull request.

| Setting | Value |
| --- | --- |
| Framework | Next.js with server rendering |
| Root directory | Repository root, alongside `package.json` |
| Install command | `npm install` |
| Build command | `npm run build` |
| Output directory | `./.next` |

Preserve the existing Appwrite, authentication, payment, and public origin settings in the site environment. Database tables and live records are managed separately in Appwrite.

[Appwrite Git deployments](https://appwrite.io/docs/products/sites/deploy-from-git) · [Next.js setup](https://appwrite.io/docs/products/sites/quick-start/nextjs)

## Staff access and deployment

Staff sign in at `/admin` with an Appwrite password and an email MFA challenge. A verified mailbox is required. Existing sessions must sign in again after this upgrade. Eight password attempts per account are allowed in each ten-minute window. Each challenge permits five guesses and expires within ten minutes. Staff sessions last at most eight hours.

The sole owner is the verified address configured in [server/staff.mjs](server/staff.mjs). The previous administrator, organiser, committee and desk environment lists no longer grant access. The owner must sign in again and assign staff in **Staff access**. Use an existing Appwrite account with a password for each staff member. Saving a grant does not send an invitation. Grant only addresses you have checked. Access follows the verified mailbox.

| Desk | Allowed work |
| --- | --- |
| Finance | Filter payments and refund states, record cash when enabled |
| Registration | View participant names, colleges, events and confirmation status |
| Boarding pass | Verify a QR or reference without admitting anyone |
| Gate | Verify and record entry, including individual events on a pass |
| Accommodation | Publish accommodation notices and booking links |
| Team directory | Edit team profiles, photos and reporting relationships |
| Events & pro shows | Manage competitions, workshops, games and concerts |
| Sponsors, Contacts & FAQ, Campus landmarks | Edit the chosen website section |

Staff email addresses may contain up to 140 characters. A long audit entry may omit the title or email to fit the existing 255-character column. The actor ID remains available. Staff with multiple roles choose a desk. The server checks that desk against the current grant on every request. Editing or revoking access invalidates the previous session proof. Only the owner may delete listings, manage access, change checkout settings or the public demo, export registrations and review staff logs. Search loaded history by email, user ID, action or reference. Use **Load earlier activity** for older pages. Entries use IST in the UI. Failed passwords use a hashed identifier. The audit covers server actions, including desk views, scans, denials, edits, cash receipts, access changes and exports. Local typing and filtering stay in the browser.

### Before deploying

1. Use a staging Appwrite project. Confirm the owner can access their verified account and receive MFA email. Keep the activity, registration, participant and event tables private at table and row level. Legacy event images still load.
2. Run the read-only check below with a temporary setup key in an ignored environment file. The setup key needs table, column and bucket inspection permissions. Review the output and take a database backup before applying schema changes. The optional setup command increases short string capacities in the existing activity table and creates a private WebP bucket if missing. It never changes public permissions on existing resources or deletes data. Recheck after Appwrite finishes updating the columns. If an existing index prevents a size change, review it before deploying.
3. Give the site key the existing server permissions plus file read and write access for the private festival-media bucket. Keep schema and bucket management privileges off the runtime key. Review [Appwrite storage permissions](https://appwrite.io/docs/products/storage/permissions). Use an HTTPS public origin and verify the hosting request limit supports 16 MB multipart uploads. Confirm that table records have no client read or write grants, including any historical rows.
4. Configure the signed Razorpay webhook at /webhook for payment.captured, payment.failed, refund.created, refund.failed and refund.processed. Check [payment event subscriptions](https://razorpay.com/docs/webhooks/payments) and [refund event subscriptions](https://razorpay.com/docs/webhooks/refunds). Test capture, retry and split refunds in staging before enabling live payments. Existing bookings and payment settings are preserved.

~~~sh
node --env-file=.env.local scripts/operations-setup.mjs
# Run only when the check indicates missing resources and you intend to apply changes.
node --env-file=.env.local scripts/operations-setup.mjs --apply
node --env-file=.env.local scripts/operations-setup.mjs
~~~

### Public ₹1 demo

**Public ₹1 demo** starts off. While on, the site shows 15 sample activities, three pass bundles, illustrative team and sponsor profiles and sample notices in place of the public catalogue. Each event or pass costs 100 paise. Team pricing applies once per team and individual pricing once per attendee. Live checkout charges real money. The button leaves the gateway setting alone. Opening the demo does not automatically enable live payments. The separate ?preview=1 pages still simulate bookings.

Only a switch and audit records are saved for the display change. No sample event rows are created. Visitors see the change on the next catalogue refresh. Switching off restores normal prices and blocks new demo checkout and retries. An order already opened with Razorpay can still settle. Keep the permanent IDs and inclusions in server/display.mjs so earlier receipts, refunds and entry checks keep working. A person cannot buy the same entry again by toggling the switch.

### Financial dashboard

Wait for **All rows loaded** before interpreting filters or exporting. Net received is captured live and cash payments minus processed refunds, before gateway charges. Test payments are separate. Amounts are in paise internally. Display and CSV use rupees. Combined orders are counted once against the payer’s college and first item. Linked attendees carry zero additional revenue. The existing order data does not split a cart payment among items or colleges.

A failed payment attempt may be retried. The ledger keeps its history after capture. Requests, pending refunds and failed refunds do not reduce revenue. Only processed refunds reduce net receipts. Partial refunds remain under review. Refresh the dashboard to read the latest signed events. Missing webhook history, gateway outages and external settlements must be reconciled with Razorpay. The dashboard does not initiate refunds.

Razorpay defaults to **Off** until an organiser chooses **Test** or **Live**. Use separate secret variables for each mode with the prefixes `RAZORPAY_TEST_` and `RAZORPAY_LIVE_` and suffixes `KEY_ID`, `KEY_SECRET` and `WEBHOOK_SECRET`. Set `ENABLE_GATEWAY=yes`. Live checkout additionally requires `ALLOW_LIVE=yes`, a live webhook secret and a valid `UPI_ORDER_BUDGET_PAISE`. Keep credentials out of Git and CI. The stored mode controls new orders. Signed callbacks for prior orders continue to use their original mode.

Open a pull request against `main`. The required **Security and regression** job audits dependencies, runs the tests and type checks, builds Next.js and checks the built pages. Production builds from the protected branch only.

## Local checks

Run `npm ci`, `npm test`, `npm run typecheck` and `npm run build` from the project root. Run `npm start` to serve the build.

## Preview pages

- `/?preview=1` opens the city tour.
- `/team?preview=1` shows fictional names, example emails, illustrative social icons and AI-generated portraits.
- `/events?preview=1`, `/workshops?preview=1` and `/gaming?preview=1` show sample listings and details.

## Publishing team profiles

In the admin area, add team members with the same department name to group them together. The public page counts the published records. Enter only contact details intended for publication. Personal and department email addresses are optional. The first available department email appears above the cards.

Choose Coordinator, Head, Subhead or Member and optionally select a more senior person in the same department. The badge shows the level and custom title. Its reverse shows the reporting relationship. Reassign direct reports before removing a leader. Lower display numbers come first among peers and on public listings. A department uses its lowest member number. Timelines stay chronological.

Uploaded portraits keep a private lossless WebP master at full resolution after rotation and conversion to 8-bit sRGB. The site uses losslessly encoded smaller copies for the cards and photo wheel. Files can grow when starting from lossy JPEG. Metadata is removed. Only still JPG, WebP and PNG files up to 16 MB and 24 megapixels are accepted. Check storage use over time. Replacing a photo leaves previous private files in the bucket until an administrator removes unreferenced files. Public HTTPS links bypass processing. Portraits use a square crop. Missing images fall back to initials. The public cards link to supplied social profiles and omit missing contact information. The sample portraits are confined to preview mode.
