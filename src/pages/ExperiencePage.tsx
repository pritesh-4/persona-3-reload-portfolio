import { type FC, type ReactNode } from 'react';
import { PlateLayout } from '../components/layout/PlateLayout';
import { CountUp } from '../components/shared/CountUp';
import { PlateEntry, PlateList, PlateTags } from '../components/shared/PlateEntry';
import { PlateHero } from '../components/shared/PlateHero';
import { PlateLink } from '../components/shared/PlateLink';
import { PlateRow } from '../components/shared/PlateRow';
import { PlateSheet } from '../components/shared/PlateSheet';
import {
  HOARDSPACE_DOMAINS,
  HOARDSPACE_EXPERIENCE,
  GSSOC_EXPERIENCE,
  HACKNITR_EXPERIENCE,
  SPONSORSHIP_EXPERIENCE,
  ASTROPHYSICS_RESEARCH,
  IASC_EXPERIENCE,
  CHESS_EXPERIENCE,
  type ExperienceItem,
} from '../data/experienceAchievementsData';
import { useMotionAllowed } from '../hooks/useMotionAllowed';
import '../styles/pages/experience.css';

interface ExperiencePageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

const RECORDS: readonly { name: string; item: ExperienceItem }[] = [
  { name: 'HoardSpace', item: HOARDSPACE_EXPERIENCE },
  { name: 'GSSoC', item: GSSOC_EXPERIENCE },
  { name: 'HackNITR', item: HACKNITR_EXPERIENCE },
  { name: 'Sponsorship', item: SPONSORSHIP_EXPERIENCE },
  { name: 'Astrophysics', item: ASTROPHYSICS_RESEARCH },
  { name: 'Asteroid search', item: IASC_EXPERIENCE },
  { name: 'Chess', item: CHESS_EXPERIENCE },
];

const Links: FC<{ item: ExperienceItem }> = ({ item }) =>
  item.links.map((link) => (
    <PlateLink key={link.url} href={link.url}>{link.label}</PlateLink>
  ));

interface RecordProps {
  name: string;
  item: ExperienceItem;
  /** A number worth seeing first. */
  figure?: ReactNode;
  aside?: ReactNode;
}

const Record: FC<RecordProps> = ({ name, item, figure, aside }) => (
  <PlateEntry
    id={item.id}
    title={name}
    meta={[item.role, item.organization, item.subOrganization]}
    aside={<>{aside}<Links item={item} /></>}
  >
    {figure}
    <p>{item.summary}</p>
    <PlateList items={item.responsibilities} />
    <PlateTags label="Skills and practices" items={item.skillsAndPractices} />
  </PlateEntry>
);

export const ExperiencePage: FC<ExperiencePageProps> = ({ onNavigate, onBackToMenu }) => {
  const motionAllowed = useMotionAllowed();

  const jumpTo = (id: string) => {
    const heading = document.getElementById(id);
    heading?.scrollIntoView({ behavior: motionAllowed ? 'smooth' : 'auto', block: 'start' });
    heading?.focus({ preventScroll: true });
  };

  return (
    <PlateLayout title="Experience" currentRoute="/experience" onNavigate={onNavigate} onBackToMenu={onBackToMenu}>
      <PlateHero
        title="Experience"
        characterId="mitsuru"
        lead="The roles, communities and pursuits that shape my work beyond the code."
      />

      <section className="pl-deep" aria-label="All records">
        <div className="pl-wrap">
          <ul className="pl-rows">
            {RECORDS.map(({ name, item }) => (
              <PlateRow key={item.id} compact icon="chevron-down" name={name} onSelect={() => jumpTo(item.id)}>
                <b>{item.role}</b>
                <br />
                {item.headline}
              </PlateRow>
            ))}
          </ul>
        </div>
      </section>

      <PlateSheet title="The record">
        <PlateEntry
          id={HOARDSPACE_EXPERIENCE.id}
          title="HoardSpace"
          meta={[
            HOARDSPACE_EXPERIENCE.role,
            HOARDSPACE_EXPERIENCE.organization,
            HOARDSPACE_EXPERIENCE.subOrganization,
            HOARDSPACE_EXPERIENCE.location,
          ]}
          aside={<Links item={HOARDSPACE_EXPERIENCE} />}
        >
          <p className="xp-headline">{HOARDSPACE_EXPERIENCE.headline}</p>
          <p>{HOARDSPACE_EXPERIENCE.summary}</p>
          <PlateList items={HOARDSPACE_EXPERIENCE.responsibilities} />
          <PlateTags label="Skills and practices" items={HOARDSPACE_EXPERIENCE.skillsAndPractices} />
        </PlateEntry>

        <section className="xp-pipeline" aria-labelledby="xp-pipeline-title">
          <h3 id="xp-pipeline-title">From a CCTV frame to a buyer’s report</h3>
          <ol>
            {HOARDSPACE_EXPERIENCE.pipelineStages?.map((stage) => (
              <li key={stage.step}>
                <h4>{stage.title}</h4>
                <p className="xp-stage-sub">{stage.subtitle}</p>
                <p>{stage.description}</p>
                <p className="xp-stage-focus">{stage.techFocus}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="pl-columns pl-columns--even xp-detail">
          <section>
            <h3>What I work on there</h3>
            <dl>
              {HOARDSPACE_DOMAINS.map(({ title, text }) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h3>How it protects privacy</h3>
            <PlateList items={HOARDSPACE_EXPERIENCE.privacySafeguards} />
          </section>
        </div>

        <Record name="GSSoC" item={GSSOC_EXPERIENCE} />
        <Record
          name="HackNITR"
          item={HACKNITR_EXPERIENCE}
          figure={
            <p className="xp-figure">
              <b><CountUp value={6200} />+</b>
              Officially reported registrations for HackNITR 7.0
            </p>
          }
        />
        <Record name="Sponsorship" item={SPONSORSHIP_EXPERIENCE} />
        <Record
          name="Astrophysics"
          item={ASTROPHYSICS_RESEARCH}
          aside={
            <button type="button" className="pl-link" onClick={() => onNavigate('/projects?mission=quest-02')}>
              See Project AETHON
            </button>
          }
        />
        <Record name="Asteroid search" item={IASC_EXPERIENCE} />
        <Record
          name="Chess"
          item={CHESS_EXPERIENCE}
          figure={
            <p className="xp-figure">
              <b>~<CountUp value={1350} /></b>
              Chess.com rating
            </p>
          }
        />
      </PlateSheet>
    </PlateLayout>
  );
};
