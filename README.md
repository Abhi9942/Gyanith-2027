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

Organisers use `/admin` for event management, team profiles, and QR scanning. The server handles Appwrite sessions, staff permissions, registrations, and Razorpay payments. Keep credentials and staff access lists in the deployment environment.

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

Assign Appwrite user IDs in secret site variables and redeploy after changing them. Separate multiple IDs with commas. Keep full-access lists separate from the restricted roles.

| Variable | Permissions |
| --- | --- |
| `ADMIN_USER_IDS`, `ORGANISER_USER_IDS` | Full access, including gateway control and audit history |
| `FINANCE_USER_IDS` | Payment ledger and cash receipts when cash mode is enabled |
| `REGISTRATION_USER_IDS` | Registration roster, pass checks and admission |
| `GATE_USER_IDS` | Pass checks and admission only |
| `COMMITTEE_SCOPES` | JSON mapping each user ID to the categories they can edit |

Full access takes precedence. Multiple restricted roles on the same ID are denied. Under **Staff activity**, filter by severity and refresh to review recent failed sign-ins, limits, access denials and changes. The dashboard shows the latest 100 security events alongside operational activity.

Razorpay defaults to **Off** until an organiser chooses **Test** or **Live**. Use separate secret variables for each mode with the prefixes `RAZORPAY_TEST_` and `RAZORPAY_LIVE_` and suffixes `KEY_ID`, `KEY_SECRET` and `WEBHOOK_SECRET`. Set `ENABLE_GATEWAY=yes`. Live checkout additionally requires `ALLOW_LIVE=yes`, a live webhook secret and a valid `UPI_ORDER_BUDGET_PAISE`. Configure `/webhook` for payment captures and processed refunds. Keep credentials out of Git and CI. The stored mode controls new orders. Signed callbacks for prior orders continue to use their original mode.

Open a pull request against `main`. The required **Security and regression** job audits dependencies, runs the tests and type checks, builds Next.js and checks the built pages. Production builds from the protected branch only.

## Local checks

Run `npm ci`, `npm test`, `npm run typecheck` and `npm run build` from the project root. Run `npm start` to serve the build.

## Preview pages

- `/?preview=1` opens the city tour.
- `/team?preview=1` shows fictional names, example emails, illustrative social icons and AI-generated portraits.
- `/events?preview=1`, `/workshops?preview=1` and `/gaming?preview=1` show sample listings and details.

## Publishing team profiles

In the admin area, add team members with the same department name to group them together. The public page counts the published records. Enter only contact details intended for publication. Personal and department email addresses are optional. The first available department email appears above the cards.

Uploaded portraits use a square crop. Missing images fall back to initials. The public cards link to supplied social profiles and omit missing contact information. The sample portraits are confined to preview mode.
