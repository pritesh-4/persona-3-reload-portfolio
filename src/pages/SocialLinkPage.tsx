import { useState, useCallback, type FC } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { InternalPageLayout } from '../components/layout/InternalPageLayout';
import { StagePortrait } from '../components/shared/StagePortrait';
import { ArchiveIcon } from '../components/shared/ArchiveIcons';
import { VERIFIED_CHANNELS, PRIMARY_CONTACT } from '../data/socialLinksData';
import { useAudioContext } from '../hooks/useAudioContext';
import '../styles/pages/social.css';

interface SocialLinkPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

// Clean, lightweight inline SVG brand marks with correct proportions
const PlatformLogos = {
  github: (
    <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.64 1.64 0 0 0 1.64-1.64 1.64 1.64 0 1 0-1.64 1.64m1.39 9.74v-8.37H5.07v8.37h2.78z" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  email: <ArchiveIcon name="mail" size={20} />,
};

const CONTACT_EMAIL = PRIMARY_CONTACT.email;
const MAILTO_URL = PRIMARY_CONTACT.mailtoUrl;

// External profiles (excluding direct email to prevent repetitive cards)
const EXTERNAL_PROFILES = VERIFIED_CHANNELS.filter((c) => c.id !== 'email');

// Social Link rank: one rank per channel the visitor opens this session.
const LINK_STORAGE_KEY = 'p3r_social_link_v1';
const MAX_RANK = VERIFIED_CHANNELS.length;

function readBonds(): string[] {
  try {
    const raw: unknown = JSON.parse(sessionStorage.getItem(LINK_STORAGE_KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

const BURST_STARS = Array.from({ length: 10 }, (_, i) => i);

export const SocialLinkPage: FC<SocialLinkPageProps> = ({ onNavigate, onBackToMenu }) => {
  const { playSfx } = useAudioContext();
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [bonds, setBonds] = useState<string[]>(readBonds);
  const [rankUp, setRankUp] = useState<number | null>(null);
  const rank = bonds.length;

  const bond = useCallback(
    (channelId: string) => {
      if (bonds.includes(channelId)) return;
      const next = [...bonds, channelId];
      setBonds(next);
      try {
        sessionStorage.setItem(LINK_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Session storage blocked: the rank still counts on this page.
      }
      setRankUp(next.length);
      window.setTimeout(() => setRankUp(null), 2200);
    },
    [bonds]
  );

  const handleCopyEmail = useCallback(() => {
    playSfx('confirm');
    bond('email');
    navigator.clipboard
      .writeText(CONTACT_EMAIL)
      .then(() => {
        setCopyFeedback(`COPIED: ${CONTACT_EMAIL}`);
        setTimeout(() => setCopyFeedback(null), 3500);
      })
      .catch(() => {
        setCopyFeedback(`PRESS CTRL+C TO COPY: ${CONTACT_EMAIL}`);
        setTimeout(() => setCopyFeedback(null), 4000);
      });
  }, [playSfx, bond]);

  return (
    <InternalPageLayout
      title="SOCIAL LINK"
      sublabel="COMMUNICATION HUB & DIRECT CHANNELS"
      sectionId="007"
      characterId="yukari"
      currentRoute="/contact"
      onNavigate={onNavigate}
      onBackToMenu={onBackToMenu}
    >
      <div className="p3r-social-screen">
        <div className="p3r-social-main-column">
          <header className="p3r-social-hero">
            <h2 className="p3r-social-heading">LET&apos;S CONNECT</h2>
            <p className="p3r-prose">
              Have an interesting idea, a project, or an engineering opportunity? Reach out directly via email or explore my verified profiles.
            </p>
          </header>

          <section className="p3r-panel p3r-email" aria-labelledby="email-heading">
            <div className="p3r-email-head">
              <h3 className="p3r-subhead" id="email-heading">DIRECT EMAIL CHANNEL</h3>
              <span className="p3r-email-status">
                <span className="p3r-live-dot" aria-hidden="true" />
                Available
              </span>
            </div>

            <p className="p3r-email-address">
              <ArchiveIcon name="mail" size={30} />
              <span>{CONTACT_EMAIL}</span>
            </p>

            <div className="p3r-acts">
              <a
                href={MAILTO_URL}
                className="p3r-act"
                onMouseEnter={() => playSfx('hover')}
                onClick={() => {
                  playSfx('confirm');
                  bond('email');
                }}
              >
                <span>
                  SEND DIRECT EMAIL
                  <ArchiveIcon name="arrow-up-right" size={16} />
                </span>
              </a>

              <button
                type="button"
                className="p3r-act p3r-act--quiet"
                onClick={handleCopyEmail}
                onMouseEnter={() => playSfx('hover')}
                aria-label="Copy email address to clipboard"
              >
                <span>
                  COPY EMAIL
                  <ArchiveIcon name="copy" size={16} />
                </span>
              </button>
            </div>

            {copyFeedback && (
              <div className="p3r-social-copy-toast" role="status" aria-live="polite">
                <ArchiveIcon name="check" size={14} />
                <span>{copyFeedback}</span>
              </div>
            )}
          </section>

          <section className="p3r-social-links" aria-label="Verified Profiles">
            <div className="p3r-channels-header">
              <h3 className="p3r-subhead">PROFILES &amp; LINKS</h3>
              <span
                className="p3r-link-rank"
                aria-label={`Social Link rank ${rank} of ${MAX_RANK}`}
              >
                <span className="p3r-link-rank-label">{rank === MAX_RANK ? 'RANK MAX' : `RANK ${rank}`}</span>
                <span className="p3r-link-rank-pips" aria-hidden="true">
                  {Array.from({ length: MAX_RANK }, (_, i) => (
                    <span key={i} className={`p3r-link-rank-pip ${i < rank ? 'is-on' : ''}`} />
                  ))}
                </span>
              </span>
            </div>

            <div className="p3r-link-plates p3r-cascade">
              {EXTERNAL_PROFILES.map((channel) => (
                <a
                  key={channel.id}
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p3r-link-plate"
                  onMouseEnter={() => playSfx('hover')}
                  onClick={() => {
                    playSfx('confirm');
                    bond(channel.id);
                  }}
                  aria-label={`${channel.name}: ${channel.handle}`}
                >
                  <span className="p3r-link-plate-icon">{PlatformLogos[channel.id]}</span>
                  <span className="p3r-link-plate-text">
                    <span className="p3r-link-plate-name">{channel.name}</span>
                    <span className="p3r-link-plate-handle">{channel.handle}</span>
                    <span className="p3r-link-plate-purpose">{channel.purpose}</span>
                  </span>
                  <ArchiveIcon name="arrow-up-right" size={26} className="p3r-link-plate-arrow" />
                </a>
              ))}
            </div>
          </section>
        </div>

        <StagePortrait
          characterId="yukari"
          alt="Yukari Takeba — Communication Link"
          label="Communication Officer Card"
          caption={['COMMUNICATION LINK', 'LOVERS 006']}
        />
      </div>

      {/* Social Link RANK UP: arcana card spin + star burst, once per channel per session */}
      <div className="p3r-rankup-region" role="status" aria-live="polite">
        <AnimatePresence>
          {rankUp !== null && (
            <motion.div
              key={rankUp}
              className="p3r-rankup"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <motion.div
                className="p3r-rankup-card"
                initial={{ rotateY: -540, scale: 0.4 }}
                animate={{ rotateY: 0, scale: 1 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="p3r-rankup-arcana">VI</span>
                <span className="p3r-rankup-arcana-name">LOVERS</span>
              </motion.div>
              <div className="p3r-rankup-stars" aria-hidden="true">
                {BURST_STARS.map((i) => (
                  <motion.span
                    key={i}
                    className="p3r-rankup-star"
                    initial={{ rotate: i * 36, x: 0, opacity: 1, scale: 0.4 }}
                    animate={{ rotate: i * 36, x: 150, opacity: 0, scale: 1 }}
                    transition={{ delay: 0.45, duration: 0.8, ease: 'easeOut' }}
                  />
                ))}
              </div>
              <motion.div
                className="p3r-rankup-banner"
                initial={{ x: -80, skewX: -14, opacity: 0 }}
                animate={{ x: 0, skewX: -14, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <span>{rankUp === MAX_RANK ? 'RANK MAX!' : 'RANK UP!'}</span>
                <small>Social Link {rankUp}/{MAX_RANK}</small>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </InternalPageLayout>
  );
};
