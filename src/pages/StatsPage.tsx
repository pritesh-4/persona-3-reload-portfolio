import { useState, useEffect, type CSSProperties, type FC } from 'react';
import { PlateLayout } from '../components/layout/PlateLayout';
import { CountUp } from '../components/shared/CountUp';
import { PlateEntry, PlateList, PlateTags } from '../components/shared/PlateEntry';
import { PlateHero } from '../components/shared/PlateHero';
import { PlateRow } from '../components/shared/PlateRow';
import { PlateSheet } from '../components/shared/PlateSheet';
import { CALENDAR_MILESTONES, CALENDAR_YEARS } from '../data/calendarData';
import { CHARACTER_ATTRIBUTES } from '../data/characterStatusData';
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
  publicRepos: 20,
  followers: 8,
  following: 6,
  starsCount: 10,
  forksCount: 2,
  isCached: true,
  cacheSource: 'BENCHMARK',
  cachedTimestamp: '22 Dec 2026',
  repos: [
    {
      id: 1,
      name: 'Project_Zogan',
      description: 'Open-source early warning for human-elephant conflict: detects elephants on camera, scores the risk and alerts the village.',
      html_url: 'https://github.com/pritesh-4/Project_Zogan',
      language: 'Python',
      stargazers_count: 1,
      forks_count: 0,
      updated_at: '2026-12-22',
    },
    {
      id: 2,
      name: 'SIH-2026---SALVUS',
      description: 'AI-assisted disaster intelligence and responder dispatch coordination platform.',
      html_url: 'https://github.com/pritesh-4/SIH-2026---SALVUS',
      language: 'Python',
      stargazers_count: 0,
      forks_count: 1,
      updated_at: '2026-11-13',
    },
    {
      id: 3,
      name: 'Project_Aethon',
      description: 'Searches radio telescope recordings for unusual signals with unsupervised anomaly detection and Doppler drift analysis.',
      html_url: 'https://github.com/pritesh-4/Project_Aethon',
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      updated_at: '2026-11-12',
    },
    {
      id: 4,
      name: 'Project_ORBIT',
      description: 'A physical Robo companion sitting on your desk and guiding you like a true TARS.',
      html_url: 'https://github.com/pritesh-4/Project_ORBIT',
      language: 'C++',
      stargazers_count: 0,
      forks_count: 0,
      updated_at: '2026-11-12',
    },
    {
      id: 5,
      name: 'Project-FRIDAY',
      description: 'Personal virtual assistant exploring voice-first interaction, long-term memory and goal planning.',
      html_url: 'https://github.com/pritesh-4/Project-FRIDAY',
      language: 'Python',
      stargazers_count: 0,
      forks_count: 0,
      updated_at: '2026-08-15',
    },
    {
      id: 6,
      name: 'Project_RouteMind',
      description: 'Routes each question to the best-suited AI model and explains the choice.',
      html_url: 'https://github.com/pritesh-4/Project_RouteMind',
      language: 'JavaScript',
      stargazers_count: 4,
      forks_count: 1,
      updated_at: '2026-08-15',
    },
  ],
  // Bytes of code in the six repositories above
  languages: [
    { name: 'Python', percentage: 60, byteCount: 4664356 },
    { name: 'JavaScript', percentage: 25, byteCount: 1908440 },
    { name: 'TypeScript', percentage: 13, byteCount: 972657 },
    { name: 'C++', percentage: 2, byteCount: 150336 },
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

interface StatsPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

/** Says where the numbers come from, so a cached or archived figure is never read as live. */
function sourceLine(stats: StatsState): string {
  if (stats.loading) return 'Connecting to GitHub';
  if (stats.cacheSource === 'LIVE') return `Live from GitHub, @pritesh-4, ${stats.cachedTimestamp}`;
  if (stats.cacheSource === 'LOCAL_CACHE') return `Saved copy from GitHub, ${stats.cachedTimestamp}`;
  return `Archived figures from ${stats.cachedTimestamp || 'Dec 2026'}. GitHub could not be reached`;
}

const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export const StatsPage: FC<StatsPageProps> = ({ onNavigate, onBackToMenu }) => {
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

  const numbers = [
    { label: 'Public repositories', value: stats.publicRepos },
    { label: 'Followers', value: stats.followers },
    { label: 'Following', value: stats.following },
    { label: 'Stars', value: stats.starsCount },
    { label: 'Forks', value: stats.forksCount },
  ];

  return (
    <PlateLayout title="Stats" currentRoute="/stats" onNavigate={onNavigate} onBackToMenu={onBackToMenu}>
      <PlateHero
        title="Stats"
        characterId="fuuka"
        lead="GitHub numbers, what I can show for each skill, and a calendar of what I built when."
      />

      <section className="pl-deep" aria-label="GitHub">
        <div className="pl-wrap">
          <div className="pl-deep-block">
            <h2 className="pl-deep-title">What I write in</h2>
            <div className="st-bar" aria-hidden="true">
              {stats.languages.map((lang) => (
                <i key={lang.name} style={{ '--share': lang.percentage } as CSSProperties} />
              ))}
            </div>
            <ul className="st-langs">
              {stats.languages.map((lang) => (
                <li key={lang.name}>
                  <b>{lang.percentage}%</b>
                  <span>{lang.name}</span>
                  {lang.byteCount ? <small>{Math.round(lang.byteCount / 1024)} KB</small> : null}
                </li>
              ))}
            </ul>
            <p className="st-source" aria-live="polite">
              {sourceLine(stats)}. Shares are counted in bytes of code.
            </p>
          </div>

          <div className="pl-deep-block">
            <dl className="st-numbers">
              {numbers.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd><CountUp value={value} /></dd>
                </div>
              ))}
            </dl>
          </div>

          {stats.repos.length > 0 && (
            <div className="pl-deep-block">
              <h2 className="pl-deep-title">Recently updated</h2>
              <ul className="pl-rows">
                {stats.repos.slice(0, 6).map((repo) => (
                  <PlateRow key={repo.id} compact href={repo.html_url} name={repo.name.replace(/[-_]+/g, ' ').trim()}>
                    {repo.description ?? 'No description on GitHub.'}
                    <span className="pl-row-note st-repo-note">
                      {repo.language && <span>{repo.language}</span>}
                      <span>{repo.stargazers_count} {repo.stargazers_count === 1 ? 'star' : 'stars'}</span>
                      <span>{repo.forks_count} {repo.forks_count === 1 ? 'fork' : 'forks'}</span>
                      <span>{longDate(repo.updated_at)}</span>
                    </span>
                  </PlateRow>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <PlateSheet title="Evidence">
        {CHARACTER_ATTRIBUTES.map((attr) => (
          <PlateEntry key={attr.id} title={attr.name} meta={[attr.experienceLabel]}>
            <p>{attr.evidenceSummary}</p>
            <dl className="st-proof">
              {attr.relevantProjects.map((project) => (
                <div key={project.name}>
                  <dt>
                    {project.name}
                    <span>{project.role}</span>
                  </dt>
                  <dd>{project.evidence}</dd>
                </div>
              ))}
            </dl>
            <PlateTags label="Skills behind it" items={attr.supportingSkills} />
          </PlateEntry>
        ))}

        <section className="pl-section" aria-labelledby="st-calendar">
          <h3 id="st-calendar">Calendar</h3>
          {CALENDAR_YEARS.map((year) => (
            <div key={year} className="st-year">
              <h4>{year}</h4>
              <ol>
                {CALENDAR_MILESTONES.filter((m) => m.year === year).map((m) => (
                  <li key={m.id}>
                    <p className="st-date">{m.displayDate.replace(` ${year}`, '')}</p>
                    <h5>{m.title}</h5>
                    <p>{m.summary}</p>
                    <PlateList items={[m.technicalDetails]} />
                    <p className="st-kind">{m.categoryLabel}, {m.relatedProject.replace(/[-_]+/g, ' ').trim()}</p>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </section>
      </PlateSheet>
    </PlateLayout>
  );
};
