import { useState, useCallback, useMemo, type CSSProperties, type FC } from 'react';
import { useSearchParams } from 'react-router-dom';
import { InternalPageLayout } from '../components/layout/InternalPageLayout';
import { ArchiveIcon } from '../components/shared/ArchiveIcons';
import { PlateTabs, type PlateTab } from '../components/shared/PlateTabs';
import { SlashPanel } from '../components/shared/SlashPanel';
import {
  PROJECTS_DATA,
  type ProjectMission,
  getImplementationBadge,
} from '../data/projectsData';
import { ArchitectureExplorer } from '../components/quest/ArchitectureExplorer';
import { CaptureLightbox } from '../components/quest/CaptureLightbox';
import { useAudioContext } from '../hooks/useAudioContext';
import '../styles/pages/quest.css';

const CATEGORIES: readonly PlateTab<string>[] = [
  { id: 'ALL', label: 'ALL MISSIONS' },
  { id: 'AI / ML', label: 'AI & HEURISTICS' },
  { id: 'SYSTEMS', label: 'SYSTEMS & AGENTS' },
];

/** Short category tag shown on archive entries. */
const CATEGORY_TAG: Record<ProjectMission['category'], string> = {
  'AI / ML': 'AI/ML',
  'SYSTEMS': 'SYSTEMS',
};

/**
 * Per-mission visual identity. Every dossier gets its own accent and a
 * technical motif strip that reflects the project's actual subject matter.
 * Pure CSS compositions — never presented as product screenshots.
 */
const DOSSIER_THEMES: Record<string, { motifClass: string; motifLabel: string }> = {
  'quest-01': { motifClass: 'theme-salvus', motifLabel: 'GEOSPATIAL OPERATIONS GRID' },
  'quest-02': { motifClass: 'theme-aethon', motifLabel: 'RADIO SPECTROGRAM FIELD' },
  'quest-03': { motifClass: 'theme-routemind', motifLabel: 'MODEL ROUTING PIPELINE' },
  'quest-04': { motifClass: 'theme-zogan', motifLabel: 'DETECTION BOX OVERLAY' },
  'quest-05': { motifClass: 'theme-friday', motifLabel: 'COGNITIVE ORB RESONANCE' },
  'quest-08': { motifClass: 'theme-holytrial', motifLabel: 'CASE FILE REGISTRY' },
  'quest-09': { motifClass: 'theme-orbit', motifLabel: 'DEVICE SCHEMATIC BLUEPRINT' },
};

type DossierTab = 'brief' | 'architecture' | 'build' | 'evidence' | 'limits';

const statusBadgeClass = (status: ProjectMission['implementationStatus']) =>
  getImplementationBadge(status).questClass;

interface QuestPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

export const QuestPage: FC<QuestPageProps> = ({ onNavigate, onBackToMenu }) => {
  const { playSfx } = useAudioContext();
  const [searchParams] = useSearchParams();
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [dossierTab, setDossierTab] = useState<DossierTab>('brief');
  // Deep-link support: /projects?mission=quest-02 or /projects?id=salvus
  const missionParam = searchParams.get('mission') || searchParams.get('id');

  const [selectedMission, setSelectedMission] = useState<ProjectMission>(() => {
    if (missionParam) {
      const match = PROJECTS_DATA.find(
        m =>
          m.id.toLowerCase() === missionParam.toLowerCase() ||
          m.code.toLowerCase() === missionParam.toLowerCase() ||
          m.title.toLowerCase() === missionParam.toLowerCase()
      );
      if (match) return match;
    }
    return PROJECTS_DATA[0];
  });

  const [prevParam, setPrevParam] = useState(missionParam);
  if (missionParam !== prevParam) {
    setPrevParam(missionParam);
    if (missionParam) {
      const target = PROJECTS_DATA.find(
        m =>
          m.id.toLowerCase() === missionParam.toLowerCase() ||
          m.code.toLowerCase() === missionParam.toLowerCase() ||
          m.title.toLowerCase() === missionParam.toLowerCase()
      );
      if (target) {
        setSelectedMission(target);
        if (selectedCat !== 'ALL' && target.category !== selectedCat) {
          setSelectedCat('ALL');
        }
      }
    }
  }

  const filteredMissions = useMemo(() => {
    if (selectedCat === 'ALL') return PROJECTS_DATA;
    return PROJECTS_DATA.filter(m => m.category === selectedCat);
  }, [selectedCat]);

  const handleSelectMission = useCallback(
    (mission: ProjectMission) => {
      if (selectedMission.id === mission.id) return;
      playSfx('select');
      setSelectedMission(mission);
      setDossierTab('brief');
      setLightboxIndex(null);
    },
    [selectedMission.id, playSfx]
  );

  const handleSelectCategory = useCallback(
    (catId: string) => {
      setSelectedCat(catId);
      // The dossier must never show a mission hidden by the active filter
      const nextPool =
        catId === 'ALL'
          ? PROJECTS_DATA
          : PROJECTS_DATA.filter(m => m.category === catId);
      if (!nextPool.some(m => m.id === selectedMission.id)) {
        setSelectedMission(nextPool[0]);
        setDossierTab('brief');
        setLightboxIndex(null);
      }
    },
    [selectedMission.id]
  );

  const theme = DOSSIER_THEMES[selectedMission.id];
  const captures = selectedMission.screenshots ?? [];

  // Chapters exist only when the mission has something to put in them
  const chapters: PlateTab<DossierTab>[] = [
    { id: 'brief', label: 'BRIEF' },
    ...(selectedMission.architecture ? [{ id: 'architecture', label: 'ARCHITECTURE' } as const] : []),
    { id: 'build', label: 'IMPLEMENTATION' },
    ...(captures.length > 0 ? [{ id: 'evidence', label: 'EVIDENCE' } as const] : []),
    ...(selectedMission.limitations.length > 0 ? [{ id: 'limits', label: 'LIMITATIONS' } as const] : []),
  ];
  // A deep link can swap the mission under an open chapter it does not have
  const chapter = chapters.some((c) => c.id === dossierTab) ? dossierTab : 'brief';

  return (
    <InternalPageLayout
      title="QUEST"
      sublabel="PROJECT ARCHIVE & MISSION DOSSIERS"
      sectionId="005"
      characterId="shinjiro"
      currentRoute="/projects"
      onNavigate={onNavigate}
      onBackToMenu={onBackToMenu}
    >
      <div className="p3r-quest-screen">
        <div className="p3r-quest-toolbar">
          <PlateTabs
            idBase="quest"
            label="Mission Categories"
            items={CATEGORIES}
            value={selectedCat}
            onChange={handleSelectCategory}
          />
          <span className="p3r-quest-count">
            <b>{filteredMissions.length} / {PROJECTS_DATA.length}</b> MISSIONS
          </span>
        </div>

        <div
          className="p3r-quest-grid"
          id="quest-panel"
          role="tabpanel"
          aria-labelledby={`quest-tab-${selectedCat}`}
        >
          <div className="p3r-mission-list" role="listbox" aria-label="Missions Archive">
            {filteredMissions.map((m, dealIndex) => (
              <div
                key={m.id}
                style={{ '--deal-i': dealIndex } as CSSProperties}
                role="option"
                aria-selected={selectedMission.id === m.id}
                tabIndex={0}
                className={`p3r-mission-card ${selectedMission.id === m.id ? 'selected' : ''}`}
                onClick={() => handleSelectMission(m)}
                onMouseEnter={() => playSfx('hover')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectMission(m);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    (e.currentTarget.nextElementSibling as HTMLElement | null)?.focus();
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    (e.currentTarget.previousElementSibling as HTMLElement | null)?.focus();
                  }
                }}
              >
                <span className="p3r-mission-code">{m.code}</span>
                <span className="p3r-mission-title">{m.title}</span>
                <span className="p3r-mission-meta">
                  {CATEGORY_TAG[m.category]}
                  <b>{m.difficulty}</b>
                </span>
                <span className={`p3r-mission-status-badge ${statusBadgeClass(m.implementationStatus)}`}>
                  {m.implementationStatus}
                </span>
              </div>
            ))}
          </div>

          <article key={selectedMission.id} className="p3r-panel p3r-dossier" aria-live="polite">
            <header className={`p3r-dossier-hero ${theme.motifClass}`}>
              <span className="p3r-dossier-motif" aria-hidden="true" />
              <span className="p3r-ghost" aria-hidden="true">{selectedMission.code.replace('M-', '')}</span>
              <p className="p3r-dossier-motif-label">{theme.motifLabel}</p>
              <h2 className="p3r-dossier-title">{selectedMission.title}</h2>
              <p className="p3r-dossier-subtitle">{selectedMission.subtitle}</p>
              <div className="p3r-dossier-status-row">
                <span className={`p3r-mission-status-badge ${statusBadgeClass(selectedMission.implementationStatus)}`}>
                  {selectedMission.implementationStatus}
                </span>
                <span className="p3r-dossier-codename">{selectedMission.codename}</span>
              </div>
              <div className="p3r-acts">
                <a
                  href={selectedMission.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p3r-act"
                  onMouseEnter={() => playSfx('hover')}
                >
                  <span>
                    SOURCE REPOSITORY
                    <ArchiveIcon name="arrow-up-right" size={16} />
                  </span>
                </a>
                {selectedMission.demoUrl && (
                  <a
                    href={selectedMission.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p3r-act p3r-act--red"
                    onMouseEnter={() => playSfx('hover')}
                  >
                    <span>
                      LIVE DEPLOYMENT
                      <ArchiveIcon name="arrow-up-right" size={16} />
                    </span>
                  </a>
                )}
              </div>
            </header>

            <PlateTabs
              idBase="dossier"
              label="Dossier chapters"
              items={chapters}
              value={chapter}
              onChange={setDossierTab}
            />

            <SlashPanel idBase="dossier" active={chapter} className="p3r-dossier-body">
              {chapter === 'brief' && (
                <div className="p3r-stack p3r-cascade">
                  <p className="p3r-dossier-brief">{selectedMission.summary}</p>
                  <dl className="p3r-facts">
                    <div className="p3r-fact"><dt>MISSION CODE</dt><dd>{selectedMission.code}</dd></div>
                    <div className="p3r-fact"><dt>CATEGORY</dt><dd>{CATEGORY_TAG[selectedMission.category]}</dd></div>
                    <div className="p3r-fact"><dt>DIFFICULTY</dt><dd>{selectedMission.difficulty}</dd></div>
                    <div className="p3r-fact"><dt>ARCANA</dt><dd>{selectedMission.targetArcana}</dd></div>
                    <div className="p3r-fact p3r-fact--wide"><dt>ROLE</dt><dd>{selectedMission.role}</dd></div>
                  </dl>
                  <div className="p3r-dossier-pair">
                    <div className="p3r-block">
                      <h3 className="p3r-subhead">THE PROBLEM</h3>
                      <p className="p3r-prose">{selectedMission.problem}</p>
                    </div>
                    <div className="p3r-block">
                      <h3 className="p3r-subhead">THE APPROACH</h3>
                      <p className="p3r-prose">{selectedMission.solution}</p>
                    </div>
                  </div>
                </div>
              )}

              {chapter === 'architecture' && selectedMission.architecture && (
                <ArchitectureExplorer
                  diagram={selectedMission.architecture}
                  systemName={selectedMission.title}
                />
              )}

              {chapter === 'build' && (
                <div className="p3r-stack p3r-cascade">
                  <ul className="p3r-ticks">
                    {selectedMission.features.map((feat) => (
                      <li key={feat}>{feat}</li>
                    ))}
                  </ul>
                  <div className="p3r-block">
                    <h3 className="p3r-subhead">TECHNOLOGY SPECS</h3>
                    <ul className="p3r-chips">
                      {selectedMission.techStack.map((tech) => (
                        <li key={tech} className="p3r-chip"><span>{tech}</span></li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {chapter === 'evidence' && (
                <div className="p3r-dossier-gallery p3r-cascade">
                  {captures.map((capture, idx) => (
                    <button
                      key={capture.src}
                      type="button"
                      className="p3r-capture"
                      aria-label={`Inspect capture: ${capture.alt}`}
                      onMouseEnter={() => playSfx('hover')}
                      onClick={() => {
                        playSfx('select');
                        setLightboxIndex(idx);
                      }}
                    >
                      <img src={capture.src} alt={capture.alt} loading="lazy" decoding="async" />
                      <span className="p3r-capture-hint" aria-hidden="true">
                        <ArchiveIcon name="inspect" size={16} />
                        INSPECT
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {chapter === 'limits' && (
                <div className="p3r-stack p3r-cascade">
                  <h3 className="p3r-subhead">LIMITATIONS &amp; CURRENT BOUNDARIES</h3>
                  <ul className="p3r-ticks p3r-ticks--red">
                    {selectedMission.limitations.map((lim) => (
                      <li key={lim}>{lim}</li>
                    ))}
                  </ul>
                </div>
              )}
            </SlashPanel>
          </article>
        </div>

        {/* Capture inspection overlay (QUEST dossiers with real screenshots) */}
        <CaptureLightbox
          captures={captures}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      </div>
    </InternalPageLayout>
  );
};
