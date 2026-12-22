import { useState, useCallback, useEffect, type FC } from 'react';
import { InternalPageLayout } from '../components/layout/InternalPageLayout';
import { PlateTabs, type PlateTab } from '../components/shared/PlateTabs';
import { SlashPanel } from '../components/shared/SlashPanel';
import { StagePortrait } from '../components/shared/StagePortrait';
import { pagePortal } from '../components/shared/pagePortal';
import { ArchiveIcon } from '../components/shared/ArchiveIcons';
import { PROGRESSION_TIMELINE, type ProgressionMilestone } from '../data/experienceData';
import { PROJECTS_DATA, type ProjectMission, getImplementationBadge } from '../data/projectsData';
import { useAudioContext } from '../hooks/useAudioContext';
import { useFocusTrap } from '../hooks/useFocusTrap';
import '../styles/pages/equip.css';

interface EquipPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

/** Everything on the timeline except the degree, which has its own plate. */
const PROJECT_RECORDS: ProgressionMilestone[] = PROGRESSION_TIMELINE.filter(
  (m) => m.category !== 'EDUCATION'
);

const RECORD_TABS: PlateTab<string>[] = PROJECT_RECORDS.map((m) => ({
  id: m.id,
  label: PROJECTS_DATA.find((p) => p.id === m.projectId)?.title ?? m.organization,
  sub: `${m.period} · ${m.role}`,
}));

export const EquipPage: FC<EquipPageProps> = ({ onNavigate, onBackToMenu }) => {
  const { playSfx } = useAudioContext();

  // Modal dialog states
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  const projectModalRef = useFocusTrap<HTMLDivElement>(Boolean(activeProjectId));

  // Resolved active project record
  const activeProject: ProjectMission | undefined = activeProjectId
    ? PROJECTS_DATA.find((p) => p.id === activeProjectId)
    : undefined;

  const [recordId, setRecordId] = useState(PROJECT_RECORDS[0].id);
  const recordIndex = PROJECT_RECORDS.findIndex((m) => m.id === recordId);
  const record = PROJECT_RECORDS[recordIndex];

  // Project Dossier Handlers
  const handleOpenProjectDossier = useCallback(
    (projId: string) => {
      playSfx('confirm');
      setActiveProjectId(projId);
    },
    [playSfx]
  );

  const handleCloseProjectDossier = useCallback(() => {
    playSfx('back');
    setActiveProjectId(null);
  }, [playSfx]);

  // Lock background scroll when project dossier modal is active
  useEffect(() => {
    if (activeProjectId) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [activeProjectId]);

  // Escape key handling for Project Dossier modal
  useEffect(() => {
    if (!activeProjectId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleCloseProjectDossier();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [activeProjectId, handleCloseProjectDossier]);

  return (
    <InternalPageLayout
      title="EQUIP"
      sublabel="EDUCATION & DEVELOPMENT PROGRESSION"
      sectionId="003"
      characterId="akihiko"
      currentRoute="/resume"
      onNavigate={onNavigate}
      onBackToMenu={onBackToMenu}
    >
      <div className="p3r-equip-screen">
        <header className="p3r-eq-hero">
          <div className="p3r-eq-degree">
            <h2 className="p3r-eq-title">MINING ENGINEERING</h2>
            <div className="p3r-chips">
              <span className="p3r-chip p3r-chip--red"><span>CURRENTLY ENROLLED</span></span>
              <span className="p3r-chip p3r-chip--snow"><span>SECOND-YEAR UNDERGRADUATE</span></span>
            </div>
            <p className="p3r-eq-institution">
              National Institute of Technology, Rourkela (NIT Rourkela)
              <span>Rourkela, Odisha, India</span>
            </p>
            <p className="p3r-prose">
              Pursuing undergraduate studies at NIT Rourkela, bridging fundamental physical engineering
              rigour with independent systems architecture, machine learning research, and full-stack software development.
            </p>
            <div className="p3r-acts p3r-eq-resume">
              <a
                href="https://drive.google.com/file/d/1GmxHQImCLP-AZtlD72_Ex-XqxM6zu1T3/view?usp=drive_link"
                target="_blank"
                rel="noopener noreferrer"
                className="p3r-act"
                onClick={() => playSfx('confirm')}
                onMouseEnter={() => playSfx('hover')}
                aria-label="RESUME (opens Google Drive document in new tab)"
              >
                <span>
                  RESUME
                  <ArchiveIcon name="arrow-up-right" size={16} />
                </span>
              </a>
              <span className="p3r-eq-note">Official resume document</span>
            </div>
          </div>

          <StagePortrait
            characterId="shinjiro"
            alt="Shinjiro Aragaki — Progression Archetype"
            label="Progression Personnel Record"
            caption={['EQUIP LOADOUT', 'HIEROPHANT 005']}
          />
        </header>

        <section className="p3r-eq-journey" aria-labelledby="journey-heading">
          <div className="p3r-eq-journey-head">
            <h2 id="journey-heading" className="p3r-display">
              PROJECT EXPERIENCE &amp; ENGINEERING JOURNEY
            </h2>
            <span className="p3r-chip"><span>{PROJECT_RECORDS.length} CHRONICLES RECORDED</span></span>
          </div>

          <div className="p3r-split">
            <PlateTabs
              idBase="equip"
              label="Project records"
              items={RECORD_TABS}
              value={recordId}
              onChange={setRecordId}
              layout="stack"
            />

            <SlashPanel idBase="equip" active={recordId}>
              <article className="p3r-panel">
                <span className="p3r-ghost" aria-hidden="true">
                  {String(recordIndex + 1).padStart(2, '0')}
                </span>
                <div className="p3r-stack p3r-cascade">
                  <h3 className="p3r-display">{record.organization}</h3>
                  <div className="p3r-chips">
                    <span className="p3r-chip p3r-chip--snow"><span>{record.role}</span></span>
                    <span className="p3r-chip"><span>{record.period}</span></span>
                    <span className="p3r-chip"><span>{record.location}</span></span>
                  </div>
                  <p className="p3r-prose">{record.summary}</p>
                  <div className="p3r-block">
                    <h4 className="p3r-subhead">KEY CONTRIBUTIONS &amp; ARCHITECTURAL IMPACT</h4>
                    <ul className="p3r-ticks">
                      {record.achievements.map((ach) => (
                        <li key={ach}>{ach}</li>
                      ))}
                    </ul>
                  </div>
                  <ul className="p3r-chips" aria-label="Technologies used">
                    {record.skills.map((skill) => (
                      <li key={skill} className="p3r-chip"><span>{skill}</span></li>
                    ))}
                  </ul>
                  {record.projectId && (
                    <div className="p3r-acts">
                      <button
                        type="button"
                        className="p3r-act"
                        onClick={() => handleOpenProjectDossier(record.projectId!)}
                        onMouseEnter={() => playSfx('hover')}
                        aria-label={`Explore project: technical dossier for ${record.organization}`}
                      >
                        <span>
                          EXPLORE PROJECT
                          <ArchiveIcon name="arrow-up-right" size={16} />
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            </SlashPanel>
          </div>
        </section>

        {activeProject && pagePortal(
          <div
            className="p3r-dossier-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-dossier-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                handleCloseProjectDossier();
              }
            }}
          >
            <div
              className="p3r-dossier-modal-window"
              ref={projectModalRef}
              tabIndex={-1}
            >
              {/* Modal Header */}
              <div className="p3r-dossier-modal-head">
                <div className="p3r-dossier-head-meta">
                  <span className="p3r-dossier-code">{activeProject.code}</span>
                  <span className="p3r-chip p3r-chip--snow">
                    <span>{getImplementationBadge(activeProject.implementationStatus).label}</span>
                  </span>
                </div>
                <button
                  type="button"
                  className="p3r-dossier-close-btn"
                  onClick={handleCloseProjectDossier}
                  aria-label="Close Project Dossier"
                >
                  <ArchiveIcon name="close" size={16} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p3r-dossier-modal-body">
                <h2 id="project-dossier-title" className="p3r-display">
                  {activeProject.title}
                </h2>
                <div className="p3r-dossier-modal-subtitle">{activeProject.subtitle}</div>

                <p className="p3r-prose">{activeProject.summary}</p>

                {/* Architecture & Solution */}
                <div className="p3r-dossier-modal-section">
                  <h3 className="p3r-subhead">SYSTEM ARCHITECTURE &amp; SOLUTION</h3>
                  <p className="p3r-prose">{activeProject.solution}</p>
                </div>

                {/* Tech Stack */}
                <div className="p3r-dossier-modal-section">
                  <h3 className="p3r-subhead">TECHNOLOGY STACK</h3>
                  <div className="p3r-chips">
                    {activeProject.techStack.map((tech, tIdx) => (
                      <span key={tIdx} className="p3r-chip"><span>{tech}</span></span>
                    ))}
                  </div>
                </div>

                {/* External links */}
                <div className="p3r-acts">
                  {activeProject.repoUrl && (
                    <a
                      href={activeProject.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p3r-act"
                    >
                      <span>
                        VIEW CODEBASE
                        <ArchiveIcon name="arrow-up-right" size={16} />
                      </span>
                    </a>
                  )}
                  {activeProject.demoUrl && (
                    <a
                      href={activeProject.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p3r-act p3r-act--red"
                    >
                      <span>
                        LIVE DEMO
                        <ArchiveIcon name="arrow-up-right" size={16} />
                      </span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </InternalPageLayout>
  );
};
