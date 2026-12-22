export type MilestoneCategory =
  | 'HACKATHON'
  | 'AI_MODEL'
  | 'PRODUCTION'
  | 'RESEARCH'
  | 'ACADEMIC'
  | 'CREATIVE';

export interface CalendarMilestone {
  id: string;
  date: string;
  displayDate: string;
  year: number;
  title: string;
  category: MilestoneCategory;
  categoryLabel: string;
  summary: string;
  technicalDetails: string;
  relatedProject: string;
}

export const CALENDAR_YEARS = [2026, 2025] as const;

// Project dates follow the commit history of each public repository.
export const CALENDAR_MILESTONES: CalendarMilestone[] = [
  {
    id: 'cal-2026-zogan',
    date: '2026.12',
    displayDate: 'December 2026',
    year: 2026,
    title: 'Project Zogan 1.0 released',
    category: 'AI_MODEL',
    categoryLabel: 'Computer Vision & Edge ML',
    summary: 'Released the elephant early warning system as an open-source program that installs with one command.',
    technicalDetails: 'Trained a YOLO26n model that finds 91 of 104 elephants in 216 test photos with no false boxes, then added incident threads, retries for alerts and pixelated faces.',
    relatedProject: 'Project_Zogan'
  },
  {
    id: 'cal-2026-roguelens',
    date: '2026.12',
    displayDate: 'December 2026',
    year: 2026,
    title: 'RogueLens built for Code Relay 5.0',
    category: 'HACKATHON',
    categoryLabel: 'Hackathon Team Project',
    summary: 'Built in a team of three: a platform that catches AI agents making bad decisions and blocks only the risky tool.',
    technicalDetails: 'Rule-based detection, an AI investigator, human approval and replays, in TypeScript with Next.js, Fastify and PostgreSQL.',
    relatedProject: 'RogueLens'
  },
  {
    id: 'cal-2026-aethon',
    date: '2026.10',
    displayDate: 'October 2026',
    year: 2026,
    title: 'Project AETHON gets a working signal pipeline',
    category: 'RESEARCH',
    categoryLabel: 'Radio Astronomy Research Prototype',
    summary: 'Built the backend that reads telescope recordings, flags unusual signals and scores them for review.',
    technicalDetails: 'Interference checks, an Isolation Forest detector, Doppler drift search and PDF case files, tested on synthetic signals and a Green Bank Telescope observation.',
    relatedProject: 'Project_Aethon'
  },
  {
    id: 'cal-2026-orbit',
    date: '2026.09',
    displayDate: 'September 2026',
    year: 2026,
    title: 'Project ORBIT firmware started',
    category: 'PRODUCTION',
    categoryLabel: 'Robotics & Embedded Systems',
    summary: 'Started the ESP32-S3 firmware for a desk companion that listens, answers and shows emotions.',
    technicalDetails: '24 eye expressions on a round display, push-to-talk recording and spoken replies.',
    relatedProject: 'Project_ORBIT'
  },
  {
    id: 'cal-2026-salvus',
    date: '2026.09',
    displayDate: 'September 2026',
    year: 2026,
    title: 'SALVUS built for SIH 2026',
    category: 'HACKATHON',
    categoryLabel: 'Hackathon Leadership',
    summary: 'Led the architecture of a disaster response platform that connects citizens in distress with emergency authorities.',
    technicalDetails: 'Three-tier AI triage, a six-factor ranking of rescue units, seven hazard feeds and SMS alerts.',
    relatedProject: 'SIH-2026---SALVUS'
  },
  {
    id: 'cal-2026-friday',
    date: '2026.08',
    displayDate: 'August 2026',
    year: 2026,
    title: 'F.R.I.D.A.Y. learns to remember and plan',
    category: 'PRODUCTION',
    categoryLabel: 'Conversational AI Systems',
    summary: 'Added long-term memory, a knowledge graph and goal planning to the voice assistant started in June.',
    technicalDetails: 'ChromaDB memory, a planner that runs independent tasks in parallel, and faster voice detection.',
    relatedProject: 'Project-FRIDAY'
  },
  {
    id: 'cal-2026-routemind',
    date: '2026.07',
    displayDate: 'July 2026',
    year: 2026,
    title: 'RouteMind routes between live models',
    category: 'PRODUCTION',
    categoryLabel: 'Full-Stack AI Integration',
    summary: 'Built with adarsh-67r: a chat app that picks a model for each question and explains the choice.',
    technicalDetails: 'Intent classifier, weighted provider scoring and long-term chat memory in SQLite.',
    relatedProject: 'Project_RouteMind'
  },
  {
    id: 'cal-2026-chronicle',
    date: '2026.06',
    displayDate: 'June 2026',
    year: 2026,
    title: 'The Last Chronicle published',
    category: 'CREATIVE',
    categoryLabel: 'Creative Web Development',
    summary: 'Created a story-driven developer portfolio inspired by Omniscient Reader’s Viewpoint.',
    technicalDetails: 'Scenario windows, system messages and timelines built with React and deployed on Vercel.',
    relatedProject: 'Project_Yumei'
  },
  {
    id: 'cal-2026-devlore',
    date: '2026.06',
    displayDate: 'June 2026',
    year: 2026,
    title: 'DevLore quiz platform released',
    category: 'PRODUCTION',
    categoryLabel: 'Full-Stack Web App',
    summary: 'Developed a quiz platform with category filters, score history and performance charts.',
    technicalDetails: 'Questions come live from the Open Trivia DB API, and past attempts are kept in localStorage.',
    relatedProject: 'Project_DevLore'
  },
  {
    id: 'cal-2025-codegeass',
    date: '2025.12',
    displayDate: 'December 2025',
    year: 2025,
    title: 'Code Geass fan page',
    category: 'CREATIVE',
    categoryLabel: 'Early Exploratory Development',
    summary: 'An early HTML and CSS page made for a college web club induction.',
    technicalDetails: 'Practised layout, colour, hover effects and CSS animation without a framework.',
    relatedProject: 'code-Geass-fan-page-'
  },
  {
    id: 'cal-2025-nit',
    date: '2025',
    displayDate: '2025',
    year: 2025,
    title: 'Commenced Undergraduate Studies at NIT Rourkela',
    category: 'ACADEMIC',
    categoryLabel: 'Academic Foundation',
    summary: 'Enrolled in engineering undergraduate program at National Institute of Technology, Rourkela.',
    technicalDetails: 'Immersed in computer science theory, discrete mathematics, algorithmic complexity analysis, and C/C++ memory management.',
    relatedProject: 'NIT Rourkela Academics'
  }
];
