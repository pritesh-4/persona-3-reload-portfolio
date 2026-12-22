import { useCallback, useState, type CSSProperties, type FC, type ReactNode } from 'react';
import { PlateLayout } from '../components/layout/PlateLayout';
import { ArchiveIcon } from '../components/shared/ArchiveIcons';
import { PlateHero } from '../components/shared/PlateHero';
import { PlateSheet } from '../components/shared/PlateSheet';
import { KEYBOARD_CONTROLS, SYSTEM_INFO } from '../data/systemConfig';
import { useAudioContext } from '../hooks/useAudioContext';
import '../styles/pages/system.css';

interface SystemPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

const Setting: FC<{ name: string; note: string; children: ReactNode }> = ({ name, note, children }) => (
  <div className="sy-row">
    <div>
      <h3>{name}</h3>
      <p>{note}</p>
    </div>
    {children}
  </div>
);

const Switch: FC<{ label: string; on: boolean; onToggle: () => void }> = ({ label, on, onToggle }) => {
  const { playSfx } = useAudioContext();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className="sy-switch"
      onClick={() => {
        onToggle();
        playSfx('select');
      }}
    >
      <span>Off</span>
      <span>On</span>
    </button>
  );
};

const Slider: FC<{ label: string; value: number; min?: number; onChange: (value: number) => void }> = ({
  label,
  value,
  min = 0,
  onChange,
}) => (
  <div className="sy-slider">
    <input
      type="range"
      min={min}
      max={1}
      step={0.05}
      value={value}
      aria-label={label}
      style={{ '--fill': `${((value - min) / (1 - min)) * 100}%` } as CSSProperties}
      onChange={(e) => onChange(parseFloat(e.target.value))}
    />
    <output>{Math.round(value * 100)}%</output>
  </div>
);

export const SystemPage: FC<SystemPageProps> = ({ onNavigate, onBackToMenu }) => {
  const audio = useAudioContext();
  const { playSfx, resetAllSettings, trackInfo } = audio;
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);

  const handleReset = useCallback(() => {
    if (!isConfirmingReset) {
      playSfx('select');
      setIsConfirmingReset(true);
      setTimeout(() => setIsConfirmingReset(false), 4000);
      return;
    }
    playSfx('confirm');
    resetAllSettings();
    setIsConfirmingReset(false);
  }, [isConfirmingReset, resetAllSettings, playSfx]);

  return (
    <PlateLayout title="System" currentRoute="/system" onNavigate={onNavigate} onBackToMenu={onBackToMenu}>
      <PlateHero title="System" characterId="koromaru" lead="Sound, motion and artwork. Your choices are kept in this browser." />

      <section className="pl-deep" aria-label="Settings">
        <div className="pl-wrap">
          <div className="pl-deep-block">
            <h2 className="pl-deep-title">Sound</h2>
            <Setting
              name="Music"
              note={`${trackInfo.name}, ${trackInfo.artist}.${trackInfo.errorMessage ? ` ${trackInfo.errorMessage}` : ''}`}
            >
              <Switch label="Music" on={audio.bgmEnabled} onToggle={audio.toggleBgm} />
            </Setting>
            <Setting name="Music volume" note="How loud the soundtrack plays.">
              <Slider label="Music volume" value={audio.bgmVolume} onChange={audio.setBgmVolume} />
            </Setting>
            <Setting name="Sound effects" note="A short sound when you point at or pick something.">
              <Switch label="Sound effects" on={audio.sfxEnabled} onToggle={audio.toggleSfx} />
            </Setting>
            <Setting name="Effects volume" note="Move the slider to hear it.">
              <Slider
                label="Effects volume"
                value={audio.sfxVolume}
                onChange={(value) => {
                  audio.setSfxVolume(value);
                  playSfx('hover');
                }}
              />
            </Setting>
          </div>

          <div className="pl-deep-block">
            <h2 className="pl-deep-title">Display</h2>
            <Setting name="Reduced motion" note="Stops the water and shows every page already open.">
              <Switch
                label="Reduced motion"
                on={audio.reducedMotion}
                onToggle={() => audio.setReducedMotion(!audio.reducedMotion)}
              />
            </Setting>
            <Setting name="Artwork intensity" note="How strongly the artwork behind the main menu shows.">
              <Slider
                label="Artwork intensity"
                min={0.2}
                value={audio.artworkIntensity}
                onChange={audio.setArtworkIntensity}
              />
            </Setting>
          </div>

          <button type="button" className="pl-button sy-reset" onClick={handleReset} onMouseEnter={() => playSfx('hover')}>
            <span aria-live="polite">
              <ArchiveIcon name={isConfirmingReset ? 'alert' : 'reset'} size={18} />
              {isConfirmingReset ? 'Press again to reset everything' : 'Reset to defaults'}
            </span>
          </button>
        </div>
      </section>

      <PlateSheet title="Controls">
        <dl className="sy-keys">
          {KEYBOARD_CONTROLS.map(({ keys, action }) => (
            <div key={action}>
              <dt>{keys}</dt>
              <dd>{action}</dd>
            </div>
          ))}
        </dl>

        <section className="pl-section">
          <h3>About this site</h3>
          <div className="pl-columns sy-about">
            <p>{SYSTEM_INFO.legalNotice}</p>
            <dl className="pl-facts">
              <div>
                <dt>Developer</dt>
                <dd>{SYSTEM_INFO.developer}</dd>
              </div>
              <div>
                <dt>Built with</dt>
                <dd>{SYSTEM_INFO.engine}</dd>
              </div>
              <div>
                <dt>Audio</dt>
                <dd>{SYSTEM_INFO.audioSpecs}</dd>
              </div>
            </dl>
          </div>
        </section>
      </PlateSheet>
    </PlateLayout>
  );
};
