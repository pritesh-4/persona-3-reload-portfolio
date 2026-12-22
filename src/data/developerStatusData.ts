/**
 * Centralized Developer Status Configuration
 *
 * Truth & Integrity:
 * Explicit, manually maintained status information representing current
 * engineering activities, learning pursuits, and verified availability.
 * Never presented as fabricated dynamic telemetry.
 */

export interface DeveloperStatus {
  currentlyExploring: string[];
  currentlyBuilding: {
    project: string;
    description: string;
    missionId: string;
  };
  technicalFocus: string[];
  availability: {
    status: 'AVAILABLE' | 'LIMITED' | 'UNAVAILABLE';
    label: string;
    period: string;
    notes: string;
  };
  lastUpdated: string;
  verifiedSource: string;
}

export const DEVELOPER_STATUS: DeveloperStatus = {
  currentlyExploring: [
    'Computational radio astronomy and celestial radio-signal analysis (Project AETHON)',
    'Unsupervised anomaly detection on spectrotemporal radio telemetry',
    'Citizen-science asteroid search campaigns (NASA-affiliated IASC programme)',
    'Distributed systems architecture and deterministic state routing'
  ],
  currentlyBuilding: {
    project: 'Project Zogan',
    description: 'Early warning for villages near elephants. Version 1.0.1 came out on 22 December 2026. The next step is a field partner and footage of Asian elephants to test on.',
    missionId: 'quest-04'
  },
  technicalFocus: [
    'FastAPI & Asynchronous Python Services',
    'Computer Vision & Object Tracking (YOLO26, ByteTrack)',
    'Intelligent Model Routing & Heuristic LLM Orchestration (RouteMind)',
    'React 19 & High-Performance UI Architecture',
    'Real-Time WebSockets & Telemetry Pipelines'
  ],
  availability: {
    status: 'AVAILABLE',
    label: 'Summer 2027 internships and research',
    period: 'Summer 2027',
    notes: 'Open to software engineering internships, AI/ML engineering roles, and academic research collaborations.'
  },
  lastUpdated: 'December 2026',
  verifiedSource: 'Manually verified personnel record'
};

