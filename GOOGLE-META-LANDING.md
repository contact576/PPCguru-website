# Paid search forms and conversion tracking

## Canada Search rebuild

The local project includes `/google-ads-management-canada` and
`/meta-ads-management-canada`. Neither page is a live destination until the
reviewed build is deployed. Existing advertisers can request a free account
audit. New advertisers can request a free launch plan.

1. The server validates the form, checks spam controls and reserves a stable
   receipt in `leads` before contacting HighLevel. Duplicates reuse the same
   database row, including when separate workers receive the same retry.
   Without a tab ID, identical submissions use a 30-minute time bucket.
2. Each saved request goes to HighLevel with the `website-lead` tag. The
   HighLevel workflow owns salesperson assignment and opportunity creation.
   API acceptance alone cannot verify either of those later steps.
3. A saved request stays successful for the visitor even if the CRM is down.
   Review `landing_page_leads.answers.ghl_delivery` for `pending` or
   `retry_required`, reconcile the canonical `leads` row with HighLevel and
   check for an existing opportunity before replay. The team notice flags
   failed delivery. There is no background replay service. An email failure
   never invalidates a received CRM request.
4. Only after HighLevel acknowledges the request can the server send Meta and
   OpenAI conversions. The browser additionally requires its own matching,
   unconsumed event ID for Google Ads, GA4, Meta and OpenAI. Meta and OpenAI
   share IDs across browser and server. Google Ads uses the ID as its
   transaction ID. Refreshes, direct visits and button taps are excluded.
   GA4 uses `google_ads_management` or `meta_ads_management` as the form name.

### Consent on all website forms

Measurement is optional. With no choice, a decline, unavailable storage or
inconsistent signals, deliver the request to the CRM and team as usual.
Do not send visitor or conversion data to ad platforms. The website waits for
an affirmative choice before starting GTM, Clarity, Meta or OpenAI, enabling
first-party events, or populating session and campaign fields. The server
requires both `measurement_consent=accepted` on the form and
`ppcg_consent=accepted` on the request before reading click IDs, associating
browsing history or sending conversion API events. The cookie and browser
choice must also agree for client events. A decline clears the attribution
cookie and pending browser event. Fraud prevention and sales delivery remain
active in every case.

Consenting visits can carry the first and latest acquisition details across
internal navigation for 30 minutes. The campaign fields and available
GCLID, GBRAID or WBRAID go to the corresponding HighLevel fields. An
unavailable custom field must not block the contact. A request without
consent can still carry operational details such as the requested service,
form name and city. Count these in sales totals. Ad-platform numbers will
cover a smaller group and can be lower than CRM intake.

### Release checks

- Recheck Ads primary action **7824827732** and the campaign's selected goal.
  Use this confirmed website lead once. Keep phone clicks, form starts, page
  views and duplicate GA4 imports out of lead bidding.
- On a private test environment, check unanswered, declined and accepted
  choices. Inspect cookie state, vendor network requests and CRM fields.
  Confirm one contact, one owner, one opportunity and team delivery. On an
  opted-in submission verify one event per platform after deduplication.
  Retry and reload to confirm no extra conversion.
- The offline suite simulates provider responses. It does not verify deployed
  GTM tags, live ad attribution, owner assignment, inbox receipt or conversion
  acceptance. Qualified and won lead imports are a separate implementation.

## Original combined Google and Meta page

Routes: `/google-ads-and-meta-ads` and `/google-ads-and-meta-ads/thank-you`.
Both are paid-traffic destinations with noindex metadata and their own header/footer.

## Offer

Headline: **Beat your last 30 days of qualified leads or pay $0 in management fees.**

PPC Guru verifies the advertiser’s previous 30-day Google Ads performance before
launch. If the agreed comparison period does not generate more qualified leads,
the management fee for that period is $0. The CTA is **See if my account qualifies**.

The offer is available to eligible existing advertisers. Lead criteria, baseline,
attribution, campaign period and a comparable advertising budget are confirmed
before launch. Ad spend is separate and non-refundable. Submitting the form
requests an eligibility review; it does not confirm qualification or enrolment.
Meta-only and new advertisers can discuss a campaign plan, but the Google Ads
management-fee offer does not automatically apply to them.

## Campaign evidence

`lib/data/landing-paid-ads-reports.ts` contains all 43 reports supplied in the
latest PPC Guru Drive folder, imported on 2026-10-08: 28 Google Ads and 15 Meta Ads.
Their optimized WebP assets live in `public/landing/results/2026-10`. Full source
screenshot framing and redactions are preserved without cropping. Each image
retains its own reporting period and metrics; no common period or performance
figures are inferred. The data file uses industry descriptions and image alt text,
not transcribed result claims. Past performance does not guarantee future results.

The results section has two separate horizontal rails: Google Ads on top moving
left to right, and Meta Ads below moving right to left. Compact images have a
narrow white border and a subtle floating motion. Both rails loop continuously
while visible. Hover and ordinary vertical page scrolling do not pause them.
Manual browsing pauses motion briefly, then resumes automatically. Visitors can
use the shared Pause/Resume control. Motion also pauses in background tabs,
offscreen or while a report is open, and is disabled for reduced-motion preferences.

Each rail has previous/next buttons, swipe and keyboard navigation. Opening an
image shows its uncropped report in an accessible dialog, with navigation limited
to the same platform. Previews use Next image optimization and lazy loading; the
dialog uses the corresponding full-size WebP. Existing report data and assets
used by other pages remain separate and unchanged.

Do not use the ChatGPT captures in `public/landing/proof` as campaign evidence.

## Form and booking

- Reuses the three-step qualification form and production delivery action.
- Source: `landing:google-meta-ads`; stored landing ID: `google-meta-ads`.
- Collects business, location, optional website/profile, business type, monthly
  CAD ad budget, channels, name, email and phone. Channels are multi-select:
  Google Ads, Meta Ads, SEO and Help me choose. At least one is required.
  Repeated form values are validated and saved as `answers.channels`; all
  selected labels appear in team email, the GHL note, the admin queue and CSV.
  Older tabs posting `both` remain valid and map to Google Ads plus Meta Ads.
  GTA retains its existing single-choice form and `answers.channel` records.
- Success requires email-provider acknowledgment for marketing, sales and
  contact at ppcguru.ca, plus successful GHL contact, note and tag delivery.
  A Supabase recovery row alone cannot confirm this funnel, and it never falls
  back to Zoho. Failure shows an error without a receipt or conversion event.
- Identical retries reuse saved rows and successful channels in a bounded
  30-minute process cache, including per-recipient email acknowledgments.
  Duplicate protection is best effort across workers/restarts; it is not a
  durable outbox or a guarantee of exactly-once delivery.
- Field errors keep stable accessible labels, describe the error separately and
  focus the relevant step once per failed response. Configured Turnstile must be
  ready before submission. Hidden anti-spam fields stay outside keyboard/AT navigation.
- The thank-you URL contains no name, email or company query parameters.
- This funnel’s acknowledgement email requests a Google Ads eligibility review,
  explains the conditional management-fee offer and separate ad spend, and links
  directly to `/google-ads-and-meta-ads/thank-you#book`. Other forms retain their
  existing acknowledgement copy and destination.
- The short-lived, HTTP-only `ppcg_google_meta_receipt` cookie is isolated to
  this thank-you route. The browser must also have its matching pending event ID.
- Direct visits and acknowledgement-email revisits show neutral booking copy;
  only a valid receipt shows the successful-submission confirmation.
- Uses the existing LeadConnector booking calendar `zbrJAxyqqqT6te57YdYU`.
  Keep its visible fallback link; do not load `form_embed.js`, which hides this
  calendar. The narrow-phone CSS lets all seven day columns fit.

## Measurement

After opt-in the existing root scripts install GTM `GTM-NRX9BRWF`, Clarity `xpxkvrbt7j`, and
Meta Pixel `813865793503374` once. This page does not duplicate the loaders.

The published GTM container still watches an obsolete form success selector.
This funnel therefore queues its confirmed GA4 `generate_lead` directly to the
existing Google tag destination `G-MKBLW76L2Z`, using
`form_name: google_meta_growth_plan`. Do not add a parallel GTM GA4 event tag for
this same event without removing the direct path.

Dedicated Google Ads action created 2026-10-06:

- PPC Guru advertiser: `7272498750` (manager `1632013729`).
- Action: `7824827732`, “PPC Guru | Google + Meta Growth Plan | Confirmed Lead”.
- Destination: `AW-18496471261/CysrCNTKlZMdEN2B5_NE`.
- Website / submit lead form / one per click / 30-day click window.
- **Primary confirmed website lead** as verified in the Ads account on 14 December 2026. This is shared by the combined offer and the two Canada Search forms.

The Ads destination is configured on funnel entry through the existing Google
tag. The Ads conversion, GA4 lead, Clarity `google_meta_lead_submitted`, and Meta
Lead run only after the receipt/session check. Google Ads uses the event ID as
`transaction_id`; Meta uses the same event ID as the server event for deduplication.
No contact details or made-up revenue values are sent in these browser events.
Missing or declined consent suppresses them and visitor identity linking. Session
fields respond to consent changes and clear the identifier on opt-out.
Refreshing or directly opening the
thank-you route is not a new lead.

## Verification and release

Run `npm run check:landing-lead`, `npm run check:team-email`,
`npm run check:ghl`, `npm run typecheck` and `npm run build`. Also run `npm run check:lead-routing`, `npm run check:spam` and
`node scripts/check-phone-tracking.mjs` for the shared controls.
On the Windows workspace junction, Next.js must run from the resolved physical
project path; this is a local environment issue, not a deployment configuration.
Production `ppcguru.ca` is hosted on Hostinger and deploys `master`.

Offline tests use mocked delivery providers. They do not prove receipt in a real
inbox or an ads dashboard; those require an intentional live submission after
deployment. The offer release was verified with a live enquiry on 2026-10-09
(India time): confirmed thank-you, loaded calendar, Supabase row, team emails
received in Contact and Sales, and the acknowledgement email received.
GHL and all three team email destinations acknowledged delivery; the Marketing
inbox and individual Meta CAPI event were not independently verified.
Live delivery needs the deployed `GHL_API_TOKEN` and `GHL_LOCATION_ID`, plus a
working `RESEND_API_KEY` with a verified sender and matching `CONTACT_FROM_EMAIL`.
Production email delivery does not use SMTP. Provider acceptance still needs to
be checked against actual receipt in all three inboxes and the GHL contact.
