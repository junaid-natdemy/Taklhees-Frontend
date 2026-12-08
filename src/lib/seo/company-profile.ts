export interface TakhleesServicePillar {
  id: string;
  name: string;
  authority?: string;
  description: string;
  keywords: string[];
}

export interface TakhleesBranchSeed {
  name: string;
  slug: string;
  phone: string;
  email: string;
  address: string;
  district: string;
}

export const TAKHLEES_COMPANY = {
  brandName: 'Takhlees Business',
  legalName: 'Takhlees Transactions and Typing SPC - LLC',
  academyName: 'Takhlees Career Academy',
  foundingYear: '2010',
  yearsExperience: '16+',
  branchCount: 22,
  teamCount: '100+',
  collaborationsCount: '500+',
  satisfiedClients: '100,000+',
  hq: {
    officeName: 'Takhlees Business Consultancy (Abu Dhabi)',
    phone: '+971 56 909 0021',
    whatsapp: '+971569090021',
    email: 'Info@takhleesbusiness.com',
    streetAddress: 'Office M03, Abu Dhabi',
    city: 'Abu Dhabi',
    countryCode: 'AE',
  },
  india: {
    phone: '+91 70342 12238',
    whatsapp: '+917034212238',
    email: 'admissions@takhleesbusiness.com',
    region: 'Kerala, India',
  },
  leadership: [
    {
      name: 'Mr. Sadique Manalaya',
      role: 'Chief Executive Officer (CEO)',
    },
    {
      name: 'Mr. Ramshad Ashraf',
      role: 'Managing Director (MD)',
    },
  ],
  mission:
    'To empower businesses and individuals by simplifying complex government, legal, and administrative processes through accurate execution, transparent guidance, and dependable end-to-end support—building long-lasting relationships founded on trust and professionalism.',
  vision:
    'To be the most trusted business setup, PRO, and government services partner across the UAE and the wider GCC, enabling entrepreneurs, investors, and residents to launch, comply, and grow with complete ease of mind.',
  summary:
    'Founded in 2010, Takhlees Transactions and Typing SPC - LLC is a UAE government-authorized MOHRE Tasheel, Tawjeeh, and Emirates ID typing & business setup network with 22 branches across Abu Dhabi, Al Ain, Al Dhafra, and Fujairah, plus regional operations in Saudi Arabia (KSA) and a training academy in Kerala, India.',
} as const;

export const TAKHLEES_AREA_SERVED = [
  // Primary Abu Dhabi Districts & Suburbs
  { '@type': 'Place', name: 'Khalidiya, Abu Dhabi' },
  { '@type': 'Place', name: 'Al Zahiyah (TCA), Abu Dhabi' },
  { '@type': 'Place', name: 'Al Wahdah, Abu Dhabi' },
  { '@type': 'Place', name: 'Madinat Zayed, Abu Dhabi' },
  { '@type': 'Place', name: 'Khalifa Street, Abu Dhabi' },
  { '@type': 'Place', name: 'ADNEC & Al Rawdah, Abu Dhabi' },
  { '@type': 'Place', name: 'Mussafah Industrial Area, Abu Dhabi' },
  { '@type': 'Place', name: 'Mohamed Bin Zayed City (MBZ 12 & Shabiya ME11), Abu Dhabi' },
  { '@type': 'Place', name: 'Baniyas East, Abu Dhabi' },
  { '@type': 'Place', name: 'Al Shahama, Abu Dhabi' },
  { '@type': 'Place', name: 'Al Falah Street, Abu Dhabi' },
  // Al Ain & Al Dhafra Priority Centers
  { '@type': 'City', name: 'Al Ain' },
  { '@type': 'Place', name: 'Asharij, Al Ain' },
  { '@type': 'Place', name: 'Al Dhafra Mall, Madinat Zayed' },
  { '@type': 'Place', name: 'Bada Zayed, Al Dhafra' },
  { '@type': 'Place', name: "Al Sila', Abu Dhabi" },
  // High-Priority Emirates & Regions
  { '@type': 'City', name: 'Fujairah' },
  { '@type': 'City', name: 'Dubai' },
  { '@type': 'City', name: 'Abu Dhabi' },
  { '@type': 'City', name: 'Sharjah' },
  { '@type': 'Country', name: 'United Arab Emirates' },
  { '@type': 'Country', name: 'Saudi Arabia' },
  { '@type': 'Country', name: 'India' },
] as const;

export const TAKHLEES_SERVICE_CATALOG: readonly TakhleesServicePillar[] = [
  {
    id: 'business-setup-pro',
    name: 'Business Setup, Trade Licenses & Corporate PRO Services',
    authority: 'ADDED / DED / MOHRE / Abu Dhabi Chamber / ADNOC',
    description:
      'Mainland LLC, Sole Proprietorship, Free Zone, Offshore, Tajer Abu Dhabi & Dual licenses; new issuance, renewal, amendments & liquidation; immigration/labour establishment cards, E-Channel, WPS payroll, customs codes, ADNOC vendor support, ICV & ISO certifications, and trademark registration.',
    keywords: [
      'Business Setup Abu Dhabi',
      'Company Formation UAE',
      'Tajer Abu Dhabi License',
      'Trade License Renewal UAE',
      'Corporate PRO Services Abu Dhabi',
      'ICV Certification UAE',
      'ISO Certification UAE',
      'ADNOC Vendor Registration',
    ],
  },
  {
    id: 'sectoral-government-approvals',
    name: 'External Government & Sectoral Approvals',
    authority: 'ADEK / ACTVET / ADFSA / Civil Defense / EAD / TDRA / DCT / DOH',
    description:
      'Private school & nursery ADEK permits, ACTVET vocational training accreditation, ADFSA food safety permits, Abu Dhabi Civil Defense & Hassantuk clearance, EAD environmental & Tadweer permits, TDRA telecom type approvals, DCT tourism permits, and DOH/DHA/MOHAP clinic facility licensing.',
    keywords: [
      'ADEK School License Abu Dhabi',
      'ADFSA Food Permit UAE',
      'Civil Defense Hassantuk Approval',
      'TDRA Type Approval UAE',
      'ACTVET Institute Licensing',
    ],
  },
  {
    id: 'visa-immigration-emirates-id',
    name: 'Visa, Immigration & Emirates ID Services',
    authority: 'ICP / GDRFA / SEHA',
    description:
      '10-Year UAE Golden Visa nomination, family/spouse/children/newborn & parent visas, domestic worker visas, employment, Green & partner visas, tourist visit visas, authorized Emirates ID typing & biometric scheduling, and SEHA visa medical screening.',
    keywords: [
      'UAE Golden Visa Abu Dhabi',
      'Family Residence Visa UAE',
      'Emirates ID Typing Near Me',
      'Domestic Worker Visa UAE',
      'Green Visa UAE',
      'Visit Visa Extension UAE',
    ],
  },
  {
    id: 'mohre-tasheel-tawjeeh-tadbeer',
    name: 'Labour, Tasheel, Tawjeeh & Tadbeer Services',
    authority: 'MOHRE',
    description:
      'MOHRE-authorized Tasheel work permits, quota requests, labour contract typing & electronic signature cards, Tawjeeh worker orientation & contract verification, and Tadbeer domestic worker documentation.',
    keywords: [
      'Tasheel Services Abu Dhabi',
      'Tawjeeh Center Abu Dhabi',
      'Tadbeer Services UAE',
      'MOHRE Work Permit Typing',
    ],
  },
  {
    id: 'tax-accounting-fta',
    name: 'Tax, Accounting & Financial Services',
    authority: 'FTA (Federal Tax Authority)',
    description:
      '9% UAE Corporate Tax registration & filing, monthly/quarterly VAT registration, return filing, deregistration, Excise Tax registration, Tax Residency Certificates (TRC), and FTA penalty reconsideration.',
    keywords: [
      'UAE Corporate Tax Registration',
      'VAT Registration & Filing Abu Dhabi',
      'Tax Residency Certificate UAE',
      'FTA Compliance Services UAE',
    ],
  },
  {
    id: 'education-attestation-translation',
    name: 'Education, Attestation, Equivalency & MOJ Legal Translation',
    authority: 'MOE / MOFA / MOJ / DataFlow / ADEK',
    description:
      'Degree, marriage, birth & commercial certificate HRD, Embassy & MOFA attestation, UAE MOE degree equivalency, DataFlow primary source verification, and MOJ-certified legal translation in Arabic, English, and 30+ languages.',
    keywords: [
      'MOFA Attestation Abu Dhabi',
      'Degree Equivalency UAE MOE',
      'MOJ Legal Translation Abu Dhabi',
      'DataFlow Verification UAE',
      'Marriage Birth Certificate Attestation',
    ],
  },
  {
    id: 'family-judicial-notary',
    name: 'Family, Judicial, Notary & Legal Services',
    authority: 'ADJD / DIFC / MOJ',
    description:
      'Abu Dhabi Civil Marriage & Sharia marriage documentation, ADJD & DIFC Will registration, Power of Attorney (POA), affidavits, legal notices, share sale contracts, and court typing services.',
    keywords: [
      'Abu Dhabi Civil Marriage Typing',
      'ADJD Will Registration Abu Dhabi',
      'DIFC Will UAE',
      'Power of Attorney Drafting UAE',
      'ADJD Notary Typing Abu Dhabi',
    ],
  },
  {
    id: 'birth-death-repatriation',
    name: 'Birth, Death, Embalming & Repatriation Documentation',
    authority: 'DOH / TAMM / Police / Embassy',
    description:
      'Newborn birth notification, bilingual birth certificates & newborn visa packages, death certificates & burial permits, and DOH embalming, police NOC, embassy clearance, and deceased repatriation support via TAMM.',
    keywords: [
      'Newborn Birth Certificate Abu Dhabi',
      'TAMM Death Certificate & Repatriation',
      'Newborn Visa Package UAE',
    ],
  },
  {
    id: 'traffic-driving-transport',
    name: 'Traffic, Driving & Transport Services',
    authority: 'Abu Dhabi Police / ITC / Darb / Salik',
    description:
      'Traffic file opening, driving license renewal & foreign license conversion, Mulkiya vehicle registration, ownership transfers, ITC transport permits, Darb/Salik toll setup, and Mawaqif parking permits.',
    keywords: [
      'Driving License Conversion Abu Dhabi',
      'Mulkiya Renewal & Vehicle Transfer',
      'Mawaqif & Darb Permits',
    ],
  },
  {
    id: 'police-moi-cicpa',
    name: 'Police, MOI & Security Passes',
    authority: 'MOI / Abu Dhabi Police / CICPA',
    description:
      'Police Clearance Certificate (Good Conduct Certificate), lost passport/EID/plate certificates, CICPA security & port passes, UAE Pass troubleshooting, and MOI portal applications.',
    keywords: [
      'Police Clearance Certificate UAE',
      'CICPA Pass Registration Abu Dhabi',
      'UAE Pass Support Center',
    ],
  },
  {
    id: 'fine-penalty-waivers',
    name: 'Fine, Penalty & Waiver Services',
    authority: 'ICP / MOHRE / DED / FTA / ILOE',
    description:
      'Traffic & Darb fines, visa overstay & Emirates ID delay fine settlements, MOHRE & DED violation clearances, ILOE non-subscription penalty removal, and fine reduction/waiver petitions.',
    keywords: [
      'Visa Overstay Fine Waiver UAE',
      'ILOE Fine Settlement UAE',
      'MOHRE & DED Fine Reduction',
    ],
  },
  {
    id: 'insurance-services',
    name: 'Health, Daman, Motor & ILOE Insurance Services',
    authority: 'Daman / DoH / ILOE',
    description:
      'Daman health insurance issuance, renewals, employee endorsements & Certificates of Continuity, Golden Visa health plans, mandatory ILOE insurance, comprehensive motor insurance, and property coverage.',
    keywords: [
      'Daman Health Insurance Abu Dhabi',
      'ILOE Insurance Subscription UAE',
      'Golden Visa Health Insurance UAE',
    ],
  },
  {
    id: 'housing-property-utilities',
    name: 'Housing, Tawtheeq, Municipality & Utility Services',
    authority: 'DMT / ADREC / TAQA / ADDC',
    description:
      'Tawtheeq tenancy contract registration & renewals, ADREC property registration, rental dispute filing, TAQA/ADDC water & electricity move-in/move-out, Tadweer setup, and TAMM portal services.',
    keywords: [
      'Tawtheeq Tenancy Registration Abu Dhabi',
      'TAQA ADDC Move In Account',
      'TAMM Services Typing Center',
    ],
  },
  {
    id: 'professional-healthcare-engineering-media',
    name: 'Healthcare, Engineering & Media Licensing',
    authority: 'DOH / DHA / MOHAP / DMT / UAE Media Council',
    description:
      'DOH, DHA & MOHAP healthcare licensing & DataFlow for doctors, nurses & pharmacists, UAE Engineering registration & classification, and UAE Media Council advertiser & influencer permits.',
    keywords: [
      'DOH Healthcare Licensing Abu Dhabi',
      'DHA MOHAP Medical License UAE',
      'UAE Media Council Influencer Permit',
      'Engineering License DMT Abu Dhabi',
    ],
  },
  {
    id: 'embassy-consulate-norka-travel',
    name: 'Embassy, Consulate, NORKA & Travel Services',
    authority: 'Indian & Foreign Embassies / BLS / VFS / NORKA Roots',
    description:
      'Indian & foreign passport renewal typing, BLS & VFS consular forms, Embassy PCC & affidavits, NORKA Roots & Pravasi insurance cards for Kerala expatriates, and air ticketing & global visit visas.',
    keywords: [
      'BLS VFS Passport Renewal Typing Abu Dhabi',
      'NORKA ID Card Registration UAE',
      'Indian Embassy Services Abu Dhabi',
    ],
  },
  {
    id: 'digital-marketing-branding-web',
    name: 'Digital Marketing, Branding, SEO & Web Development',
    authority: 'Takhlees Digital Studio',
    description:
      'Corporate branding & print collateral, custom & e-commerce website development, Arabic/English SEO & Google Business Profile optimization, Google/Meta/TikTok/LinkedIn performance ads, social media reels, and WhatsApp CRM automation.',
    keywords: [
      'Digital Marketing Agency Abu Dhabi',
      'Corporate Branding & Web Design UAE',
      'Local SEO & Google Business Profile UAE',
    ],
  },
] as const;

export const TAKHLEES_CANONICAL_BRANCH_DIRECTORY: readonly TakhleesBranchSeed[] = [
  {
    name: 'MBZ 12',
    slug: 'mbz-12',
    phone: '0501026119',
    email: 'mbz12@takhleesbusiness.com',
    address: 'ME12, Mohamed Bin Zayed City, Abu Dhabi',
    district: 'Mohamed Bin Zayed City, Abu Dhabi',
  },
  {
    name: 'Madina Zayed',
    slug: 'madina-zayed',
    phone: '0505537330',
    email: 'mzayed@takhleesbusiness.com',
    address: 'Al Falah St, Al Danah, Zone 1, Abu Dhabi',
    district: 'Al Danah, Abu Dhabi',
  },
  {
    name: 'Al Ain',
    slug: 'al-ain',
    phone: '0569978782',
    email: 'alain@thakhlees.com',
    address: 'Al Ain Town Square, Central District, Hai Al Salama, Al Ain',
    district: 'Al Ain Central District',
  },
  {
    name: 'Takhlees Business Consultancy (Abu Dhabi)',
    slug: 'takhlees-business-consultancy',
    phone: '+971 56 909 0021',
    email: 'Info@takhleesbusiness.com',
    address: 'Office M03, Abu Dhabi',
    district: 'Abu Dhabi Corporate HQ',
  },
  {
    name: 'Mussafah',
    slug: 'mussafah',
    phone: '+971 56 909 0021',
    email: 'Info@takhleesbusiness.com',
    address: 'Mussafah Industrial Area M-10, Abu Dhabi',
    district: 'Mussafah M-10, Abu Dhabi',
  },
  {
    name: 'Al Shahama',
    slug: 'al-shahama',
    phone: '0503590595',
    email: 'shahama@takhleesbusiness.com',
    address: 'Al Rahbah, Al Shahamah New, Abu Dhabi',
    district: 'Al Shahama, Abu Dhabi',
  },
  {
    name: 'Al Sila',
    slug: 'al-sila',
    phone: '0501311886',
    email: 'sila@takhleesbusiness.com',
    address: "Al Ma'rouf St, Al Sila', Abu Dhabi",
    district: 'Al Sila, Al Dhafra Region',
  },
  {
    name: 'Bada Zayed',
    slug: 'bada-zayed',
    phone: '0502274218',
    email: 'bdz@thakhlees.com',
    address: '218 Ad Dhafra Rd, Madinat Zayed, MZE16, Abu Dhabi',
    district: 'Madinat Zayed, Al Dhafra',
  },
  {
    name: 'Al Falah',
    slug: 'al-falah',
    phone: '0564941200',
    email: 'alfalah@thakhlees.com',
    address: 'Al Falah St, near Parco Supermarket, Al Danah, Zone 1, Abu Dhabi',
    district: 'Al Falah St, Abu Dhabi',
  },
  {
    name: 'Baniyas',
    slug: 'baniyas',
    phone: '0568011757',
    email: 'baniyas@thakhlees.com',
    address: 'Al Qadah St, Baniyas East, Abu Dhabi',
    district: 'Baniyas East, Abu Dhabi',
  },
  {
    name: 'Khalis',
    slug: 'khalis',
    phone: '0501201818',
    email: 'khalis@thakhlees.com',
    address: "Shop No. 6, Al Hilal Building, 57 Mana Bin Saeed Al Otaiba St, Al Sa'adah, Zone 1, Abu Dhabi",
    district: "Al Sa'adah, Abu Dhabi",
  },
  {
    name: 'Shabiya',
    slug: 'shabiya',
    phone: '0563246707',
    email: 'mbz@thakhlees.com',
    address: '20th St, ME11, Mohamed Bin Zayed City, Abu Dhabi',
    district: 'Shabiya ME11, MBZ City',
  },
  {
    name: 'Y Tower',
    slug: 'y-tower',
    phone: '0506481261',
    email: 'ytower@thakhlees.com',
    address: 'Y Tower, near ADNEC Centre, Az Zumurrud St, Al Rawdah, Abu Dhabi',
    district: 'ADNEC Area, Al Rawdah, Abu Dhabi',
  },
  {
    name: 'Al Meeda',
    slug: 'al-meeda',
    phone: '0506481463',
    email: 'almeedats@thakhlees.com',
    address: "Muroor Branch, Al Sa'adah, Zone 1, Abu Dhabi",
    district: 'Muroor, Abu Dhabi',
  },
  {
    name: 'Al Wahdah',
    slug: 'al-wahdah',
    phone: '0569976914',
    email: 'alwahda@thakhlees.com',
    address: "Al Wahda Mall, 1 Hazza' Bin Zayed The First St, Al Nahyan, Zone 1, Abu Dhabi",
    district: 'Al Wahda Mall, Abu Dhabi',
  },
  {
    name: 'Zayani',
    slug: 'zayani',
    phone: '0562160423',
    email: 'salamstreet@thakhlees.com',
    address: 'Al Araf St, near Russian Embassy, Al Danah, Zone 1, Abu Dhabi',
    district: 'Salam Street, Abu Dhabi',
  },
  {
    name: 'Al Zahiyah',
    slug: 'al-zahiyah',
    phone: '0569976895',
    email: 'alzahiyah@thakhlees.com',
    address: 'Al Zahiyah St, E16 01, Abu Dhabi',
    district: 'Al Zahiyah (TCA), Abu Dhabi',
  },
  {
    name: 'Khalidiya',
    slug: 'khalidiya',
    phone: '0509976134',
    email: 'khalidiya@thakhlees.com',
    address: 'Suez St, Al Hisn, W4, Abu Dhabi',
    district: 'Khalidiya, Abu Dhabi',
  },
  {
    name: 'Al Dhafra Mall',
    slug: 'al-dhafra-mall',
    phone: '+971 50 102 1679',
    email: 'aldhafra@takhleesbusiness.com',
    address: 'Al Dhafra Mall, Madinat Zayed, MZW13, Abu Dhabi',
    district: 'Al Dhafra Mall, Madinat Zayed',
  },
  {
    name: 'Khaleefa Street',
    slug: 'khaleefa-street',
    phone: '+971 50 539 2756',
    email: 'khaleefastreet@takhleesbusiness.com',
    address: 'Khalifa Street, Al Danah, Zone 1, Abu Dhabi',
    district: 'Khalifa Street, Abu Dhabi',
  },
  {
    name: 'Fujairah',
    slug: 'fujairah',
    phone: '+971 58 607 6450',
    email: 'fujairah@takhleesbusiness.com',
    address: 'Fujairah, UAE',
    district: 'Fujairah, UAE',
  },
  {
    name: 'Asharij (Al Ain)',
    slug: 'asharij',
    phone: '+971 56 216 0470',
    email: 'asharij@takhleesbusiness.com',
    address: 'Asharij, Bida Bin Ammar, Al Ain',
    district: 'Asharij, Al Ain',
  },
] as const;
