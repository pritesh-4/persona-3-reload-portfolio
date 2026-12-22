import { useState, type FC, type ReactNode } from 'react';
import { InternalPageLayout } from '../components/layout/InternalPageLayout';
import { ArchiveIcon } from '../components/shared/ArchiveIcons';
import { CountUp } from '../components/shared/CountUp';
import { PlateTabs, type PlateTab } from '../components/shared/PlateTabs';
import { SlashPanel } from '../components/shared/SlashPanel';
import { StagePortrait } from '../components/shared/StagePortrait';
import {
  HOARDSPACE_EXPERIENCE,
  GSSOC_EXPERIENCE,
  HACKNITR_EXPERIENCE,
  SPONSORSHIP_EXPERIENCE,
  ASTROPHYSICS_RESEARCH,
  IASC_EXPERIENCE,
  CHESS_EXPERIENCE,
  type ExperienceLink,
} from '../data/experienceAchievementsData';
import { useAudioContext } from '../hooks/useAudioContext';
import '../styles/pages/experience.css';

interface ExperiencePageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

type SectionId = 'industry' | 'opensource' | 'leadership' | 'sponsorship' | 'research' | 'beyond';

const SECTIONS: readonly PlateTab<SectionId>[] = [
  { id: 'industry', label: 'INDUSTRY', sub: 'Production AI experience' },
  { id: 'opensource', label: 'OPEN SOURCE', sub: 'Collaborative development' },
  { id: 'leadership', label: 'LEADERSHIP', sub: 'Student leadership & events' },
  { id: 'sponsorship', label: 'PARTNERSHIPS', sub: 'Resource mobilization' },
  { id: 'research', label: 'RESEARCH', sub: 'Scientific inquiry & astronomy' },
  { id: 'beyond', label: 'CHESS & FOCUS', sub: 'Cognitive disciplines' },
];

type IndustryTab = 'pipeline' | 'domains' | 'duties' | 'privacy';

const INDUSTRY_TABS: readonly PlateTab<IndustryTab>[] = [
  { id: 'pipeline', label: 'PIPELINE' },
  { id: 'domains', label: 'CONTRIBUTIONS' },
  { id: 'duties', label: 'RESPONSIBILITIES' },
  { id: 'privacy', label: 'PRIVACY' },
];

const PIPELINE = HOARDSPACE_EXPERIENCE.pipelineStages ?? [];

const STAGE_TABS: PlateTab<string>[] = PIPELINE.map((stage) => ({
  id: stage.step,
  label: `${stage.step} ${stage.title}`,
  sub: stage.subtitle,
}));

const DOMAINS = [
  ['Camera Ingestion & Video Streams', 'Stream acquisition and frame preprocessing pipelines from high-visibility advertising locations.'],
  ['Pedestrian Detection & Counting', 'Computer vision algorithms for real-time pedestrian bounding and cross-line traversal tracking.'],
  ['Temporal & Demographic Analytics', 'Associating footfall with time-window metadata and aggregate demographic distribution models.'],
  ['Structured Buyer Intelligence', 'Synthesizing observational telemetry into structured exposure dossiers for hoarding media buyers.'],
] as const;

type ResearchTab = 'astrophysics' | 'iasc';

const RESEARCH_TABS: readonly PlateTab<ResearchTab>[] = [
  { id: 'astrophysics', label: 'ASTROPHYSICS' },
  { id: 'iasc', label: 'ASTEROID SEARCH' },
];

const Ticks: FC<{ items?: readonly string[] }> = ({ items = [] }) => (
  <ul className="p3r-ticks">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

const Chips: FC<{ items?: readonly string[] }> = ({ items = [] }) => (
  <ul className="p3r-chips" aria-label="Skills and practices">
    {items.map((item) => (
      <li key={item} className="p3r-chip"><span>{item}</span></li>
    ))}
  </ul>
);

const Portals: FC<{ links: readonly ExperienceLink[]; children?: ReactNode }> = ({ links, children }) => {
  const { playSfx } = useAudioContext();
  return (
    <div className="p3r-acts">
      {links.map((link, i) => (
        <a
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`p3r-act ${i > 0 ? 'p3r-act--quiet' : ''}`}
          onClick={() => playSfx('confirm')}
          onMouseEnter={() => playSfx('hover')}
        >
          <span>
            {link.label}
            <ArchiveIcon name="arrow-up-right" size={16} />
          </span>
        </a>
      ))}
      {children}
    </div>
  );
};

interface RecordProps {
  title: string;
  org: string;
  orgSub?: string;
  badge?: string;
  summary: string;
  /** Short beats shown as one slanted line. */
  keywords: readonly string[];
  recordTitle: string;
  duties: readonly string[];
  skills?: readonly string[];
  /** Between the organisation and the summary, e.g. the HackNITR metric. */
  lead?: ReactNode;
  /** Links and cross-links. */
  children?: ReactNode;
}

/** One role: who, what, how, proof. Shared by every section but industry and chess. */
const RoleRecord: FC<RecordProps> = ({
  title, org, orgSub, badge, summary, keywords, recordTitle, duties, skills, lead, children,
}) => (
  <div className="p3r-stack p3r-cascade">
    <div className="p3r-exp-head">
      <h2 className="p3r-display">{title}</h2>
      {badge && <span className="p3r-chip p3r-chip--red"><span>{badge}</span></span>}
      <p className="p3r-exp-org">
        {org}
        {orgSub && <span>{orgSub}</span>}
      </p>
    </div>
    {lead}
    <p className="p3r-prose">{summary}</p>
    <ul className="p3r-exp-keys">
      {keywords.map((k) => (
        <li key={k}>{k}</li>
      ))}
    </ul>
    <div className="p3r-block">
      <h3 className="p3r-subhead">{recordTitle}</h3>
      <Ticks items={duties} />
    </div>
    <Chips items={skills} />
    {children}
  </div>
);

export const ExperiencePage: FC<ExperiencePageProps> = ({ onNavigate, onBackToMenu }) => {
  const { playSfx } = useAudioContext();
  const [section, setSection] = useState<SectionId>('industry');
  const [industryTab, setIndustryTab] = useState<IndustryTab>('pipeline');
  const [stageStep, setStageStep] = useState(PIPELINE[0].step);
  const [researchTab, setResearchTab] = useState<ResearchTab>('astrophysics');
  const stage = PIPELINE.find((s) => s.step === stageStep) ?? PIPELINE[0];

  return (
    <InternalPageLayout
      title="EXPERIENCE"
      sublabel="FIELD OPERATIONS & ARCHIVE"
      sectionId="004"
      characterId="mitsuru"
      currentRoute="/experience"
      onNavigate={onNavigate}
      onBackToMenu={onBackToMenu}
    >
      <div className="p3r-experience-screen">
        <header className="p3r-exp-hero">
          <div className="p3r-exp-hero-main">
            <p className="p3r-exp-hero-line">WORK, COMMUNITY, RESEARCH, ACHIEVEMENTS</p>
            <p className="p3r-prose">
              A record of the roles, communities and pursuits shaping my journey beyond the code.
            </p>
          </div>
          <StagePortrait
            characterId="mitsuru"
            alt="Mitsuru Kirijo — Field Operations"
            label="Field Operations Personnel Card"
            caption={['FIELD OPS ARCHIVE', 'EMPRESS 003']}
          />
        </header>

        <div className="p3r-split">
          <PlateTabs
            idBase="exp"
            label="Experience record"
            items={SECTIONS}
            value={section}
            onChange={setSection}
            layout="stack"
          />

          <SlashPanel idBase="exp" active={section}>
            <article className="p3r-panel">
              <span className="p3r-ghost" aria-hidden="true">
                {String(SECTIONS.findIndex((s) => s.id === section) + 1).padStart(2, '0')}
              </span>

              {section === 'industry' && (
                <div className="p3r-stack p3r-cascade">
                  <div className="p3r-exp-head">
                    <h2 className="p3r-display">{HOARDSPACE_EXPERIENCE.role}</h2>
                    <span className="p3r-chip p3r-chip--red"><span>FEATURED ENGAGEMENT</span></span>
                    <p className="p3r-exp-org">
                      {HOARDSPACE_EXPERIENCE.organization}
                      <span>{HOARDSPACE_EXPERIENCE.subOrganization}, {HOARDSPACE_EXPERIENCE.location}</span>
                    </p>
                  </div>
                  <p className="p3r-subhead">SPECIALISATION: {HOARDSPACE_EXPERIENCE.headline}</p>
                  <p className="p3r-prose">{HOARDSPACE_EXPERIENCE.summary}</p>
                  <Portals links={HOARDSPACE_EXPERIENCE.links} />

                  <PlateTabs
                    idBase="hoard"
                    label="HoardSpace details"
                    items={INDUSTRY_TABS}
                    value={industryTab}
                    onChange={setIndustryTab}
                  />

                  <SlashPanel idBase="hoard" active={industryTab} className="p3r-exp-detail">
                    {industryTab === 'pipeline' && (
                      <div className="p3r-stack">
                        <h3 className="p3r-subhead">
                          AUDIENCE ANALYTICS PIPELINE: CCTV OBSERVATIONS TO BUYER DOSSIER
                        </h3>
                        <PlateTabs
                          idBase="stage"
                          label="5-Stage Processing Pipeline"
                          items={STAGE_TABS}
                          value={stage.step}
                          onChange={setStageStep}
                          layout="chain"
                        />
                        <SlashPanel idBase="stage" active={stage.step}>
                          <div className="p3r-exp-stage">
                            <span className="p3r-exp-stage-num" aria-hidden="true">{stage.step}</span>
                            <div className="p3r-block">
                              <h4 className="p3r-exp-stage-title">{stage.title}: {stage.subtitle}</h4>
                              <p className="p3r-prose">{stage.description}</p>
                              <p className="p3r-exp-focus">
                                CORE ENGINEERING FOCUS
                                <span>{stage.techFocus}</span>
                              </p>
                            </div>
                          </div>
                        </SlashPanel>
                      </div>
                    )}

                    {industryTab === 'domains' && (
                      <div className="p3r-stack">
                        <h3 className="p3r-subhead">CORE TECHNICAL CONTRIBUTION DOMAINS</h3>
                        <ul className="p3r-exp-domains p3r-cascade">
                          {DOMAINS.map(([title, text]) => (
                            <li key={title} onMouseEnter={() => playSfx('hover')}>
                              <h4>{title}</h4>
                              <p>{text}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {industryTab === 'duties' && (
                      <div className="p3r-stack">
                        <h3 className="p3r-subhead">DETAILED TECHNICAL RESPONSIBILITIES &amp; SKILLS</h3>
                        <Ticks items={HOARDSPACE_EXPERIENCE.responsibilities} />
                        <Chips items={HOARDSPACE_EXPERIENCE.skillsAndPractices} />
                      </div>
                    )}

                    {industryTab === 'privacy' && (
                      <div className="p3r-stack">
                        <h3 className="p3r-subhead">ARCHITECTURE &amp; PRIVACY SAFEGUARDS</h3>
                        <Ticks items={HOARDSPACE_EXPERIENCE.privacySafeguards} />
                      </div>
                    )}
                  </SlashPanel>
                </div>
              )}

              {section === 'opensource' && (
                <RoleRecord
                  title={GSSOC_EXPERIENCE.role}
                  org={GSSOC_EXPERIENCE.organization}
                  orgSub={GSSOC_EXPERIENCE.subOrganization}
                  summary={GSSOC_EXPERIENCE.summary}
                  keywords={['Codebase Exploration', 'Issue Investigation', 'Bug Fixes & Feature Work', 'Pull-Request Collaboration']}
                  recordTitle="COLLABORATIVE CONTRIBUTIONS & PRACTICES"
                  duties={GSSOC_EXPERIENCE.responsibilities}
                  skills={GSSOC_EXPERIENCE.skillsAndPractices}
                >
                  <Portals links={GSSOC_EXPERIENCE.links} />
                </RoleRecord>
              )}

              {section === 'leadership' && (
                <RoleRecord
                  title={HACKNITR_EXPERIENCE.role}
                  badge="FLAGSHIP HACKATHON"
                  org={HACKNITR_EXPERIENCE.organization}
                  orgSub={HACKNITR_EXPERIENCE.subOrganization}
                  lead={
                    <p className="p3r-exp-metric">
                      <span className="p3r-exp-metric-num"><CountUp value={6200} />+</span>
                      <span>Officially reported registrations (specifically HackNITR 7.0)</span>
                    </p>
                  }
                  summary={HACKNITR_EXPERIENCE.summary}
                  keywords={['Event Coordination', 'Sponsor Outreach', 'Partnership Communication', 'Cross-Team Execution']}
                  recordTitle="ORGANISING RESPONSIBILITIES & LOGISTICS"
                  duties={HACKNITR_EXPERIENCE.responsibilities}
                  skills={HACKNITR_EXPERIENCE.skillsAndPractices}
                >
                  <Portals links={HACKNITR_EXPERIENCE.links} />
                </RoleRecord>
              )}

              {section === 'sponsorship' && (
                <RoleRecord
                  title="SPONSORSHIP & PARTNERSHIPS"
                  org={SPONSORSHIP_EXPERIENCE.organization}
                  orgSub={SPONSORSHIP_EXPERIENCE.subOrganization}
                  summary={SPONSORSHIP_EXPERIENCE.summary}
                  keywords={['Market & Tech Partner Research', 'Proposal & Pitch Drafting', 'Corporate Outreach & Calls', 'In-Kind Deliverable Coordination']}
                  recordTitle="OUTREACH EXECUTION & PARTNER FULFILLMENT"
                  duties={SPONSORSHIP_EXPERIENCE.responsibilities}
                  skills={SPONSORSHIP_EXPERIENCE.skillsAndPractices}
                />
              )}

              {section === 'research' && (
                <div className="p3r-stack">
                  <PlateTabs
                    idBase="research"
                    label="Research records"
                    items={RESEARCH_TABS}
                    value={researchTab}
                    onChange={setResearchTab}
                  />
                  <SlashPanel idBase="research" active={researchTab}>
                    {researchTab === 'astrophysics' ? (
                      <RoleRecord
                        title="ASTROPHYSICS"
                        org="Independent Student Researcher"
                        orgSub="Computational Radio Astronomy"
                        summary={ASTROPHYSICS_RESEARCH.summary}
                        keywords={['Astronomical Radio Signals', 'Time-Frequency Analysis', 'Scientific Data Exploration', 'Anomaly Detection']}
                        recordTitle="RESEARCH METHODOLOGIES & SIGNAL PIPELINES"
                        duties={ASTROPHYSICS_RESEARCH.responsibilities}
                        skills={ASTROPHYSICS_RESEARCH.skillsAndPractices}
                      >
                        <div className="p3r-exp-aethon">
                          <p>
                            PROJECT AETHON (ASTRONOMICAL TRANSIENT DETECTOR)
                            <span>Related scientific software loadout</span>
                          </p>
                          <button
                            type="button"
                            className="p3r-act"
                            onClick={() => {
                              playSfx('confirm');
                              onNavigate('/resume');
                            }}
                            onMouseEnter={() => playSfx('hover')}
                          >
                            <span>
                              EXPLORE PROJECT AETHON
                              <ArchiveIcon name="arrow-up-right" size={16} />
                            </span>
                          </button>
                        </div>
                      </RoleRecord>
                    ) : (
                      <RoleRecord
                        title="ASTEROID SEARCH PARTICIPANT"
                        org="International Astronomical Search Collaboration"
                        orgSub="Citizen Science Initiative Featured by NASA Science"
                        summary={IASC_EXPERIENCE.summary}
                        keywords={['Telescope Image Sets', 'Moving-Object Inspection', 'Asteroid Candidate Analysis', 'Campaign Participation']}
                        recordTitle="ASTROMETRICA WORKFLOW & MPC REPORTING"
                        duties={IASC_EXPERIENCE.responsibilities}
                        skills={IASC_EXPERIENCE.skillsAndPractices}
                      >
                        <Portals links={IASC_EXPERIENCE.links} />
                      </RoleRecord>
                    )}
                  </SlashPanel>
                </div>
              )}

              {section === 'beyond' && (
                <div className="p3r-exp-chess">
                  <div className="p3r-exp-board" data-tilt>
                    <span className="p3r-exp-rating">~<CountUp value={1350} /></span>
                    <span className="p3r-exp-rating-label">Chess.com rating</span>
                  </div>
                  <div className="p3r-stack p3r-cascade">
                    <h2 className="p3r-display">BEYOND ENGINEERING</h2>
                    <p className="p3r-subhead">
                      A personal pursuit of strategic thinking, calculation and long-term decision making.
                    </p>
                    <blockquote className="p3r-exp-quote">
                      &ldquo;{CHESS_EXPERIENCE.supportingQuote}&rdquo;
                    </blockquote>
                    <p className="p3r-prose">{CHESS_EXPERIENCE.summary}</p>
                    <Chips items={CHESS_EXPERIENCE.skillsAndPractices} />
                  </div>
                </div>
              )}
            </article>
          </SlashPanel>
        </div>
      </div>
    </InternalPageLayout>
  );
};
