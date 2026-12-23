// Single source of truth for Swati Dhamija's portfolio.
// Every metric, client name, campaign narrative, and testimonial is a
// clearly labelled placeholder — never fabricated results or fake reviews.
// Tip: Leaving an array empty (e.g. `brands: []`) cleanly hides its section.

export const siteConfig = {
  name: 'Swati Dhamija',
  firstName: 'Swati',
  lastName: 'Dhamija',
  monogram: 'SD',
  role: 'Marketing Team Manager',
  ringText: 'MARKETING TEAM MANAGER • ATL & BTL CAMPAIGNS • AGENCY ALUMNA • ',
  tagline: 'Turning big briefs into campaigns people remember on billboards and on the street.',
  locationLabel: 'India',
  timezone: 'Asia/Kolkata',
  timezoneAbbr: 'IST (GMT+5:30)',
  availability: {
    status: '[AVAILABILITY STATUS — e.g. Open to Leadership Roles & Advisory]',
    isOpen: true,
  },
  portrait: '/face.png',
  seo: {
    title: 'Swati Dhamija — Marketing Team Manager & ATL/BTL Strategist',
    description:
      'Portfolio of Swati Dhamija, a Marketing Team Manager with agency roots and full-funnel ATL, BTL, and digital campaign leadership.',
  },
};

export const navigation = [
  { label: 'Manifesto', href: '#manifesto' },
  { label: 'What I Do', href: '#what-i-do' },
  { label: 'Campaigns', href: '#campaigns' },
  { label: 'ATL / BTL', href: '#atl-btl' },
  { label: 'Journey', href: '#journey' },
  { label: 'Contact', href: '#contact' },
];

export const heroContent = {
  eyebrow: 'Portfolio / Vol. 01',
  handNote: 'that’s me — hi!',
  subNote: 'Replace public/face.png anytime with your own transparent cutout.',
  ctaLabel: 'Explore the work',
  ctaHref: '#campaigns',
};

export const manifestoContent = {
  label: '01 / Manifesto',
  outlineWord: 'UNIGNORABLE',
  statement:
    'Great marketing lives where strategy meets street intuition — bold enough for a highway billboard, sharp enough to earn a crowd on the ground, and calm enough to align an entire team behind one sharp idea.',
  handNote: 'zero fluff, all craft',
};

export const services = [
  {
    id: 'atl',
    number: '01',
    title: 'ATL Campaigns',
    summary: 'Mass-reach storytelling across OOH billboards, print, cinema, and broadcast launches.',
    deliverables: ['[MEDIA STRATEGY]', '[OOH DIRECTION]', '[CAMPAIGN ROLLOUT]'],
    image: '/campaigns/billboard.jpg',
    accentNote: 'loud & unmistakable',
  },
  {
    id: 'btl',
    number: '02',
    title: 'BTL Activations',
    summary: 'On-ground experiences, pop-ups, events, and tactile brand moments people stop for.',
    deliverables: ['[EXPERIENTIAL]', '[RETAIL POP-UPS]', '[EVENT PLAYBOOKS]'],
    image: '/campaigns/popup.jpg',
    accentNote: 'built for footfall',
  },
  {
    id: 'digital',
    number: '03',
    title: 'Digital & Launch',
    summary: 'Integrated social, film, creator, and performance hooks wired directly into offline buzz.',
    deliverables: ['[FULL-FUNNEL]', '[CONTENT SYSTEMS]', '[SOCIAL LOOPS]'],
    image: '/campaigns/digital.jpg',
    accentNote: 'scroll-stopping',
  },
  {
    id: 'leadership',
    number: '04',
    title: 'Team Leadership',
    summary: 'Guiding agency partners, in-house specialists, calendars, and budgets without losing spark.',
    deliverables: ['[AGENCY MGMT]', '[MENTORSHIP]', '[BRAND GOVERNANCE]'],
    image: '/campaigns/experiential.jpg',
    accentNote: 'calm in the storm',
  },
];

// Placeholder images used ONLY in the single scoped image-trail strip inside WhatIDo
export const trailImages = [
  '/campaigns/billboard.jpg',
  '/campaigns/experiential.jpg',
  '/campaigns/transit.jpg',
  '/campaigns/cinema.jpg',
  '/campaigns/print.jpg',
  '/campaigns/digital.jpg',
  '/campaigns/popup.jpg',
];

export const campaigns = [
  {
    id: 'campaign-01',
    index: '01',
    title: '[CAMPAIGN TITLE 01]',
    category: 'ATL • OOH Billboard',
    year: '[YEAR]',
    client: '[CLIENT / BRAND PLACEHOLDER]',
    role: '[YOUR ROLE — e.g. Campaign Lead]',
    image: '/campaigns/billboard.jpg',
    summary: '[ONE-LINE CAMPAIGN HOOK PLACEHOLDER — Add the big idea behind the billboard series.]',
    caseStudy: {
      problem: '[PROBLEM PLACEHOLDER: Describe the business challenge, audience friction, or launch objective.]',
      idea: '[IDEA PLACEHOLDER: Share the core creative insight and why it cut through category noise.]',
      execution: '[EXECUTION PLACEHOLDER: Outline channels, billboard formats, agency collaboration, and rollout timeline.]',
      result: '[RESULT PLACEHOLDER: Insert verified reach, recall, footfall, or revenue impact — do not guess.]',
    },
  },
  {
    id: 'campaign-02',
    index: '02',
    title: '[CAMPAIGN TITLE 02]',
    category: 'BTL • Experiential',
    year: '[YEAR]',
    client: '[CLIENT / BRAND PLACEHOLDER]',
    role: '[YOUR ROLE — e.g. Marketing Manager]',
    image: '/campaigns/experiential.jpg',
    summary: '[ONE-LINE CAMPAIGN HOOK PLACEHOLDER — Describe the pavilion or on-ground spectacle.]',
    caseStudy: {
      problem: '[PROBLEM PLACEHOLDER: Why did the brand need a physical presence at this moment?]',
      idea: '[IDEA PLACEHOLDER: What made the installation shareable and memorable?]',
      execution: '[EXECUTION PLACEHOLDER: Venue build, crew coordination, amplification, and guest flow.]',
      result: '[RESULT PLACEHOLDER: Insert verified attendance, dwell time, or earned media numbers.]',
    },
  },
  {
    id: 'campaign-03',
    index: '03',
    title: '[CAMPAIGN TITLE 03]',
    category: 'ATL • Transit Wrap',
    year: '[YEAR]',
    client: '[CLIENT / BRAND PLACEHOLDER]',
    role: '[YOUR ROLE]',
    image: '/campaigns/transit.jpg',
    summary: '[ONE-LINE CAMPAIGN HOOK PLACEHOLDER — Turning daily commutes into moving media.]',
    caseStudy: {
      problem: '[PROBLEM PLACEHOLDER: Urban visibility challenge and commuter attention window.]',
      idea: '[IDEA PLACEHOLDER: High-contrast motion graphic wrap built to stand out in transit.]',
      execution: '[EXECUTION PLACEHOLDER: Route selection, vendor sign-off, and paired digital retargeting.]',
      result: '[RESULT PLACEHOLDER: Insert verified impressions or awareness lift.]',
    },
  },
  {
    id: 'campaign-04',
    index: '04',
    title: '[CAMPAIGN TITLE 04]',
    category: 'ATL • Cinema & Film',
    year: '[YEAR]',
    client: '[CLIENT / BRAND PLACEHOLDER]',
    role: '[YOUR ROLE]',
    image: '/campaigns/cinema.jpg',
    summary: '[ONE-LINE CAMPAIGN HOOK PLACEHOLDER — Big-screen launch storytelling.]',
    caseStudy: {
      problem: '[PROBLEM PLACEHOLDER: Launching a flagship narrative beyond crowded social feeds.]',
      idea: '[IDEA PLACEHOLDER: Theatrical film craft designed for darkened rooms and captive attention.]',
      execution: '[EXECUTION PLACEHOLDER: Production management, screen buys, and premiere activation.]',
      result: '[RESULT PLACEHOLDER: Insert verified theatrical reach, completion, or brand lift.]',
    },
  },
  {
    id: 'campaign-05',
    index: '05',
    title: '[CAMPAIGN TITLE 05]',
    category: 'ATL • Editorial Print',
    year: '[YEAR]',
    client: '[CLIENT / BRAND PLACEHOLDER]',
    role: '[YOUR ROLE]',
    image: '/campaigns/print.jpg',
    summary: '[ONE-LINE CAMPAIGN HOOK PLACEHOLDER — Tactile print lookbooks & flagship spreads.]',
    caseStudy: {
      problem: '[PROBLEM PLACEHOLDER: Elevating perceived brand prestige through tangible print.]',
      idea: '[IDEA PLACEHOLDER: Poster-grade spreads built to be kept, not flipped past.]',
      execution: '[EXECUTION PLACEHOLDER: Art direction, print finishing, distribution, and PR seeding.]',
      result: '[RESULT PLACEHOLDER: Insert verified print circulation, inquiries, or press mentions.]',
    },
  },
  {
    id: 'campaign-06',
    index: '06',
    title: '[CAMPAIGN TITLE 06]',
    category: 'Digital • Outdoor LED',
    year: '[YEAR]',
    client: '[CLIENT / BRAND PLACEHOLDER]',
    role: '[YOUR ROLE]',
    image: '/campaigns/digital.jpg',
    summary: '[ONE-LINE CAMPAIGN HOOK PLACEHOLDER — Synchronizing kinetic DOOH with social momentum.]',
    caseStudy: {
      problem: '[PROBLEM PLACEHOLDER: Bridging offline hype with live digital conversation.]',
      idea: '[IDEA PLACEHOLDER: Rain-or-shine monumental LED canvas acting as a city beacon.]',
      execution: '[EXECUTION PLACEHOLDER: Daypart scheduling, creator shoots, and launch-week paid push.]',
      result: '[RESULT PLACEHOLDER: Insert verified engagement, traffic, or conversion impact.]',
    },
  },
];

export const atlBtlContent = {
  label: '04 / Channel Craft',
  title: 'ATL Meets BTL',
  subtitle: 'Flip between skyline scale and street-level play.',
  atl: [
    {
      id: 'atl-1',
      tag: 'OOH • HIGHWAYS',
      title: '[BILLBOARD TAKEOVER SLOT]',
      caption: '[Add city, format, and campaign headline placeholder.]',
      image: '/campaigns/billboard.jpg',
    },
    {
      id: 'atl-2',
      tag: 'TRANSIT • METRO',
      title: '[TRANSIT WRAP SLOT]',
      caption: '[Add route network and creative angle placeholder.]',
      image: '/campaigns/transit.jpg',
    },
    {
      id: 'atl-3',
      tag: 'CINEMA • FILM',
      title: '[THEATRICAL LAUNCH SLOT]',
      caption: '[Add film title, screening window, and role placeholder.]',
      image: '/campaigns/cinema.jpg',
    },
    {
      id: 'atl-4',
      tag: 'PRINT • SPREAD',
      title: '[FLAGSHIP PRINT SLOT]',
      caption: '[Add publication or lookbook description placeholder.]',
      image: '/campaigns/print.jpg',
    },
  ],
  btl: [
    {
      id: 'btl-1',
      note: 'handwritten note: replace with real event story',
      strike: 'last-minute',
      title: '[POP-UP ACTIVATION 01]',
      description: '[Placeholder for experiential stall, product demo, or launch-night stunt.]',
      image: '/collage/megaphone.jpg',
      bg: '#7b1113',
      tilt: '-3deg',
    },
    {
      id: 'btl-2',
      note: 'bringing energy to a very crowded floor',
      strike: 'boring',
      title: '[FESTIVAL / BOOTH 02]',
      description: '[Placeholder for trade show, audience engagement idea, or cinema stunt.]',
      image: '/collage/crowd.jpg',
      bg: '#1c1c1f',
      tilt: '2.5deg',
    },
    {
      id: 'btl-3',
      note: 'thoughtful strategy meets witty copy',
      strike: '',
      title: '[COMMUNITY DROP 03]',
      description: '[Placeholder for campus/street activation, PR kit, or mailer campaign.]',
      image: '/collage/statue.jpg',
      bg: '#7b1113',
      tilt: '-2deg',
    },
    {
      id: 'btl-4',
      note: 'briefs at 9am, decks before midnight',
      strike: 'chaos',
      title: '[RETAIL EXPERIENCE 04]',
      description: '[Placeholder for in-store journey, sampling drive, or influencer meetup.]',
      image: '/collage/coffee.jpg',
      bg: '#151517',
      tilt: '3deg',
    },
  ],
};

// Strictly labelled placeholders — empty this array to hide the Brands section completely.
export const brands = [
  '[BRAND LOGO 01]',
  '[BRAND LOGO 02]',
  '[BRAND LOGO 03]',
  '[BRAND LOGO 04]',
  '[BRAND LOGO 05]',
  '[BRAND LOGO 06]',
  '[BRAND LOGO 07]',
  '[BRAND LOGO 08]',
];

export const journeyMilestones = [
  {
    id: 'stage-1',
    period: '[YEAR – YEAR]',
    stage: 'Agency Foundations',
    org: '[AGENCY NAME PLACEHOLDER]',
    note: 'where deadlines taught taste',
    summary: '[Placeholder: Account/strategy hustle, pitch decks, late-night edits, and shipping multi-brand campaigns.]',
  },
  {
    id: 'stage-2',
    period: '[YEAR – YEAR]',
    stage: 'ATL & BTL Execution',
    org: '[AGENCY / STUDIO PLACEHOLDER]',
    note: 'billboards to booths',
    summary: '[Placeholder: Bridging mass media planning with vendor-led on-ground activations across key cities.]',
  },
  {
    id: 'stage-3',
    period: '[YEAR – YEAR]',
    stage: 'Senior Brand Strategist',
    org: '[COMPANY NAME PLACEHOLDER]',
    note: 'bigger briefs, sharper POV',
    summary: '[Placeholder: Owning integrated launch calendars, positioning, and cross-functional creative alignment.]',
  },
  {
    id: 'stage-4',
    period: '[YEAR – PRESENT]',
    stage: 'Marketing Team Manager',
    org: '[CURRENT ORG PLACEHOLDER]',
    note: 'leading the room & the craft',
    summary: '[Placeholder: Leading marketing teams, managing agencies, guarding brand consistency, and shipping campaigns that land.]',
  },
];

// Strictly labelled placeholders — empty this array to hide Kind Words completely.
export const testimonials = [
  {
    id: 't-1',
    quote: '[TESTIMONIAL PLACEHOLDER 01: Add a verified quote from a founder, director, or agency partner about working with Swati.]',
    author: '[NAME PLACEHOLDER]',
    role: '[ROLE & COMPANY PLACEHOLDER]',
    tag: 'LEADERSHIP',
  },
  {
    id: 't-2',
    quote: '[TESTIMONIAL PLACEHOLDER 02: Add a real colleague quote highlighting campaign execution, clarity, or team calm under pressure.]',
    author: '[NAME PLACEHOLDER]',
    role: '[ROLE & COMPANY PLACEHOLDER]',
    tag: 'ATL / BTL',
  },
  {
    id: 't-3',
    quote: '[TESTIMONIAL PLACEHOLDER 03: Add a real agency partner quote about Swati’s briefs, taste, and feedback speed.]',
    author: '[NAME PLACEHOLDER]',
    role: '[ROLE & COMPANY PLACEHOLDER]',
    tag: 'AGENCY',
  },
  {
    id: 't-4',
    quote: '[TESTIMONIAL PLACEHOLDER 04: Add a direct-report quote about mentorship, growth, and creative ownership.]',
    author: '[NAME PLACEHOLDER]',
    role: '[ROLE & COMPANY PLACEHOLDER]',
    tag: 'TEAM',
  },
];

export const contactContent = {
  eyebrow: '08 / Next Chapter',
  headline: "Let's Talk",
  handNote: 'don’t be a stranger',
  ctaLabel: 'Start a conversation',
  email: '[YOUR.EMAIL@DOMAIN.COM]',
  emailHref: 'mailto:hello@example.com',
  linkedinLabel: 'LinkedIn',
  linkedinHref: 'https://www.linkedin.com/',
  resumeLabel: 'Download Resume [PDF]',
  resumeHref: '/resume-placeholder.pdf',
  copyright: '© 2026 Swati Dhamija — Portfolio placeholders ready for final copy.',
};
