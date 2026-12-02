import { type FC, type ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { useAudioContext } from '../hooks/useAudioContext';

/**
 * Connects in-game SystemSettings.reducedMotion and OS prefers-reduced-motion
 * to Framer Motion's global MotionConfig without changing AudioProvider's API.
 */
export const MotionConfigBridge: FC<{ children: ReactNode }> = ({ children }) => {
  const { reducedMotion } = useAudioContext();

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      {children}
    </MotionConfig>
  );
};
