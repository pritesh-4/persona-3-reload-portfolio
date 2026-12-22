import { useState, useCallback, type FC } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PlateLayout } from '../components/layout/PlateLayout';
import { ArchiveIcon } from '../components/shared/ArchiveIcons';
import { PlateHero } from '../components/shared/PlateHero';
import { PlateLink } from '../components/shared/PlateLink';
import { PlateRow } from '../components/shared/PlateRow';
import { VERIFIED_CHANNELS, PRIMARY_CONTACT } from '../data/socialLinksData';
import { useAudioContext } from '../hooks/useAudioContext';
import '../styles/pages/social.css';

interface SocialLinkPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

// Clean, lightweight inline SVG brand marks with correct proportions
const PLATFORM_LOGOS = {
  github: (
    <svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.64 1.64 0 0 0 1.64-1.64 1.64 1.64 0 1 0-1.64 1.64m1.39 9.74v-8.37H5.07v8.37h2.78z" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  email: null,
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
        setCopyFeedback('Copied');
        setTimeout(() => setCopyFeedback(null), 3500);
      })
      .catch(() => {
        setCopyFeedback('Copying was blocked. Select the address above.');
        setTimeout(() => setCopyFeedback(null), 4000);
      });
  }, [playSfx, bond]);

  return (
    <PlateLayout title="Social link" currentRoute="/contact" onNavigate={onNavigate} onBackToMenu={onBackToMenu}>
      <PlateHero
        title="Social link"
        characterId="yukari"
        lead="Have an interesting idea, a project, or an engineering opportunity? Write to me."
      >
        <p className="sl-email">{CONTACT_EMAIL}</p>
        <div className="pl-actions">
          <PlateLink button href={MAILTO_URL} onSelect={() => bond('email')}>Send an email</PlateLink>
          <button
            type="button"
            className="pl-link sl-copy"
            onClick={handleCopyEmail}
            onMouseEnter={() => playSfx('hover')}
          >
            <span>
              Copy the address
              <ArchiveIcon name="copy" size={18} />
            </span>
          </button>
        </div>
        <p className="sl-feedback" role="status">{copyFeedback}</p>
      </PlateHero>

      <section className="pl-deep" aria-labelledby="sl-profiles">
        <div className="pl-wrap">
          <div className="sl-head">
            <h2 id="sl-profiles" className="pl-deep-title">Where else to find me</h2>
            <p className="sl-rank">
              {rank === MAX_RANK ? 'Rank max' : `Rank ${rank} of ${MAX_RANK}`}
              <span aria-hidden="true">
                {Array.from({ length: MAX_RANK }, (_, i) => (
                  <i key={i} className={i < rank ? 'is-on' : ''} />
                ))}
              </span>
            </p>
          </div>
          <ul className="pl-rows">
            {EXTERNAL_PROFILES.map((channel) => (
              <PlateRow
                key={channel.id}
                href={channel.url}
                name={<>{PLATFORM_LOGOS[channel.id]}{channel.name}</>}
                onSelect={() => {
                  playSfx('confirm');
                  bond(channel.id);
                }}
              >
                {channel.purpose}
                <span className="pl-row-note">{channel.handle}</span>
              </PlateRow>
            ))}
          </ul>
        </div>
      </section>

      {/* Social Link RANK UP: arcana card spin + star burst, once per channel per session */}
      <div className="sl-rankup-region" role="status" aria-live="polite">
        <AnimatePresence>
          {rankUp !== null && (
            <motion.div
              key={rankUp}
              className="sl-rankup"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <motion.div
                className="sl-rankup-card"
                initial={{ rotateY: -540, scale: 0.4 }}
                animate={{ rotateY: 0, scale: 1 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="sl-rankup-arcana">VI</span>
                <span className="sl-rankup-arcana-name">The Lovers</span>
              </motion.div>
              <div className="sl-rankup-stars" aria-hidden="true">
                {BURST_STARS.map((i) => (
                  <motion.span
                    key={i}
                    className="sl-rankup-star"
                    initial={{ rotate: i * 36, x: 0, opacity: 1, scale: 0.4 }}
                    animate={{ rotate: i * 36, x: 150, opacity: 0, scale: 1 }}
                    transition={{ delay: 0.45, duration: 0.8, ease: 'easeOut' }}
                  />
                ))}
              </div>
              <motion.div
                className="sl-rankup-banner"
                initial={{ x: -80, skewX: -14, opacity: 0 }}
                animate={{ x: 0, skewX: -14, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <span>{rankUp === MAX_RANK ? 'Rank max!' : 'Rank up!'}</span>
                <small>Social Link {rankUp}/{MAX_RANK}</small>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PlateLayout>
  );
};
