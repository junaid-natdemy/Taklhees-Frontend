import type { BlogArticleSection01 } from './types';

export const ARTICLE_SECTION_01_BY_SLUG: Record<string, BlogArticleSection01> = {
  'uae-trade-licence-2026-abu-dhabi-dubai-guide': {
    eyebrow: 'Executive Overview',
    introParagraphs: [
      'A UAE trade licence is the official legal permit issued by an emirate economic department or designated free zone authority that authorises a company or sole practitioner to conduct specified commercial, professional, or industrial activities in the United Arab Emirates. Operating any commercial enterprise, issuing tax invoices, leasing commercial premises, or sponsoring corporate residency visas in the UAE is legally prohibited without an active, properly classified UAE business licence.',
      'While the federal commercial framework applies nationwide, licensing authorities and procedures differ between emirates. On the Abu Dhabi mainland, an Abu Dhabi trade licence is regulated and issued by the Abu Dhabi Department of Economic Development (ADDED) alongside emirate-specific tenancy registration (Tawtheeq). On the Dubai mainland, a Dubai trade licence is administered by the Dubai Department of Economy and Tourism (DET) with Ejari lease registration. Businesses choosing between a UAE mainland vs free zone structure also follow distinct jurisdiction rules regarding physical office space, local service or regulatory approvals, and market access.',
      'This guide walks you through the core UAE trade licence requirements and the end-to-end UAE trade licence process—comparing mainland and free zone jurisdictions, outlining step-by-step approvals in Abu Dhabi and Dubai, and summarising the documents, renewal obligations, and compliance checks needed to launch without delays.',
    ],
    internalLinks: [
      {
        label: 'Explore UAE Business Setup & PRO Services',
        href: '/ae/services',
      },
      {
        label: 'Visit Our Abu Dhabi & UAE Branches',
        href: '/ae/branches',
      },
    ],
    overviewHeading: 'UAE Trade Licence at a Glance',
    overviewSubtitle:
      'Essential regulatory summary for mainland and free zone business licensing across Abu Dhabi and Dubai.',
    overviewRows: [
      {
        label: 'Issuing Authority',
        value:
          'Abu Dhabi Department of Economic Development (ADDED) for Abu Dhabi mainland; Dubai Department of Economy and Tourism (DET) for Dubai mainland; or the relevant Free Zone Authority for free zone entities.',
      },
      {
        label: 'Business Jurisdiction',
        value:
          'Mainland (onshore operations across the UAE) or Free Zone (designated economic zones governed by independent zone authorities).',
      },
      {
        label: 'Licence Categories',
        value:
          'Commercial, Professional, and Industrial licences, alongside specialised categories such as Tourism or Occupational permits depending on the emirate and activity.',
      },
      {
        label: 'Validity & Renewal',
        value:
          'Typically issued for an annual term (with multi-year options available in select jurisdictions) and subject to timely renewal, valid lease registration (Tawtheeq or Ejari), and active external approvals.',
      },
      {
        label: 'Application Requirements',
        value:
          'Approved business activity classification, legal structure selection, trade name reservation, initial approval, registered office lease where required, external ministry clearances, and shareholder identity/constitutional documents.',
      },
    ],
    overviewNote:
      'Licensing fees, processing timelines, and activity-specific approvals vary by emirate, legal form, and issuing authority. Always confirm current schedules directly with ADDED, DET, or the applicable Free Zone Authority.',
    tocHeading: 'In This Guide',
    tocItems: [
      {
        id: 'what-is-a-uae-trade-licence',
        label: 'What Is a UAE Trade Licence?',
      },
      {
        id: 'mainland-vs-free-zone',
        label: 'Mainland vs Free Zone',
      },
      {
        id: 'how-to-get-a-uae-trade-licence',
        label: 'How to Get a UAE Trade Licence',
        children: [
          {
            id: 'abu-dhabi-added',
            label: 'Abu Dhabi — ADDED',
          },
          {
            id: 'dubai-det',
            label: 'Dubai — DET',
          },
        ],
      },
      {
        id: 'uae-trade-licence-costs',
        label: 'UAE Trade Licence Costs',
      },
      {
        id: 'documents-required',
        label: 'Documents Required',
      },
      {
        id: 'processing-time-and-renewal',
        label: 'Processing Time and Renewal',
      },
      {
        id: 'frequently-asked-questions',
        label: 'Frequently Asked Questions',
      },
    ],
  },
};

export function getArticleSection01(
  slug: string
): BlogArticleSection01 | undefined {
  return ARTICLE_SECTION_01_BY_SLUG[slug];
}
