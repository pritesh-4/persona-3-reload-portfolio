import { type FC, type ReactNode } from 'react';
import { type PersonaCharacter, PERSONA_CHARACTERS } from '../../config/personaAssets';
import { SCREEN_ART_CONFIG, type ScreenArtConfig } from '../../config/screenArtConfig';
import { useCutout } from '../../hooks/useCutout';
import { assetUrl } from '../../lib/assetUrl';

interface CharacterBackdropProps {
  characterId?: string;
  backgroundPath?: string;
  screenId?: string;
  selectionId?: string;
  bgPositionDesktop?: string;
  bgPositionMobile?: string;
  bgFilter?: string;
  bgScale?: number;
  gradientOverlay?: string;
  /** Optional atmosphere layer (e.g. the WebGL sea) placed under the character. */
  atmosphere?: ReactNode;
}

export const CharacterBackdrop: FC<CharacterBackdropProps> = ({
  characterId,
  backgroundPath,
  screenId,
  selectionId,
  bgPositionDesktop,
  bgPositionMobile,
  bgFilter,
  bgScale,
  gradientOverlay,
  atmosphere,
}) => {
  const config: ScreenArtConfig | undefined = screenId ? SCREEN_ART_CONFIG[screenId] : undefined;

  const effectiveCharId = characterId || config?.characterId || 'makoto';
  const effectiveBgPath =
    backgroundPath ||
    config?.desktopBg ||
    assetUrl('/assets/persona3/backgrounds/official-wallpapers/p3r-main-key-art.png');

  const char: PersonaCharacter =
    PERSONA_CHARACTERS[effectiveCharId] || PERSONA_CHARACTERS.makoto;

  const cutoutSrc = useCutout(char.path);

  const charOpacityDesktop = config?.characterOpacityDesktop ?? 0.52;
  const charOpacityMobile = config?.characterOpacityMobile ?? 0.45;

  return (
    <div className="p3r-character-backdrop" aria-hidden="true">
      {/* 1. Background Wallpaper Layer — art-directed per-screen crop, with an
             optional dedicated mobile composition served via <picture> */}
      <div className="p3r-backdrop-wallpaper-wrap">
        <picture>
          {config?.mobileBg && (
            <source
              media="(max-width: 900px)"
              srcSet={config.mobileBg}
            />
          )}
          <img
            key={selectionId || effectiveBgPath}
            src={effectiveBgPath}
            alt=""
            className="p3r-backdrop-wallpaper"
            loading="eager"
            decoding="async"
            style={{
              '--p3r-bg-pos-desktop': bgPositionDesktop ?? config?.bgPositionDesktop ?? 'center',
              '--p3r-bg-pos-mobile': bgPositionMobile ?? config?.bgPositionMobile ?? 'center',
              filter: bgFilter,
              transformOrigin: bgPositionDesktop ?? config?.bgPositionDesktop ?? 'center',
              transform: bgScale ? `scale(${bgScale})` : undefined,
            } as React.CSSProperties}
          />
        </picture>
      </div>

      {/* 2. Atmospheric Gradient Overlay (per-screen lighting direction) */}
      <div
        className="p3r-backdrop-gradient"
        style={{
          background: gradientOverlay ?? config?.gradientOverlay,
        }}
      />

      {/* 3. Dark Tint Overlay (Deep P3R atmospheric tone) */}
      <div className="p3r-backdrop-tint-overlay" />

      {atmosphere}

      {/* 4. Character Artwork Stage (Watermark multiplied onto composite background) */}
      <div
        className={`p3r-backdrop-char-stage ${cutoutSrc ? 'is-cutout' : ''}`}
        style={{
          right: config?.characterRightDesktop,
          bottom: config?.characterBottomDesktop ?? '0',
          '--p3r-char-height-mobile': config?.characterHeightMobile,
          '--p3r-char-opacity-desktop': String(charOpacityDesktop),
          '--p3r-char-opacity-mobile': String(charOpacityMobile),
        } as React.CSSProperties}
      >
        <img
          key={`${char.id}-${cutoutSrc ? 'cut' : 'raw'}`}
          src={cutoutSrc ?? char.path}
          alt=""
          className="p3r-backdrop-char-img"
          decoding="async"
          style={{
            objectPosition: char.objectPosition,
            transform: config ? `scale(${config.characterScaleDesktop})` : undefined,
          }}
        />
      </div>

      {/* 5. Vignette Peripheral Shadow */}
      <div className="p3r-backdrop-vignette" />

      {/* 6. Subtle P3R Cyan Micro-Grid Texture */}
      <div className="p3r-backdrop-grid-overlay" />
    </div>
  );
};
