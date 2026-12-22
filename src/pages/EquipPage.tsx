import { type FC } from 'react';
import { PlateLayout } from '../components/layout/PlateLayout';
import { PlateEntry, PlateList, PlateTags } from '../components/shared/PlateEntry';
import { PlateHero } from '../components/shared/PlateHero';
import { PlateLink } from '../components/shared/PlateLink';
import { PlateSheet } from '../components/shared/PlateSheet';
import { EDUCATION, PROGRESSION_TIMELINE, RESUME_URL } from '../data/experienceData';
import { missionName, PROJECTS_DATA } from '../data/projectsData';

interface EquipPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

const PROJECT_ROLES = PROGRESSION_TIMELINE.filter((m) => m.category !== 'EDUCATION');

export const EquipPage: FC<EquipPageProps> = ({ onNavigate, onBackToMenu }) => (
  <PlateLayout title="Equip" currentRoute="/resume" onNavigate={onNavigate} onBackToMenu={onBackToMenu}>
    <PlateHero
      title="Equip"
      characterId="akihiko"
      lead="My résumé, my degree at NIT Rourkela, and my role in each project."
    >
      <PlateLink button href={RESUME_URL}>Open my résumé</PlateLink>
    </PlateHero>

    <PlateSheet title="Résumé">
      <PlateEntry
        title={EDUCATION.degree}
        meta={[EDUCATION.status, EDUCATION.school, EDUCATION.location]}
      >
        <p>{EDUCATION.summary}</p>
      </PlateEntry>

      {PROJECT_ROLES.map((role) => {
        const mission = PROJECTS_DATA.find((p) => p.id === role.projectId);
        return (
          <PlateEntry
            key={role.id}
            title={mission ? missionName(mission) : role.organization}
            meta={[role.title, role.organization, role.location, role.period]}
            aside={
              mission && (
                <button
                  type="button"
                  className="pl-link"
                  onClick={() => onNavigate(`/projects?mission=${mission.id}`)}
                >
                  See the project
                </button>
              )
            }
          >
            <p>{role.summary}</p>
            <PlateList items={role.achievements} />
            <PlateTags label="Built with" items={role.skills} />
          </PlateEntry>
        );
      })}
    </PlateSheet>
  </PlateLayout>
);
