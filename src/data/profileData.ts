export interface ProfileProject {
  /** Matches an id in projectsData.ts, which supplies the title and status. */
  id: string;
  summary: string;
}

export interface ProfileBelief {
  title: string;
  statement: string;
}

export interface ProfileInterest {
  id: string;
  title: string;
  points: string[];
}

export const PROFILE_DATA = {
  nameLines: ['Pritesh', 'Kumar', 'Jena'],
  headline: 'Mining Engineering student, full-stack developer and AI builder.',
  about:
    'I’m driven by a strong independent interest in artificial intelligence, full-stack software development and intelligent systems architecture, and I like turning ambitious ideas into production-ready software.',
  facts: [
    { label: 'Degree', value: 'Mining Engineering' },
    { label: 'Year', value: 'Second-year undergraduate' },
    { label: 'Institute', value: 'National Institute of Technology, Rourkela' },
    { label: 'Based in', value: 'Rourkela, Odisha, India' },
  ],
  projects: [
    {
      id: 'quest-01',
      summary:
        'Disaster response for Smart India Hackathon 2026. I’m the lead systems architect and full-stack and AI integration engineer. It takes a citizen’s SOS through 3-tier AI triage to a rescue unit that an officer confirms.',
    },
    {
      id: 'quest-02',
      summary:
        'A research prototype that searches radio telescope recordings for signals that don’t look like background, measures their Doppler drift and writes up each candidate for review.',
    },
    {
      id: 'quest-03',
      summary:
        'A chat app, built in a team of two, that sends each question to the best-suited model on Gemini, Groq, NVIDIA or OpenRouter and explains the choice.',
    },
    {
      id: 'quest-04',
      summary:
        'An open-source early warning system for villages near elephants. It detects, tracks and scores the risk from a camera, then alerts people by Telegram, SMS or siren. Version 1.0.1 is out.',
    },
  ] satisfies ProfileProject[],
  beliefs: [
    {
      title: 'Open discovery and systems curiosity',
      statement:
        'Software reaches its peak when tackling difficult, open-ended discovery problems, whether routing between AI model trade-offs or finding unknown spectral anomalies in radio astronomy.',
    },
    {
      title: 'Human-centered cognitive architecture',
      statement:
        'AI should empower human agency rather than replace it. From human-authorized emergency response in SALVUS to explainable model routing in RouteMind, intelligent systems must be transparent and auditable.',
    },
    {
      title: 'Narrative and interactive craftsmanship',
      statement:
        'Code and design are two halves of the same story. Interfaces should feel alive, atmospheric and deliberate, transforming technical utility into an unforgettable journey.',
    },
  ] satisfies ProfileBelief[],
  interests: [
    {
      id: 'research',
      title: 'Astrophysics',
      points: [
        'Exploring astrophysics through astronomical observations, radio-signal analysis and the study of celestial phenomena.',
        'Interested in detecting unusual astronomical radio signatures using time-frequency analysis and anomaly detection.',
        'Participating in the NASA-recognised International Astronomical Search Collaboration (IASC), a citizen-science asteroid search programme.',
      ],
    },
    {
      id: 'technology',
      title: 'AI and software engineering',
      points: [
        'Artificial intelligence and machine learning',
        'Full-stack development',
        'Intelligent systems and AI agents',
        'Developer tools and system architecture',
      ],
    },
  ] satisfies ProfileInterest[],
};
