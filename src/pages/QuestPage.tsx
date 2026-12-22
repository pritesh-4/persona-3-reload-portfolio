import { useEffect, useRef, useState, type FC } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PlateLayout } from '../components/layout/PlateLayout';
import { ArchitectureExplorer } from '../components/quest/ArchitectureExplorer';
import { CaptureLightbox } from '../components/quest/CaptureLightbox';
import { PlateList, PlateTags } from '../components/shared/PlateEntry';
import { PlateHero } from '../components/shared/PlateHero';
import { PlateLink } from '../components/shared/PlateLink';
import { PlateRow } from '../components/shared/PlateRow';
import { PlateSheet } from '../components/shared/PlateSheet';
import { Waterline } from '../components/shared/Waterline';
import {
  missionName,
  PROJECTS_DATA,
  STATUS_LABEL,
  type ProjectCategory,
  type ProjectMission,
} from '../data/projectsData';
import { useAudioContext } from '../hooks/useAudioContext';
import '../styles/pages/quest.css';

interface QuestPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

const GROUPS: readonly { category: ProjectCategory; title: string }[] = [
  { category: 'SYSTEMS', title: 'Systems' },
  { category: 'AI / ML', title: 'AI and machine learning' },
];

const ORDERED = GROUPS.flatMap(({ category }) => PROJECTS_DATA.filter((m) => m.category === category));

/** Old shared links use the id, the mission code or the title. */
const findMission = (key: string | null) => {
  const wanted = key?.toLowerCase();
  return PROJECTS_DATA.find((m) => [m.id, m.code, m.title].some((v) => v.toLowerCase() === wanted));
};

export const QuestPage: FC<QuestPageProps> = ({ onNavigate, onBackToMenu }) => {
  const [params] = useSearchParams();
  const selectedMission = findMission(params.get('mission') ?? params.get('id'));
  const lastOpened = useRef<string | null>(null);

  // Coming back from a project puts you on the row you left from.
  useEffect(() => {
    if (selectedMission) {
      lastOpened.current = selectedMission.id;
    } else if (lastOpened.current) {
      const row = document.getElementById(lastOpened.current);
      row?.scrollIntoView({ block: 'center' });
      row?.focus({ preventScroll: true });
    }
  }, [selectedMission]);

  if (selectedMission) {
    return (
      <QuestCase
        key={selectedMission.id}
        selectedMission={selectedMission}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <PlateLayout title="Quest" currentRoute="/projects" onNavigate={onNavigate} onBackToMenu={onBackToMenu}>
      <PlateHero
        title="Quest"
        characterId="shinjiro"
        lead="Seven projects: the problem, the architecture, and what is still unfinished."
      />
      <section className="pl-deep" aria-label="Projects">
        <div className="pl-wrap">
          {GROUPS.map(({ category, title }) => (
            <div key={category} className="pl-deep-block">
              <h2 className="pl-deep-title">{title}</h2>
              <ul className="pl-rows">
                {ORDERED.filter((m) => m.category === category).map((mission) => (
                  <PlateRow
                    key={mission.id}
                    id={mission.id}
                    name={missionName(mission)}
                    onSelect={() => onNavigate(`/projects?mission=${mission.id}`)}
                  >
                    {mission.subtitle}
                    <span className="pl-row-note">{STATUS_LABEL[mission.implementationStatus]}</span>
                  </PlateRow>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </PlateLayout>
  );
};

interface QuestCaseProps {
  selectedMission: ProjectMission;
  onNavigate: (route: string) => void;
}

const QuestCase: FC<QuestCaseProps> = ({ selectedMission, onNavigate }) => {
  const { playSfx } = useAudioContext();
  const [captureIndex, setCaptureIndex] = useState<number | null>(null);
  const name = missionName(selectedMission);
  const captures = selectedMission.screenshots ?? [];
  const nextMission = ORDERED[(ORDERED.indexOf(selectedMission) + 1) % ORDERED.length];

  const facts = [
    ['Status', STATUS_LABEL[selectedMission.implementationStatus]],
    ['My role', selectedMission.role],
    ['Codename', selectedMission.codename],
    ['Difficulty', selectedMission.difficulty.replace('RANK', 'Rank')],
    ['Arcana', selectedMission.targetArcana],
  ] as const;

  return (
    <PlateLayout
      title={name}
      currentRoute="/projects"
      onNavigate={onNavigate}
      onBackToMenu={() => onNavigate('/projects')}
      backLabel="Back to all projects"
      next={{ name: missionName(nextMission), route: `/projects?mission=${nextMission.id}` }}
    >
      <section className="pl-hero qc-hero" aria-label="Project overview">
        <div className="pl-wrap pl-hero-copy">
          <h1 className="pl-hero-title">{name}</h1>
          <div className="pl-columns qc-hero-body">
            <div>
              <p className="pl-hero-lead qc-subtitle">{selectedMission.subtitle}</p>
              <p className="qc-summary">{selectedMission.summary}</p>
              <div className="pl-actions">
                {selectedMission.demoUrl && (
                  <PlateLink button href={selectedMission.demoUrl}>Open the live demo</PlateLink>
                )}
                {selectedMission.repoUrl && (
                  <PlateLink button={!selectedMission.demoUrl} href={selectedMission.repoUrl}>
                    Read the source
                  </PlateLink>
                )}
              </div>
            </div>
            <dl className="pl-facts">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <Waterline />
      </section>

      {selectedMission.architecture && (
        <section className="pl-deep" aria-labelledby="qc-arch-title">
          <div className="pl-wrap">
            <h2 id="qc-arch-title" className="pl-deep-title">How it fits together</h2>
            <ArchitectureExplorer diagram={selectedMission.architecture} systemName={name} />
          </div>
        </section>
      )}

      <PlateSheet title="The case">
        <div className="pl-columns pl-columns--even pl-sheet-first qc-case">
          <div>
            <h3>The problem</h3>
            <p>{selectedMission.problem}</p>
          </div>
          <div>
            <h3>What I built</h3>
            <p>{selectedMission.solution}</p>
          </div>
        </div>

        {captures.length > 0 && (
          <section className="pl-section">
            <h3>Evidence</h3>
            <ul className="qc-captures">
              {captures.map((capture, i) => (
                <li key={capture.src}>
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('confirm');
                      setCaptureIndex(i);
                    }}
                    onMouseEnter={() => playSfx('hover')}
                  >
                    <img src={capture.src} alt={capture.alt} loading="lazy" decoding="async" />
                    <span>{capture.alt}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="pl-section">
          <div className="pl-columns">
            <div className="qc-stack">
              <h3>What it does</h3>
              <PlateList items={selectedMission.features} />
            </div>
            <PlateTags label="Built with" items={selectedMission.techStack} />
          </div>
        </section>

        <section className="pl-section qc-stack">
          <h3>What it does not do yet</h3>
          <PlateList items={selectedMission.limitations} />
        </section>
      </PlateSheet>

      <CaptureLightbox
        captures={captures}
        index={captureIndex}
        onClose={() => setCaptureIndex(null)}
        onNavigate={setCaptureIndex}
      />
    </PlateLayout>
  );
};
