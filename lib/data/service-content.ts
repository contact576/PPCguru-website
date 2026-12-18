/**
 * AEO/GEO content layer for service pages — kept separate from services.ts so the
 * answer-first definitions, comparison tables, geo blurbs and expanded FAQs can be
 * authored and extended in one place without touching the core Service objects.
 *
 * `definition` is the highest-leverage field: a self-contained 40–70-word answer that
 * names the entity (PPC Guru) + the primary keyword + the geography (GTA / Canada) in
 * the first sentence, so LLMs and AI Overviews can lift it for "what is X" queries.
 *
 * comparison / geoBlurb / faqs are populated in later waves; all optional.
 */

import { serviceFaq } from "./service-faq";

const googleAdsAdditionalFaqs = [
  {
    q: "What should I budget for a local PPC agency?",
    a: "PPC agency budgets depend on your goals, target area, competition, and the amount of work needed to manage your campaigns. PPC Guru can help you plan a budget that separates advertising spend from management fees and fits your business priorities.",
  },
  {
    q: "Which local PPC agencies have the best reviews?",
    a: "Reviews can help you assess a PPC agency’s communication, transparency, and results, but ratings and feedback may change over time. Check recent reviews on trusted platforms and look for details relevant to your business goals when considering PPC Guru.",
  },
  {
    q: "Can a PPC agency help a small business like mine?",
    a: "Yes. PPC Guru can help small businesses plan targeted campaigns, focus spending on relevant searches, and track performance against business goals. The right approach depends on your services, target area, and budget.",
  },
];


const metaAdsAdditionalFaqs = [
  {
    q: "What does a Meta ads agency do?",
    a: "A Meta ads agency plans, builds and improves paid campaigns on Facebook and Instagram. At PPC Guru, management also covers creative testing, lead capture, conversion tracking and reporting against the agreed business goal.",
  },
  {
    q: "Do PPC Guru manage Facebook and Instagram ads together?",
    a: "Yes. Both platforms can be managed through Meta Ads Manager. We choose placements based on the campaign goal, creative assets and results rather than assuming every placement deserves the same budget.",
  },
  {
    q: "Can PPC Guru work with our existing ad account?",
    a: "Yes. We can audit and manage an existing account through agency access. Your business keeps ownership of its account and assets.",
  },
];

const seoAdditionalFaqs = [
  {
    q: "What is the difference between SEO and local SEO?",
    a: "SEO covers organic visibility across your website. Local SEO focuses on searches connected to a place and may include Google Business Profile, location pages, reviews and accurate business information.",
  },
  {
    q: "Can SEO help us appear in AI answers?",
    a: "Clear, accessible, useful pages and consistent facts can help search and AI systems understand your business. Inclusion in an AI answer is controlled by the platform and cannot be guaranteed. We can improve the underlying content and monitor available signals.",
  },
];

export type ServiceContent = {
  definition: string;
  /** Question-shaped H2 for the definition block. Defaults to "What is {name}?" */
  definitionHeading?: string;
  /** Optional single contextual link rendered inside the definition text. */
  definitionLink?: { href: string; text: string };
  definitionEmphasis?: string[];
  /** "Us vs typical agency" comparison rows (rendered as a semantic table). */
  comparison?: { dimension: string; us: string; typical: string }[];
  /** Geo paragraph for body copy (unique per service — avoids duplicate-content). */
  geoBlurb?: string;
  /** Keyword-rich eyebrow for the geo block. Defaults to "Across the GTA & Canada". */
  geoHeading?: string;
  /** Unique intro paragraph for the "Industries we operate in" breadth grid (per service — avoids duplicate-content). */
  industriesBlurb?: string;
  /** Keyword-rich eyebrow for the industries block. Defaults to "Who we serve". */
  industriesHeading?: string;
  /** Expanded FAQ set — replaces the thin service.faqs when present. */
  faqs?: { q: string; a: string; link?: { href: string; text: string } }[];
};

export const serviceContent: Record<string, ServiceContent> = {
  "google-ads": {
    definitionHeading: "What Is Google Ads Management?",
    definition:
      "Google Ads Management is about planning, building, monitoring and optimizing campaigns through keyword research, ad creation, bidding, budgeting, conversion tracking and performance analysis.\n\nOur expert Google Ads management at PPC Guru is all about reaching high-intent customers, controlling advertising costs and generating qualified inquiries. We join search intent, relevant keywords, effective landing pages and accurate tracking to understand which campaigns generate leads, which inquiries turn into customers and how to improve client acquisition.\n\nBusinesses specifically targeting Toronto can also explore our Google Ads management in Toronto services.",
    definitionLink: { href: "/toronto/google-ads", text: "Google Ads management in Toronto" },
    definitionEmphasis: ["Google Ads Management", "expert Google Ads management"],
    geoHeading: "Google Ads across the GTA & Canada",
    geoBlurb:
      "We manage Google Ads for service businesses across the Greater Toronto Area and Canada — Toronto, Mississauga, Brampton, Vaughan, Markham, Hamilton and Ottawa, plus clients in the USA. Canadian Search auctions are competitive and CPCs run high in the GTA, so we win on tight geo-targeting, airtight conversion tracking and landing pages that turn expensive local clicks into booked jobs — not by simply outspending the firm next door.",
    industriesHeading: "Google Ads by industry",
    industriesBlurb:
      "We run Google Ads across nearly every service vertical we serve in the GTA and Canada — physiotherapy, dental and healthcare clinics; HVAC, plumbing, electrical, roofing, renovation and home-improvement trades; plus law firms, immigration consultants, real estate, med spas, fitness studios and B2B professional services. Every account is structured around the search intent and job value of your specific industry.",
  },
  "meta-ads": {
    definitionHeading: "What is Meta Ads management?",
    definition:
      "Meta Ads management is the process of planning, creating, managing and optimising paid campaigns on both Facebook and Instagram. You get audience research, campaign setup, ad creatives, budget management, retargeting and conversion tracking.\n\nAt PPC Guru we run Meta Ads as part of your customer acquisition strategy to help you reach the right audience, get quality enquiries and convert leads into customers. Meta advertising success comes down to the right audience, relevant offers, persuasive creatives, clear conversion paths, and reliable performance tracking.",
    geoHeading: "Meta Ads across the GTA & Canada",
    geoBlurb:
      "We run Facebook and Instagram campaigns for local and service businesses across the Greater Toronto Area and Canada — Toronto, Mississauga, Brampton, Vaughan, Markham and Ottawa, plus clients coast to coast and in the USA. Reaching a Canadian audience is about local creative and precise radius, interest and lookalike targeting around each service area, so your budget reaches nearby buyers ready to book — not cheap, irrelevant clicks far outside your market.",
    industriesHeading: "Meta Ads by industry",
    industriesBlurb:
      "Our Facebook and Instagram campaigns cover the full range of industries we serve across the GTA and Canada — healthcare and dental clinics, home-service trades like HVAC, plumbing, electrical and roofing, plus real estate, med spas, fitness, legal, immigration and professional services. Creative and audience targeting are built around how each of these markets actually scrolls, clicks and books.",
  },
  seo: {
    definitionHeading: "What Do SEO Services Include?",
    definition:
      "For Canadian service businesses, an effective SEO strategy involves a mix of technical optimisation, keyword research, service page enhancements, local SEO, content creation and authority building.\n\nPPC Guru focuses on connecting these activities to business outcomes: relevant organic traffic, qualified enquiries, phone calls and booked appointments. The exact work depends on your website, competition, services and target locations.",
    geoHeading: "Local SEO across the GTA & Canada",
    geoBlurb:
      "We run SEO and local search for service businesses across the Greater Toronto Area and Canada — Toronto, Mississauga, Brampton, Vaughan, Markham, Hamilton, Etobicoke, North York and Ottawa, plus clients coast to coast. Ranking in a Canadian market is won on local relevance: a fully optimized Google Business Profile, consistent NAP and citations across Canadian directories (Yelp, Yellow Pages, Canada411, the BBB and industry listings), genuinely useful location and service pages, and a review profile that builds map-pack authority in your own city — not generic, country-agnostic SEO.",
    industriesHeading: "SEO by industry",
    industriesBlurb:
      "We run SEO and local search across the industries we serve in the GTA and Canada — physiotherapy, dental and medical clinics; HVAC, plumbing, electrical, roofing and renovation trades; plus law firms, immigration, real estate, med spas, gyms and B2B professional services. Each program targets the local keywords, map-pack rankings and AI answers that bring in customers for that specific vertical.",
  },
  creative: {
    definitionHeading: "What is creative production?",
    definition:
      "Creative production is the service of concepting, designing and producing the static, carousel and short-form video ad creative that paid campaigns run on. PPC Guru is a Canadian, AI-accelerated creative team in the Greater Toronto Area that ships fresh, on-brand, conversion-focused creative every week for service businesses across Canada and the USA — testing concepts continuously so ads keep performing as audiences fatigue.",
    geoHeading: "Creative for GTA & Canadian audiences",
    geoBlurb:
      "We produce ad creative for brands across the Greater Toronto Area and Canada — Toronto, Mississauga, Brampton, Vaughan, Markham and Ottawa, plus clients in the USA. Creative that converts a Canadian audience speaks to local context, seasons and neighbourhoods, so we ship fresh, on-brand concepts tuned to your market — and refresh them continuously as local audiences fatigue, keeping cost per result down.",
    industriesHeading: "Creative by industry",
    industriesBlurb:
      "We produce ad creative for the industries we serve across the GTA and Canada — healthcare and dental clinics, home-service trades, real estate, med spas, fitness, legal, immigration and professional services. Concepts, hooks and formats are tailored to what stops the scroll and drives bookings in each vertical — never one generic template stretched across every client.",
  },
  "web-design": {
    definitionHeading: "What are conversion-focused websites & landing pages?",
    definition:
      "A conversion-focused website or landing page is one engineered from the ground up to load fast, rank in search, and turn visitors into booked leads — not just look good. PPC Guru designs and builds high-performance websites and landing pages for service businesses across the Greater Toronto Area, Canada and the USA, wired with clean tracking and SEO from day one, and owned entirely by the client.",
    geoHeading: "Websites for GTA & Canadian businesses",
    geoBlurb:
      "We design and build websites and landing pages for service businesses across the Greater Toronto Area and Canada — Toronto, Mississauga, Brampton, Vaughan, Markham and Ottawa, plus clients in the USA. Every build ships with local SEO foundations, location and service pages, and clean tracking, so your site ranks in your own city and converts nearby visitors into booked leads — and you own it outright.",
    industriesHeading: "Websites by industry",
    industriesBlurb:
      "We design conversion-focused websites and landing pages for the industries we serve across the GTA and Canada — clinics, dental, HVAC, plumbing, electrical and roofing trades, plus real estate, med spas, fitness, law, immigration and B2B services. Each build is wired around how that industry's customers research, compare and book.",
  },
  crm: {
    definitionHeading: "What is CRM & marketing operations?",
    definition:
      "CRM and marketing operations is the system that captures every lead, routes it to the right place, and follows up automatically so none slip through the cracks. PPC Guru builds GoHighLevel pipelines, lead routing, speed-to-lead automation and closed-loop reporting for service businesses across the Greater Toronto Area, Canada and the USA — connecting ad spend to booked jobs and revenue.",
    geoHeading: "Marketing operations for GTA & Canadian teams",
    geoBlurb:
      "We build CRM and marketing-ops systems for service businesses across the Greater Toronto Area and Canada — Toronto, Mississauga, Brampton, Vaughan, Markham and Ottawa, plus clients in the USA. Speed-to-lead decides who wins a local job, so we wire instant follow-up, routing and closed-loop reporting that connect every enquiry from your market straight to a booked appointment and revenue.",
    industriesHeading: "CRM by industry",
    industriesBlurb:
      "We build CRM and lead-follow-up systems for the industries we serve across the GTA and Canada — healthcare and dental clinics, home-service trades, real estate, med spas, fitness, legal, immigration and professional services. Pipelines, routing and speed-to-lead automation are shaped around how each industry sells and how fast its leads go cold.",
  },
  "linkedin-ads": {
    definitionHeading: "What is LinkedIn Ads management?",
    definition:
      "LinkedIn Ads management is the service of running paid B2B campaigns that target decision-makers by role, company, industry and seniority to generate qualified business leads. PPC Guru is a Canadian LinkedIn Ads agency in the Greater Toronto Area that builds precise account-based and lead-gen campaigns for B2B and professional-services firms across Canada and the USA, measured against pipeline and revenue.",
    geoHeading: "B2B LinkedIn Ads across Canada & the GTA",
    geoBlurb:
      "We run LinkedIn Ads for B2B and professional-services firms across the Greater Toronto Area and Canada — Toronto, Mississauga, Vaughan, Markham and Ottawa and the wider corporate corridor, plus clients in the USA. Canadian B2B buying is relationship-led, so we target decision-makers by role, company and region and build account-based campaigns that generate qualified pipeline in your market — measured against revenue, not clicks.",
    industriesHeading: "LinkedIn Ads by industry",
    industriesBlurb:
      "We run LinkedIn Ads for the B2B and high-consideration verticals we serve across the GTA and Canada — professional and B2B services, legal, immigration, real estate, healthcare and specialist clinics, plus trades and firms that sell to other businesses. Targeting and messaging are built around the decision-makers and deal sizes specific to your industry.",
  },
  "tiktok-ads": {
    definitionHeading: "What is TikTok Ads management?",
    definition:
      "TikTok Ads management is the service of producing native, hook-first short-form video and running paid campaigns that turn attention into leads and sales. PPC Guru is a Canadian TikTok Ads agency in the Greater Toronto Area that creates platform-native creative and full-funnel campaigns for service and local businesses across Canada and the USA — built to convert, not just go viral.",
    geoHeading: "TikTok Ads across the GTA & Canada",
    geoBlurb:
      "We produce and run TikTok campaigns for service and local businesses across the Greater Toronto Area and Canada — Toronto, Mississauga, Brampton, Vaughan, Markham and Ottawa, plus clients in the USA. Reaching a Canadian audience on TikTok is about native, culturally-relevant creative and tight geo-targeting around each service area, so attention turns into local leads and bookings — not just views from outside your market.",
    industriesHeading: "TikTok Ads by industry",
    industriesBlurb:
      "Our TikTok campaigns reach the consumer-facing industries we serve across the GTA and Canada — med spas and aesthetics, fitness and gyms, dental and cosmetic clinics, real estate, home services and more. Creative is built native to the platform and tuned to how each of these audiences discovers, trusts and books.",
  },
  "microsoft-ads": {
    definitionHeading: "What is Microsoft (Bing) Ads management?",
    definition:
      "Microsoft Advertising (Bing Ads) management is the service of running paid Search campaigns across Bing, Yahoo and the Microsoft Audience Network — often at a lower cost per click than Google. PPC Guru is a Canadian Microsoft Ads agency in the Greater Toronto Area that helps service businesses across Canada and the USA capture the high-intent, lower-competition search demand most competitors ignore.",
    geoHeading: "Bing Ads across the GTA & Canada",
    geoBlurb:
      "We manage Microsoft (Bing) Ads for service businesses across the Greater Toronto Area and Canada — Toronto, Mississauga, Brampton, Vaughan, Markham and Ottawa, plus clients in the USA. Bing's audience skews older and higher-income and competition is lighter than Google, so in many Canadian markets it captures high-intent local demand at a lower cost per click — demand most competitors in your city ignore entirely.",
    industriesHeading: "Bing Ads by industry",
    industriesBlurb:
      "We run Microsoft (Bing) Ads across the industries we serve in the GTA and Canada — healthcare and dental clinics, home-service trades, legal, immigration, real estate, professional services and beyond. Bing's lower-competition, higher-intent local demand is captured with campaigns structured around each industry's real job value.",
  },
  "pinterest-ads": {
    definitionHeading: "What is Pinterest Ads management?",
    definition:
      "Pinterest Ads management is the service of running paid campaigns that reach high-intent planners discovering products, services and ideas to buy. PPC Guru is a Canadian Pinterest Ads agency in the Greater Toronto Area that builds visual, intent-driven campaigns for home, lifestyle, retail and service brands across Canada and the USA — turning inspiration into measurable leads and sales.",
    geoHeading: "Pinterest Ads across the GTA & Canada",
    geoBlurb:
      "We run Pinterest campaigns for home, lifestyle, retail and service brands across the Greater Toronto Area and Canada — Toronto, Mississauga, Brampton, Vaughan, Markham and Ottawa, plus clients in the USA. Canadian planners use Pinterest to research seasonal and local projects before they buy, so we build visual, intent-driven campaigns and geo-target the buyers in your service area — turning inspiration into measurable local leads.",
    industriesHeading: "Pinterest Ads by industry",
    industriesBlurb:
      "Our Pinterest campaigns serve the visual, consideration-driven verticals we work with across the GTA and Canada — home improvement and renovation, med spas and aesthetics, real estate, interiors, fitness and lifestyle brands. Campaigns are built around how planners and buyers in each of these industries save, research and convert.",
  },
  "youtube-ads": {
    definitionHeading: "What is YouTube Ads management?",
    definition:
      "YouTube Ads management is the service of producing hook-first video and running paid YouTube campaigns that build demand and feed every stage of the funnel. PPC Guru is a Canadian YouTube Ads agency in the Greater Toronto Area that creates skippable, bumper and demand-gen video campaigns for service businesses across Canada and the USA — measured against leads and revenue, not just views.",
    geoHeading: "YouTube Ads across the GTA & Canada",
    geoBlurb:
      "We produce and run YouTube campaigns for service businesses across the Greater Toronto Area and Canada — Toronto, Mississauga, Brampton, Vaughan, Markham and Ottawa, plus clients in the USA. Building demand in a Canadian market means video that speaks to local context and precise geo and audience targeting, so your spend builds awareness and leads in the cities you actually serve — measured against revenue, not views.",
    industriesHeading: "YouTube Ads by industry",
    industriesBlurb:
      "We run YouTube campaigns for the industries we serve across the GTA and Canada — clinics and healthcare, home-service trades, real estate, med spas, fitness, legal, immigration and professional services. Video and targeting are built around the awareness-to-booking journey specific to each vertical.",
  },
  "ai-automation": {
    definitionHeading: "What is AI marketing automation?",
    definition:
      "AI marketing automation is the use of custom AI workflows to capture, qualify and follow up with leads instantly — around the clock — without adding headcount. PPC Guru builds AI-powered automations for service businesses across the Greater Toronto Area, Canada and the USA: instant lead response, qualification, routing and reporting, with every output reviewed by a human strategist.",
    geoHeading: "AI automation for GTA & Canadian businesses",
    geoBlurb:
      "We build AI automations for service businesses across the Greater Toronto Area and Canada — Toronto, Mississauga, Brampton, Vaughan, Markham and Ottawa, plus clients in the USA. In competitive local markets the fastest responder wins the job, so we deploy round-the-clock AI that instantly captures, qualifies, routes and follows up with every lead from your area — with a human strategist reviewing the output.",
    industriesHeading: "AI automation by industry",
    industriesBlurb:
      "We deploy AI automation across the industries we serve in the GTA and Canada — healthcare and dental clinics, home-service trades, real estate, med spas, fitness, legal, immigration and B2B services. Lead-qualification, follow-up and reporting workflows are shaped around how each industry captures and converts demand.",
  },
  "cro-landing-pages": {
    definitionHeading: "What is conversion rate optimization (CRO)?",
    definition:
      "Conversion rate optimization (CRO) is the practice of using structured A/B testing and landing-page improvements to get more leads from the traffic you already pay for. PPC Guru is a Canadian CRO agency in the Greater Toronto Area that runs data-backed experiments on landing pages and funnels for service businesses across Canada and the USA — lowering cost per lead without raising ad spend.",
    geoHeading: "CRO for GTA & Canadian campaigns",
    geoBlurb:
      "We run CRO and landing-page experiments for service businesses across the Greater Toronto Area and Canada — Toronto, Mississauga, Brampton, Vaughan, Markham and Ottawa, plus clients in the USA. Local traffic is expensive in Canadian markets, so we test the pages, offers and messaging that turn more of your existing GTA and Canada-wide visitors into booked leads — lowering cost per lead without raising ad spend.",
    industriesHeading: "CRO by industry",
    industriesBlurb:
      "We build and optimize landing pages across the industries we serve in the GTA and Canada — clinics, dental, HVAC, plumbing, electrical and roofing trades, real estate, med spas, fitness, law, immigration and professional services. Every page is tested around the objections and booking behaviour specific to that vertical.",
  },
};

const serviceFaqLinkOverrides: Record<string, { question: string; answer: string; href: string; text: string }> = {
  "cro-landing-pages": {
    question: "Will you use my existing website or build separate landing pages?",
    answer:
      "Usually we start with dedicated, message-matched landing pages for your campaigns plus CRO on your highest-traffic existing pages — that's the fastest path to a lower cost per lead. You rarely need a whole new site. When the wider site is the bottleneck, our full website design and development service covers the complete information architecture, build, performance and tracking foundation.",
    href: "/services/web-design",
    text: "full website design and development",
  },
};

export function getServiceContent(slug: string): ServiceContent | undefined {
  const base = serviceContent[slug];
  if (!base) return undefined;
  const faqData = serviceFaq[slug];
  const merged = faqData ? { ...base, ...faqData } : base;
  if (slug === "google-ads") {
    return { ...merged, faqs: [...(merged.faqs ?? []), ...googleAdsAdditionalFaqs] };
  }
  if (slug === "meta-ads") {
    return { ...merged, faqs: [...(merged.faqs ?? []), ...metaAdsAdditionalFaqs] };
  }
  if (slug === "seo") {
    return { ...merged, faqs: [...(merged.faqs ?? []), ...seoAdditionalFaqs] };
  }
  const override = serviceFaqLinkOverrides[slug];
  if (!override || !merged.faqs) return merged;
  return {
    ...merged,
    faqs: merged.faqs.map((faq) =>
      faq.q === override.question
        ? { q: faq.q, a: override.answer, link: { href: override.href, text: override.text } }
        : faq,
    ),
  };
}
