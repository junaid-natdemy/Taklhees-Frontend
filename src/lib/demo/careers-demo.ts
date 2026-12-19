import type {
  CareerJobsQueryParams,
  CareerJobsResponse,
  JobOpening,
} from '@/types/career.types';

export const DEMO_JOB_OPENINGS: JobOpening[] = [
  {
    id: 1,
    title: 'Senior Corporate PRO Executive',
    slug: 'senior-corporate-pro-executive-abu-dhabi',
    department: 'Government Relations & PRO',
    location: 'Abu Dhabi — Khalidiya',
    employment_type: 'full-time',
    employment_type_label: 'Full-time',
    summary:
      'Lead high-priority ADDED, MOHRE Tasheel, ICP, and ministry submissions for enterprise corporate clients across Abu Dhabi.',
    description:
      'Join our flagship Khalidiya corporate relations desk to manage end-to-end licensing, visa quotas, and government approvals for multinational and SME clients.',
    responsibilities: [
      'Process trade licence formations, renewals, and MOA amendments via TAMM & ADDED portals',
      'Coordinate MOHRE Tasheel, ICP Golden Visa, and ministry attestation workflows',
      'Maintain SLA turnaround and proactive compliance updates for key corporate accounts',
    ],
    qualifications: [
      '3+ years of UAE PRO / Government Relations experience in Abu Dhabi',
      'Fluency in English and Arabic (written & spoken)',
      'Valid UAE driving licence preferred',
    ],
    skills: ['ADDED / TAMM', 'MOHRE Tasheel', 'ICP / GDRFA', 'Client Advisory'],
    experience_requirements: '3–6 years in UAE Corporate PRO',
    benefits: [
      'Competitive tax-free salary + performance incentives',
      'Daman health insurance & annual air ticket',
      'Clear career progression into Branch Lead roles',
    ],
    additional_info: 'Immediate joiners in Abu Dhabi will be prioritized.',
    application_url: '',
    icon: 'briefcase',
    is_new: true,
    is_featured: true,
    published_at: '2026-12-10T09:00:00Z',
    display_order: 1,
  },
  {
    id: 2,
    title: 'Bilingual Typing & Tasheel Specialist',
    slug: 'bilingual-typing-tasheel-specialist-al-zahiyah',
    department: 'Operations & Typing',
    location: 'Abu Dhabi — Al Zahiyah (TCA)',
    employment_type: 'full-time',
    employment_type_label: 'Full-time',
    summary:
      'Deliver fast, zero-error Arabic/English government typing across Tasheel, Tawjeeh, Emirates ID, and ICP residency portals.',
    description:
      'Work directly with walk-in and corporate clients at our Al Zahiyah center, ensuring accurate documentation and welcoming service.',
    responsibilities: [
      'Prepare MOHRE offer letters, electronic labour contracts, and work permit applications',
      'Handle ICP residency renewals, family visa typing, and Emirates ID biometrics scheduling',
      'Verify supporting documents for compliance prior to portal submission',
    ],
    qualifications: [
      '2+ years of UAE typing center experience (Tasheel / ICP)',
      'Fast, accurate Arabic and English typing',
      'Strong attention to regulatory detail',
    ],
    skills: ['Arabic/English Typing', 'Tasheel', 'Emirates ID', 'Customer Service'],
    experience_requirements: '2+ years in UAE Typing Center',
    benefits: [
      'Competitive monthly package + branch bonus',
      'Full UAE residency visa & Daman medical cover',
    ],
    additional_info: 'Shift schedule aligned with branch hours.',
    application_url: '',
    icon: 'file-text',
    is_new: true,
    is_featured: true,
    published_at: '2026-12-08T09:00:00Z',
    display_order: 2,
  },
  {
    id: 3,
    title: 'Healthcare Licensing Coordinator (DOH / DHA)',
    slug: 'healthcare-licensing-coordinator-mbz',
    department: 'Professional Licensing',
    location: 'Abu Dhabi — MBZ City',
    employment_type: 'full-time',
    employment_type_label: 'Full-time',
    summary:
      'Manage DataFlow Primary Source Verification, DOH/DHA credentialing, and Prometric exam scheduling for medical professionals.',
    description:
      'Support clinics, hospitals, and individual doctors/nurses in securing UAE healthcare licences smoothly.',
    responsibilities: [
      'Screen academic & clinical credentials against DOH/DHA PQR guidelines',
      'Manage DataFlow PSV cases and follow up on verification bottlenecks',
      'Coordinate facility linkage and professional licence activation',
    ],
    qualifications: [
      '2+ years handling DOH / DHA / MOHAP healthcare licensing',
      'Strong written & verbal English communication',
    ],
    skills: ['DOH / TAMM', 'DataFlow PSV', 'DHA Sheryan', 'Compliance'],
    experience_requirements: '2–4 years in Healthcare Credentialing',
    benefits: [
      'Structured office hours & supportive team',
      'Health insurance & annual paid leave',
    ],
    additional_info: 'Hybrid coordination across Abu Dhabi medical facilities.',
    application_url: '',
    icon: 'shield-check',
    is_new: false,
    is_featured: true,
    published_at: '2026-12-04T09:00:00Z',
    display_order: 3,
  },
  {
    id: 4,
    title: 'Business Setup & Corporate Advisor',
    slug: 'business-setup-corporate-advisor-al-ain',
    department: 'Corporate Advisory',
    location: 'Al Ain — Central',
    employment_type: 'full-time',
    employment_type_label: 'Full-time',
    summary:
      'Consult entrepreneurs and investors on Mainland vs. Free Zone company formation, tax registration, and bank-ready structuring.',
    description:
      'Guide founders from initial business idea through trade licence issuance and corporate bank account readiness.',
    responsibilities: [
      'Conduct discovery consultations to recommend optimal UAE jurisdictions & activities',
      'Prepare transparent cost proposals and incorporation timelines',
      'Partner with internal PRO teams for seamless post-setup onboarding',
    ],
    qualifications: [
      '2+ years in UAE business setup consultancy or corporate sales',
      'Deep knowledge of ADDED, Free Zones, and UAE Corporate Tax basics',
    ],
    skills: ['Company Formation', 'Client Advisory', 'Proposals', 'UAE Tax Basics'],
    experience_requirements: '2–5 years in Business Setup',
    benefits: [
      'Base salary + uncapped advisory commission',
      'UAE residence visa & comprehensive medical cover',
    ],
    additional_info: 'Arabic or Malayalam/Hindi fluency is a plus.',
    application_url: '',
    icon: 'building',
    is_new: false,
    is_featured: false,
    published_at: '2026-11-28T09:00:00Z',
    display_order: 4,
  },
];

export function queryDemoJobOpenings(
  params: CareerJobsQueryParams = {}
): CareerJobsResponse {
  const search = params.search?.trim().toLowerCase() || '';
  const dept = params.department?.trim().toLowerCase() || '';
  const loc = params.location?.trim().toLowerCase() || '';
  const emp = params.employment_type?.trim().toLowerCase() || '';

  const filtered = DEMO_JOB_OPENINGS.filter((job) => {
    if (
      search &&
      !`${job.title} ${job.department} ${job.location} ${job.summary}`
        .toLowerCase()
        .includes(search)
    ) {
      return false;
    }
    if (dept && job.department.toLowerCase() !== dept) return false;
    if (loc && job.location.toLowerCase() !== loc) return false;
    if (emp && job.employment_type.toLowerCase() !== emp) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) =>
    params.ordering === 'latest'
      ? b.published_at.localeCompare(a.published_at)
      : a.display_order - b.display_order
  );

  const pageSize = params.page_size && params.page_size > 0 ? params.page_size : 10;
  const page = params.page && params.page > 0 ? params.page : 1;
  const start = (page - 1) * pageSize;
  const results = sorted.slice(start, start + pageSize);

  return {
    count: sorted.length,
    next: start + pageSize < sorted.length ? `?page=${page + 1}` : null,
    previous: page > 1 ? `?page=${page - 1}` : null,
    results,
    facets: {
      total_openings: DEMO_JOB_OPENINGS.length,
      departments: Array.from(new Set(DEMO_JOB_OPENINGS.map((j) => j.department))),
      locations: Array.from(new Set(DEMO_JOB_OPENINGS.map((j) => j.location))),
      employment_types: [{ value: 'full-time', label: 'Full-time' }],
    },
  };
}
