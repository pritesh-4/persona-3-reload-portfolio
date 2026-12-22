import { useState, useEffect, type CSSProperties, type FC } from 'react';
import { InternalPageLayout } from '../components/layout/InternalPageLayout';
import { ArchiveIcon } from '../components/shared/ArchiveIcons';
import { CountUp } from '../components/shared/CountUp';
import { PlateTabs, type PlateTab } from '../components/shared/PlateTabs';
import { SlashPanel } from '../components/shared/SlashPanel';
import {
  CHARACTER_ATTRIBUTES,
  type CharacterAttribute,
} from '../data/characterStatusData';
import {
  CALENDAR_MILESTONES,
  CALENDAR_YEARS,
  type CalendarMilestone,
} from '../data/calendarData';
import { useAudioContext } from '../hooks/useAudioContext';
import '../styles/pages/stats.css';

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  languages_url?: string;
  stargazers_count: number;
  forks_count: number;
  fork?: boolean;
  updated_at: string;
}

interface StatsState {
  loading: boolean;
  publicRepos: number;
  followers: number;
  following: number;
  starsCount: number;
  forksCount: number;
  repos: GitHubRepo[];
  languages: { name: string; percentage: number; byteCount?: number }[];
  isCached: boolean;
  cacheSource: 'LIVE' | 'LOCAL_CACHE' | 'BENCHMARK';
  cachedTimestamp?: string;
}

const GITHUB_CACHE_KEY = 'p3r_github_telemetry_cache';
const GITHUB_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes cache to protect unauthenticated API limit (60/hr)

const BENCHMARK_FALLBACK_STATS: StatsState = {
  loading: false,
  publicRepos: 19,
  followers: 8,
  following: 6,
  starsCount: 9,
  forksCount: 2,
  isCached: true,
  cacheSource: 'BENCHMARK',
  cachedTimestamp: 'Oct 2026',
  repos: [
    {
      id: 1,
      name: 'SIH-2026---SALVUS',
      description: 'AI-assisted disaster intelligence and responder dispatch coordination platform.',
      html_url: 'https://github.com/pritesh-4/SIH-2026---SALVUS',
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      updated_at: '2026-09-02',
    },
    {
      id: 2,
      name: 'Project_RouteMind',
      description: 'Intelligent AI model routing platform analyzing query intent to dispatch requests across best-fit LLMs.',
      html_url: 'https://github.com/pritesh-4/Project_RouteMind',
      language: 'JavaScript',
      stargazers_count: 4,
      forks_count: 1,
      updated_at: '2026-07-22',
    },
    {
      id: 3,
      name: 'Project_DevLore',
      description: 'Interactive developer quiz platform featuring customizable trivia, performance tracking, and analytics.',
      html_url: 'https://github.com/pritesh-4/Project_DevLore',
      language: 'CSS',
      stargazers_count: 3,
      forks_count: 0,
      updated_at: '2026-06-10',
    },
    {
      id: 4,
      name: 'Project_Aethon',
      description: 'AI-driven astronomical signal discovery using time-frequency analysis and unsupervised anomaly detection.',
      html_url: 'https://github.com/pritesh-4/Project_Aethon',
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      updated_at: '2026-10-12',
    },
    {
      id: 5,
      name: 'Project_Zogan',
      description: 'AI-assisted wildlife monitoring prototype for elephant detection, ByteTrack tracking, and geofenced risk modeling.',
      html_url: 'https://github.com/pritesh-4/Project_Zogan',
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      updated_at: '2026-10-04',
    },
    {
      id: 6,
      name: 'Project-FRIDAY',
      description: 'Personal virtual assistant exploring voice-first interaction, cognitive memory, and WebGL shader orb.',
      html_url: 'https://github.com/pritesh-4/Project-FRIDAY',
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      updated_at: '2026-08-20',
    },
  ],
  languages: [
    { name: 'Python', percentage: 46, byteCount: 421500 },
    { name: 'TypeScript / JavaScript', percentage: 34, byteCount: 312000 },
    { name: 'HTML / CSS', percentage: 14, byteCount: 128400 },
    { name: 'C / C++', percentage: 6, byteCount: 55000 },
  ],
};

function getInitialGitHubStats(): StatsState {
  try {
    const raw = localStorage.getItem(GITHUB_CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw);
      if (cached && typeof cached.publicRepos === 'number') {
        const age = Date.now() - (cached._savedAt || 0);
        if (age < GITHUB_CACHE_TTL_MS) {
          return {
            ...cached,
            loading: false,
            isCached: true,
            cacheSource: 'LOCAL_CACHE',
          };
        }
      }
    }
  } catch {
    // Ignore localStorage read errors
  }

  return {
    loading: true,
    publicRepos: 0,
    followers: 0,
    following: 0,
    starsCount: 0,
    forksCount: 0,
    repos: [],
    languages: [],
    isCached: false,
    cacheSource: 'LIVE',
  };
}

type StatsTab = 'TELEMETRY' | 'CALENDAR';

interface StatsPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

const VIEW_TABS: readonly PlateTab<StatsTab>[] = [
  { id: 'TELEMETRY', label: 'TELEMETRY & GITHUB STATUS' },
  { id: 'CALENDAR', label: 'DEVELOPMENT CALENDAR' },
];

const FOCUS_TABS: PlateTab<string>[] = CHARACTER_ATTRIBUTES.map((attr) => ({
  id: attr.id,
  label: attr.name,
}));

const YEAR_TABS: PlateTab<string>[] = [
  { id: 'ALL', label: 'ALL TIME' },
  ...CALENDAR_YEARS.map((yr) => ({ id: String(yr), label: String(yr) })),
];

const kilobytes = (bytes?: number) => (bytes ? ` (${Math.round(bytes / 1024)} KB)` : '');

export const StatsPage: FC<StatsPageProps> = ({ onNavigate, onBackToMenu }) => {
  const { playSfx } = useAudioContext();
  const [activeTab, setActiveTab] = useState<StatsTab>('TELEMETRY');

  // Selected Technical Focus Area
  const [selectedFocus, setSelectedFocus] = useState<CharacterAttribute>(CHARACTER_ATTRIBUTES[0]);

  // Calendar State
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [selectedMilestone, setSelectedMilestone] = useState<CalendarMilestone | null>(CALENDAR_MILESTONES[0]);

  // GitHub Live Telemetry State
  const [stats, setStats] = useState<StatsState>(getInitialGitHubStats);

  useEffect(() => {
    let isMounted = true;

    async function fetchGitHubData() {
      try {
        const headers: HeadersInit = {
          Accept: 'application/vnd.github.v3+json',
        };

        const userRes = await fetch('https://api.github.com/users/pritesh-4', { headers });
        if (!userRes.ok) throw new Error(`User API HTTP ${userRes.status}`);
        const userData = await userRes.json();

        const reposRes = await fetch(
          'https://api.github.com/users/pritesh-4/repos?sort=updated&per_page=15',
          { headers }
        );
        if (!reposRes.ok) throw new Error(`Repos API HTTP ${reposRes.status}`);
        const reposData: GitHubRepo[] = await reposRes.json();

        if (!isMounted) return;

        const originalRepos = reposData.filter((repo) => !repo.fork);
        const activeReposList = originalRepos.length > 0 ? originalRepos : reposData;

        let totalStars = 0;
        let totalForks = 0;
        activeReposList.forEach((repo) => {
          totalStars += repo.stargazers_count || 0;
          totalForks += repo.forks_count || 0;
        });

        // Genuine Language byte counts: fetch language byte maps from GitHub API
        const byteMap: Record<string, number> = {};
        try {
          const sampleRepos = activeReposList.slice(0, 6);
          const langResults = await Promise.allSettled(
            sampleRepos.map((repo) =>
              fetch(
                repo.languages_url || `https://api.github.com/repos/pritesh-4/${repo.name}/languages`,
                { headers }
              ).then((r) => (r.ok ? r.json() : null))
            )
          );

          langResults.forEach((result) => {
            if (result.status === 'fulfilled' && result.value) {
              const langBytes: Record<string, number> = result.value;
              Object.entries(langBytes).forEach(([lang, bytes]) => {
                byteMap[lang] = (byteMap[lang] || 0) + bytes;
              });
            }
          });
        } catch {
          // Graceful fallback if individual language requests fail
        }

        const totalBytes = Object.values(byteMap).reduce((a, b) => a + b, 0);
        let languages: { name: string; percentage: number; byteCount?: number }[] = [];

        if (totalBytes > 0) {
          languages = Object.entries(byteMap)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .map(([name, bytes]) => ({
              name,
              byteCount: bytes,
              percentage: Math.max(1, Math.round((bytes / totalBytes) * 100)),
            }));
          const pctSum = languages.reduce((sum, l) => sum + l.percentage, 0);
          if (pctSum > 0 && languages.length > 0) {
            languages[0].percentage += 100 - pctSum;
          }
        }

        const formattedTime = new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });

        const liveStats: StatsState = {
          loading: false,
          publicRepos: userData.public_repos || activeReposList.length,
          followers: userData.followers || 0,
          following: userData.following || 0,
          starsCount: totalStars,
          forksCount: totalForks,
          repos: activeReposList,
          languages: languages.length > 0 ? languages : BENCHMARK_FALLBACK_STATS.languages,
          isCached: false,
          cacheSource: 'LIVE',
          cachedTimestamp: formattedTime,
        };

        try {
          localStorage.setItem(
            GITHUB_CACHE_KEY,
            JSON.stringify({ ...liveStats, _savedAt: Date.now() })
          );
        } catch {
          // Ignore quota error
        }

        setStats(liveStats);
      } catch {
        if (!isMounted) return;

        // Try reading cached data from localStorage before falling back to static benchmark
        try {
          const raw = localStorage.getItem(GITHUB_CACHE_KEY);
          if (raw) {
            const cached = JSON.parse(raw);
            if (cached && typeof cached.publicRepos === 'number') {
              setStats({
                ...cached,
                loading: false,
                isCached: true,
                cacheSource: 'LOCAL_CACHE',
              });
              return;
            }
          }
        } catch {
          // Ignore
        }

        setStats(BENCHMARK_FALLBACK_STATS);
      }
    }

    fetchGitHubData();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredMilestones =
    selectedYear === 'ALL'
      ? CALENDAR_MILESTONES
      : CALENDAR_MILESTONES.filter((m) => String(m.year) === selectedYear);

  return (
    <InternalPageLayout
      title="STATS"
      sublabel="DEVELOPER TELEMETRY & CHRONOLOGICAL CALENDAR"
      sectionId="006"
      currentRoute="/stats"
      onNavigate={onNavigate}
      onBackToMenu={onBackToMenu}
    >
      <div className="p3r-stats-screen">
        <div className="p3r-stats-toolbar">
          <PlateTabs
            idBase="stats"
            label="Stats view"
            items={VIEW_TABS}
            value={activeTab}
            onChange={setActiveTab}
          />

          {/* Data Authenticity / Integrity Status Pill */}
          <div className="p3r-telemetry-badge-box">
            {stats.loading ? (
              <span className="p3r-stat-status-pill loading">
                <span className="p3r-status-dot" aria-hidden="true" /> Connecting to GitHub
              </span>
            ) : stats.cacheSource === 'LIVE' ? (
              <span className="p3r-stat-status-pill live">
                <span className="p3r-status-dot active" aria-hidden="true" /> Live Telemetry · @pritesh-4 · {stats.cachedTimestamp}
              </span>
            ) : stats.cacheSource === 'LOCAL_CACHE' ? (
              <span className="p3r-stat-status-pill cached">
                <span className="p3r-status-dot warning" aria-hidden="true" /> Cached Telemetry · {stats.cachedTimestamp}
              </span>
            ) : (
              <span className="p3r-stat-status-pill cached">
                <span className="p3r-status-dot warning" aria-hidden="true" /> Archival Benchmark · {stats.cachedTimestamp || 'Oct 2026'}
              </span>
            )}
          </div>
        </div>

        <SlashPanel idBase="stats" active={activeTab}>
          {activeTab === 'TELEMETRY' && (
            <div className="p3r-telemetry">
              <dl className="p3r-nums p3r-cascade">
                <div className="p3r-num">
                  <dt>Public Repositories</dt>
                  <dd><CountUp value={stats.publicRepos} /></dd>
                  <dd className="p3r-num-sub">GitHub account total</dd>
                </div>
                <div className="p3r-num">
                  <dt>Community Network</dt>
                  <dd>
                    <CountUp value={stats.followers} />
                    <small> / {stats.following}</small>
                  </dd>
                  <dd className="p3r-num-sub">Followers · Following</dd>
                </div>
                <div className="p3r-num">
                  <dt>Stars Collected</dt>
                  <dd><CountUp value={stats.starsCount} /></dd>
                  <dd className="p3r-num-sub">Across public repos</dd>
                </div>
                <div className="p3r-num">
                  <dt>Total Forks</dt>
                  <dd><CountUp value={stats.forksCount} /></dd>
                  <dd className="p3r-num-sub">Community forks</dd>
                </div>
              </dl>

              <section className="p3r-lang" aria-labelledby="lang-heading">
                <div className="p3r-stats-head">
                  <h2 className="p3r-display" id="lang-heading">LANGUAGE DISTRIBUTION</h2>
                  <span>Calculated from repository codebase byte counts</span>
                </div>
                <div className="p3r-lang-track" aria-hidden="true">
                  {stats.languages.map((lang, idx) => (
                    <span
                      key={lang.name}
                      className={`p3r-lang-seg seg-${idx}`}
                      style={{ '--pct': `${lang.percentage}%`, '--i': idx } as CSSProperties}
                      title={`${lang.name}: ${lang.percentage}%${kilobytes(lang.byteCount)}`}
                    />
                  ))}
                </div>
                <ul className="p3r-lang-legend">
                  {stats.languages.map((lang, idx) => (
                    <li key={lang.name}>
                      <span className={`p3r-lang-key seg-${idx}`} aria-hidden="true" />
                      <span className="p3r-lang-pct">{lang.percentage}%</span>
                      <span>{lang.name}{kilobytes(lang.byteCount)}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="p3r-stats-block" aria-labelledby="focus-heading">
                <div className="p3r-stats-head">
                  <h2 className="p3r-display" id="focus-heading">TECHNICAL DOMAIN FOCUS</h2>
                  <span>Evidence-backed competencies</span>
                </div>
                <div className="p3r-split">
                  <PlateTabs
                    idBase="focus"
                    label="Technical domains"
                    items={FOCUS_TABS}
                    value={selectedFocus.id}
                    onChange={(id) => setSelectedFocus(CHARACTER_ATTRIBUTES.find((a) => a.id === id)!)}
                    layout="stack"
                  />
                  <SlashPanel idBase="focus" active={selectedFocus.id}>
                    <article className="p3r-panel">
                      <div className="p3r-stack p3r-cascade">
                        <h3 className="p3r-display">{selectedFocus.name}</h3>
                        <div className="p3r-chips">
                          <span className="p3r-chip p3r-chip--snow"><span>{selectedFocus.category.replace('_', ' ')}</span></span>
                          <span className="p3r-chip"><span>{selectedFocus.experienceLabel}</span></span>
                        </div>
                        <p className="p3r-prose">{selectedFocus.evidenceSummary}</p>
                        <div className="p3r-block">
                          <h4 className="p3r-subhead">CORE SKILLS IN PRACTICE</h4>
                          <ul className="p3r-chips">
                            {selectedFocus.supportingSkills.map((sk) => (
                              <li key={sk} className="p3r-chip"><span>{sk}</span></li>
                            ))}
                          </ul>
                        </div>
                        <div className="p3r-block">
                          <h4 className="p3r-subhead">CORRESPONDING REAL-WORLD EVIDENCE</h4>
                          <ul className="p3r-ticks">
                            {selectedFocus.relevantProjects.map((proj) => (
                              <li key={proj.name}>
                                <b>{proj.name} ({proj.role})</b>
                                <br />
                                {proj.evidence}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </article>
                  </SlashPanel>
                </div>
              </section>

              <section className="p3r-stats-block" aria-labelledby="repos-heading">
                <div className="p3r-stats-head">
                  <h2 className="p3r-display" id="repos-heading">RECENT REPOSITORIES</h2>
                  <a
                    href="https://github.com/pritesh-4"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p3r-act p3r-act--quiet"
                  >
                    <span>
                      VIEW ALL ON GITHUB
                      <ArchiveIcon name="arrow-up-right" size={16} />
                    </span>
                  </a>
                </div>
                <div className="p3r-repos">
                  {stats.repos.slice(0, 6).map((repo) => (
                    <a
                      key={repo.id}
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p3r-repo"
                      onMouseEnter={() => playSfx('hover')}
                    >
                      <span className="p3r-repo-name">{repo.name}</span>
                      <span className="p3r-repo-desc">
                        {repo.description || 'Public software engineering repository.'}
                      </span>
                      <span className="p3r-repo-meta">
                        {repo.language && <b>{repo.language}</b>}
                        <span>
                          <ArchiveIcon name="star" size={14} />
                          <span className="sr-only">Stars: </span>
                          {repo.stargazers_count}
                        </span>
                        <span>
                          <ArchiveIcon name="fork" size={14} />
                          <span className="sr-only">Forks: </span>
                          {repo.forks_count}
                        </span>
                        <span>Updated {repo.updated_at.slice(0, 10)}</span>
                      </span>
                    </a>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === 'CALENDAR' && (
            <div className="p3r-cal">
              <PlateTabs
                idBase="year"
                label="Year filter"
                items={YEAR_TABS}
                value={selectedYear}
                onChange={setSelectedYear}
              />

              <div className="p3r-cal-grid" id="year-panel" role="tabpanel" aria-labelledby={`year-tab-${selectedYear}`}>
                <div key={selectedYear} className="p3r-cal-list p3r-cascade">
                  {filteredMilestones.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={selectedMilestone?.id === m.id}
                      className={`p3r-cal-card ${selectedMilestone?.id === m.id ? 'is-active' : ''}`}
                      onClick={() => {
                        playSfx('select');
                        setSelectedMilestone(m);
                      }}
                      onMouseEnter={() => playSfx('hover')}
                    >
                      <span className="p3r-cal-date">{m.date}</span>
                      <span className="p3r-cal-title">{m.title}</span>
                      <span className="p3r-cal-cat">{m.categoryLabel || m.category}</span>
                    </button>
                  ))}
                </div>

                {selectedMilestone && (
                  <aside key={selectedMilestone.id} className="p3r-panel p3r-cal-sheet" aria-live="polite">
                    <div className="p3r-stack p3r-cascade">
                      <span className="p3r-cal-sheet-date">{selectedMilestone.displayDate}</span>
                      <h2 className="p3r-display">{selectedMilestone.title}</h2>
                      <div className="p3r-chips">
                        <span className="p3r-chip p3r-chip--snow"><span>{selectedMilestone.categoryLabel}</span></span>
                        {selectedMilestone.relatedProject && (
                          <span className="p3r-chip"><span>PROJECT: {selectedMilestone.relatedProject}</span></span>
                        )}
                      </div>
                      <p className="p3r-prose">{selectedMilestone.summary}</p>
                      {selectedMilestone.technicalDetails && (
                        <p className="p3r-prose p3r-cal-details">{selectedMilestone.technicalDetails}</p>
                      )}
                    </div>
                  </aside>
                )}
              </div>
            </div>
          )}
        </SlashPanel>
      </div>
    </InternalPageLayout>
  );
};
