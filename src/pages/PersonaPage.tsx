import { type FC } from 'react';
import { PlateLayout } from '../components/layout/PlateLayout';
import { PlateRow } from '../components/shared/PlateRow';
import { PlateSheet } from '../components/shared/PlateSheet';
import { Waterline } from '../components/shared/Waterline';
import { PERSONA_BACKGROUNDS } from '../config/personaAssets';
import { PROFILE_DATA } from '../data/profileData';
import { missionName, PROJECTS_DATA, STATUS_LABEL } from '../data/projectsData';
import { useAudioContext } from '../hooks/useAudioContext';
import '../styles/pages/persona.css';

interface PersonaPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

const PROJECTS = PROFILE_DATA.projects.flatMap(({ id, summary }) => {
  const mission = PROJECTS_DATA.find((p) => p.id === id);
  return mission ? [{ mission, summary }] : [];
});

export const PersonaPage: FC<PersonaPageProps> = ({ onNavigate, onBackToMenu }) => {
  const { playSfx } = useAudioContext();

  return (
    <PlateLayout title="Persona" currentRoute="/about" onNavigate={onNavigate} onBackToMenu={onBackToMenu}>
      <section className="pp-hero" aria-label="Introduction">
        <div
          className="pp-hero-art"
          style={{ backgroundImage: `url("${PERSONA_BACKGROUNDS.keyArt.path}")` }}
          aria-hidden="true"
        />
        <div className="pl-wrap pp-hero-copy">
          <h1 className="pp-name">
            {PROFILE_DATA.nameLines.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </h1>
          <p className="pp-headline">{PROFILE_DATA.headline}</p>
          <button
            type="button"
            className="pl-button"
            onClick={() => onNavigate('/projects')}
            onMouseEnter={() => playSfx('hover')}
          >
            <span>See my work</span>
          </button>
        </div>
        <Waterline />
      </section>

      <section className="pl-deep" aria-labelledby="pp-work-title">
        <div className="pl-wrap">
          <h2 id="pp-work-title" className="pl-deep-title">Selected projects</h2>
          <ul className="pl-rows">
            {PROJECTS.map(({ mission, summary }) => (
              <PlateRow
                key={mission.id}
                name={missionName(mission)}
                onSelect={() => onNavigate(`/projects?mission=${mission.id}`)}
              >
                {summary}
                <span className="pl-row-note">{STATUS_LABEL[mission.implementationStatus]}</span>
              </PlateRow>
            ))}
          </ul>
        </div>
      </section>

      <PlateSheet title="About me">
        <div className="pl-columns pl-sheet-first">
          <p className="pl-lead">{PROFILE_DATA.about}</p>
          <dl className="pl-facts">
            {PROFILE_DATA.facts.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <section className="pl-section">
          <h3>What I believe</h3>
          <ol className="pp-beliefs">
            {PROFILE_DATA.beliefs.map((belief) => (
              <li key={belief.title}>
                <h4>{belief.title}</h4>
                <p>{belief.statement}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="pl-section">
          <h3>Interests</h3>
          <div className="pl-columns pp-interests">
            {PROFILE_DATA.interests.map((interest) => (
              <div key={interest.id}>
                <h4>{interest.title}</h4>
                {interest.id === 'research' ? (
                  interest.points.map((point) => <p key={point}>{point}</p>)
                ) : (
                  <ul>
                    {interest.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      </PlateSheet>
    </PlateLayout>
  );
};
