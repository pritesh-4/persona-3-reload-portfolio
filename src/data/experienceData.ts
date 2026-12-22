export interface EquipmentSlot {
  slotType: 'WEAPON' | 'ARMOR' | 'ACCESSORY' | 'FOOTWEAR' | 'SPECIAL';
  slotName: string;
  itemName: string;
  rarity?: 'LEGENDARY' | 'EPIC' | 'RARE' | 'COMMON';
  powerStat: string;
  defenseStat: string;
  description: string;
  perks: string[];
}

export interface ProgressionMilestone {
  id: string;
  projectId?: string;
  period: string;
  category: 'EDUCATION' | 'EXPERIENCE' | 'OPEN_SOURCE' | 'MILESTONE';
  title: string;
  organization: string;
  role: string;
  location: string;
  summary: string;
  achievements: string[];
  skills: string[];
}

export const EQUIPMENT_LOADOUT: EquipmentSlot[] = [
  {
    slotType: 'WEAPON',
    slotName: 'PRIMARY ARSENAL',
    itemName: 'FastAPI & React 19 Dual Blade',
    rarity: 'LEGENDARY',
    powerStat: 'ATK +99',
    defenseStat: 'CRIT +45%',
    description: 'Forged from high-performance asynchronous Python microservices and concurrent React rendering. Slices through latency and delivers responsive user journeys.',
    perks: ['Zero Runtime Type Flaws', 'Sub-second API Latency', 'Fluid 60 FPS Component Trees']
  },
  {
    slotType: 'ARMOR',
    slotName: 'SYSTEM BODY ARMOR',
    itemName: 'NIT Rourkela Engineering Aegis',
    rarity: 'EPIC',
    powerStat: 'DEF +90',
    defenseStat: 'RESIST [COMPLEXITY]',
    description: 'Rigorous undergraduate engineering training at National Institute of Technology, Rourkela. Absorbs computational problems and algorithmic complexity.',
    perks: ['Data Structures & Algorithms', 'Operating Systems', 'System Architecture']
  },
  {
    slotType: 'ACCESSORY',
    slotName: 'RELIC ACC. 1',
    itemName: 'SALVUS System Architecture Seal',
    rarity: 'LEGENDARY',
    powerStat: 'MAG +88',
    defenseStat: 'DISPATCH LOCK 100%',
    description: 'Awarded for lead architectural design of the emergency rescue coordination platform, incorporating 3-tier AI triage and human authorization safety locks.',
    perks: ['Deterministic Fleet Matching', 'Real-Time Socket.IO Streaming', 'Human Command Lock']
  },
  {
    slotType: 'ACCESSORY',
    slotName: 'RELIC ACC. 2',
    itemName: 'AETHON Spectrotemporal Prism',
    rarity: 'EPIC',
    powerStat: 'AGI +75',
    defenseStat: 'OUTLIER SCAN +60%',
    description: 'Inscribed with unsupervised normality algorithms for detecting anomalous astronomical radio signatures without labeled ground truth.',
    perks: ['Normality Modeling', 'Doppler Drift Analysis', 'Dynamic Waterfall Spectra']
  },
  {
    slotType: 'SPECIAL',
    slotName: 'TACTICAL RELIC',
    itemName: 'RouteMind Intent Router Engine',
    rarity: 'EPIC',
    powerStat: 'SPD +85',
    defenseStat: 'EFFICIENCY +95%',
    description: 'Intelligently classifies user query intent and dispatches across multi-provider AI endpoints balancing speed, cost, and quality.',
    perks: ['Explainable Routing Metadata', 'Multi-Provider Adapters', 'Persistent Memory Extraction']
  }
];

export const PROGRESSION_TIMELINE: ProgressionMilestone[] = [
  {
    id: 'exp-salvus',
    projectId: 'quest-01',
    period: '2026',
    category: 'EXPERIENCE',
    title: 'Lead Systems Architect & AI Integration Engineer',
    organization: 'SIH 2026 — SALVUS (Disaster Intelligence Platform)',
    role: 'Lead Systems Architect',
    location: 'NIT Rourkela / Smart India Hackathon',
    summary: 'Led system architecture and engineering for an AI-powered disaster coordination platform connecting citizens in acute distress with emergency authorities.',
    achievements: [
      'Architected asynchronous FastAPI backend core with SQLite WAL persistence, handling live geospatial telemetry and incident registries.',
      'Constructed 3-tier AI triage (Gemini Flash, then Groq Llama 3.3, then fixed rules) with PII sanitization and human verification before any dispatch.',
      'Engineered an explainable 6-factor ranking of rescue units (scored up to 100) and multi-room Socket.IO updates.',
      'Connected seven hazard feeds, including IMD, USGS and SACHET, with SMS alerts and role-based login.'
    ],
    skills: ['FastAPI', 'Python', 'React 19', 'Socket.IO', 'SQLite WAL', 'Geospatial Routing', 'Gemini API']
  },
  {
    id: 'exp-aethon',
    projectId: 'quest-02',
    period: '2026',
    category: 'MILESTONE',
    title: 'Lead Researcher & Systems Architect',
    organization: 'Project AETHON (Astronomical Radio Discovery)',
    role: 'Research Architect',
    location: 'Independent Research Prototype',
    summary: 'Developed an independent research prototype that searches radio telescope recordings for signals that don’t match their background.',
    achievements: [
      'Built the FastAPI signal pipeline: filterbank and FITS intake, interference checks, Isolation Forest detection and Doppler drift search.',
      'Added candidate scoring from 0 to 100 with the evidence behind each score, and case files that export as PDF or JSON.',
      'Built the observatory web console with spectrograms, drift views and Zod validation of every response.'
    ],
    skills: ['Python', 'FastAPI', 'Scikit-learn', 'TypeScript', 'React 19', 'Zod', 'Scientific Visualization']
  },
  {
    id: 'exp-routemind',
    projectId: 'quest-03',
    period: '2026',
    category: 'MILESTONE',
    title: 'Co-creator & AI Systems Developer',
    organization: 'Project RouteMind',
    role: 'Co-creator & Full-Stack Developer',
    location: 'Open Source / Team of two',
    summary: 'Built with adarsh-67r: a chat app that sends each question to the best-suited model and explains the choice.',
    achievements: [
      'A rule-based intent classifier and a scoring engine that weighs suitability, speed, cost, health and past success.',
      'Live adapters for Gemini, Groq, NVIDIA and OpenRouter, with automatic fallback when one is down.',
      'Conversation memory and background extraction of long-term facts in SQLite with SQLAlchemy 2.0.'
    ],
    skills: ['FastAPI', 'React 19', 'SQLAlchemy', 'SQLite', 'LLM Routing', 'Tailwind CSS v4']
  },
  {
    id: 'exp-zogan',
    projectId: 'quest-04',
    period: '2026',
    category: 'MILESTONE',
    title: 'Computer Vision & ML Developer',
    organization: 'Project Zogan (Elephant Early Warning)',
    role: 'ML Systems Engineer',
    location: 'Independent Research Prototype',
    summary: 'Built and released an open-source early warning system that detects elephants on camera and alerts the village.',
    achievements: [
      'Trained a YOLO26n model that found 91 of 104 elephants in 216 test photos with no false boxes, at the live 0.70 threshold.',
      'Combined 5-frame confirmation, ByteTrack tracking and zones drawn on the camera picture to score the risk from 0 to 100.',
      'Made alerts reliable: written to disk first, retried for six hours, and escalated when nobody responds. Released version 1.0.1 in December 2026.'
    ],
    skills: ['Python', 'PyTorch', 'Ultralytics YOLO26', 'OpenCV', 'ByteTrack', 'Docker', 'Telegram Bot API']
  },
  {
    id: 'exp-friday',
    projectId: 'quest-05',
    period: '2026',
    category: 'MILESTONE',
    title: 'Creator & AI Assistant Architect',
    organization: 'Project F.R.I.D.A.Y.',
    role: 'Creator & Full-Stack Developer',
    location: 'Open Source / Independent',
    summary: 'Explored conversational voice-first interfaces, cognitive memory systems, and workflow automation inspired by sci-fi AI companions.',
    achievements: [
      'Engineered 4-state dynamic Framer Motion reactive core Orb and custom WebGL fragment shader cyberspace canvas.',
      'Constructed a WebSocket voice loop that transcribes while you speak and stops when you interrupt.',
      'Built long-term memory in ChromaDB, a knowledge graph of people and projects, and a planner that splits goals into tasks.'
    ],
    skills: ['React 19', 'FastAPI', 'ChromaDB', 'WebSockets', 'Framer Motion', 'WebGL Shaders']
  },
  {
    id: 'exp-orbit',
    projectId: 'quest-09',
    period: '2026',
    category: 'MILESTONE',
    title: 'Robotics & Embedded Systems Designer',
    organization: 'Project ORBIT (AI Desk Companion Robot)',
    role: 'Robotics & Embedded Designer',
    location: 'Hardware Prototyping / Research',
    summary: 'Wrote the ESP32-S3 firmware for a desk companion that listens, answers out loud and shows emotions with animated eyes.',
    achievements: [
      'Animated two eyes with 24 expressions, blinking and glances on a round display.',
      'Built the voice loop: push to talk, Whisper transcription, a language model reply and speech through an I2S amplifier.',
      'Added battery monitoring, sleep mode, saved settings and offline replies when there is no API key.'
    ],
    skills: ['ESP32-S3', 'C++', 'PlatformIO', 'I2S Audio', 'Embedded Graphics', 'HRI Design']
  },
  {
    id: 'exp-roguelens',
    projectId: 'quest-10',
    period: '2026',
    category: 'MILESTONE',
    title: 'Main Contributor, Team of Three',
    organization: 'Project RogueLens (Code Relay 5.0)',
    role: 'Main Contributor',
    location: 'Hackathon / Team of three',
    summary: 'Built with adarsh-67r and Muvva Meenamrutha: a platform that detects when an AI agent starts making bad decisions, finds the cause and blocks only the risky tool.',
    achievements: [
      'Built the first version of the backend and the operator console, and made 37 of the repository’s 51 commits.',
      'Added automatic investigations, a spending limit on refunds and a postmortem you can download.',
      'Added replays that compare two agent versions on the same case, and evidence checks on every report.'
    ],
    skills: ['TypeScript', 'Next.js 16', 'Fastify 5', 'PostgreSQL', 'Prisma 7', 'Model Context Protocol']
  },
  {
    id: 'edu-nitr',
    period: 'Active',
    category: 'EDUCATION',
    title: 'Undergraduate Student — Mining Engineering',
    organization: 'National Institute of Technology, Rourkela (NIT Rourkela)',
    role: 'Second-Year Undergraduate',
    location: 'Rourkela, Odisha, India',
    summary:
      'Second-year undergraduate student pursuing Mining Engineering at NIT Rourkela, with strong independent technical interests in artificial intelligence, full-stack software engineering, and intelligent systems.',
    achievements: [
      'Active independent project engineering across machine learning, system architecture, and full-stack software development.',
      'Lead Systems Architect for SALVUS (Smart India Hackathon 2026), engineering emergency coordination platforms and 3-tier AI triage.',
      'Independent research and development across Project AETHON (radio astronomy anomaly detection), RouteMind (intelligent LLM router), and Project Zogan (elephant early warning).'
    ],
    skills: ['Python', 'FastAPI', 'React 19', 'PyTorch', 'Data Structures', 'Scientific Computing']
  }
];

export const EDUCATION = {
  degree: 'Mining Engineering',
  status: 'Second-year undergraduate, currently enrolled',
  school: 'National Institute of Technology, Rourkela (NIT Rourkela)',
  location: 'Rourkela, Odisha, India',
  summary:
    'Pursuing undergraduate studies at NIT Rourkela, bridging fundamental physical engineering rigour with independent systems architecture, machine learning research, and full-stack software development.',
} as const;

export const RESUME_URL =
  'https://drive.google.com/file/d/1GmxHQImCLP-AZtlD72_Ex-XqxM6zu1T3/view?usp=drive_link';
