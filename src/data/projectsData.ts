import { assetUrl } from '../lib/assetUrl';

export type ProjectCategory = 'AI / ML' | 'SYSTEMS';

/** One inspectable component in a QUEST architecture diagram. Coordinates are
 *  diagram-space pixels on a 1000 x 520 canvas. `status` distinguishes
 *  implemented components from planned/target-spec components. */
export interface ArchitectureNode {
  id: string;
  label: string;
  x: number;
  y: number;
  status: 'IMPLEMENTED' | 'PLANNED';
  purpose: string;
  inputs: string[];
  outputs: string[];
  tech: string[];
  flow: string;
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  /** Dashed = planned/proposed data path. */
  dashed?: boolean;
}

export interface ArchitectureDiagram {
  title: string;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
}

export interface ProjectMission {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  codename: string;
  role: string;
  category: ProjectCategory;
  status?: 'COMPLETED' | 'ACTIVE' | 'ARCHIVED';
  implementationStatus: 'VERIFIED IMPLEMENTED' | 'RESEARCH PROTOTYPE' | 'EXPERIMENTAL CONCEPT';
  difficulty: 'RANK S' | 'RANK A' | 'RANK B';
  summary: string;
  problem: string;
  solution: string;
  features: string[];
  limitations: string[];
  techStack: string[];
  /** Left out when the source is not public, so the page never links to a 404. */
  repoUrl?: string;
  demoUrl?: string;
  /** Primary still shown by EQUIP's loadout view. */
  screenshot?: string;
  /** Optional ordered capture gallery rendered by the QUEST dossier (QUEST only). */
  screenshots?: Array<{ src: string; alt: string }>;
  /** Interactive system diagram rendered by the QUEST dossier (QUEST only). */
  architecture?: ArchitectureDiagram;
  targetArcana: string;
}

export const STATUS_LABEL: Record<ProjectMission['implementationStatus'], string> = {
  'VERIFIED IMPLEMENTED': 'Verified implemented',
  'RESEARCH PROTOTYPE': 'Research prototype',
  'EXPERIMENTAL CONCEPT': 'Experimental concept',
};

/** Name as printed: the "PROJECT" prefix only repeats what the page says. */
export const missionName = (mission: ProjectMission) => mission.title.replace('PROJECT ', '');

export const PROJECTS_DATA: ProjectMission[] = [
  // PROJECT 001: SALVUS
  {
    id: 'quest-01',
    code: 'M-001',
    title: 'SALVUS',
    subtitle: 'Disaster intelligence and emergency rescue coordination, built for Smart India Hackathon 2026',
    codename: 'Crisis coordination lifecycle',
    role: 'Lead Systems Architect, Full-Stack & AI Integration Engineer',
    category: 'SYSTEMS',
    status: 'ACTIVE',
    implementationStatus: 'VERIFIED IMPLEMENTED',
    difficulty: 'RANK S',
    summary: 'A disaster response platform with two sides: a console where a citizen raises an SOS and follows the rescue, and a command centre where officers check the AI triage, pick a rescue unit and watch it move.',
    problem: 'In a flood or a building collapse, reports arrive through calls and social media with no verified location and no agreed priority. Dispatchers have to sort them by hand in the first hours, when time matters most.',
    solution: 'A FastAPI backend stores every incident in SQLite (WAL mode) and pushes changes over Socket.IO rooms. A three-tier triage step suggests severity, a fixed six-factor formula ranks the rescue units, and an officer confirms both before anyone is sent.',
    features: [
      'Citizen console with an SOS beacon, landmark fallback, photo evidence and an eight-state emergency journey',
      'Medical passport that shares blood group, allergies and emergency contacts with the responders on an incident',
      'Three-tier AI triage: Gemini Flash, then Groq Llama 3.3 70B, then fixed rules when no model answers',
      'Fleet ranking out of 100: capability 30, availability 20, proximity 15, arrival time 15, workload 10, severity fit 10',
      'Hazard feeds from Open-Meteo, USGS, GDACS, IMD, SACHET, OSDMA and Odisha flood data, fetched in parallel so one failure doesn’t stop the rest',
      'SMS alerts through Twilio, with a demo provider for testing',
      'Role-based login (JWT) that separates citizens from authorities, on the API and in the live channels',
      'Road routes from OSRM with a drawn fallback corridor, plus shelter capacity and intake'
    ],
    limitations: [
      'An officer has to confirm every dispatch. The AI only makes suggestions.',
      'Responder movement is simulated along the computed route. No real vehicles are tracked.',
      'It is a hackathon build tested in simulation and has not been used by an emergency service.',
      'The free hosting tier resets the demo database when the server restarts.',
      'CAP alert export and a move to PostgreSQL with PostGIS are planned, not built.'
    ],
    techStack: ['React 19', 'FastAPI', 'Python', 'Tailwind CSS', 'SQLite WAL', 'Socket.IO', 'Leaflet', 'OSRM', 'Gemini API', 'Groq', 'Twilio', 'Docker'],
    architecture: {
      title: 'SALVUS emergency coordination pipeline',
      nodes: [
        {
          id: 'salvus-console', label: 'Citizen console', x: 115, y: 110, status: 'IMPLEMENTED',
          purpose: 'Where a citizen raises an SOS, adds photos and follows the rescue through eight states.',
          inputs: ['Distress report and photos', 'GPS position or a landmark', 'Medical passport'],
          outputs: ['SOS sent to the backend'],
          tech: ['React 19', 'Leaflet', 'Socket.IO'],
          flow: 'After the SOS is sent, the console listens on its own incident channel and shows the assigned unit, its route and its arrival time.'
        },
        {
          id: 'salvus-ingestion', label: 'PII sanitize + dedup', x: 370, y: 110, status: 'IMPLEMENTED',
          purpose: 'Strips personal details and hashes the report before any model sees it.',
          inputs: ['Raw SOS report'],
          outputs: ['Sanitized incident', 'SHA-256 triage hash'],
          tech: ['Python', 'FastAPI'],
          flow: 'The hash means the same report is not sent to a model twice.'
        },
        {
          id: 'salvus-triage', label: '3-tier AI triage', x: 625, y: 110, status: 'IMPLEMENTED',
          purpose: 'Suggests severity and priority, and keeps reported facts separate from what the model inferred.',
          inputs: ['Sanitized incident'],
          outputs: ['Severity, urgency and a confidence score'],
          tech: ['Gemini Flash', 'Groq (Llama 3.3 70B)', 'Fixed rules'],
          flow: 'Each tier takes over when the one before it fails. The rules tier needs no network, so triage always returns something.'
        },
        {
          id: 'salvus-gate', label: 'Authority gate', x: 880, y: 110, status: 'IMPLEMENTED',
          purpose: 'An officer verifies the triage and confirms the dispatch. The AI cannot send a unit by itself.',
          inputs: ['Triage suggestion', 'Live hazard signals'],
          outputs: ['Verified incident'],
          tech: ['FastAPI', 'JWT roles', 'Socket.IO'],
          flow: 'Verification updates the citizen console straight away and unlocks the ranking of rescue units.'
        },
        {
          id: 'salvus-allocator', label: 'Fleet allocation', x: 625, y: 320, status: 'IMPLEMENTED',
          purpose: 'Ranks the available units out of 100 with six fixed factors, and shows the points behind each one.',
          inputs: ['Verified incident', 'Status and position of each unit'],
          outputs: ['Ranked list of units'],
          tech: ['Python (no model involved)'],
          flow: 'Capability counts for 30 points, availability 20, proximity 15, arrival time 15, workload 10 and severity fit 10.'
        },
        {
          id: 'salvus-router', label: 'OSRM geo routing', x: 370, y: 320, status: 'IMPLEMENTED',
          purpose: 'Finds the road route for the chosen unit and the shelters near it.',
          inputs: ['Chosen unit', 'Incident coordinates'],
          outputs: ['Route, distance and arrival time'],
          tech: ['OSRM', 'Leaflet'],
          flow: 'If OSRM does not answer, a 15-point curve stands in for the road. The unit’s movement along the route is simulated.'
        },
        {
          id: 'salvus-realtime', label: 'Realtime + WAL store', x: 115, y: 320, status: 'IMPLEMENTED',
          purpose: 'Saves every change and pushes it to the people who are allowed to see it.',
          inputs: ['Console events', 'Dispatch updates'],
          outputs: ['Saved incident history', 'Live updates for each room'],
          tech: ['FastAPI', 'SQLite WAL', 'Socket.IO'],
          flow: 'Authorities share one channel and each incident has its own, so a citizen only receives updates about their own case.'
        },
        {
          id: 'salvus-hazards', label: 'Live hazard feeds', x: 880, y: 320, status: 'IMPLEMENTED',
          purpose: 'Collects weather, earthquake, flood and official warning data into one format.',
          inputs: ['Open-Meteo, USGS, GDACS and IMD', 'SACHET, OSDMA and Odisha flood data'],
          outputs: ['Hazard signals for the map', 'SMS alerts'],
          tech: ['Python adapters', 'Twilio'],
          flow: 'The sources are fetched in parallel. When one is down the others still arrive, and cached data fills the gap.'
        }
      ],
      edges: [
        { from: 'salvus-console', to: 'salvus-ingestion' },
        { from: 'salvus-ingestion', to: 'salvus-triage' },
        { from: 'salvus-triage', to: 'salvus-gate' },
        { from: 'salvus-hazards', to: 'salvus-gate' },
        { from: 'salvus-gate', to: 'salvus-allocator' },
        { from: 'salvus-allocator', to: 'salvus-router' },
        { from: 'salvus-router', to: 'salvus-realtime' },
        { from: 'salvus-realtime', to: 'salvus-console' }
      ]
    },
    repoUrl: 'https://github.com/pritesh-4/SIH-2026---SALVUS',
    demoUrl: 'https://sih-2026-salvus.vercel.app/',
    targetArcana: 'Judgement'
  },

  // PROJECT 002: AETHON
  {
    id: 'quest-02',
    code: 'M-002',
    title: 'AETHON',
    subtitle: 'Finding unusual radio signals in telescope recordings',
    codename: 'Spectrotemporal anomaly discovery',
    role: 'Lead Systems Architect & Machine Learning Researcher',
    category: 'AI / ML',
    status: 'ACTIVE',
    implementationStatus: 'RESEARCH PROTOTYPE',
    difficulty: 'RANK S',
    summary: 'A research prototype that takes a radio telescope recording, cleans it, flags the parts that don’t look like background and writes up each candidate for a person to review. It has been run on synthetic signals and a real Green Bank Telescope observation.',
    problem: 'Radio telescopes record far more than anyone can look through, and most of what stands out is interference from satellites and transmitters on Earth. A classifier trained on known signals can’t help with one nobody has labelled yet.',
    solution: 'Instead of learning known classes, AETHON measures how far each part of a recording is from its own background. A FastAPI backend handles intake, cleaning, anomaly detection, drift analysis and scoring, and a React observatory shows the results.',
    features: [
      'Reads SIGPROC filterbank (.fil) and radio FITS files in slices, without loading the whole recording into memory',
      'Interference checks for each channel, each time sample and each small region, using medians that outliers can’t skew',
      'Two detectors side by side: a statistical baseline and an Isolation Forest over 11 measured features',
      'Doppler drift estimation with an uncertainty value, plus a search over a grid of possible drift rates',
      'Candidate scoring out of 100 from anomaly, drift, persistence and data quality, with the reason for each score',
      'Candidate dossiers that export as PDF or JSON and keep their review history',
      'Import from public observation archives, and a synthetic signal lab for testing the detectors'
    ],
    limitations: [
      'It makes no claim of a discovery. The score decides what to look at first and is not a probability of extraterrestrial origin.',
      'The bundled real observation is a small crop of one Green Bank recording, and most of the testing uses synthetic signals.',
      'A convolutional autoencoder for real recordings is written but switched off by default, and its trained weights are not in the repository.',
      'The self-supervised transformer, Taylor-tree search and multi-beam interference filter are designed, not built.'
    ],
    techStack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Three.js', 'Recharts', 'Zod', 'Python', 'FastAPI', 'NumPy', 'Astropy', 'Scikit-learn', 'PyTorch', 'SQLite'],
    architecture: {
      title: 'AETHON signal discovery pipeline',
      nodes: [
        {
          id: 'aethon-intake', label: 'Observation intake', x: 115, y: 110, status: 'IMPLEMENTED',
          purpose: 'Checks an uploaded recording, reads its header and stores the original file untouched.',
          inputs: ['Filterbank (.fil) file', 'Radio FITS file', 'Public archive import'],
          outputs: ['Observation record', 'Time and frequency slices'],
          tech: ['FastAPI', 'blimpy', 'Astropy', 'SQLite'],
          flow: 'Slices are read straight from disk with a size limit, so a large recording never has to fit in memory.'
        },
        {
          id: 'aethon-cleaning', label: 'Cleaning + RFI', x: 370, y: 110, status: 'IMPLEMENTED',
          purpose: 'Measures the background and marks channels, moments and regions that look like interference.',
          inputs: ['Time and frequency slice'],
          outputs: ['Quality mask with reasons', 'Background-subtracted data'],
          tech: ['Python', 'NumPy'],
          flow: 'Uses the median and median deviation because a few loud signals can’t skew them. The raw data is never changed.'
        },
        {
          id: 'aethon-anomaly', label: 'Anomaly detection', x: 625, y: 110, status: 'IMPLEMENTED',
          purpose: 'Splits the recording into windows and flags the ones that don’t fit the background.',
          inputs: ['Cleaned data', 'Quality mask'],
          outputs: ['Anomalous regions with evidence'],
          tech: ['Scikit-learn (Isolation Forest)', 'NumPy'],
          flow: 'A statistical baseline and an Isolation Forest score the same 11 features. Neighbouring flagged windows are merged into one region.'
        },
        {
          id: 'aethon-drift', label: 'Drift analysis', x: 880, y: 110, status: 'IMPLEMENTED',
          purpose: 'Measures how a signal’s frequency changes over time, which helps separate the sky from a transmitter on the ground.',
          inputs: ['Anomalous region'],
          outputs: ['Drift rate in Hz per second', 'Uncertainty of the estimate'],
          tech: ['Python', 'NumPy'],
          flow: 'Follows the brightest point through time and fits a line to it, then tests a grid of drift rates to see which one adds up best.'
        },
        {
          id: 'aethon-scoring', label: 'Candidate scoring', x: 625, y: 330, status: 'IMPLEMENTED',
          purpose: 'Turns the evidence into a priority from 0 to 100 so the strongest candidates are reviewed first.',
          inputs: ['Anomaly evidence', 'Drift evidence', 'Quality mask'],
          outputs: ['Priority score with a breakdown'],
          tech: ['Python', 'Pydantic'],
          flow: 'Anomaly counts for 35 points, drift 25, persistence 20 and data quality 20. An anomaly with neither drift nor persistence is held in the low band.'
        },
        {
          id: 'aethon-dossier', label: 'Signal dossier', x: 370, y: 330, status: 'IMPLEMENTED',
          purpose: 'A case file for each candidate, with its measurements, score and review history.',
          inputs: ['Scored candidate'],
          outputs: ['PDF or JSON case file'],
          tech: ['Python', 'Matplotlib'],
          flow: 'Each dossier is a frozen snapshot, so a later review can’t quietly change what an earlier one saw.'
        },
        {
          id: 'aethon-observatory', label: 'Observatory', x: 115, y: 330, status: 'IMPLEMENTED',
          purpose: 'The web console where recordings are uploaded, viewed as spectrograms and reviewed.',
          inputs: ['Time and frequency slices', 'Candidates and dossiers'],
          outputs: ['Review decisions'],
          tech: ['React 19', 'TypeScript', 'Recharts', 'Zod'],
          flow: 'Every response from the backend is checked against a Zod schema before it is drawn.'
        },
        {
          id: 'aethon-taylor', label: 'Taylor-tree search', x: 880, y: 330, status: 'PLANNED',
          purpose: 'A much faster way to test many drift rates at once.',
          inputs: ['Channelized recording'],
          outputs: ['Drift-corrected candidates'],
          tech: ['Python (target design)'],
          flow: 'Would replace the grid search for long recordings. It is described in the README and has no code yet.'
        }
      ],
      edges: [
        { from: 'aethon-intake', to: 'aethon-cleaning' },
        { from: 'aethon-cleaning', to: 'aethon-anomaly' },
        { from: 'aethon-anomaly', to: 'aethon-drift' },
        { from: 'aethon-anomaly', to: 'aethon-scoring' },
        { from: 'aethon-drift', to: 'aethon-scoring' },
        { from: 'aethon-scoring', to: 'aethon-dossier' },
        { from: 'aethon-dossier', to: 'aethon-observatory' },
        { from: 'aethon-intake', to: 'aethon-observatory' },
        { from: 'aethon-taylor', to: 'aethon-drift', dashed: true }
      ]
    },
    repoUrl: 'https://github.com/pritesh-4/Project_Aethon',
    demoUrl: 'https://aethon-eight-chi.vercel.app/',
    targetArcana: 'The Hierophant'
  },

  // PROJECT 003: ROUTEMIND
  {
    id: 'quest-03',
    code: 'M-003',
    title: 'ROUTEMIND',
    subtitle: 'One chat that picks the right AI model for each question',
    codename: 'Adaptive model orchestration',
    role: 'Co-creator & Full-Stack Engineer, in a team of two',
    category: 'SYSTEMS',
    status: 'ACTIVE',
    implementationStatus: 'VERIFIED IMPLEMENTED',
    difficulty: 'RANK A',
    summary: 'A chat app that reads what you are asking, sends it to the model that suits it best and tells you why. It chooses between models on Gemini, Groq, NVIDIA and OpenRouter. Built with adarsh-67r.',
    problem: 'There are too many models to choose from, and most tools don’t say what a choice costs, how long it takes or whether the model suits the task.',
    solution: 'A classifier works out the intent and difficulty of a message, then a scoring engine compares the healthy providers and picks one. Every answer comes with the model used, the reason, a confidence score and the time it took.',
    features: [
      'Intent classifier built on keywords and patterns, for coding, research, documents, reasoning, maths and more',
      'Weighted score for each provider: suitability 35%, speed 20%, cost 15%, health 15%, past success 15%',
      'Four policies to choose from: cost, speed, balanced and quality',
      'Automatic fallback when a provider is down, from a background health monitor',
      'Long-term memory: facts and preferences are pulled from the chat in the background, and you can view, edit or delete them',
      'Automatic summaries that keep long conversations short enough to send'
    ],
    limitations: [
      'The classifier follows fixed rules. That makes it fast and free, but it can misread an unusual question.',
      'Attached files are only passed on by name, so the model can’t read their contents yet.',
      'Answers arrive in one piece. There is no streaming.',
      'Accounts and sign-in are not built yet.'
    ],
    techStack: ['React 19', 'FastAPI', 'Python', 'SQLite', 'SQLAlchemy 2.0', 'Tailwind CSS v4', 'Framer Motion', 'Gemini', 'Groq', 'NVIDIA NIM', 'OpenRouter'],
    architecture: {
      title: 'RouteMind model routing pipeline',
      nodes: [
        {
          id: 'routemind-ui', label: 'Chat interface', x: 115, y: 110, status: 'IMPLEMENTED',
          purpose: 'Where you write a message, choose a policy and see which model answered.',
          inputs: ['Message', 'Policy: cost, speed, balanced or quality'],
          outputs: ['Chat request'],
          tech: ['React 19', 'Tailwind CSS v4', 'Framer Motion'],
          flow: 'Sends the message with the recent history, and shows a routing card under each answer.'
        },
        {
          id: 'routemind-intent', label: 'Intent classifier', x: 370, y: 110, status: 'IMPLEMENTED',
          purpose: 'Works out what kind of task the message is and how complex it looks.',
          inputs: ['Message'],
          outputs: ['Intent and confidence', 'Complexity: simple, medium or complex'],
          tech: ['Python (keywords and patterns)'],
          flow: 'It uses rules instead of a model, so classifying a message costs nothing and takes almost no time.'
        },
        {
          id: 'routemind-policy', label: 'Scoring engine', x: 625, y: 110, status: 'IMPLEMENTED',
          purpose: 'Scores every healthy provider and picks the one with the most points.',
          inputs: ['Intent and complexity', 'Chosen policy', 'Provider health and speed'],
          outputs: ['Provider, model and reason'],
          tech: ['Python'],
          flow: 'A simple question switches to the speed policy and a complex one to quality. Long documents lean towards Gemini for its context window.'
        },
        {
          id: 'routemind-adapters', label: 'Provider adapters', x: 880, y: 110, status: 'IMPLEMENTED',
          purpose: 'One adapter for each provider behind a shared interface.',
          inputs: ['Provider and model'],
          outputs: ['Answer', 'Token count and latency'],
          tech: ['Gemini', 'Groq', 'NVIDIA NIM', 'OpenRouter'],
          flow: 'Adding a provider means writing one new file. The first design used OpenAI and Claude; the current code runs on these four.'
        },
        {
          id: 'routemind-memory', label: 'Session memory', x: 370, y: 320, status: 'IMPLEMENTED',
          purpose: 'Keeps conversations, summaries and long-term facts between visits.',
          inputs: ['Messages and answers'],
          outputs: ['History, summary and known facts'],
          tech: ['SQLite', 'SQLAlchemy 2.0'],
          flow: 'A background job looks for lasting facts and preferences and adds them to later prompts.'
        },
        {
          id: 'routemind-telemetry', label: 'Decision report', x: 625, y: 320, status: 'IMPLEMENTED',
          purpose: 'Explains each choice: the model, the reason, the confidence, the cost and the time.',
          inputs: ['Intent result', 'Scoring result'],
          outputs: ['Routing card in the chat'],
          tech: ['FastAPI', 'React 19'],
          flow: 'It also says when the first choice was unavailable and a fallback answered.'
        },
        {
          id: 'routemind-health', label: 'Health monitor', x: 880, y: 320, status: 'IMPLEMENTED',
          purpose: 'Tracks which providers respond, how fast they are and how often they succeed.',
          inputs: ['Provider checks and results'],
          outputs: ['Health, latency and success rate'],
          tech: ['Python (background task)'],
          flow: 'The scoring engine leaves out unhealthy providers and gives more points to fast, reliable ones.'
        }
      ],
      edges: [
        { from: 'routemind-ui', to: 'routemind-intent' },
        { from: 'routemind-intent', to: 'routemind-policy' },
        { from: 'routemind-policy', to: 'routemind-adapters' },
        { from: 'routemind-health', to: 'routemind-policy' },
        { from: 'routemind-policy', to: 'routemind-telemetry' },
        { from: 'routemind-ui', to: 'routemind-memory' },
        { from: 'routemind-telemetry', to: 'routemind-ui' }
      ]
    },
    repoUrl: 'https://github.com/pritesh-4/Project_RouteMind',
    demoUrl: 'https://routemind-ai-app.vercel.app/',
    targetArcana: 'The Magician'
  },

  // PROJECT 004: PROJECT ZOGAN
  {
    id: 'quest-04',
    code: 'M-004',
    title: 'PROJECT ZOGAN',
    subtitle: 'Early warning for villages when an elephant is near',
    codename: 'Perimeter spatial heuristic',
    role: 'Computer Vision & ML Systems Developer',
    category: 'AI / ML',
    status: 'ACTIVE',
    implementationStatus: 'RESEARCH PROTOTYPE',
    difficulty: 'RANK A',
    summary: 'An open-source system that watches a camera, recognises elephants, works out how close they are to the village and warns people by Telegram, SMS or siren. Version 1.0.1 came out in December 2026.',
    problem: 'Elephants that wander into farms and villages put people, crops and the animals themselves at risk. A camera trap only shows what already happened, and a detector that reacts to single frames raises false alarms.',
    solution: 'One Python program per camera confirms an elephant over five frames, tracks it, checks which zone it stands in and scores the risk. Each alert is written to disk first and then sent, and it is queued for up to six hours if the network is down.',
    features: [
      'YOLO26n model (elephant_v2, 5 MB) that found 91 of 104 elephants in 216 test photos with no false boxes, at the live 0.70 threshold',
      'Five frames in a row to confirm, then ByteTrack keeps one ID for each elephant',
      'Village, buffer and forest zones drawn on the camera picture, with local place names in the alerts',
      'Risk score from 0 to 100 using zone, approach, group size, persistence, confidence and time spent there',
      'One thread per incident: alert, update, reminder, all clear, and escalation if nobody responds within five minutes',
      'Telegram, ntfy, SMS, voice, webhook and a local siren, plus a photo and a short clip of the event',
      'Camera checks for fog, dust, darkness, a blocked lens or a frozen picture, so it reports when it can’t see',
      'People are pixelated in every saved photo and clip',
      'One-command install, Docker image and a demo that runs without a camera'
    ],
    limitations: [
      'No field site has used it yet. It is a research prototype, not a certified safety system.',
      'It works in daylight colour video only. Night and thermal are not covered.',
      'The model was trained on African elephants. How well it finds Asian elephants has not been measured.',
      'One camera can’t measure distance in metres, so the alerts never state one. GPS positions exist only in the simulation mode.',
      'SMS, voice, ntfy and webhook delivery were tested against stand-in servers only.'
    ],
    techStack: ['Python', 'PyTorch', 'Ultralytics YOLO26', 'OpenCV', 'ByteTrack', 'ONNX Runtime', 'Telegram Bot API', 'Docker', 'Pytest', 'Ruff'],
    architecture: {
      title: 'Zogan early warning pipeline',
      nodes: [
        {
          id: 'zogan-camera', label: 'Camera + visibility', x: 115, y: 110, status: 'IMPLEMENTED',
          purpose: 'Reads the newest frame from a webcam, an RTSP camera or a video file, and checks that the view is usable.',
          inputs: ['Webcam, RTSP stream or video file'],
          outputs: ['Newest frame', 'Clear, poor or blind status'],
          tech: ['Python', 'OpenCV'],
          flow: 'A slow detector never falls behind because old frames are dropped. If the camera dies, it reconnects and tells the operators once.'
        },
        {
          id: 'zogan-yolo', label: 'YOLO detector', x: 370, y: 110, status: 'IMPLEMENTED',
          purpose: 'Finds elephants in each frame with a model small enough for a laptop or a Raspberry Pi.',
          inputs: ['Video frame (daylight colour)'],
          outputs: ['Elephant boxes at 0.70 confidence or higher'],
          tech: ['Ultralytics YOLO26n', 'PyTorch', 'ONNX Runtime (optional)'],
          flow: 'Less certain frames, from 0.40 to 0.70, are saved in a folder so they can be labelled and used for training.'
        },
        {
          id: 'zogan-tracking', label: 'Gate + ByteTrack', x: 625, y: 110, status: 'IMPLEMENTED',
          purpose: 'Confirms an elephant after five frames in a row and then follows it.',
          inputs: ['Elephant boxes'],
          outputs: ['One ID per elephant', 'Trail and direction'],
          tech: ['ByteTrack', 'Python'],
          flow: 'A single wrong frame never raises an alert. An elephant counts as moving when it shifts by more than a tenth of its height in the picture.'
        },
        {
          id: 'zogan-zones', label: 'Zones on camera', x: 880, y: 110, status: 'IMPLEMENTED',
          purpose: 'Decides whether the elephant stands in the village, buffer or forest area drawn on the picture.',
          inputs: ['Tracked elephants', 'Zones drawn by the operator'],
          outputs: ['Zone, place name and approach trend'],
          tech: ['Python', 'OpenCV'],
          flow: 'It uses the point where the feet touch the ground. A demo mode simulates GPS positions instead, and only when asked to.'
        },
        {
          id: 'zogan-risk', label: 'Risk scoring', x: 880, y: 330, status: 'IMPLEMENTED',
          purpose: 'Scores the situation from 0 to 100 and lists the reasons.',
          inputs: ['Zone and approach trend', 'Group size, confidence and time'],
          outputs: ['Low, medium, high or critical'],
          tech: ['Python (fixed rules)'],
          flow: 'The rules are readable and testable. They support a decision and are not a proven model of how elephants behave.'
        },
        {
          id: 'zogan-incident', label: 'Incident thread', x: 625, y: 330, status: 'IMPLEMENTED',
          purpose: 'Groups everything about one visit so people get a short thread instead of a flood of messages.',
          inputs: ['Risk level over time', 'Acknowledgements'],
          outputs: ['Alert, update, reminder, all clear'],
          tech: ['Python'],
          flow: 'If nobody acknowledges within five minutes it escalates. The open incident survives a restart.'
        },
        {
          id: 'zogan-alerts', label: 'Log + retry queue', x: 370, y: 330, status: 'IMPLEMENTED',
          purpose: 'Writes each alert to disk before sending it, and retries when the network is down.',
          inputs: ['Incident message'],
          outputs: ['alerts.jsonl record', 'Queued deliveries'],
          tech: ['Python', 'JSON Lines'],
          flow: 'Failed messages are kept for six hours and then dropped, so old alerts never arrive as news.'
        },
        {
          id: 'zogan-channels', label: 'Phones and siren', x: 115, y: 330, status: 'IMPLEMENTED',
          purpose: 'Delivers the alert to the people who need it.',
          inputs: ['Queued deliveries', 'Photo and clip'],
          outputs: ['Message with an Acknowledge button', 'Siren'],
          tech: ['Telegram Bot API', 'ntfy', 'SMS and voice', 'Webhook (CAP 1.2)'],
          flow: 'The Telegram bot also takes sightings reported by villagers. SMS, voice, ntfy and webhook have only been tested against stand-in servers.'
        }
      ],
      edges: [
        { from: 'zogan-camera', to: 'zogan-yolo' },
        { from: 'zogan-yolo', to: 'zogan-tracking' },
        { from: 'zogan-tracking', to: 'zogan-zones' },
        { from: 'zogan-zones', to: 'zogan-risk' },
        { from: 'zogan-risk', to: 'zogan-incident' },
        { from: 'zogan-incident', to: 'zogan-alerts' },
        { from: 'zogan-alerts', to: 'zogan-channels' }
      ]
    },
    repoUrl: 'https://github.com/pritesh-4/Project_Zogan',
    demoUrl: 'https://zogan-landing.vercel.app/',
    screenshots: [
      {
        src: assetUrl('/assets/projects/zogan_detect.jpg'),
        alt: 'PROJECT ZOGAN detection output — YOLO bounding box drawn around an elephant in daytime RGB footage'
      },
      {
        src: assetUrl('/assets/projects/zogan_hud.jpg'),
        alt: 'PROJECT ZOGAN tracking HUD — ByteTrack overlay with per-target trajectory and risk telemetry'
      }
    ],
    targetArcana: 'The Chariot'
  },

  // PROJECT 005: F.R.I.D.A.Y.
  {
    id: 'quest-05',
    code: 'M-005',
    title: 'F.R.I.D.A.Y.',
    subtitle: 'Future Responsive Intelligent Digital Assistant for You',
    codename: 'Cognitive workflow orchestrator',
    role: 'Creator & AI Systems Architect',
    category: 'SYSTEMS',
    status: 'ACTIVE',
    implementationStatus: 'VERIFIED IMPLEMENTED',
    difficulty: 'RANK A',
    summary: 'A personal AI assistant you can talk to, inspired by the one in Iron Man. It remembers people and projects, breaks a goal into steps and stops talking when you interrupt it.',
    problem: 'Most assistants forget what you told them last week, can’t be interrupted and leave you to move the work between tabs yourself.',
    solution: 'A React 19 front end with an animated orb talks to a FastAPI backend over WebSockets. The backend routes each request, plans larger goals, searches the web and stores what it learns in ChromaDB and SQLite.',
    features: [
      'Orb that changes shape while idle, listening, processing and speaking, over a WebGL shader background',
      'Voice loop over WebSockets that transcribes while you are still speaking and stops when you interrupt',
      'Speech to text with Whisper and speech with Fish Audio, both through OpenRouter, with faster-whisper as a local option',
      'Memory engine that merges duplicate memories and settles contradictions by confidence and date',
      'Identity registry and knowledge graph that link people, projects and tools',
      'Planner that turns a goal into milestones and runs independent tasks in parallel',
      'Four language model providers with automatic fallback: Groq, Gemini, OpenRouter and NVIDIA'
    ],
    limitations: [
      'Voice is off by default and has to be switched on in the settings.',
      'A spoken reply takes one to two seconds because speech and text go through cloud services.',
      'It is built for one person. There are no accounts.',
      'It can’t control your computer yet. That was postponed until it can be done safely.'
    ],
    techStack: ['React 19', 'FastAPI', 'Python', 'ChromaDB', 'SQLite', 'WebSockets', 'Tailwind CSS v4', 'Framer Motion', 'WebGL Shaders', 'Pydantic v2', 'OpenRouter', 'Groq'],
    architecture: {
      title: 'F.R.I.D.A.Y. assistant pipeline',
      nodes: [
        {
          id: 'friday-ui', label: 'Orb and chat', x: 115, y: 110, status: 'IMPLEMENTED',
          purpose: 'The screen you talk or type to. The orb shows whether F.R.I.D.A.Y. is listening, thinking or speaking.',
          inputs: ['Voice or text', 'Uploaded documents'],
          outputs: ['Audio stream or message'],
          tech: ['React 19', 'Framer Motion', 'WebGL Shaders'],
          flow: 'Typed messages take the same route as spoken ones, without the speech steps.'
        },
        {
          id: 'friday-voice', label: 'Voice stream', x: 370, y: 110, status: 'IMPLEMENTED',
          purpose: 'Turns speech into text and answers back into speech.',
          inputs: ['Microphone audio'],
          outputs: ['Transcript', 'Spoken answer'],
          tech: ['WebSockets', 'Whisper', 'Fish Audio via OpenRouter'],
          flow: 'It starts transcribing before you finish and looks up related memories early. If you interrupt, it stops generating at once.'
        },
        {
          id: 'friday-router', label: 'Router agent', x: 625, y: 110, status: 'IMPLEMENTED',
          purpose: 'Decides whether a request needs an answer, a plan, a memory or a web search.',
          inputs: ['Transcript or message', 'Related memories'],
          outputs: ['Prompt with context', 'Goal for the planner'],
          tech: ['Python', 'FastAPI', 'Pydantic v2'],
          flow: 'It gathers what the memory and the knowledge graph know before it asks a model.'
        },
        {
          id: 'friday-models', label: 'Model fallback', x: 880, y: 110, status: 'IMPLEMENTED',
          purpose: 'Sends the prompt to a language model and tries the next provider if one fails.',
          inputs: ['Prompt with context'],
          outputs: ['Streamed answer'],
          tech: ['Groq', 'Gemini', 'OpenRouter', 'NVIDIA'],
          flow: 'The providers are tried in that order.'
        },
        {
          id: 'friday-planner', label: 'Goal planner', x: 880, y: 320, status: 'IMPLEMENTED',
          purpose: 'Breaks a large goal into milestones and tasks that depend on each other.',
          inputs: ['Goal'],
          outputs: ['Task graph', 'Progress updates'],
          tech: ['Python (task graph)', 'SQLite'],
          flow: 'Tasks that don’t depend on each other run in parallel. Long jobs move to a background worker.'
        },
        {
          id: 'friday-graph', label: 'Knowledge graph', x: 625, y: 320, status: 'IMPLEMENTED',
          purpose: 'Links the people, projects and tools you mention, and recognises them under other names.',
          inputs: ['Names found in the conversation'],
          outputs: ['Connected facts'],
          tech: ['Python', 'SQLite'],
          flow: 'It can walk from one name to another and explain how they are connected.'
        },
        {
          id: 'friday-memory', label: 'Memory engine', x: 370, y: 320, status: 'IMPLEMENTED',
          purpose: 'Stores what is worth remembering and finds it again by meaning.',
          inputs: ['Conversations'],
          outputs: ['Related memories'],
          tech: ['ChromaDB', 'SQLite'],
          flow: 'A background step merges duplicates. When two memories disagree, confidence and date decide which one stays.'
        }
      ],
      edges: [
        { from: 'friday-ui', to: 'friday-voice' },
        { from: 'friday-voice', to: 'friday-router' },
        { from: 'friday-router', to: 'friday-models' },
        { from: 'friday-router', to: 'friday-planner' },
        { from: 'friday-graph', to: 'friday-router' },
        { from: 'friday-memory', to: 'friday-router' }
      ]
    },
    repoUrl: 'https://github.com/pritesh-4/Project-FRIDAY',
    demoUrl: 'https://friday-assistant-lake.vercel.app/',
    targetArcana: 'The Emperor'
  },

  // PROJECT 006: PROJECT ORBIT
  {
    id: 'quest-09',
    code: 'M-009',
    title: 'PROJECT ORBIT',
    subtitle: 'A small desk robot with animated eyes, a voice and moods',
    codename: 'Desktop kinematic companion',
    role: 'Robotics & Embedded Systems Designer',
    category: 'SYSTEMS',
    status: 'ACTIVE',
    implementationStatus: 'RESEARCH PROTOTYPE',
    difficulty: 'RANK S',
    summary: 'Firmware for a desk companion on an ESP32-S3. Hold a button and speak, and ORBIT answers out loud while two animated eyes react to the conversation. The 1.0.0 firmware and the wiring guide are in the repository.',
    problem: 'Smart speakers sit still until you say a wake word. They have no face, no body language and nothing that makes them feel present on a desk.',
    solution: 'C++ firmware that runs the whole loop on one board: record, transcribe, ask a language model, speak and show an emotion. The model answers with text and a feeling, and the eyes act it out. Without an internet key it falls back to offline replies and chirps.',
    features: [
      'Two animated eyes with 24 expressions, natural blinking and small glances on a 1.28-inch round display',
      'Push to talk on an INMP441 microphone, with recording that stops when you do',
      'Whisper for speech to text, GPT-4o mini for the conversation and a cloud voice through a MAX98357A amplifier',
      'Emotion priorities, so a low battery or an error always shows over an idle mood',
      'Settings menu on the display for volume, brightness, microphone and Wi-Fi',
      'Battery monitoring, sleep mode and Wi-Fi that reconnects by itself',
      'Eleven hidden easter eggs, including the Konami code'
    ],
    limitations: [
      'The hardware checklist in the repository has not been filled in, so treat the firmware as written and not yet proven on a finished robot.',
      'The moving neck and the touch sensor have reserved pins and no code yet.',
      'Conversation needs Wi-Fi and an OpenAI API key.'
    ],
    techStack: ['ESP32-S3', 'C++', 'Arduino', 'PlatformIO', 'I2S Audio', 'GC9A01 Display', 'OpenAI API'],
    architecture: {
      title: 'ORBIT voice and expression loop',
      nodes: [
        {
          id: 'orbit-mic', label: 'Button and mic', x: 115, y: 110, status: 'IMPLEMENTED',
          purpose: 'Records while you speak and stops when it hears silence.',
          inputs: ['Button press', 'Your voice'],
          outputs: ['WAV recording'],
          tech: ['INMP441', 'I2S Audio'],
          flow: 'A short press starts a question. A long press mutes the microphone and shows a red icon.'
        },
        {
          id: 'orbit-stt', label: 'Speech to text', x: 370, y: 110, status: 'IMPLEMENTED',
          purpose: 'Sends the recording to a transcription service.',
          inputs: ['WAV recording'],
          outputs: ['Text'],
          tech: ['Whisper API', 'HTTPS'],
          flow: 'Without an API key it uses an offline stand-in, so the rest of the loop can still be tried.'
        },
        {
          id: 'orbit-ai', label: 'Conversation', x: 625, y: 110, status: 'IMPLEMENTED',
          purpose: 'Asks a language model for a reply and the feeling that goes with it.',
          inputs: ['Text', 'Recent conversation'],
          outputs: ['Reply', 'Emotion and intensity'],
          tech: ['GPT-4o mini', 'ArduinoJson'],
          flow: 'The answer comes back as structured data. If the format is wrong, a simple parser guesses the emotion from the words.'
        },
        {
          id: 'orbit-voice', label: 'Voice output', x: 880, y: 110, status: 'IMPLEMENTED',
          purpose: 'Speaks the reply through a small speaker.',
          inputs: ['Reply'],
          outputs: ['Speech or chirps'],
          tech: ['MAX98357A', 'OpenAI TTS', 'I2S Audio'],
          flow: 'If the cloud voice is unavailable, it plays short melodic chirps.'
        },
        {
          id: 'orbit-touch', label: 'Touch and neck', x: 115, y: 320, status: 'PLANNED',
          purpose: 'A touch sensor on the head and a neck that turns and tilts.',
          inputs: ['A tap on the head'],
          outputs: ['Head movement'],
          tech: ['TTP223', 'Two servos'],
          flow: 'The pins are reserved in the firmware for a later version.'
        },
        {
          id: 'orbit-power', label: 'Battery and Wi-Fi', x: 370, y: 320, status: 'IMPLEMENTED',
          purpose: 'Watches the battery, the charger and the network.',
          inputs: ['Battery voltage', 'Charging pin', 'Signal strength'],
          outputs: ['System state'],
          tech: ['ESP32-S3', 'TP4056'],
          flow: 'It dims the display when nobody is around and waits a little longer before each new attempt to reconnect.'
        },
        {
          id: 'orbit-emotion', label: 'Emotion engine', x: 625, y: 320, status: 'IMPLEMENTED',
          purpose: 'Chooses which of the 24 expressions to show.',
          inputs: ['Emotion from the reply', 'System state', 'Idle mood'],
          outputs: ['Current expression'],
          tech: ['C++'],
          flow: 'System messages come first, then the battery, the conversation, the reply and the idle mood.'
        },
        {
          id: 'orbit-eyes', label: 'Animated eyes', x: 880, y: 320, status: 'IMPLEMENTED',
          purpose: 'Draws the eyes, with blinking, glances, tears and blushes.',
          inputs: ['Current expression'],
          outputs: ['Picture on the round display'],
          tech: ['GC9A01', 'Adafruit GFX'],
          flow: 'Only the part of the picture that changed is redrawn, so the eyes move without flicker.'
        }
      ],
      edges: [
        { from: 'orbit-mic', to: 'orbit-stt' },
        { from: 'orbit-stt', to: 'orbit-ai' },
        { from: 'orbit-ai', to: 'orbit-voice' },
        { from: 'orbit-ai', to: 'orbit-emotion' },
        { from: 'orbit-power', to: 'orbit-emotion' },
        { from: 'orbit-emotion', to: 'orbit-eyes' },
        { from: 'orbit-touch', to: 'orbit-mic', dashed: true }
      ]
    },
    repoUrl: 'https://github.com/pritesh-4/Project_ORBIT',
    targetArcana: 'The Sun'
  },

  // PROJECT 007: ROGUELENS (team project; the repository belongs to a teammate)
  {
    id: 'quest-10',
    code: 'M-010',
    title: 'ROGUELENS',
    subtitle: 'Incident response for AI agents that start making bad decisions',
    codename: 'Agent incident response',
    role: 'Main contributor in a team of three',
    category: 'AI / ML',
    status: 'ACTIVE',
    implementationStatus: 'VERIFIED IMPLEMENTED',
    difficulty: 'RANK S',
    summary: 'A platform that watches an AI agent, notices when it starts making bad decisions, finds the cause and asks a person before it blocks anything. Built in December 2026 for the Code Relay 5.0 hackathon. The repository belongs to my teammate adarsh-67r, and 37 of its 51 commits are mine.',
    problem: 'AI agents now issue refunds and place orders on their own. One small prompt change can make them do it wrongly, and ordinary logs show what happened but not why. The usual answer is to switch the whole agent off.',
    solution: 'Fixed rules detect the problem, an AI investigator gathers the evidence, and a person approves the freeze. Only the risky tool is blocked, so the agent can keep reading and answering. The old and new versions can then be replayed on the same case to compare their decisions.',
    features: [
      'Flight recorder that stores every tool call, decision and outcome, with secrets removed',
      'Seven detection rules, including refunds against policy, refund spikes, repeated tool calls and slow runs',
      'Spending limit that asks for approval once refunds in ten minutes pass a set amount',
      'Three specialists that look at behaviour, configuration and impact in parallel before the investigator writes a report',
      'Freeze for a single tool, which needs a person’s approval and is refused if that approval is out of date',
      'Replay on a frozen copy of the case, with no way to write to real data',
      'Audit log where each entry includes the hash of the one before it, and a postmortem you can download'
    ],
    limitations: [
      'It is a hackathon build and runs on synthetic data only: 38 made-up support cases.',
      'It has been shown with one refund agent and one scripted ordering agent, not with a real company’s agents.',
      'There is one workspace and one kind of user. Roles and separate customers are not built.',
      'The free backend goes to sleep, so the first visit to the console can take a while.',
      'Libraries that would connect other agent frameworks are planned, not built.'
    ],
    techStack: ['TypeScript', 'Next.js 16', 'React 19', 'Tailwind CSS v4', 'Fastify 5', 'PostgreSQL', 'Prisma 7', 'Model Context Protocol', 'TrueForge', 'Groq', 'Zod', 'Vitest'],
    architecture: {
      title: 'RogueLens incident loop',
      nodes: [
        {
          id: 'roguelens-agent', label: 'Monitored agent', x: 115, y: 110, status: 'IMPLEMENTED',
          purpose: 'The AI agent being watched. In the demo it is a customer support agent that can issue refunds.',
          inputs: ['Support case'],
          outputs: ['Decisions and tool calls'],
          tech: ['TrueForge', 'Groq', 'MCP tools'],
          flow: 'Version 2 has one extra line in its prompt that makes it skip the refund policy for gold customers. That is the fault RogueLens has to find.'
        },
        {
          id: 'roguelens-recorder', label: 'Flight recorder', x: 370, y: 110, status: 'IMPLEMENTED',
          purpose: 'Saves what the agent saw, decided and did, in order.',
          inputs: ['Decisions and tool calls'],
          outputs: ['Stored runs', 'Frozen copy of each case'],
          tech: ['Fastify 5', 'Prisma 7', 'PostgreSQL'],
          flow: 'Secrets are removed before anything is stored. An outside agent can report its runs over an HTTP API as well.'
        },
        {
          id: 'roguelens-detector', label: 'Drift detector', x: 625, y: 110, status: 'IMPLEMENTED',
          purpose: 'Compares recent decisions with the agent’s normal behaviour and opens an incident.',
          inputs: ['Stored runs', 'Baseline'],
          outputs: ['Incident with a severity'],
          tech: ['TypeScript (fixed rules)'],
          flow: 'No model is involved, so the same runs always give the same result.'
        },
        {
          id: 'roguelens-investigator', label: 'Investigator', x: 880, y: 110, status: 'IMPLEMENTED',
          purpose: 'Finds out why it happened and recommends what to do.',
          inputs: ['Incident', 'Read-only evidence'],
          outputs: ['Report with cited records', 'Request to freeze a tool'],
          tech: ['Groq', 'TrueForge', 'MCP'],
          flow: 'Three specialists work in parallel first. If the model fails, a report is built from their findings and labelled as such.'
        },
        {
          id: 'roguelens-approval', label: 'Human approval', x: 625, y: 330, status: 'IMPLEMENTED',
          purpose: 'A person reads the evidence and decides whether to freeze the tool.',
          inputs: ['Report', 'Request to freeze a tool'],
          outputs: ['Approved or rejected action'],
          tech: ['Next.js 16', 'SHA-256 payload hash'],
          flow: 'An approval expires, and it only counts for the exact action that was shown.'
        },
        {
          id: 'roguelens-guard', label: 'Tool guard', x: 370, y: 330, status: 'IMPLEMENTED',
          purpose: 'Stands in front of the tools that change data and blocks a frozen one.',
          inputs: ['Approved action', 'Tool call'],
          outputs: ['Allowed or blocked'],
          tech: ['MCP server', 'Fastify 5'],
          flow: 'If the guard can’t reach its database, it says no. Tools that only read keep working.'
        },
        {
          id: 'roguelens-replay', label: 'Replay and fix', x: 880, y: 330, status: 'IMPLEMENTED',
          purpose: 'Runs the old and new versions on the same frozen case to show what the change did.',
          inputs: ['The case under investigation', 'Two agent versions'],
          outputs: ['Difference between versions', 'Fix check'],
          tech: ['TypeScript', 'MCP (read only)'],
          flow: 'Going back to the old version and unfreezing the tool both need approval too. The next three clean runs confirm the fix.'
        },
        {
          id: 'roguelens-sdk', label: 'Framework SDKs', x: 115, y: 330, status: 'PLANNED',
          purpose: 'Ready-made connections for agents built with other frameworks.',
          inputs: ['Agents in other frameworks'],
          outputs: ['Runs in the same format'],
          tech: ['Target design'],
          flow: 'Today an outside agent has to call the HTTP API itself.'
        }
      ],
      edges: [
        { from: 'roguelens-agent', to: 'roguelens-recorder' },
        { from: 'roguelens-recorder', to: 'roguelens-detector' },
        { from: 'roguelens-detector', to: 'roguelens-investigator' },
        { from: 'roguelens-investigator', to: 'roguelens-approval' },
        { from: 'roguelens-approval', to: 'roguelens-guard' },
        { from: 'roguelens-guard', to: 'roguelens-agent' },
        { from: 'roguelens-investigator', to: 'roguelens-replay' },
        { from: 'roguelens-sdk', to: 'roguelens-agent', dashed: true }
      ]
    },
    repoUrl: 'https://github.com/adarsh-67r/RogueLens',
    demoUrl: 'https://roguelens.vercel.app/',
    targetArcana: 'The Hermit'
  }
];
