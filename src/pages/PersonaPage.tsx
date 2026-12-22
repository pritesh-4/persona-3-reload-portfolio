import { useState, type FC } from 'react';
import { InternalPageLayout } from '../components/layout/InternalPageLayout';
import { DialogueBox } from '../components/shared/DialogueBox';
import { PlateTabs, type PlateTab } from '../components/shared/PlateTabs';
import { SlashPanel } from '../components/shared/SlashPanel';
import { StagePortrait } from '../components/shared/StagePortrait';
import { PROFILE_DATA } from '../data/profileData';
import { useAudioContext } from '../hooks/useAudioContext';
import { assetUrl } from '../lib/assetUrl';
import '../styles/pages/persona.css';

interface PersonaPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

const FACTS = [
  ['EDUCATION', 'MINING ENGINEERING'],
  ['INSTITUTION', 'NIT ROURKELA'],
  ['LOCATION', 'ROURKELA, ODISHA, INDIA'],
  ['ACADEMIC STATUS', '2ND YEAR UNDERGRADUATE'],
] as const;

type PersonaTab = 'profile' | 'philosophy' | 'interests';

const TABS: readonly PlateTab<PersonaTab>[] = [
  { id: 'profile', label: 'PROFILE' },
  { id: 'philosophy', label: 'PHILOSOPHY' },
  { id: 'interests', label: 'INTERESTS' },
];

const NUMERALS = ['I', 'II', 'III'];

export const PersonaPage: FC<PersonaPageProps> = ({ onNavigate, onBackToMenu }) => {
  const { playSfx } = useAudioContext();
  const [tab, setTab] = useState<PersonaTab>('profile');
  const [who, drive, ...work] = PROFILE_DATA.biography;

  return (
    <InternalPageLayout
      title="PERSONA"
      sublabel="IDENTITY DOSSIER & ARCHIVE"
      sectionId="001"
      characterId="makoto"
      currentRoute="/about"
      onNavigate={onNavigate}
      onBackToMenu={onBackToMenu}
    >
      <div className="p3r-persona-screen">
        <header className="p3r-persona-hero">
          <div className="p3r-persona-hero-main">
            <h2 className="p3r-persona-hero-name">{PROFILE_DATA.name}</h2>
            <p className="p3r-subhead">{PROFILE_DATA.headline}</p>
            <DialogueBox
              speaker="PRITESH"
              beats={[PROFILE_DATA.summary, drive, PROFILE_DATA.philosophy[0].statement]}
            />
            <dl className="p3r-facts p3r-persona-facts p3r-cascade">
              {FACTS.map(([label, value]) => (
                <div key={label} className="p3r-fact" onMouseEnter={() => playSfx('hover')}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <StagePortrait
            characterId="makoto"
            alt="Makoto Yuki — S.E.E.S. Leader"
            label="Personnel Portrait Composition"
            caption={['S.E.E.S. ARCHIVE FILE', 'ARCANA FOOL 000']}
          >
            <div className="p3r-persona-id">
              <img
                src={assetUrl('/assets/profile/pritesh-profile-inset.webp')}
                alt="Pritesh Kumar Jena"
                width={52}
                height={64}
                decoding="async"
              />
              <span className="p3r-persona-id-name">PRITESH JENA</span>
              <span className="p3r-persona-id-tag">VERIFIED RECORD</span>
            </div>
          </StagePortrait>
        </header>

        <section className="p3r-persona-body" aria-label="Profile details">
          <PlateTabs idBase="persona" label="Profile details" items={TABS} value={tab} onChange={setTab} />

          <SlashPanel idBase="persona" active={tab}>
            {tab === 'profile' && (
              <div className="p3r-panel p3r-persona-bio">
                <div className="p3r-persona-bio-lead p3r-cascade">
                  <h2 className="p3r-display">PROFILE &amp; RESEARCH INQUIRY</h2>
                  <p className="p3r-persona-lead">{who}</p>
                  <p className="p3r-prose">{drive}</p>
                </div>
                <ul className="p3r-persona-bio-work p3r-cascade">
                  {work.map((para) => (
                    <li key={para}>{para}</li>
                  ))}
                </ul>
              </div>
            )}

            {tab === 'philosophy' && (
              <div className="p3r-persona-philosophy">
                <h2 className="p3r-display">ENGINEERING DIRECTIVES &amp; PHILOSOPHY</h2>
                <div className="p3r-tarot-row">
                  {PROFILE_DATA.philosophy.map((item, i) => (
                    <div key={item.title} className="p3r-tarot-slot">
                      <article className="p3r-tarot" data-tilt onMouseEnter={() => playSfx('hover')}>
                        <span className="p3r-tarot-num" aria-hidden="true">{NUMERALS[i]}</span>
                        <h3 className="p3r-tarot-title">{item.title}</h3>
                        <p className="p3r-tarot-text">{item.statement}</p>
                      </article>
                      <span className="p3r-tarot-back" aria-hidden="true" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'interests' && (
              <div className="p3r-persona-interests">
                <h2 className="p3r-display">TECHNICAL INTERESTS &amp; DOMAINS</h2>
                <div className="p3r-interests-grid p3r-cascade">
                  {PROFILE_DATA.cards.map((card) => (
                    <article
                      key={card.id}
                      className={`p3r-interest-card is-${card.id}`}
                      onMouseEnter={() => playSfx('hover')}
                    >
                      <h3 className="p3r-interest-val">{card.primaryValue}</h3>
                      <span className="p3r-interest-label">{card.label}</span>
                      <ul className="p3r-ticks">
                        {card.supportingInfo.map((info) => (
                          <li key={info}>{info}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </SlashPanel>
        </section>
      </div>
    </InternalPageLayout>
  );
};
