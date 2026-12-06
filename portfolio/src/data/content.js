import votewisePreview from '../assets/projects/votewise-preview.jpg';
import parallaxPreview from '../assets/projects/parallax-preview.jpg';

/**
 * CENTRALIZED PORTFOLIO TEXT & LINKS
 * Edit any value here without touching UI components.
 */

export const SITE_CONTENT = {
  brand: {
    name: 'Somil Raghuwanshi',
    tagline: 'BUILT WITH INTENT. ALWAYS EVOLVING.',
    location: 'INDORE, INDIA',
    copyright: '© 2026 Somil Raghuwanshi',
  },

  navLinks: [
    { id: 'projects', label: 'Work', accordionKey: 'projects' },
    { id: 'coding', label: 'Coding', accordionKey: 'coding' },
    { id: 'journey', label: 'Journey', accordionKey: null },
    { id: 'resume', label: 'Resume', accordionKey: 'resume' },
    { id: 'about', label: 'About', accordionKey: 'about' },
    { id: 'contact', label: "Let's talk", accordionKey: 'contact' },
  ],

  hero: {
    eyebrow: 'ENGINEER. PROBLEM SOLVER. BUILDER.',
    firstName: 'Somil',
    lastName: 'Raghuwanshi',
    roles: [
      'Competitive Programmer',
      'Full Stack Developer',
      'AI Enthusiast',
    ],
    tagline: 'I build full-stack products and solve hard problems, one contest at a time.',
    primaryCta: { label: 'Explore my work', targetSection: 'work', targetAccordion: 'projects' },
    secondaryCta: { label: 'Start a conversation', targetSection: 'closing', targetAccordion: 'contact' },
    caption: 'CODING & COMPETING SINCE 2025', // [CONFIRM year]
    portraitAlt: 'Portrait of Somil Raghuwanshi',
    stats: [
      { value: 1832, suffix: '', label: 'LeetCode contest rating (Top 7.21%)' },
      { value: 1000, suffix: '+', label: 'Problems solved across LeetCode, CodeChef and Codeforces' },
      { value: 2, suffix: '+', label: 'Projects built' },
    ],
    statsClosing: ['THE CODE.', 'THE CONTESTS.'],
  },

  narrative: {
    aboutIntro: {
      eyebrow: '01 / THE PERSON BEHIND THE WORK',
      headlineLead: 'Code is the tool.',
      headlineItalic: 'Problems are the point.',
      lines: [
        'I build full-stack applications like VoteWise AI and compete across LeetCode, CodeChef, and Codeforces from Indore, India.',
        'Every project starts with a real friction point—turning messy data or hard constraints into something clear and dependable.',
      ],
      ctaLabel: 'Read my story',
    },
    perspective: {
      eyebrow: 'CHOOSE A PERSPECTIVE',
      items: [
        {
          id: 'build',
          label: 'Build',
          headline: 'End-to-end products engineered for clarity.',
          line: 'From PostgreSQL schemas and REST APIs to clean React & TypeScript interfaces.',
          ctaLabel: 'Explore selected work',
          targetSection: 'projects',
          accordionKey: 'projects',
        },
        {
          id: 'solve',
          label: 'Solve',
          headline: 'Algorithmic rigor tested under contest pressure.',
          line: '1,096+ solved problems across LeetCode (1,832) and CodeChef (328), plus Codeforces.',
          ctaLabel: 'Inspect coding profiles',
          targetSection: 'coding',
          accordionKey: 'coding',
        },
        {
          id: 'learn',
          label: 'Learn',
          headline: 'Consistent daily practice compounds over time.',
          line: '313 active days this year and a 98-day max streak while studying B.Tech CSE at IET DAVV.',
          ctaLabel: 'Read about my background',
          targetSection: 'about',
          accordionKey: 'about',
        },
      ],
    },
    workIntro: {
      eyebrow: '02 / SELECTED WORK',
      headlineLead: 'Ideas are a start.',
      headlineItalic: 'This is the work.',
      subline: 'Full-stack platforms and frontend experiments shipped in public.',
    },
    process: {
      eyebrow: '03 / HOW I THINK & WORK',
      headlineLead: 'How I work.',
      headlineItalic: 'From problem to product.',
      tabs: [
        {
          id: 'product',
          label: 'Product & Engineering',
          steps: [
            {
              num: '01',
              title: 'Understand the need',
              detail: 'Start from the real user question or public dataset before choosing tools or abstractions.',
            },
            {
              num: '02',
              title: 'Shape the experience',
              detail: 'Keep interfaces calm, readable, and responsive so complex information feels obvious.',
            },
            {
              num: '03',
              title: 'Build and ship',
              detail: 'Connect typed frontends to clean APIs and PostgreSQL schemas, deploy, and iterate.',
            },
          ],
        },
        {
          id: 'solving',
          label: 'Problem Solving',
          steps: [
            {
              num: '01',
              title: 'Read the problem',
              detail: 'Parse constraints, edge cases, and time bounds carefully before writing a single line.',
            },
            {
              num: '02',
              title: 'Find the pattern',
              detail: 'Reduce the problem to known invariants—DP states, graph traversals, or binary search.',
            },
            {
              num: '03',
              title: 'Optimize the solution',
              detail: 'Tighten time and memory complexity cleanly in C++ and verify corner cases.',
            },
          ],
        },
      ],
    },
    multiplied: {
      eyebrow: '04 / THE WORK, MULTIPLIED',
      headlineLead: 'Numbers are a start.',
      headlineItalic: 'Consistency is the story.',
      stats: [
        { value: 1832, displaySuffix: '', caption: 'LeetCode contest rating' },
        { prefix: 'Top ', value: 7.21, decimals: 2, displaySuffix: '%', caption: 'Global LeetCode contest percentile' },
        { value: 768, displaySuffix: '', caption: 'LeetCode problems solved' },
        { value: 98, displaySuffix: '-day', caption: 'Max active LeetCode streak' },
      ],
    },
    codingIntro: {
      eyebrow: '05 / CODING PROFILES',
      headlineLead: 'Proof, in public.',
      headlineItalic: 'Every contest, every rating.',
    },
    journey: {
      eyebrow: '06 / THE JOURNEY',
      headlineLead: 'Every milestone.',
      headlineItalic: 'Built through consistency.',
      entries: [
        {
          phase: 'Started competitive programming',
          date: '[CONFIRM: Start date]',
          detail: '[CONFIRM] Began practicing data structures and algorithms across LeetCode, CodeChef, and Codeforces.',
        },
        {
          phase: 'First contests',
          date: '[CONFIRM: Contest milestone date]',
          detail: '[CONFIRM] Competed in rated rounds across CodeChef (14 contests), LeetCode (28 contests), and Codeforces.',
        },
        {
          phase: 'Rating climb to 1,832',
          date: '[CONFIRM: Apr – Nov 2026]',
          detail: '[CONFIRM] Reached 1,832 LeetCode contest rating (Top 7.21%), 768 problems solved, and a 98-day max streak.',
        },
        {
          phase: 'Building VoteWise AI',
          date: '[CONFIRM: Project date]',
          detail: '[CONFIRM] Built and deployed VoteWise AI using React, TypeScript, Node.js, PostgreSQL, and AI to turn public election affidavits into clear insights.',
        },
        {
          phase: 'Today',
          date: '[CONFIRM: Present]',
          detail: '[CONFIRM] B.Tech Computer Science student at IET DAVV (Indore, India) building AI-powered web apps and solving problems daily.',
        },
        {
          phase: 'Next',
          date: '[CONFIRM: Upcoming]',
          detail: '[CONFIRM] Shipping deeper full-stack products and contributing to high-impact engineering teams.',
        },
      ],
    },
    resumeIntro: {
      eyebrow: '07 / RESUME',
      headlineLead: 'Experience, distilled.',
      headlineItalic: 'Ready to inspect.',
    },
    closing: {
      eyebrow: "08 / LET'S MAKE IT MATTER",
      headlineLead: 'Got a problem worth solving?',
      headlineItalic: "Let's talk.",
      ctaLabel: 'Open contact details',
    },
  },

  socials: {
    github: 'https://github.com/SomilRaghuwanshi',
    linkedin: 'https://linkedin.com/in/somilraghuwanshi',
    email: 'somilraghuwanshi11@gmail.com',
    phone: '+91-9981363455',
    resumeDriveUrl: '', // Paste your Google Drive resume URL here
  },

  sections: {
    projects: {
      number: '02',
      title: 'Website Projects',
      subtitle: 'Selected builds & civic AI platforms',
      items: [
        {
          id: 'votewise-ai',
          featured: true,
          title: 'VoteWise AI: Understand Candidates Beyond Manifestos',
          description:
            'AI-powered election candidate comparison platform that turns public election affidavit data into clear, AI-generated insights.',
          tech: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AI'],
          liveUrl: 'https://vote-wise-ai-ten.vercel.app/',
          codeUrl: 'https://github.com/SomilRaghuwanshi/VoteWiseAI',
          thumbnailLabel: 'VOTEWISE AI · FEATURED PLATFORM',
          thumbnail: votewisePreview,
        },
        {
          id: 'parallax-website',
          featured: false,
          title: 'Parallax Website',
          description:
            'Beginner-friendly website with a smooth parallax scrolling effect.',
          tech: ['HTML', 'CSS'],
          liveUrl: '',
          codeUrl: 'https://github.com/SomilRaghuwanshi/Parallax-Website-',
          thumbnailLabel: 'PARALLAX SCROLL EXPERIENCE',
          thumbnail: parallaxPreview,
        },
      ],
    },

    coding: {
      number: '05',
      title: 'Coding Profiles',
      subtitle: 'LeetCode (1,832), CodeChef (2★) & Codeforces',
    },

    resume: {
      number: '07',
      title: 'Resume',
      subtitle: 'Curriculum Vitae (PDF)',
      pdfPath: '/resume.pdf',
      downloadFilename: 'Somil_Raghuwanshi_Resume.pdf',
      lastUpdated: 'December 2026',
    },

    about: {
      number: '01',
      title: 'About Me',
      subtitle: 'Story, interests & competitive milestones',
      paragraphs: [
        "I'm Somil, an engineering student who loves solving problems and building useful products. I compete regularly on LeetCode and CodeChef and build full-stack apps like VoteWise AI, which helps voters understand candidates using public data.",
        'I enjoy working across the entire stack—from designing clean editorial interfaces in React and TypeScript to structuring PostgreSQL schemas and optimizing algorithmic runtimes in C++.',
      ],
      facts: [
        { label: 'Location', value: 'Indore, India' }, // [CONFIRM: Codeforces profile says Bhopal]
        { label: 'Interests', value: 'Competitive programming and AI-powered web apps' },
        { label: 'Currently Building', value: 'VoteWise AI' },
      ],
      achievements: [
        'LeetCode 1,832 rating (Top 7.21%)',
        '768 LeetCode problems solved',
        '98-day max streak',
        'CodeChef 2★ (1,462)',
      ],
    },

    contact: {
      number: '08',
      title: 'Contact & Profiles',
      subtitle: 'Direct channels & quick message',
      formspreeEndpoint: 'https://formspree.io/f/your-form-id', // [Placeholder: replace with Formspree endpoint]
      channels: [
        {
          id: 'github',
          label: 'GitHub',
          value: 'github.com/SomilRaghuwanshi',
          href: 'https://github.com/SomilRaghuwanshi',
          copyable: false,
        },
        {
          id: 'linkedin',
          label: 'LinkedIn',
          value: 'linkedin.com/in/somilraghuwanshi',
          href: 'https://linkedin.com/in/somilraghuwanshi',
          copyable: false,
        },
        {
          id: 'email',
          label: 'Email',
          value: 'somilraghuwanshi11@gmail.com',
          href: 'mailto:somilraghuwanshi11@gmail.com',
          copyable: true,
        },
        {
          id: 'phone',
          label: 'Phone / WhatsApp',
          value: '+91-9981363455',
          href: 'tel:+919981363455',
          copyable: true,
        },
      ],
    },
  },
};
