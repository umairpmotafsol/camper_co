# The Camper Co: public website

Next.js 16 (App Router, Cache Components) front end for The Camper Co, a campervan and motorhome
hire company in Leeds. The look follows the approved home2 design: cream ground, orange for the
main action, Fraunces headings, Figtree text and 2px ink borders.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Pages

| Route | What it is |
|---|---|
| `/` | Video hero with the date bar, the fleet grid, how a hire works, reviews, FAQs |
| `/campers` | Whole fleet with dates, type and sleeps filters; shows which vans are free |
| `/campers/[slug]` | Van page, step 1 of 3: gallery, facts, calendar with booked nights, total |
| `/book/[slug]?from&to&people&driver&pet` | Steps 2 and 3: hirer's details, then check and send |
| `/booking/[reference]` | Confirmation and status; asks for the full name unless just booked |
| `/documents?ref=` | Find a booking, then upload photo ID and proof of address |
| `/pay?ref=` | Pay your balance: find a booking by reference and email, see what's paid and what's left, pay all of it or part (from £50) by card through Stripe |
| `/pay/complete?session_id=` | Where Stripe returns the customer: the amount paid and what's still to pay |
| `/about`, `/faq`, `/terms`, `/contact` | Content pages; contact has the message form |

Staff and admin screens are planned for the separate `camper_co_admin` repo.

## Data

`src/lib/api.ts` is the only place pages get data from. Each function matches an endpoint of the
API planned for `camper_co_backend` (`vans.list`, `vans.calendar`, `bookings.create`,
`bookings.byReference`, `POST /api/documents`, `payments.balance`, `payments.createCheckout`,
`payments.checkoutResult`, `contact.send`). For now it runs in the browser:
vans come from `src/lib/vans-data.json`, sample bookings fill the calendars, and new bookings,
document details and messages are kept in `localStorage`. Connecting the backend means
replacing the bodies of those functions with requests.

### Online payments (Stripe)

Customers pay the hire online from `/pay`, linked from the footer, the menu, their booking page and
the admin's "Copy payment link". The site holds no Stripe keys and never sees card details:

1. `getBalance(reference, email)` returns the booking, what's been paid and what's left.
2. `startCheckout(reference, email, amount)` asks the backend to create a Stripe Checkout session
   for that amount and returns its URL; the browser goes there. The backend must check the amount
   again (whole pounds, at most the balance, at least £50 unless paying the rest).
   Success URL: `/pay/complete?session_id={CHECKOUT_SESSION_ID}`. Cancel URL: `/pay?ref=…&cancelled=1`.
3. Stripe's webhook (`checkout.session.completed`) tells the backend to record the payment.
4. `getCheckoutResult(sessionId)` shows the outcome on the return page. It only reads; it never records.

The security deposit is not paid online; it's taken at collection. Until the backend exists the mock
skips Stripe's page and records the payment itself. To try it, use booking `TC-DEMO26` with
`demo@thecamperco.uk`, or a booking you've just made on the site.

Hire rules live in `src/lib/hire.ts`: 3 nights minimum (7 for July and August pick-ups),
28 nights maximum, no past dates, and no stay running through a booked night.

## Layout

```
src/app/(home)/page.tsx        home page (header laid over the hero)
src/app/(site)/...             every other page (header on cream)
src/components/                header, footer, date picker, van card, booking flow, forms
src/lib/                       types, van data, hire rules, site copy, API adapter
src/styles/                    base.css (tokens, shared parts), site, home, van, pages
public/                        logo, van photos, hero video
```

The hero video (`public/video/hero.mp4`, 1920×1080, 12 s) is "Aerial view of English countryside road" from Pexels (https://www.pexels.com/video/aerial-view-of-english-countryside-road-39229041/). The Pexels licence allows free commercial use with no attribution required. A 4K version is available from the same page if it's ever needed.

## Deploying to Vercel

The project deploys as a standard Next.js app. Vercel detects the framework, so no `vercel.json` is needed.

1. Import the GitHub repo in Vercel and keep the defaults: framework Next.js, build `next build`, root directory `/`, Node 20 or newer.
2. Optionally, add the environment variable `NEXT_PUBLIC_SITE_URL`, for example `https://thecamperco.uk`, once the real domain is attached. Without it, canonical links, `sitemap.xml` and social previews use the Vercel production domain.
3. Deploy. `robots.txt` and `sitemap.xml` are generated. The booking, confirmation and upload pages are kept out of search.

`.env*` files are git-ignored and must not be committed. Set any values in the Vercel dashboard instead.

**Before pointing the real domain at it:** booking, document upload and contact form still use the mock in `src/lib/api.ts`. They work in the visitor's browser, but nothing reaches the team until `camper_co_backend` is connected.

## Extending a hire (`/extend`)

The team sends an extension from the admin. The customer's email link opens `/extend?offer=…`, which shows the extra nights and cost; they tick to accept the updated hire agreement, sign on the pad and pay through Stripe Checkout, then land on `/extend/complete`. Endpoints: `extensions.get`, `extensions.signAndPay`, `extensions.result` in `src/lib/api.ts`. For now the link carries the offer itself; the backend should use a one-time token, confirm the extension from Stripe's webhook, and email the signed agreement.
