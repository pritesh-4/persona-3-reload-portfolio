import { type FC } from 'react';
import { useCutout } from '../../hooks/useCutout';

interface CutoutPortraitProps {
  src: string;
  alt: string;
  className: string;
}

/**
 * A character portrait shown as a real cutout (matte removed at runtime).
 * Until the cutout is ready, or if it fails, the original image shows as before.
 * The wrapper's `.is-cutout` class lets page CSS switch to the cutout treatment.
 */
export const CutoutPortrait: FC<CutoutPortraitProps> = ({ src, alt, className }) => {
  const cutout = useCutout(src);
  return (
    <img
      src={cutout ?? src}
      alt={alt}
      className={`${className} p3r-cutout-portrait ${cutout ? 'is-cutout' : ''}`}
      decoding="async"
    />
  );
};
