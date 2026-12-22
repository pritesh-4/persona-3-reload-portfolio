export interface CharacterAttribute {
  id: string;
  name: string;
  category: 'ENGINEERING' | 'PROBLEM_SOLVING' | 'DEVELOPMENT' | 'AI_ML' | 'DESIGN';
  experienceLabel: string;
  evidenceSummary: string;
  supportingSkills: string[];
  relevantProjects: Array<{
    name: string;
    role: string;
    evidence: string;
  }>;
}

export const CHARACTER_ATTRIBUTES: CharacterAttribute[] = [
  {
    id: 'engineering',
    name: 'Systems engineering',
    category: 'ENGINEERING',
    experienceLabel: 'Production Systems Architect & Dispatch Engine Lead',
    evidenceSummary:
      'Proven capacity to architect decoupled full-stack systems with real-time state synchronization, fault tolerance, and deterministic telemetry.',
    supportingSkills: [
      'System Architecture Blueprints',
      'High-Concurrency REST & WebSocket APIs',
      'Docker Containerization & Virtualization',
      'Client-Side State Singletons & Telemetry'
    ],
    relevantProjects: [
      {
        name: 'SALVUS (SIH 2026)',
        role: 'Lead Systems Architect',
        evidence: 'Designed the path from a citizen’s SOS through 3-tier triage to a ranked rescue unit, with live updates over Socket.IO.'
      },
      {
        name: 'RouteMind AI',
        role: 'Co-creator & Engineer',
        evidence: 'Built with a teammate: an intent classifier and a scoring engine that weighs suitability, speed, cost, health and past success.'
      }
    ]
  },
  {
    id: 'ai-ml',
    name: 'AI & machine learning',
    category: 'AI_ML',
    experienceLabel: 'Edge Computer Vision & Multimodal Agent Integration',
    evidenceSummary:
      'Practical expertise in dataset curation, object detection model training (YOLO26), multi-object tracking, and multi-model LLM API orchestration.',
    supportingSkills: [
      'Ultralytics YOLO26 & PyTorch Pipelines',
      'ByteTrack Multi-Object Tracking & Kalman Association',
      'Gemini, Groq & OpenRouter API Integration',
      'ChromaDB Vector Embeddings & Agent Memory'
    ],
    relevantProjects: [
      {
        name: 'Project Zogan',
        role: 'Computer Vision Engineer',
        evidence: 'Trained a YOLO26n model that found 91 of 104 elephants in 216 test photos with no false boxes at the live 0.70 threshold.'
      },
      {
        name: 'F.R.I.D.A.Y.',
        role: 'AI Systems Engineer',
        evidence: 'Built a voice assistant with long-term memory, a knowledge graph, goal planning and a WebGL orb.'
      },
      {
        name: 'Project AETHON',
        role: 'ML Researcher',
        evidence: 'Built a signal pipeline with interference checks, Isolation Forest detection and Doppler drift search.'
      }
    ]
  },
  {
    id: 'development',
    name: 'Full-stack development',
    category: 'DEVELOPMENT',
    experienceLabel: 'Modern React 19, TypeScript & Async Python',
    evidenceSummary:
      'Deep fluency with modern component architecture, type safety, sub-second Vite bundling, and high-performance asynchronous backends.',
    supportingSkills: [
      'React 19 & Concurrent Mode',
      'TypeScript 6 Strict Typing',
      'FastAPI & Python 3.11+ Backends',
      'Vite 8 & ESM Code Splitting'
    ],
    relevantProjects: [
      {
        name: 'Persona 3 Reload Portfolio',
        role: 'Lead Developer',
        evidence: 'Implemented SVG quadratic Bézier curved arc menus, singleton audio pool, and responsive game HUD.'
      },
      {
        name: 'DevLore',
        role: 'Full-Stack Developer',
        evidence: 'Engineered dynamic quiz engine consuming Open Trivia DB with client analytics.'
      }
    ]
  },
  {
    id: 'problem-solving',
    name: 'Problem solving & logic',
    category: 'PROBLEM_SOLVING',
    experienceLabel: 'Algorithmic Optimization & Real-Time Triage',
    evidenceSummary:
      'Rigorous grounding in data structures, mathematical modeling, graph traversal, and resource allocation logic honed at NIT Rourkela.',
    supportingSkills: [
      'Algorithms & Data Structures in C++ / Python',
      'Dynamic Route Calculation & Optimization',
      'Threshold-Based Triage Matrix Modeling',
      'Camera Zones & Proximity Calculations'
    ],
    relevantProjects: [
      {
        name: 'SALVUS Responder Routing',
        role: 'Systems Engineer',
        evidence: 'Devised a six-factor formula that ranks rescue units by capability, availability, proximity, arrival time, workload and severity fit.'
      },
      {
        name: 'NIT Rourkela Coursework',
        role: 'Undergraduate Engineer',
        evidence: 'Continuous coursework solving computational logic and systems problems.'
      }
    ]
  },
  {
    id: 'design-creativity',
    name: 'Design & creativity',
    category: 'DESIGN',
    experienceLabel: 'Game UI Aesthetic & Narrative Web Craft',
    evidenceSummary:
      'Demonstrated talent for recreating high-fidelity game interfaces (Persona 3 Reload) and cinematic web storytelling without vector shortcuts.',
    supportingSkills: [
      'Persona 3 Reload UI Layouts & Palettes',
      'Framer Motion Kinetic Physics & Skew Plates',
      'Interactive Canvas & Audio Web Visualizers',
      'Responsive Cross-Device Typography Design'
    ],
    relevantProjects: [
      {
        name: 'Persona 3 Portfolio',
        role: 'Creative Frontend Engineer',
        evidence: 'Accurately captured ATLUS visual identity: moonlit vignettes, slanted plates, and CD player.'
      },
      {
        name: 'The Last Chronicle',
        role: 'Frontend Creative Dev',
        evidence: 'Created immersive Korean web-novel inspired interactive scenario interface.'
      }
    ]
  }
];
